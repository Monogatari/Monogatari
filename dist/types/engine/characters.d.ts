import type { Character } from '../lib/types';
import type { VisualNovelEngine } from '../lib/types/Monogatari';
/**
 * The character identifiers a line of dialog can't start with, because a
 * registered action reads a statement starting with that word as its own:
 * `jump Hello` jumps instead of having "jump" say "Hello".
 */
export declare const findActionWordCharacters: (engine: VisualNovelEngine, identifiers: string[]) => string[];
/**
 * Show an error naming the characters whose identifier is an action word.
 */
export declare const checkCharacterIdentifiers: (engine: VisualNovelEngine, identifiers: string[]) => void;
export declare const characters: (engine: VisualNovelEngine, object?: Record<string, Character> | null) => Record<string, Character>;
export declare const character: (engine: VisualNovelEngine, id: string, object?: Partial<Character> | null) => Character | undefined;
//# sourceMappingURL=characters.d.ts.map