import AudioPlayer from './AudioPlayer';
import type { AudioPlayerOptions } from './types';

/** How often a fade changes the element's volume, in milliseconds. */
const FADE_STEP = 50;

/**
 * How long load() waits for the element to read the track's length before it
 * lets the track try to play anyway, in milliseconds. A missing file fires the
 * element's error event long before.
 */
const LOAD_TIMEOUT = 10000;

/** Effects are only mentioned once in the console, however many tracks name them. */
let effectsWarningShown = false;

/** The volume an element accepts: 0 to 1. */
const clampVolume = (value: number): number => {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.min(1, Math.max(0, value));
};

/**
 * Plays a track through an `<audio>` element instead of the Web Audio API.
 *
 * The Play action uses it when a browser opened the game from a file
 * (`file://`), or refused to let the page read the track (another site that
 * doesn't allow it): the track can't be decoded for the Web Audio API, but an
 * `<audio>` element can still play it. Volume, looping, fades, pausing,
 * resuming, stopping and `onended` behave as they do on an AudioPlayer. The
 * effects don't: they need the decoded data, so a track that names some plays
 * without them, and the console says so once.
 *
 * It's an AudioPlayer, so the engine treats both alike.
 */
class ElementAudioPlayer extends AudioPlayer {
  private readonly element: HTMLAudioElement;
  private elementVolume: number;
  private elementTargetVolume: number;
  private elementPlaying: boolean = false;
  private elementPaused: boolean;
  private elementDestroyed: boolean = false;
  private elementFade: { timer: ReturnType<typeof setInterval>; settle: () => void } | null = null;
  private elementFadeToken: number = 0;
  private elementStartAttempt: number = 0;
  private elementAutoplayRetry: (() => void) | null = null;

  /**
   * A player for the track at `source`, once the element knows how long the
   * track is. Rejects when the element can't load it (a missing file, a format
   * the browser can't play), so the Play action can say which.
   */
  static async load(audioContext: AudioContext, source: string, options: AudioPlayerOptions = {}): Promise<ElementAudioPlayer> {
    const player = new ElementAudioPlayer(audioContext, source, options);

    await player.loaded();

    return player;
  }

  /**
   * @param audioContext - The game's audio context. The element doesn't play
   *   through it; it's kept so the player stays an AudioPlayer.
   * @param source - The address of the track.
   * @param options - As for AudioPlayer: `effects` (not applied), `loop`,
   *   `volume` (0 to 1) and `paused`.
   */
  constructor(audioContext: AudioContext, source: string, options: AudioPlayerOptions = {}) {
    super(audioContext, audioContext.createBuffer(1, 1, audioContext.sampleRate || 44100), { ...options, outputNode: null });

    const { effects = {}, loop = false, paused = false, volume = 1 } = options;

    this.elementVolume = volume;
    this.elementTargetVolume = volume;
    this.elementPaused = paused;

    this.element = new Audio();
    this.element.preload = 'auto';
    this.element.loop = loop;
    this.element.volume = clampVolume(volume);
    this.element.addEventListener('ended', this.handleEnded);
    this.element.src = source;

    if (Object.keys(effects).length > 0 && !effectsWarningShown) {
      effectsWarningShown = true;
      console.warn('Audio effects need the game to be served (from a web host or a local server): opened from a file, a track plays without them.');
    }
  }

  /** Resolves once the element knows the track's length; rejects when it can't load it. */
  private loaded(): Promise<void> {
    if (this.element.readyState >= 1) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      const finish = (): void => {
        clearTimeout(timer);
        this.element.removeEventListener('loadedmetadata', onLoaded);
        this.element.removeEventListener('error', onError);
      };

      const onLoaded = (): void => {
        finish();
        resolve();
      };

      const onError = (): void => {
        finish();
        reject(new Error(`The audio element could not load the file (media error ${this.element.error?.code ?? 'unknown'}).`));
      };

      const timer = setTimeout(onLoaded, LOAD_TIMEOUT);

      this.element.addEventListener('loadedmetadata', onLoaded);
      this.element.addEventListener('error', onError);
    });
  }

  /** The track played to its end: not called while it loops. */
  private readonly handleEnded = (): void => {
    if (this.element.loop) {
      return;
    }

    this.elementPlaying = false;
    this.elementPaused = false;

    if (typeof this.onended === 'function') {
      this.onended();
    }
  };

  override async play(): Promise<void> {
    if (this.elementPlaying || this.elementDestroyed) {
      return;
    }

    this.disarmAutoplayRetry();

    const attempt = ++this.elementStartAttempt;

    try {
      await this.element.play();
    } catch (error) {
      if (this.elementDestroyed || attempt !== this.elementStartAttempt) {
        return;
      }

      // The browser holds sound until the player interacts with the page:
      // start on their next tap or click.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        this.armAutoplayRetry();
        return;
      }

      throw error;
    }

    // pause(), stop() or destroy() came while the element was starting
    if (this.elementDestroyed || attempt !== this.elementStartAttempt) {
      this.element.pause();
      return;
    }

    this.elementPlaying = true;
    this.elementPaused = false;
  }

  private armAutoplayRetry(): void {
    if (this.elementAutoplayRetry !== null) {
      return;
    }

    const retry = (): void => {
      this.elementAutoplayRetry = null;

      if (this.elementDestroyed) {
        return;
      }

      this.play().catch((error: unknown) => {
        console.error('Error during playback:', error);
      });
    };

    this.elementAutoplayRetry = retry;
    document.addEventListener('pointerdown', retry, { once: true });
    AudioPlayer.onAutoplayBlocked?.();
  }

  private disarmAutoplayRetry(): void {
    if (this.elementAutoplayRetry === null) {
      return;
    }

    document.removeEventListener('pointerdown', this.elementAutoplayRetry);
    this.elementAutoplayRetry = null;
  }

  override pause(): void {
    const pendingStart = this.elementAutoplayRetry !== null;

    this.elementStartAttempt++;
    this.disarmAutoplayRetry();

    if (!this.elementPlaying) {
      if (pendingStart) {
        this.elementPaused = true;
      }

      return;
    }

    this.element.pause();
    this.elementPlaying = false;
    this.elementPaused = true;
  }

  override stop(): void {
    this.elementStartAttempt++;
    this.disarmAutoplayRetry();
    this.cancelFade();
    this.element.pause();

    try {
      this.element.currentTime = 0;
    } catch {
      // An element with no data yet can't seek; it starts at 0 anyway
    }

    this.elementPlaying = false;
    this.elementPaused = false;
  }

  override get volume(): number {
    return this.elementVolume;
  }

  override set volume(value: number) {
    this.cancelFade();
    this.elementVolume = value;
    this.elementTargetVolume = value;
    this.element.volume = clampVolume(value);
  }

  override get loop(): boolean {
    return this.element.loop;
  }

  override set loop(value: boolean) {
    this.element.loop = value;
  }

  override get isPlaying(): boolean {
    return this.elementPlaying;
  }

  override get isPaused(): boolean {
    return this.elementPaused;
  }

  override get paused(): boolean {
    return this.elementPaused;
  }

  override get ended(): boolean {
    return !this.elementPlaying && !this.elementPaused;
  }

  override get hasEnded(): boolean {
    return this.ended;
  }

  override get duration(): number {
    return Number.isFinite(this.element.duration) ? this.element.duration : 0;
  }

  override get currentTime(): number {
    if (!this.elementPlaying && !this.elementPaused) {
      return 0;
    }

    return this.element.currentTime;
  }

  /** Seek: a track that was playing goes on from there, any other one is paused there. */
  override set currentTime(value: number) {
    if (value < 0 || (this.duration > 0 && value > this.duration)) {
      return;
    }

    this.element.currentTime = value;

    if (!this.elementPlaying) {
      this.elementPaused = true;
    }
  }

  /** Step the element's volume from `from` to `to` over `duration` seconds. */
  private rampVolume(from: number, to: number, duration: number): Promise<void> {
    this.settleFade();

    const startedAt = Date.now();
    const length = Math.max(0, duration * 1000);

    this.element.volume = clampVolume(from);

    return new Promise<void>((resolve) => {
      this.elementFade = {
        timer: setInterval(() => {
          const progress = length === 0 ? 1 : Math.min(1, (Date.now() - startedAt) / length);

          this.element.volume = clampVolume(from + (to - from) * progress);

          if (progress >= 1) {
            this.settleFade();
          }
        }, FADE_STEP),
        settle: resolve,
      };
    });
  }

  /** End the running fade's steps now and settle its promise. */
  private settleFade(): void {
    const fade = this.elementFade;

    if (fade === null) {
      return;
    }

    this.elementFade = null;
    clearInterval(fade.timer);
    fade.settle();
  }

  /** Call off the running fade: a newer fade or a volume change took over. */
  private cancelFade(): void {
    this.elementFadeToken++;
    this.settleFade();
  }

  override async fadeIn(duration: number, targetVolume?: number): Promise<void> {
    if (!this.elementPlaying) {
      return;
    }

    const target = targetVolume ?? this.elementTargetVolume;
    const token = ++this.elementFadeToken;

    this.elementTargetVolume = target;

    await this.rampVolume(0, target, duration);

    if (token === this.elementFadeToken) {
      this.elementVolume = target;
    }
  }

  override async fadeOut(duration: number, stopAfterFade: boolean = false): Promise<void> {
    if (!this.elementPlaying) {
      return;
    }

    const token = ++this.elementFadeToken;

    this.elementTargetVolume = this.elementVolume;

    await this.rampVolume(this.elementVolume, 0, duration);

    if (token !== this.elementFadeToken) {
      return;
    }

    this.elementVolume = 0;

    if (stopAfterFade) {
      this.stop();
    }
  }

  /** Stop for good and let the element go. */
  override destroy(): void {
    this.elementDestroyed = true;
    this.stop();
    this.element.removeEventListener('ended', this.handleEnded);
    this.element.removeAttribute('src');
    this.element.load();
    this.onended = null;
    super.destroy();
  }
}

export default ElementAudioPlayer;
export { ElementAudioPlayer };
