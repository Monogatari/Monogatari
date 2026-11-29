import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class HideParticles extends Action {
    static id: string;
    static matchString([hide, type]: string[]): boolean;
    constructor([hide, type]: string[]);
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    /**
     * Show a particle system again from its statement, without adding it to
     * the history.
     */
    restore(statement: string): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default HideParticles;
//# sourceMappingURL=HideParticles.d.ts.map