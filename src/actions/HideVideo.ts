import { ActionApplyResult, ActionInstance, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import Video from './Video';

export class HideVideo extends Action {
  static override id = 'Hide::Video';

  static override matchString([hide, type]: string[]): boolean {
    return hide === 'hide' && type === 'video';
  }

  name: string;
  classes: string[];

  /** The statement of the video this hide removed, or null when that video wasn't showing. */
  hidden: string | null = null;

  /** While going back: whether this hide left a record of what it removed. */
  recorded: boolean = false;

  /**
   * Whether this hide is the script's current statement. A video a game hides
   * from its own code (`this.run ('hide video …')`) is never gone back over,
   * so that hide records nothing.
   */
  fromScript: boolean = false;

  constructor([hide, type, name, separator, ...classes]: string[]) {
    super();
    this.name = name;

    // `with` reads well before the classes; a class written without it counts too
    const words = typeof separator !== 'undefined' && separator !== 'with' ? [separator, ...classes] : classes;

    this.classes = words.filter((word) => typeof word === 'string' && word !== '');
  }

  override async apply(): Promise<void> {
    const element = this.engine.element().find(`[data-video="${this.name}"]`);
    const videoElement = element.get(0) as HTMLVideoElement | undefined;

    // The statement of the video in the state, so going back shows that one
    // again, and only when there was one
    this.hidden = (this.engine.state('videos') as string[]).find((item) => {
      const [, , name] = item.split(' ');

      return name === this.name;
    }) ?? null;

    this.fromScript = (this.engine.label() as unknown[])[this.engine.state('step') as number] === this._statement;

    if (this.classes.length > 0) {
      element.addClass('animated');

      for (const newClass of this.classes) {
        element.addClass(newClass);
      }

      element.data('visibility', 'invisible');

      element.on('animationend', (e: Event) => {
        const target = e.target as HTMLVideoElement;

        if (target.dataset?.visibility === 'invisible') {
          // Cleanup video before removal
          Video.cleanupVideoElement(target);
          target.remove();
        }
      });
    } else {
      // Cleanup video before removal
      if (videoElement) {
        Video.cleanupVideoElement(videoElement);
      }

      element.remove();
    }

    // A video the player was waiting for no longer holds the game
    Video.blocking = Video.waitingVideoPlaying();
  }

  override async didApply(): Promise<ActionApplyResult> {
    if (this.fromScript) {
      (this.engine.history('hideVideo') as (string | null)[]).push(this.hidden);
    }

    let found = false;
    this.engine.state({
      videos: this.engine.state('videos').filter((item: string) => {
        if (!found) {
          const [, , name] = item.split(' ');

          if (name === this.name) {
            found = true;
            return false;
          }
        }

        return true;
      }),
    });
    return { advance: true };
  }

  /** Show a video again, after removing what's left of it (one still fading out). */
  async showAgain(statement: string): Promise<void> {
    this.engine.element().find(`[data-video="${this.name}"]`).each((element: HTMLElement) => {
      Video.cleanupVideoElement(element as HTMLVideoElement);
      element.remove();
    });

    const action = this.engine.prepareAction(statement, { cycle: 'Application' }) as ActionInstance | null;

    if (action !== null) {
      await action.willApply();
      await action.apply();
      await action.didApply({ updateHistory: false, updateState: true });
    }
  }

  override async revert(): Promise<void> {
    const hidden = this.engine.history('hideVideo') as (string | null)[];

    if (hidden.length > 0) {
      this.recorded = true;

      const statement = hidden[hidden.length - 1];

      // The video wasn't showing when this hide ran: nothing comes back
      if (statement === null) {
        return;
      }

      await this.showAgain(statement);
      return;
    }

    // A hide played before 2.9.0 (in a game loaded from an older save) left
    // no record: show the video's last statement again.
    const history = this.engine.history('video') as string[];

    for (let i = history.length - 1; i >= 0; i--) {
      const last = history[i];
      const [, , name] = last.split(' ');

      if (name === this.name) {
        await this.showAgain(last);
        return;
      }
    }
  }

  override async didRevert(): Promise<ActionRevertResult> {
    if (this.recorded) {
      (this.engine.history('hideVideo') as (string | null)[]).pop();
    }

    return { advance: true, step: true };
  }
}

export default HideVideo;
