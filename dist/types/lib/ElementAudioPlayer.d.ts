import AudioPlayer from './AudioPlayer';
import type { AudioPlayerOptions } from './types';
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
declare class ElementAudioPlayer extends AudioPlayer {
    private readonly element;
    private elementVolume;
    private elementTargetVolume;
    private elementPlaying;
    private elementPaused;
    private elementDestroyed;
    private elementFade;
    private elementFadeToken;
    private elementStartAttempt;
    private elementAutoplayRetry;
    /**
     * A player for the track at `source`, once the element knows how long the
     * track is. Rejects when the element can't load it (a missing file, a format
     * the browser can't play), so the Play action can say which.
     */
    static load(audioContext: AudioContext, source: string, options?: AudioPlayerOptions): Promise<ElementAudioPlayer>;
    /**
     * @param audioContext - The game's audio context. The element doesn't play
     *   through it; it's kept so the player stays an AudioPlayer.
     * @param source - The address of the track.
     * @param options - As for AudioPlayer: `effects` (not applied), `loop`,
     *   `volume` (0 to 1) and `paused`.
     */
    constructor(audioContext: AudioContext, source: string, options?: AudioPlayerOptions);
    /** Resolves once the element knows the track's length; rejects when it can't load it. */
    private loaded;
    /** The track played to its end: not called while it loops. */
    private readonly handleEnded;
    play(): Promise<void>;
    private armAutoplayRetry;
    private disarmAutoplayRetry;
    pause(): void;
    stop(): void;
    get volume(): number;
    set volume(value: number);
    get loop(): boolean;
    set loop(value: boolean);
    get isPlaying(): boolean;
    get isPaused(): boolean;
    get paused(): boolean;
    get ended(): boolean;
    get hasEnded(): boolean;
    get duration(): number;
    get currentTime(): number;
    /** Seek: a track that was playing goes on from there, any other one is paused there. */
    set currentTime(value: number);
    /** Step the element's volume from `from` to `to` over `duration` seconds. */
    private rampVolume;
    /** End the running fade's steps now and settle its promise. */
    private settleFade;
    /** Call off the running fade: a newer fade or a volume change took over. */
    private cancelFade;
    fadeIn(duration: number, targetVolume?: number): Promise<void>;
    fadeOut(duration: number, stopAfterFade?: boolean): Promise<void>;
    /** Stop for good and let the element go. */
    destroy(): void;
}
export default ElementAudioPlayer;
export { ElementAudioPlayer };
//# sourceMappingURL=ElementAudioPlayer.d.ts.map