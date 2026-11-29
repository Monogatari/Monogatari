import { ActionApplyResult, ActionRevertResult, MediaChangeItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
import AudioPlayer from './../lib/AudioPlayer';
/** The kinds of audio a play, pause or stop statement can be about. */
export declare const MEDIA_TYPES: MediaType[];
/** The seconds a `fade` word gives, or 0 when its value is missing or isn't a number. */
export declare const fadeSeconds: (value: string | undefined) => number;
/** The name of the track a `play <kind> <name> …` statement is about, or undefined for a plain `play <kind>`. */
export declare const mediaKeyOf: (statement: string) => string | undefined;
export declare class Play extends Action {
    static id: string;
    static shouldProceed(context?: any): Promise<void>;
    static willProceed(): Promise<void>;
    static willRollback(): Promise<void>;
    static setup(): Promise<void>;
    static init(selector: string): Promise<void>;
    static bind(selector: string): Promise<void>;
    static onLoad(): Promise<void>;
    static reset(): Promise<void>;
    static matchString([action]: string[]): boolean;
    static shutUp(): void;
    /** What the words after a track's name say about its `loop` and its volume. */
    static optionsOf(props: string[]): {
        loop: boolean;
        volumePercentage: number;
    };
    type: MediaType;
    directory: string;
    mediaKey: string | undefined;
    props: string[];
    mediaVolume: number;
    media: string;
    player: any;
    /** The statement couldn't play (an unknown kind, or a file that didn't load): it changes nothing. */
    failed: boolean;
    /** The statement named a track that was already there, which goes on instead of starting over. */
    replacing: boolean;
    /** A new track was created paused, as a load restores a paused one. */
    startedPaused: boolean;
    /** A plain `play <kind>`: the names of the paused tracks it resumed. */
    resumedKeys: string[];
    /** While going back: the record of what the statement changed, if it left one. */
    change: MediaChangeItem | null;
    constructor([action, type, media, ...props]: string[]);
    /** The address of the track's file. */
    mediaUrl(): string;
    createAudioPlayer(paused?: boolean, volume?: number): Promise<AudioPlayer>;
    parseEffects(): Record<string, any>;
    /** Whether the statement has words that change how a track plays: anything but `with` and `fade <seconds>`. */
    changesTrack(): boolean;
    /** Play a track (or resume it), then fade it in when the statement says `fade`. */
    start(player: AudioPlayer, fade: number | null): Promise<void>;
    /** When the track ends on its own, the game forgets it. */
    watchEnd(player: AudioPlayer): void;
    /** Tell the developer which track didn't load and why, and let the game go on. */
    reportUnloadable(error: unknown): void;
    willApply(): Promise<void>;
    apply({ paused }?: {
        paused?: boolean | undefined;
    }): Promise<void>;
    didApply({ updateHistory, updateState }?: {
        updateHistory?: boolean | undefined;
        updateState?: boolean | undefined;
    }): Promise<ActionApplyResult>;
    /** The record this statement left in the `mediaChanges` history, if it's the latest one. */
    lastChange(): MediaChangeItem | null;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Play;
//# sourceMappingURL=Play.d.ts.map