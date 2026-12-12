import { $_, Text } from '@aegis-framework/artemis';
import type { DOM } from '@aegis-framework/artemis';

import { hideAllowPlayback, showAllowPlayback } from '../engine/ui';
import { ActionApplyResult, ActionInstance, ActionRevertResult, MediaChangeItem, MediaStateItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
import AudioPlayer from './../lib/AudioPlayer';
import ElementAudioPlayer from './../lib/ElementAudioPlayer';
import { FancyError } from './../lib/FancyError';
import { openedFromFile } from './../lib/opened-from-file';

/** The kinds of audio a play, pause or stop statement can be about. */
export const MEDIA_TYPES: MediaType[] = ['music', 'sound', 'voice'];

// What the player does that lets a browser play sound
const GESTURE_EVENTS = ['pointerdown', 'keydown', 'touchend'];

/** The seconds a `fade` word gives, or 0 when its value is missing or isn't a number. */
export const fadeSeconds = (value: string | undefined): number => {
  const match = typeof value === 'string' ? value.match(/\d*(\.\d*)?/) : null;
  const seconds = match ? parseFloat(match[0]) : 0;

  return Number.isFinite(seconds) ? seconds : 0;
};

/** The name of the track a `play <kind> <name> …` statement is about, or undefined for a plain `play <kind>`. */
export const mediaKeyOf = (statement: string): string | undefined => {
  const [, , media] = statement.split(' ');

  if (typeof media === 'undefined' || media === 'with') {
    return undefined;
  }

  return media;
};

export class Play extends Action {
  static override id = 'Play';

  static override async shouldProceed(context?: any): Promise<void> {
    if (typeof context !== 'object' || context === null) {
      return;
    }

    const { userInitiated, skip } = context;

    if (userInitiated === false && skip === false) {
      const voicePlayers = this.engine.mediaPlayers('voice') as (HTMLAudioElement | HTMLVideoElement | AudioPlayer)[];

      for (const player of voicePlayers) {
        if (!player.ended) {
          throw new Error('Voice player still playing.');
        }
      }
    }
  }

  static override async willProceed(): Promise<void> {
    Play.shutUp();
  }

  static override async willRollback(): Promise<void> {
    Play.shutUp();
  }

  static override async setup(): Promise<void> {
    if (!this.engine.audioContext) {
      this.engine.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    // The worklets the bitcrusher and autowah effects run on. A game opened
    // from a file plays its tracks through <audio> elements, without effects,
    // and the browser refuses the worklets there anyway.
    if (!openedFromFile()) {
      AudioPlayer.initialize(this.engine.audioContext).catch((error: any) => {
        console.warn('Failed to initialize AudioPlayer worklets:', error);
      });
    }

    // Show players the message to allow audio when browser is blocking
    // it without an interaction
    AudioPlayer.onAutoplayBlocked = () => {
      const engine = this.engine;

      showAllowPlayback(engine);

      const dismiss = (): void => {
        hideAllowPlayback(engine);

        for (const event of GESTURE_EVENTS) {
          document.removeEventListener(event, dismiss, true);
        }
      };

      for (const event of GESTURE_EVENTS) {
        document.addEventListener(event, dismiss, true);
      }
    };

    this.engine.history('music');
    this.engine.history('sound');
    this.engine.history('voice');
    this.engine.history('mediaChanges');
    this.engine.state({
      music: [],
      sound: [],
      voice: [],
    });
  }

  static override async init(selector: string): Promise<void> {
    const mediaPlayers = Object.keys(this.engine.mediaPlayers());

    // Set the volume of all the media components on the settings screen
    for (const mediaType of mediaPlayers) {
      const element = this.engine.element().find(`[data-target="${mediaType}"]`).get(0) as HTMLInputElement | undefined;

      if (element) {
        const volumeSettings = this.engine.preference('Volume') as Record<string, number>;
        let volume = volumeSettings[Text.capitalize(mediaType)];

        if (typeof volume === 'string') {
          volume = parseFloat(volume as unknown as string);
        }

        element.value = String(volume);
      }
    }
  }

  static override async bind(selector: string): Promise<void> {
    const engine = this.engine;

    engine.registerListener('set-volume', {
      callback: (event: Event, element: DOM) => {
        const target = element.data('target') as string;
        let value: string | number = element.value() as string;

        if (typeof value === 'string') {
          value = parseFloat(value);
        }

        if (target === 'video') {
          $_('[data-video]').each((el: any) => {
            (el as HTMLMediaElement).volume = value as number;
          });
        } else {
          const players = engine.mediaPlayers(target) as (HTMLAudioElement | AudioPlayer)[];

          // Music volume should also affect the main screen ambient music
          if (target === 'music') {
            const ambientPlayer = engine.ambientPlayer as (HTMLAudioElement & { gainNode?: GainNode }) | null;

            if (ambientPlayer && ambientPlayer.gainNode && engine.audioContext) {
              ambientPlayer.gainNode.gain.setValueAtTime(value as number, engine.audioContext.currentTime);
            } else if (ambientPlayer && ambientPlayer.volume !== undefined) {
              ambientPlayer.volume = value as number;
            }
          }

          for (const player of players) {
            // Handle both HTMLAudioElement and AudioPlayer
            const volumePercentage = player.dataset?.volumePercentage;

            if (volumePercentage && !isNaN(parseInt(volumePercentage))) {
              player.volume = (parseInt(volumePercentage) / 100) * (value as number);
            } else {
              player.volume = value as number;
            }
          }
        }

        const volumeSettings = engine.preference('Volume') as Record<string, number>;
        volumeSettings[Text.capitalize(target)] = value as number;
        engine.preferences(engine.preferences(), true);
      },
    });
  }

  static override async onLoad(): Promise<void> {
    const promises: Promise<unknown>[] = [];

    for (const mediaType of MEDIA_TYPES) {
      const state = this.engine.state(mediaType) as MediaStateItem[] | undefined;

      if (!Array.isArray(state) || state.length === 0) {
        continue;
      }

      // One track per name: a save made before 2.9.0 could hold a track
      // twice, and restoring both would leave a copy playing that nothing
      // can stop. The latest item is the one that counts.
      const tracks = new Map<string, MediaStateItem>();

      for (const item of state) {
        const key = mediaKeyOf(item.statement);

        if (typeof key === 'undefined') {
          continue;
        }

        tracks.delete(key);
        tracks.set(key, item);
      }

      const items = [...tracks.values()];

      if (items.length !== state.length) {
        this.engine.state({ [mediaType]: items });
      }

      for (const item of items) {
        const action = this.engine.prepareAction(item.statement, { cycle: 'Application' }) as Play | null;

        if (action === null) {
          continue;
        }

        promises.push((async () => {
          await action.willApply();
          await action.apply({ paused: item.paused });
          await action.didApply({ updateHistory: false, updateState: false });
        })());
      }
    }

    if (promises.length > 0) {
      await Promise.all(promises);
    }
  }

  static override async reset(): Promise<void> {
    const players = this.engine.mediaPlayers();

    // Stop and remove all the media players
    for (const playerType of Object.keys(players)) {
      this.engine.removeMediaPlayer(playerType);
    }

    this.engine.state({
      music: [],
      sound: [],
      voice: [],
    });
  }

  static override matchString([action]: string[]): boolean {
    return action === 'play';
  }

  // Stop the voice player
  static shutUp(): void {
    const players = this.engine.mediaPlayers('voice', true);

    for (const media of Object.keys(players)) {
      this.engine.removeMediaPlayer('voice', media);
    }

    this.engine.state({ voice: [] });
  }

  /** What the words after a track's name say about its `loop` and its volume. */
  static optionsOf(props: string[]): { loop: boolean; volumePercentage: number } {
    const volumePosition = props.indexOf('volume');
    const volumePercentage = volumePosition > -1 ? parseInt(props[volumePosition + 1]) / 100 : 1;

    return {
      loop: props.indexOf('loop') > -1,
      volumePercentage: Number.isFinite(volumePercentage) ? volumePercentage : 1,
    };
  }

  type: MediaType;
  directory: string;
  mediaKey: string | undefined;
  props: string[];
  mediaVolume: number;
  media: string;
  player: any;

  /** The statement couldn't play (an unknown kind, or a file that didn't load): it changes nothing. */
  failed: boolean = false;

  /** The statement named a track that was already there, which goes on instead of starting over. */
  replacing: boolean = false;

  /** A new track was created paused, as a load restores a paused one. */
  startedPaused: boolean = false;

  /** A plain `play <kind>`: the names of the paused tracks it resumed. */
  resumedKeys: string[] = [];

  /** While going back: the record of what the statement changed, if it left one. */
  change: MediaChangeItem | null = null;

  constructor([action, type, media, ...props]: string[]) {
    super();
    this.type = type as MediaType;
    this.media = '';

    if (this.type === 'music') {
      this.directory = this.type;
    } else {
      // Directories are always plural so we need to add an "s"
      this.directory = this.type + 's';
    }

    // `play music` and `play music with fade 2` name no track: they resume
    // the paused ones. `with` is a word of the statement, not a name.
    const named = typeof media !== 'undefined' && media !== 'with';

    this.mediaKey = named ? media : undefined;
    this.props = named || typeof media === 'undefined' ? props : [media, ...props];

    const volumeSettings = this.engine.preference('Volume') as Record<string, number>;

    this.mediaVolume = typeof type === 'string' ? volumeSettings[Text.capitalize(this.type)] : 1;

    if (!MEDIA_TYPES.includes(this.type)) {
      this.player = null;
      return;
    }

    if (named) {
      if (typeof this.engine.asset(this.directory, media) !== 'undefined') {
        this.media = this.engine.asset(this.directory, media) as string;
      } else {
        this.media = media;
      }

      const player = this.engine.mediaPlayer(this.type, media);

      // We'll create the player in the apply method since it's async
      this.player = typeof player === 'undefined' ? null : player;
    } else {
      this.player = this.engine.mediaPlayers(this.type);
    }
  }

  /** The address of the track's file. */
  mediaUrl(): string {
    const assetsPath = this.engine.setting('AssetsPath') as Record<string, string>;

    return `${assetsPath.root}/${assetsPath[this.directory]}/${this.media}`;
  }

  async createAudioPlayer(paused = false, volume = 1): Promise<AudioPlayer> {
    const audioContext = this.engine.audioContext!;
    const url = this.mediaUrl();

    const options = {
      effects: this.parseEffects(),
      paused: paused,
      volume: volume,
    };

    // Check if audio is already cached
    const cacheKey = `${this.directory}/${this.mediaKey}`;
    let audioBuffer = this.engine.audioBufferCache(cacheKey);

    // Opened from a file, the browser won't let the page read the track's
    // data, so it plays through an <audio> element instead: everything but
    // the effects works.
    if (!audioBuffer && openedFromFile()) {
      return ElementAudioPlayer.load(audioContext, url, options);
    }

    if (!audioBuffer) {
      let response: Response;

      try {
        response = await fetch(url);
      } catch {
        // The browser refused to let the page read the file (from another
        // site that doesn't allow it, for example). An <audio> element may
        // still play it, and says so if it can't.
        return ElementAudioPlayer.load(audioContext, url, options);
      }

      if (!response.ok) {
        throw new Error(`The server answered ${response.status} ${response.statusText}`.trim());
      }

      audioBuffer = await audioContext.decodeAudioData(await response.arrayBuffer());
    }

    const gainNode = audioContext.createGain();
    gainNode.connect(audioContext.destination);

    return new AudioPlayer(audioContext, audioBuffer, {
      outputNode: gainNode,
      ...options,
    });
  }

  parseEffects(): Record<string, any> {
    const availableEffects = AudioPlayer.effects();

    const effects: Record<string, any> = {};

    for (const config of availableEffects) {
      const index = this.props.indexOf(config.id);

      if (index === -1) {
        continue;
      }

      const params: Record<string, any> = {};

      // Parse parameters based on the effect's parameter list
      for (let i = 0; i < config.params.length; i++) {
        const paramName = config.params[i];
        const paramValue = this.props[index + 1 + i];

        if (paramValue !== undefined) {
          // Try to parse as number first, fallback to string
          const numValue = parseFloat(paramValue);
          params[paramName] = isNaN(numValue) ? paramValue : numValue;
        }
      }

      effects[config.id] = params;
    }

    return effects;
  }

  /** Whether the statement has words that change how a track plays: anything but `with` and `fade <seconds>`. */
  changesTrack(): boolean {
    const fadePosition = this.props.indexOf('fade');

    return this.props.some((word, index) => {
      return word !== 'with' && index !== fadePosition && (fadePosition === -1 || index !== fadePosition + 1);
    });
  }

  /** Play a track (or resume it), then fade it in when the statement says `fade`. */
  async start(player: AudioPlayer, fade: number | null): Promise<void> {
    await player.play();

    if (fade !== null) {
      // The fade goes on while the game does
      void player.fadeIn(fade, player.volume);
    }
  }

  /** When the track ends on its own, the game forgets it. */
  watchEnd(player: AudioPlayer): void {
    const type = this.type;
    const key = this.mediaKey;

    player.onended = () => {
      const remaining = (this.engine.state(type) as MediaStateItem[]).filter((item) => mediaKeyOf(item.statement) !== key);

      this.engine.state({ [type]: remaining });

      if (typeof key === 'string') {
        this.engine.removeMediaPlayer(type, key);
      }
    };
  }

  /** Tell the developer which track didn't load and why, and let the game go on. */
  reportUnloadable(error: unknown): void {
    const reason = error instanceof Error ? error.message : String(error);

    console.error(`The ${this.type} "${this.mediaKey}" could not be loaded from ${this.mediaUrl()}:`, error);

    FancyError.show('action:play:load_failed', {
      type: this.type,
      media: this.mediaKey,
      url: this.mediaUrl(),
      reason: reason,
      statement: `<code class='language-javascript'>"${this._statement}"</code>`,
      label: this.engine.state('label'),
      step: this.engine.state('step'),
    });
  }

  override async willApply(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      this.failed = true;

      console.error(`"${this._statement}": "${this.type}" isn't a kind of audio. Write music, sound or voice.`);

      FancyError.show('action:play:invalid_type', {
        type: this.type,
        validTypes: MEDIA_TYPES,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });

      return;
    }

    if (this.player || this.mediaKey) {
      return;
    }

    throw new Error('Media player was not defined.');
  }

  override async apply({ paused = false } = {}): Promise<void> {
    if (this.failed) {
      return;
    }

    // Check if the audio should have a fade time
    const fadePosition = this.props.indexOf('fade');
    const fade = fadePosition > -1 ? fadeSeconds(this.props[fadePosition + 1]) : null;
    const shouldLoop = this.props.indexOf('loop') > -1;
    const { volumePercentage } = Play.optionsOf(this.props);
    const volume = this.mediaVolume * volumePercentage;

    // `play music` with no name resumes the paused music
    if (typeof this.mediaKey === 'undefined') {
      const players = (Array.isArray(this.player) ? this.player : []) as AudioPlayer[];
      const promises: Promise<void>[] = [];

      this.resumedKeys = [];

      for (const player of players) {
        if (player.paused && !player.ended) {
          this.resumedKeys.push(player.dataset.key);
          promises.push(this.start(player, fade));
        }
      }

      await Promise.all(promises);
      return;
    }

    // Create player if it doesn't exist yet
    if (this.player === null) {
      try {
        this.player = await this.createAudioPlayer(paused, volume);
      } catch (error) {
        // A file that's missing or can't be decoded doesn't stop the story:
        // the developer sees why (with the debug module), the player goes on
        // without the track.
        this.failed = true;
        this.reportUnloadable(error);
        return;
      }

      this.engine.mediaPlayer(this.type, this.mediaKey, this.player);

      this.player.loop = shouldLoop;
      this.player.dataset.volumePercentage = (volumePercentage * 100).toString();
      this.startedPaused = paused === true;
      this.watchEnd(this.player);

      if (paused === true) {
        return;
      }

      await this.start(this.player, fade);
      return;
    }

    if (!(this.player instanceof AudioPlayer)) {
      throw new Error('An error occurred, you probably have a typo on the media you want to play.');
    }

    // A track by that name is already there: it goes on, it doesn't start
    // over. Its own words (loop, volume) change it; a statement with no
    // other words than `with` and `fade` only resumes it.
    this.replacing = true;

    if (this.changesTrack()) {
      this.player.loop = shouldLoop;
      this.player.volume = volume;
      this.player.dataset.volumePercentage = (volumePercentage * 100).toString();
    }

    this.watchEnd(this.player);

    if (!this.player.isPlaying) {
      await this.start(this.player, fade);
    }
  }

  override async didApply({ updateHistory = true, updateState = true } = {}): Promise<ActionApplyResult> {
    if (this.failed) {
      return { advance: true };
    }

    const statement = this._statement as string;
    const changes = this.engine.history('mediaChanges') as MediaChangeItem[];
    const currentState = this.engine.state(this.type) as MediaStateItem[];

    // A plain `play <kind>`: the tracks it resumed are playing again
    if (typeof this.mediaKey === 'undefined') {
      if (updateHistory === true) {
        changes.push({ type: this.type, resumed: [...this.resumedKeys] });
      }

      if (updateState === true) {
        const updatedState = currentState.map((item: MediaStateItem) => {
          const key = mediaKeyOf(item.statement);

          if (typeof key === 'string' && this.resumedKeys.includes(key)) {
            return { ...item, paused: false };
          }

          return item;
        });

        this.engine.state({ [this.type]: updatedState });
      }

      return { advance: true };
    }

    const key = this.mediaKey;

    // The game keeps one state item per track: a statement naming a track
    // that's already there takes its place, so a save restores it once.
    if (this.replacing) {
      const previous = currentState.find((item) => mediaKeyOf(item.statement) === key);

      if (updateHistory === true) {
        this.engine.history(this.type).push(statement);
        changes.push({ type: this.type, name: key, replaced: previous });
      }

      if (updateState === true) {
        const kept = this.changesTrack() || typeof previous === 'undefined' ? statement : previous.statement;
        const item: MediaStateItem = { statement: kept, paused: false };
        const others = currentState.filter((current) => mediaKeyOf(current.statement) !== key);
        const position = currentState.findIndex((current) => mediaKeyOf(current.statement) === key);

        if (position === -1) {
          others.push(item);
        } else {
          others.splice(Math.min(position, others.length), 0, item);
        }

        this.engine.state({ [this.type]: others });
      }

      return { advance: true };
    }

    if (updateHistory === true) {
      this.engine.history(this.type).push(statement);
    }

    if (updateState === true) {
      const newItem: MediaStateItem = { statement: statement, paused: this.startedPaused };
      this.engine.state({ [this.type]: [...currentState, newItem] });
    }

    return { advance: true };
  }

  /** The record this statement left in the `mediaChanges` history, if it's the latest one. */
  lastChange(): MediaChangeItem | null {
    const changes = this.engine.history('mediaChanges') as MediaChangeItem[];
    const last = changes[changes.length - 1];

    if (typeof last !== 'object' || last === null || last.type !== this.type) {
      return null;
    }

    if (typeof this.mediaKey === 'undefined') {
      return Array.isArray(last.resumed) ? last : null;
    }

    return last.name === this.mediaKey && 'replaced' in last ? last : null;
  }

  override async revert(): Promise<void> {
    if (!MEDIA_TYPES.includes(this.type)) {
      return;
    }

    this.change = this.lastChange();

    // A plain `play <kind>`: pause again the tracks it resumed
    if (typeof this.mediaKey === 'undefined') {
      if (this.change !== null) {
        for (const key of this.change.resumed ?? []) {
          const player = this.engine.mediaPlayer(this.type, key) as AudioPlayer | undefined;

          if (player && !player.paused && !player.ended) {
            player.pause();
          }
        }

        return;
      }

      // A resume played before 2.9.0 (in a game loaded from an older save)
      // left no record: pause every track of that kind.
      for (const player of (this.player ?? []) as AudioPlayer[]) {
        if (!player.paused && !player.ended) {
          player.pause();
        }
      }

      return;
    }

    // The statement played a track that was already there: the track goes
    // back to how it was before it.
    if (this.change !== null) {
      const player = this.engine.mediaPlayer(this.type, this.mediaKey) as AudioPlayer | undefined;
      const previous = this.change.replaced;

      if (player instanceof AudioPlayer && typeof previous !== 'undefined') {
        const { loop, volumePercentage } = Play.optionsOf(previous.statement.split(' ').slice(3));

        player.loop = loop;
        player.volume = this.mediaVolume * volumePercentage;
        player.dataset.volumePercentage = (volumePercentage * 100).toString();

        if (previous.paused && player.isPlaying) {
          player.pause();
        }
      }

      return;
    }

    this.engine.removeMediaPlayer(this.type, this.mediaKey);
  }

  override async didRevert(): Promise<ActionRevertResult> {
    if (!MEDIA_TYPES.includes(this.type)) {
      return { advance: true, step: true };
    }

    const currentState = this.engine.state(this.type) as MediaStateItem[];

    if (typeof this.mediaKey === 'undefined') {
      const resumed = this.change?.resumed;

      if (this.change !== null) {
        (this.engine.history('mediaChanges') as MediaChangeItem[]).pop();
      }

      const updatedState = currentState.map((item: MediaStateItem) => {
        const key = mediaKeyOf(item.statement);

        if (typeof resumed === 'undefined' || (typeof key === 'string' && resumed.includes(key))) {
          return { ...item, paused: true };
        }

        return item;
      });

      this.engine.state({ [this.type]: updatedState });

      return { advance: true, step: true };
    }

    const key = this.mediaKey;
    const history = this.engine.history(this.type) as unknown[];

    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i] === this._statement) {
        history.splice(i, 1);
        break;
      }
    }

    const others = currentState.filter((item: MediaStateItem) => mediaKeyOf(item.statement) !== key);

    if (this.change !== null) {
      (this.engine.history('mediaChanges') as MediaChangeItem[]).pop();

      const previous = this.change.replaced;
      const position = currentState.findIndex((item) => mediaKeyOf(item.statement) === key);

      if (typeof previous !== 'undefined') {
        others.splice(position === -1 ? others.length : Math.min(position, others.length), 0, previous);
      }
    }

    this.engine.state({ [this.type]: others });

    return { advance: true, step: true };
  }
}

export default Play;
