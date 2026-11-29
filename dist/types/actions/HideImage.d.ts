import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class HideImage extends Action {
    static id: string;
    static matchString([hide, type]: string[]): boolean;
    asset: string;
    element: any;
    classes: string[];
    position: string | undefined;
    /**
     * Whether going back used this statement's record in the `hideImage`
     * history, which didRevert() then takes off.
     */
    recorded: boolean;
    constructor([hide, type, asset, ...classes]: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply({ updateHistory }?: {
        updateHistory?: boolean;
        updateState?: boolean;
    }): Promise<ActionApplyResult>;
    /**
     * Show a copy of the image again from its `show image` statement, without
     * adding it to the image history again.
     */
    showAgain(statement: string): Promise<void>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default HideImage;
//# sourceMappingURL=HideImage.d.ts.map