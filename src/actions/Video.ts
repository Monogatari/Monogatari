import { $_ } from '@aegis-framework/artemis';

import { ActionApplyResult, ActionInstance, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { FancyError } from './../lib/FancyError';

/**
 * The words of a show video statement that can come right after the name,
 * with the mode left out (it's then `modal`).
 */
const STATEMENT_WORDS = ['with', 'close', 'loop', 'controls'];

/** The modes in which the player waits for the video to end. */
const WAITING_MODES = ['modal', 'immersive', 'fullscreen'];

export class Video extends Action {
  static override id = 'Video';
  static override blocking = false;

  static _configuration: { objects: Record<string, any>; modes: string[] } = {
    objects: {

    },
    modes: ['modal', 'displayable', 'immersive', 'fullscreen', 'background'],
  };

  /**
   * The name, mode and other words of a show video statement. The mode is the
   * word right after the name; when the statement goes straight on with
   * `with`, `close`, `loop` or `controls`, the mode was left out and is
   * `modal`.
   */
  static parse([show, type, name, mode = 'modal', ...props]: string[]): { name: string; mode: string; props: string[] } {
    if (STATEMENT_WORDS.indexOf(mode) > -1) {
      return { name, mode: 'modal', props: [mode, ...props] };
    }

    return { name, mode, props };
  }

  /** Whether a statement in the state or the history shows this video in this mode. */
  static describes(statement: unknown, name: string, mode: string): boolean {
    if (typeof statement !== 'string') {
      return false;
    }

    const parsed = Video.parse(statement.split(' '));

    return parsed.name === name && parsed.mode === mode;
  }

  /** Forget the latest state item showing this video in this mode. */
  static removeFromState(name: string, mode: string): void {
    let found = false;

    this.engine.state({
      videos: (this.engine.state('videos') as string[]).filter((item: string) => {
        if (!found && Video.describes(item, name, mode)) {
          found = true;
          return false;
        }

        return true;
      }),
    });
  }

  /** Whether a video the player has to wait for is still playing. */
  static waitingVideoPlaying(): boolean {
    let playing = false;

    $_('[data-video]').each((element: HTMLElement) => {
      const video = element as HTMLVideoElement;

      if (WAITING_MODES.indexOf(video.dataset.mode ?? '') > -1 && video.dataset.visibility !== 'invisible' && video.ended !== true) {
        playing = true;
      }
    });

    return playing;
  }

  /** Remove a video's element, leaving full screen first when it's there. */
  static async removeElement(element: HTMLVideoElement): Promise<void> {
    if (element.dataset.mode === 'fullscreen' && document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {
        // Ignore errors when exiting fullscreen
      });
    }

    Video.cleanupVideoElement(element);
    element.remove();
  }

  /**
   * Properly cleanup a video element to prevent memory leaks
   */
  static cleanupVideoElement(element: HTMLVideoElement): void {
    element.pause();
    element.onended = null;
    element.onerror = null;

    // An empty src makes the element fire an error event (a source it can't
    // play): remove the attribute before resetting the element
    element.removeAttribute('src');
    element.load();
  }

  static override async shouldProceed(): Promise<void> {
    if (Video.blocking) {
      throw new Error('Video is still playing');
    }

    if (Video.waitingVideoPlaying()) {
      throw new Error('Playing video must end before proceeding.');
    }
  }

  /**
   * A video the player waited for, which ended without `close`, stays on its
   * last frame until the player moves on: then it goes.
   */
  static override async willProceed(): Promise<void> {
    const ended: HTMLVideoElement[] = [];

    this.engine.element().find('[data-video]').each((element: HTMLElement) => {
      const video = element as HTMLVideoElement;

      if (WAITING_MODES.indexOf(video.dataset.mode ?? '') > -1 && video.ended === true) {
        ended.push(video);
      }
    });

    for (const video of ended) {
      Video.removeFromState(video.dataset.video ?? '', video.dataset.mode ?? '');
      await Video.removeElement(video);
    }
  }

  /**
   * An immersive or full screen video is the statement the player is on, so
   * going back doesn't revert it: it goes away here, and the game goes back
   * to the line before it.
   */
  static override async willRollback(): Promise<void> {
    const current: HTMLVideoElement[] = [];

    this.engine.element().find('[data-video]').each((element: HTMLElement) => {
      const video = element as HTMLVideoElement;

      if (video.dataset.mode === 'immersive' || video.dataset.mode === 'fullscreen') {
        current.push(video);
      }
    });

    for (const video of current) {
      const name = video.dataset.video ?? '';
      const mode = video.dataset.mode ?? '';
      const history = this.engine.history('video') as unknown[];

      for (let i = history.length - 1; i >= 0; i--) {
        if (Video.describes(history[i], name, mode)) {
          history.splice(i, 1);
          break;
        }
      }

      Video.removeFromState(name, mode);
      await Video.removeElement(video);
    }

    if (current.length > 0) {
      Video.blocking = Video.waitingVideoPlaying();
    }
  }

  static override async onLoad(): Promise<void> {
    const state = this.engine.state('videos');

    if (state.length === 0) {
      return;
    }

    const promises = [];

    for (const video of state) {
      // prepareAction returns typeof Action but actually returns instance
      const action = this.engine.prepareAction(video, { cycle: 'Application' }) as ActionInstance | null;

      if (action === null) {
        continue;
      }

      const promise = (async () => {
        await action.willApply();
        await action.apply();
        await action.didApply({ updateHistory: false, updateState: false });
      })();

      promises.push(promise);
    }

    if (promises.length > 0) {
      await Promise.all(promises);
    }
  }

  static override async setup(): Promise<void> {
    this.engine.history({
      video: [], // string[]
    });

    this.engine.state({
      videos: [], // string[]
    });
  }

  static override async reset(): Promise<void> {
    // Properly clean up all video elements before removing
    this.engine.element().find('[data-video]').each((element: HTMLElement) => {
      Video.cleanupVideoElement(element as HTMLVideoElement);
    });

    this.engine.element().find('[data-video]').remove();

    this.engine.history({
      video: [], // string[]
    });

    this.engine.state({
      videos: [], // string[]
    });
  }

  static override matchString([show, type]: string[]): boolean {
    return show === 'show' && type === 'video';
  }

  /**
   * Creates an instance of a Video Action
   *
   * @param {string[]} parameters - List of parameters received from the script statement.
   * @param {string} parameters.action - In this case, action will always be 'video'
   * @param {string} [parameters.mode='modal'] - Mode in which the video element will be shown (modal, displayable, background, immersive, full-screen)
   * @param {string} parameters.name
   * @param {string} parameters.props
   */
  mode: string;

  name: string;
  props: string[];
  src: string | undefined;
  classes: string[];

  constructor(statement: string[]) {
    super();

    const { name, mode, props } = Video.parse(statement);

    this.mode = mode;
    this.name = name;
    this.props = props;

    if (typeof this.engine.asset('videos', name) !== 'undefined') {
      this.src = this.engine.asset('videos', name);
    }

    if (typeof props !== 'undefined') {
      this.classes = ['animated', ...props.filter((item) => item !== 'with')];
    } else {
      this.classes = [];
    }
  }

  override async willApply(): Promise<void> {
    if (Video._configuration.modes.indexOf(this.mode) === -1) {
      FancyError.show('action:video:invalid_mode', {
        mode: this.mode,
        validModes: Video._configuration.modes,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
      throw new Error('Invalid video mode provided.');
    }
  }

  override async apply(): Promise<void> {
    // TODO: Find a way to remove the resize listeners once the video is stopped
    const element = document.createElement('video');

    const volumePrefs = this.engine.preference('Volume') as { Video?: number } | undefined;
    const videoVolume = volumePrefs?.Video ?? 1;

    element.volume = videoVolume;

    element.dataset.video = this.name;
    element.dataset.mode = this.mode;

    for (const newClass of this.classes) {
      element.classList.add(newClass);
    }

    const { root, videos: videoPath } = this.engine.setting('AssetsPath') as { root: string; videos: string };

    $_(element).attribute('src', `${root}/${videoPath}/${this.src}`);

    // Add error handler for video loading failures
    const close = this.props.indexOf('close') > -1;
    const waits = WAITING_MODES.indexOf(this.mode) > -1;

    // A video that can't load (a name that wasn't declared, a missing file)
    // doesn't keep the player waiting: it goes, and the game goes on.
    element.onerror = () => {
      this.engine.debug.error(`Failed to load video: ${this.name}`);

      Video.removeFromState(this.name, this.mode);
      void Video.removeElement(element);

      if (!waits) {
        return;
      }

      Video.blocking = Video.waitingVideoPlaying();

      if (this.mode === 'immersive' || this.mode === 'fullscreen') {
        this.engine.proceed({ userInitiated: false, skip: false, autoPlay: false }).catch(() => {
          // Something else holds the game: the player moves on with a click
        });
      }
    };

    element.onended = () => {
      // The player can move on once a video they wait for has ended
      if (waits) {
        Video.blocking = Video.waitingVideoPlaying();
      }

      if (!close) {
        return;
      }

      Video.removeFromState(this.name, this.mode);
      void Video.removeElement(element);

      // An immersive or full screen video is the statement the game is on,
      // so the game moves on by itself. A modal one already let the next
      // statement show behind it, which the player now reads.
      if (this.mode === 'immersive' || this.mode === 'fullscreen') {
        this.engine.proceed({ userInitiated: false, skip: false, autoPlay: false }).catch(() => {
          // Something else holds the game (a menu, for example): the player moves on with a click
        });
      }
    };

    if (this.props.indexOf('loop') > -1) {
      $_(element).attribute('loop', '');
    }

    if (this.props.indexOf('controls') > -1) {
      $_(element).attribute('controls', '');
    }

    if (this.mode === 'background') {
      this.engine.element().find('[data-ui="background"]').append(element);
    } else if (this.mode === 'immersive') {
      Video.blocking = true;
      this.engine.element().find('[data-screen="game"]').prepend(element);
    } else if (this.mode === 'fullscreen') {
      Video.blocking = true;

      if (element.requestFullscreen) {
        this.engine.element().find('[data-screen="game"]').append(element);
        element.requestFullscreen();
      } else {
        $_(element).addClass('immersive');
        this.engine.element().find('[data-screen="game"]').prepend(element);
      }
    } else if (this.mode === 'displayable') {
      this.engine.element().find('[data-screen="game"]').append(element);
    } else if (this.mode === 'modal') {
      Video.blocking = true;
      this.engine.element().find('[data-screen="game"]').append(element);
    } else {
      throw new Error('Invalid video mode.');
    }

    element.play();
  }

  override async didApply({ updateHistory = true, updateState = true } = {}): Promise<ActionApplyResult> {
    const statement = this._statement as string;

    if (updateHistory === true) {
      this.engine.history('video').push(statement);
    }

    if (updateState === true) {
      this.engine.state({
        videos: [...this.engine.state('videos'), statement],
      });
    }

    if (this.mode === 'background' || this.mode === 'modal' || this.mode === 'displayable') {
      return { advance: true };
    }

    return { advance: false };
  }

  override async revert(): Promise<void> {
    const element = this.engine.element().find(`[data-video="${this.name}"][data-mode="${this.mode}"]`).get(0) as HTMLVideoElement | undefined;

    if (element) {
      await Video.removeElement(element);
    }

    // Unblock if this was a blocking video
    if (WAITING_MODES.indexOf(this.mode) > -1) {
      Video.blocking = Video.waitingVideoPlaying();
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    Video.removeFromState(this.name, this.mode);

    const history = this.engine.history('video') as unknown[];

    for (let i = history.length - 1; i >= 0; i--) {
      if (Video.describes(history[i], this.name, this.mode)) {
        history.splice(i, 1);
        break;
      }
    }

    return { advance: true, step: true };
  }
}

export default Video;
