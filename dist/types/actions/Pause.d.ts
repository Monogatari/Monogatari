import { ActionApplyResult, ActionRevertResult, MediaChangeItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
import type AudioPlayer from './../lib/AudioPlayer';
export declare class Pause extends Action {
    static id: string;
    static matchString([action]: string[]): boolean;
    type: MediaType;
    media: string;
    player: any;
    /** The names of the tracks this statement paused. */
    pausedKeys: string[];
    /** While going back: the record of what the statement paused, if it left one. */
    change: MediaChangeItem | null;
    constructor([pause, type, media]: string[]);
    /** The players the statement is about: every track of its kind, or the one it names. */
    players(): AudioPlayer[];
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Pause;
//# sourceMappingURL=Pause.d.ts.map