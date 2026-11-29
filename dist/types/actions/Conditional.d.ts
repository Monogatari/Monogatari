import Action from '../lib/Action';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';
export declare class Conditional extends Action {
    static id: string;
    static blocking: boolean;
    static setup(): Promise<void>;
    static reset(): Promise<void>;
    static matchObject(statement: any): boolean;
    static shouldProceed(_options?: {
        userInitiated?: boolean;
        skip?: boolean;
        autoPlay?: boolean;
    }): Promise<void>;
    static willRollback(): Promise<void>;
    static afterRevert(): Promise<void>;
    static beforeRun(): Promise<void>;
    statement: any;
    branch: string;
    result: {
        advance: boolean;
        step: boolean;
    };
    constructor(statement: any);
    /**
     * The statement a branch runs. A branch the Conditional doesn't have (no
     * `False` when the Condition returned false, for example) goes on to the
     * next statement, as a `'next'` branch would.
     */
    branchStatement(branch: string): unknown;
    /**
     * Call the Condition and find the name of the branch it picked. Since the
     * function might use a Promise.reject () to return as false, a failure picks
     * the False branch.
     */
    pickBranch(): Promise<string>;
    apply(): Promise<void>;
    didApply({ updateHistory }?: {
        updateHistory?: boolean | undefined;
    }): Promise<ActionApplyResult>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Conditional;
//# sourceMappingURL=Conditional.d.ts.map