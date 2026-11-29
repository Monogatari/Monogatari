import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
export declare class Notify extends Action {
    static id: string;
    static blocking: boolean;
    static _configuration: {
        notifications: Record<string, any>;
    };
    static shouldProceed(): Promise<void>;
    static willRollback(): Promise<void>;
    static matchString([show, type]: string[]): boolean;
    static notifications(object?: Record<string, any> | string | null): any;
    name: string;
    hasPermission: boolean;
    notification: any;
    time: number | undefined;
    invalidTime: string | undefined;
    constructor([show, type, name, time]: string[]);
    willApply(): Promise<void>;
    apply(): Promise<void>;
    /**
     * Ask the player for the permission to show notifications. Older browsers
     * answer through a callback and newer ones through a promise, so both are
     * listened to and the first answer wins.
     */
    requestPermission(): Promise<NotificationPermission>;
    /**
     * Show the notification, and close it after the statement's time if it
     * had one. Some browsers have the API but refuse to create notifications
     * from a page (Chrome on Android): the game goes on without it.
     */
    showNotification(): void;
    didApply(): Promise<ActionApplyResult>;
    didRevert(): Promise<ActionRevertResult>;
}
export default Notify;
//# sourceMappingURL=Notify.d.ts.map