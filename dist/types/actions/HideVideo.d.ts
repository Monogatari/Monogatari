import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class HideVideo extends Action {
    static id: string;
    static matchString([hide, type]: string[]): boolean;
    name: string;
    classes: string[];
    /** The statement of the video this hide removed, or null when that video wasn't showing. */
    hidden: string | null;
    /** While going back: whether this hide left a record of what it removed. */
    recorded: boolean;
    /**
     * Whether this hide is the script's current statement. A video a game hides
     * from its own code (`this.run ('hide video …')`) is never gone back over,
     * so that hide records nothing.
     */
    fromScript: boolean;
    constructor([hide, type, name, separator, ...classes]: string[]);
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    /** Show a video again, after removing what's left of it (one still fading out). */
    showAgain(statement: string): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default HideVideo;
//# sourceMappingURL=HideVideo.d.ts.map