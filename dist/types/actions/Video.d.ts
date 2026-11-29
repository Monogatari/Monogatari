import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class Video extends Action {
    static id: string;
    static blocking: boolean;
    static _configuration: {
        objects: Record<string, any>;
        modes: string[];
    };
    /**
     * The name, mode and other words of a show video statement. The mode is the
     * word right after the name; when the statement goes straight on with
     * `with`, `close`, `loop` or `controls`, the mode was left out and is
     * `modal`.
     */
    static parse([show, type, name, mode, ...props]: string[]): {
        name: string;
        mode: string;
        props: string[];
    };
    /** Whether a statement in the state or the history shows this video in this mode. */
    static describes(statement: unknown, name: string, mode: string): boolean;
    /** Forget the latest state item showing this video in this mode. */
    static removeFromState(name: string, mode: string): void;
    /** Whether a video the player has to wait for is still playing. */
    static waitingVideoPlaying(): boolean;
    /** Remove a video's element, leaving full screen first when it's there. */
    static removeElement(element: HTMLVideoElement): Promise<void>;
    /**
     * Properly cleanup a video element to prevent memory leaks
     */
    static cleanupVideoElement(element: HTMLVideoElement): void;
    static shouldProceed(): Promise<void>;
    /**
     * A video the player waited for, which ended without `close`, stays on its
     * last frame until the player moves on: then it goes.
     */
    static willProceed(): Promise<void>;
    /**
     * An immersive or full screen video is the statement the player is on, so
     * going back doesn't revert it: it goes away here, and the game goes back
     * to the line before it.
     */
    static willRollback(): Promise<void>;
    static onLoad(): Promise<void>;
    static setup(): Promise<void>;
    static reset(): Promise<void>;
    static matchString([show, type]: string[]): boolean;
    /**
     * Creates an instance of a Video Action
     *
     * @param {string[]} parameters - List of parameters received from the script statement.
     * @param {string} parameters.action - In this case, action will always be 'video'
     * @param {string} [parameters.mode='modal'] - Mode in which the video element will be shown (modal, displayable, background, immersive, full-screen)
     * @param {string} parameters.name
     * @param {string} parameters.props
     */
    mode: string;
    name: string;
    props: string[];
    src: string | undefined;
    classes: string[];
    constructor(statement: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    didApply({ updateHistory, updateState }?: {
        updateHistory?: boolean | undefined;
        updateState?: boolean | undefined;
    }): Promise<ActionApplyResult>;
    revert(): Promise<void>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Video;
//# sourceMappingURL=Video.d.ts.map