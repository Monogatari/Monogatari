import type { DesktopBridge } from './DesktopBridge';
import type { StorageInterface } from './types/Monogatari';
export declare class FileSystemStorage implements StorageInterface {
    private bridge;
    private _config;
    private _callbacks;
    private _transformations;
    private _pendingRequests;
    private _upgradeCallbacks;
    private _openPromise;
    private _upgrading;
    /**
     * The browser storage the game falls back to when the desktop app doesn't
     * answer, so the game stays playable and keeps saving.
     */
    private _fallback;
    constructor(bridge: DesktopBridge);
    private sendRequest;
    /**
     * Run a request on the browser storage instead of the desktop app. The first
     * time, this explains why in an error dialog and in the console.
     */
    private sendToFallback;
    private applyGetTransformations;
    private applySetTransformations;
    get(key: string): Promise<unknown>;
    set(key: string, value: unknown): Promise<unknown>;
    update(key: string, value: unknown): Promise<unknown>;
    remove(key: string): Promise<void>;
    getAll(): Promise<Record<string, unknown>>;
    each(callback: (key: string, value: unknown) => unknown): Promise<unknown[]>;
    clear(): Promise<void>;
    key(index: number, _full?: boolean): Promise<string>;
    keys(_full?: boolean): Promise<string[]>;
    contains(key: string): Promise<void>;
    /**
     * Open the storage: the first time, run the upgrade() callbacks that take
     * the data from the version that wrote it to the game's Version. Every
     * other method opens the storage before it runs.
     */
    open(): Promise<this>;
    private runUpgrades;
    configuration(object?: Record<string, unknown> | null): Record<string, unknown> | undefined;
    rename(_name: string): Promise<void>;
    upgrade(oldVersion: string, newVersion: string, callback: (...args: unknown[]) => Promise<void>): Promise<this>;
    onCreate(callback: (key: string, value: unknown) => void): void;
    onUpdate(callback: (key: string, value: unknown) => void): void;
    onDelete(callback: (key: string, value: unknown) => void): void;
    addTransformation(transformation: {
        id: string;
        get?: ((key: string, value: unknown) => unknown) | null;
        set?: ((key: string, value: unknown) => unknown) | null;
    }): void;
    removeTransformation(id: string): void;
}
//# sourceMappingURL=FileSystemStorage.d.ts.map