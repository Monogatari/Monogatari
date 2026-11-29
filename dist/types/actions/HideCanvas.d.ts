import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class HideCanvas extends Action {
    static id: string;
    static matchString([hide, type]: string[]): boolean;
    name: string;
    object: any;
    element: any;
    classes: string[];
    hidden: string | null;
    recorded: boolean;
    fromScript: boolean;
    constructor([hide, canvas, name, ...rest]: string[]);
    /**
     * The last `show canvas` statement that showed this object.
     */
    lastShown(): string | null;
    /**
     * Show a canvas again, the way its `show canvas` statement showed it.
     */
    showAgain(statement: string): Promise<void>;
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default HideCanvas;
//# sourceMappingURL=HideCanvas.d.ts.map