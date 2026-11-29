import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class ReversibleFunction extends Action {
    static id: string;
    static matchObject({ Function: fn }: any): boolean;
    statement: any;
    shouldContinue: boolean;
    revertFunction: unknown;
    constructor({ Function: fn }: any);
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default ReversibleFunction;
//# sourceMappingURL=Function.d.ts.map