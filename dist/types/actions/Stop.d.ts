import { ActionApplyResult, ActionRevertResult, MediaChangeItem, MediaStateItem, MediaType } from '../lib/types';
import Action from './../lib/Action';
export declare class Stop extends Action {
    static id: string;
    static matchString([action]: string[]): boolean;
    type: MediaType;
    media: string | undefined;
    props: string[];
    player: any;
    /** While going back: the record of what a named stop removed, if it left one. */
    change: MediaChangeItem | null;
    constructor([action, type, media, ...props]: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    /** Play the tracks a stop removed again, as they were: playing or paused. */
    restore(items: MediaStateItem[]): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Stop;
//# sourceMappingURL=Stop.d.ts.map