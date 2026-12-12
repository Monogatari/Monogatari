import type { VisualNovelEngine } from '../lib/types/Monogatari';
export interface ReplaceVariablesOptions {
    /**
     * Insert each variable's value as text, with its &, <, >, " and ' escaped,
     * for text that is shown as HTML. The words around the variables keep
     * their markup.
     */
    escapeValues?: boolean;
    /**
     * Show the error dialog for a missing variable. Off when the same text
     * was already read once and reported.
     */
    reportMissing?: boolean;
}
/**
 * Escape the characters HTML reads as markup, so a value shows as written in
 * an element or an attribute.
 */
export declare const escapeHtml: (text: string) => string;
/**
 * Gets the translation of a string in the player's language. A string the
 * language doesn't have, or a language with no table at all, falls back to
 * English, and the debug module reports it once.
 *
 * @param  engine - The VisualNovelEngine instance
 * @param  key - The key of the string whose translation is needed
 *
 * @return String translation in the current language given the
 * user's preferences, or undefined when no language has the key.
 */
export declare const translateString: (engine: VisualNovelEngine, key: string) => string | undefined;
/**
 * Whether the game can be played in a language: a multi-language game needs
 * a script for it, any other game a table of interface strings.
 */
export declare const isLanguageAvailable: (engine: VisualNovelEngine, language: string) => boolean;
/**
 * The text to show for a label that can be either the key of an interface
 * string or text written as it should appear: an alert's message and
 * buttons, a message's or an input's button. A key is translated, anything
 * else shows as written.
 *
 * @param engine - The VisualNovelEngine instance
 * @param label - A key such as 'Close', or text such as 'Close the letter'
 *
 * @returns The label's text and, when the label is a key, the key, for the
 * element's data-string attribute so a language change translates it again.
 */
export declare const translateLabel: (engine: VisualNovelEngine, label: string) => {
    text: string;
    key: string | null;
};
/**
 * The writing direction of a language, from the language code in its
 * metadata ('ar', 'fa-IR', 'az-Arab'). Unknown codes are left to right.
 */
export declare const languageDirection: (code: string) => "ltr" | "rtl";
/**
 * Translate the text and attributes marked with `data-string` inside
 * `root`, as localize () does for the whole game. A component that draws
 * itself again writes the English its markup was written with: this puts
 * the player's language back.
 */
export declare const localizeWithin: (engine: VisualNovelEngine, root: ParentNode) => void;
export declare const localize: (engine: VisualNovelEngine) => void;
/**
 * This method will try to translate parts of a string
 * using the translation strings available. Any string containing a format
 * like this one: "_(SomeKey)" will get that replaced with the translated
 * string of that key. A key the player's language doesn't have is read from
 * English, and a key no language has stays as written.
 *
 * @param engine - The VisualNovelEngine instance
 * @param statement - String to translate.
 *
 * @returns The translated string
 */
export declare const translate: (engine: VisualNovelEngine, statement: string) => string;
/**
 * Replace every {{variable_name}} with the value stored under that name, and
 * every _(Key) with its translation. A value can hold variables and markers
 * of its own, which are replaced too.
 *
 * A variable the storage doesn't have stays in the text as written (with an
 * error dialog while the debug module is loaded). A value that keeps naming
 * variables is read again at most 16 times, then the text is used as it is.
 *
 * @param engine - The VisualNovelEngine instance
 * @param statement - The text where to interpolate the variables
 * @param options - `escapeValues` inserts the values as text instead of
 * markup, for text shown as HTML.
 *
 * @returns The text with the interpolated variables
 */
export declare const replaceVariables: (engine: VisualNovelEngine, statement: string, options?: ReplaceVariablesOptions) => string;
export declare const translation: (engine: VisualNovelEngine, language: string, strings?: Record<string, string>) => Record<string, string>;
/**
 * Read the strings of every language, of one language, or add strings to
 * the languages an object names. Each language in the object is merged into
 * the strings it already has, or added when it's new.
 */
export declare const translations: (engine: VisualNovelEngine, object?: string | Record<string, Record<string, string>> | null) => Record<string, string> | Record<string, Record<string, string>> | undefined;
export declare const languageMetadata: (engine: VisualNovelEngine, language: string, object?: {
    code?: string;
    icon?: string;
} | null) => {
    code: string;
    icon: string;
} | Record<string, {
    code: string;
    icon: string;
}> | undefined;
//# sourceMappingURL=i18n.d.ts.map