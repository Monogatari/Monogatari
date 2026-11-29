import Action from '../lib/Action';
import { ActionApplyResult, ActionRevertResult } from '../lib/types';
/**
 * Read the name, mode and classes of a `show canvas` statement, given as its
 * words. The mode may be left out before `with`: `show canvas stars with
 * fadeIn` is shown as `displayable`.
 */
export declare const parseCanvasStatement: ([show, canvas, name, ...rest]: string[]) => {
    name: string;
    mode: string;
    classes: string[];
};
export declare class Canvas extends Action {
    static id: string;
    static _configuration: any;
    static configuration(object?: any): any;
    static shouldProceed(): Promise<void>;
    /**
     * A modal or immersive canvas is the statement the game waits on, so going
     * back from it takes it off: its `stop` runs, and it leaves the state and
     * the history. Proceeding again shows it anew.
     */
    static willRollback(): Promise<void>;
    /**
     * Remove the most recent `show canvas` of this name and mode from the
     * state and the history.
     */
    static forget(name: string, mode: string): void;
    static onLoad(): Promise<void>;
    static setup(): Promise<void>;
    static bind(): Promise<void>;
    static reset(): Promise<void>;
    static matchString([show, type]: string[]): boolean;
    static objects(object?: any): any;
    mode: string;
    name: string;
    classes: string[];
    object: any;
    element: any;
    containerSelector: string;
    /**
     * Creates an instance of a Canvas Action
     *
     * @param {string[]} parameters - List of parameters received from the script statement.
     * @param {string} parameters.action - In this case, action will always be 'canvas'
     * @param {string} [parameters.mode='displayable'] - Mode in which the canvas element will be shown (displayable, background, immersive)
     * @param {string} parameters.mode
     */
    constructor(statement: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply({ updateHistory, updateState }?: {
        updateHistory?: boolean | undefined;
        updateState?: boolean | undefined;
    }): Promise<ActionApplyResult>;
    willRevert(): Promise<void>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Canvas;
//# sourceMappingURL=Canvas.d.ts.map