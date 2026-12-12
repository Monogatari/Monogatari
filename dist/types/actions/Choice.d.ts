import Action from '../lib/Action';
import { ActionApplyResult, ActionRevertResult, ChoiceOutcomeItem } from '../lib/types';
interface ChoiceOption {
    Text: string;
    Do?: unknown;
    Condition?: unknown;
    Clickable?: unknown;
    Class?: string;
    onChosen?: () => unknown;
    onRevert?: () => unknown;
    [key: string]: unknown;
}
export declare class Choice extends Action {
    static id: string;
    static blocking: boolean;
    /**
     * How many menus have been shown. A pick holds the game (`blocking`) while
     * its `Do` runs, and lets go only if that `Do` didn't go on to show another
     * menu, which holds the game in turn.
     */
    static shown: number;
    static setup(): Promise<void>;
    static bind(): Promise<void>;
    static reset(): Promise<void>;
    static beforeRun(): Promise<void>;
    static afterRevert(): Promise<void>;
    static shouldProceed(_options?: {
        userInitiated?: boolean;
        skip?: boolean;
        autoPlay?: boolean;
    }): Promise<void>;
    static willRollback(): Promise<void>;
    static matchObject(statement: any): boolean;
    statement: any;
    result: ActionApplyResult;
    skipped: boolean;
    outcome: ChoiceOutcomeItem | null;
    constructor(statement: any);
    /**
     * The options of this choice, keyed by their name, without its settings.
     */
    options(): Record<string, ChoiceOption>;
    /**
     * Whether the game is showing the `Do` of an option of this choice, picked
     * at the step the game is on now.
     */
    answeredHere(): ChoiceOutcomeItem | null;
    /**
     * What happened the last time the game went through a choice, which is
     * this one when it's being reverted. Saves made before Monogatari 2.9.0
     * only recorded the option picked.
     */
    lastOutcome(): ChoiceOutcomeItem | null;
    apply({ updateLog, showDialog }?: {
        updateLog?: boolean | undefined;
        showDialog?: boolean | undefined;
    }): Promise<void>;
    didApply({ updateHistory }?: {
        updateHistory?: boolean | undefined;
    }): Promise<ActionApplyResult>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    /**
     * Put back the NVL page the menu was shown on, and the NVL history as it
     * was then. Returns whether there was a page to put back.
     */
    restorePage(outcome: ChoiceOutcomeItem): boolean;
    didRevert(): Promise<ActionRevertResult>;
}
export default Choice;
//# sourceMappingURL=Choice.d.ts.map