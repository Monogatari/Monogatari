import type { VisualNovelEngine } from '../lib/types/Monogatari';
/**
 * Have screen readers read a text aloud, without showing it. The text goes
 * into a hidden live region that screen readers announce when it changes.
 */
export declare const announce: (engine: VisualNovelEngine, text: string) => void;
/**
 * Announce a line of dialog with the name of who says it. The text box types
 * the line one letter at a time, which a live region on the text box itself
 * would read letter by letter, so the whole line is announced here instead.
 * Lines are not announced while the player skips through them.
 */
export declare const announceDialog: (engine: VisualNovelEngine, character: {
    name?: unknown;
} | undefined, dialog: string) => void;
/**
 * Give a character's sprite the text a screen reader reads for it: the
 * character's name and the sprite's name, such as "Yui, happy". A layered
 * sprite is one image made of several, so it gets the img role instead.
 */
export declare const describeSprite: (engine: VisualNovelEngine, element: Element | undefined, character: {
    name?: unknown;
} | undefined, characterId: string, sprite: string) => void;
//# sourceMappingURL=accessibility.d.ts.map