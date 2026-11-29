import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class HideCharacter extends Action {
    static id: string;
    static matchString([hide, type, identifier]: string[]): boolean;
    asset: string;
    element: any;
    classes: string[];
    position: string | undefined;
    constructor([hide, type, asset, ...classes]: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply(): Promise<ActionApplyResult>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default HideCharacter;
//# sourceMappingURL=HideCharacter.d.ts.map