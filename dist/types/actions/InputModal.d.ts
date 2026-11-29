import { ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class InputModal extends Action {
    static id: string;
    static blocking: boolean;
    static setup(): Promise<void>;
    static reset(): Promise<void>;
    static afterRevert(): Promise<void>;
    static shouldProceed(_options?: {
        userInitiated?: boolean;
        skip?: boolean;
        autoPlay?: boolean;
    }): Promise<void>;
    static willRollback(): Promise<void>;
    static matchObject({ Input }: any): boolean;
    statement: any;
    constructor({ Input }: any);
    /**
     * Run the game's Validation function and pass on what it returned. A
     * result that is neither true, false nor a Promise refuses the value
     * without telling the player why, so the developer gets a dialog.
     */
    validate(value: unknown): unknown;
    apply(): Promise<void>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default InputModal;
//# sourceMappingURL=InputModal.d.ts.map