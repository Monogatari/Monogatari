import type { HistoryMap, StateMap } from '../lib/types';
import type { VisualNovelEngine } from '../lib/types/Monogatari';
type UpgradeCallbacks = {
    storage?: (oldData: unknown) => unknown;
    replaceStorage?: boolean;
};
/**
 * Get all the relevant information of the game state.
 * Named `gameObject` to avoid collision with JS `Object`.
 *
 * @returns An object containing the current histories, state and storage variables.
 */
export declare const gameObject: (engine: VisualNovelEngine) => {
    history: HistoryMap;
    state: StateMap;
    storage: unknown;
};
export declare const saveTo: (engine: VisualNovelEngine, prefix?: string, id?: number | null, name?: string | null) => Promise<unknown>;
/**
 * The autosave slot to write next: the first empty one, or else the one that
 * was written longest ago. It's read from the storage each time, so the slots
 * go round in turn across visits, and a slot the player deleted is used first.
 */
export declare const nextAutoSaveSlot: (engine: VisualNovelEngine) => Promise<number>;
/**
 * Save to the next autosave slot, when the player is in a game. The engine
 * calls it every `AutoSave` minutes.
 */
export declare const autoSave: (engine: VisualNovelEngine) => Promise<void>;
export declare const resetGame: (engine: VisualNovelEngine) => Promise<unknown[]>;
/**
 * Register a function that converts the game's stored data when its Version
 * changes. It runs when the storage space opens, as monogatari.init () starts
 * the game, so it can be registered in any of the game's files before that.
 */
export declare const upgrade: (engine: VisualNovelEngine, oldVersion: string, newVersion: string, callbacks: UpgradeCallbacks) => void;
/**
 * The name of the game's storage space, made from its Name setting. Artemis
 * Text.friendly () keeps only Latin letters, digits, '_' and '-', so a name
 * written in another script ('物語') would give an empty name: IndexedDB can't
 * open a database without one, and LocalStorage keys would have no prefix. Such
 * a name keeps its own letters instead, and a name made only of symbols is
 * named after their code points. Names with Latin letters are unchanged.
 */
export declare const storageName: (engine: VisualNovelEngine) => string;
export declare const setupStorage: (engine: VisualNovelEngine) => void;
/**
 * Open the storage space before the game reads the player's preferences, and
 * deal with what would keep it from opening. When a released game's settings
 * changed in a way the stored data can't follow (a lower Version, another
 * Store), it goes on with the data the players already have and tells the
 * developer what to change back.
 */
export declare const openStorage: (engine: VisualNovelEngine) => Promise<void>;
/**
 * Load a slot from the storage. This will recover the state of the game
 * from what was saved in it.
 *
 * @param slot - The key with which the slot was saved on the storage
 */
export declare const loadFromSlot: (engine: VisualNovelEngine, slot: string) => Promise<void>;
export {};
//# sourceMappingURL=persistence.d.ts.map