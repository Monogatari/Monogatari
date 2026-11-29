import type { DOM } from '@aegis-framework/artemis';
import type { VisualNovelEngine } from '../lib/types/Monogatari';
export declare const keyboardShortcut: (engine: VisualNovelEngine, shortcut: string | string[], callback: (this: VisualNovelEngine, event: KeyboardEvent, element: DOM) => void) => void;
export declare const registerListener: (engine: VisualNovelEngine, name: string, listener: {
    keys?: string | string[];
    callback: (this: VisualNovelEngine, event: Event, element: DOM) => unknown;
}, replace?: boolean) => void;
export declare const unregisterListener: (engine: VisualNovelEngine, name: string) => void;
export declare const runListener: (engine: VisualNovelEngine, name: string, event?: Event | null, element?: DOM | null) => Promise<void>;
//# sourceMappingURL=input.d.ts.map