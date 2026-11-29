import { ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class Jump extends Action {
    static id: string;
    /**
     * The jumps since the game last proceeded or rolled back.
     */
    static jumpsWithoutPlayer: number;
    static setup(): Promise<void>;
    static bind(selector: string): Promise<void>;
    static matchString([action]: string[]): boolean;
    static willProceed(): Promise<void>;
    static willRollback(): Promise<void>;
    static onStart(): Promise<void>;
    static onLoad(): Promise<void>;
    static reset(): Promise<void>;
    label: string;
    constructor([action, label]: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Jump;
//# sourceMappingURL=Jump.d.ts.map