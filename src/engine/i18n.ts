import { $_ } from '@aegis-framework/artemis';
import { Settings } from 'luxon';

import { FancyError } from '../lib/FancyError';
import type { VisualNovelEngine } from '../lib/types/Monogatari';

/**
 * The language whose table every other language falls back to, string by
 * string. It is the only table the engine guarantees to be complete.
 */
const FALLBACK_LANGUAGE = 'English';

/**
 * How many times replaceVariables() reads its own result again. A value may
 * hold variables of its own, which are replaced on the next pass; a value
 * that names itself, directly or through others, would never end.
 */
const MAX_VARIABLE_PASSES = 16;

/**
 * The attributes localize() translates. An element names the key of each one
 * with a data-string-<attribute> attribute: data-string-placeholder="SaveSlotName".
 */
const TRANSLATED_ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];

/**
 * Languages written from right to left, by their primary language subtag.
 */
const RIGHT_TO_LEFT_LANGUAGES = ['ar', 'arc', 'ckb', 'dv', 'fa', 'ha', 'he', 'iw', 'khw', 'ks', 'ku', 'ps', 'sd', 'syr', 'ug', 'ur', 'yi'];

/**
 * Scripts written from right to left, by their script subtag.
 */
const RIGHT_TO_LEFT_SCRIPTS = ['adlm', 'arab', 'hebr', 'nkoo', 'rohg', 'samr', 'syrc', 'thaa'];

/**
 * Errors already shown in this run of the code, so a burst of calls (localize()
 * rewriting every element, a screen rendering all its buttons) shows each
 * problem once. The list empties itself once the current task is over.
 */
const REPORTED_ERRORS = new Set<string>();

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
export const escapeHtml = (text: string): string => {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

/**
 * Show an error once per burst of calls with the same key.
 */
const reportOnce = (key: string, report: () => void): void => {
  if (REPORTED_ERRORS.has(key)) {
    return;
  }

  if (REPORTED_ERRORS.size === 0) {
    queueMicrotask(() => {
      REPORTED_ERRORS.clear();
    });
  }

  REPORTED_ERRORS.add(key);
  report();
};

/**
 * The table of a language, if the game has one.
 */
const tableFor = (engine: VisualNovelEngine, language: string): Record<string, string> | undefined => {
  const table = engine._translations[language];

  if (typeof table === 'object' && table !== null) {
    return table;
  }

  return undefined;
};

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
export const translateString = (engine: VisualNovelEngine, key: string): string | undefined => {
  const language = engine.preference('Language') as string;
  const table = tableFor(engine, language);
  const fallback = tableFor(engine, FALLBACK_LANGUAGE);

  if (typeof table === 'undefined') {
    reportOnce(`language\u0000${language}`, () => {
      const selector = $_('[data-action="set-language"]');

      FancyError.show('engine:translation:language_not_found', {
        language: language,
        availableLanguages: Object.keys(engine._translations),
        languageSelectorValue: selector.length > 0 ? `<pre><code class='language-markup'>${escapeHtml(String(selector.value()))}</code></pre>` : '',
      });
    });

    return fallback?.[key];
  }

  if (typeof table[key] === 'undefined') {
    reportOnce(`key\u0000${language}\u0000${key}`, () => {
      FancyError.show('engine:translation:key_not_found', {
        key: key,
        language: language,
        elements: $_(`[data-string="${key}"]`).collection,
        availableStrings: Object.keys(table),
      });
    });

    return fallback?.[key];
  }

  return table[key];
};

/**
 * Whether the game can be played in a language: a multi-language game needs
 * a script for it, any other game a table of interface strings.
 */
export const isLanguageAvailable = (engine: VisualNovelEngine, language: string): boolean => {
  if (engine.setting('MultiLanguage') === true) {
    return typeof engine._script === 'object' && engine._script !== null && Object.keys(engine._script).includes(language);
  }

  return typeof tableFor(engine, language) !== 'undefined';
};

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
export const translateLabel = (engine: VisualNovelEngine, label: string): { text: string; key: string | null } => {
  const language = engine.preference('Language') as string;

  const isKey = [tableFor(engine, language), tableFor(engine, FALLBACK_LANGUAGE)].some((table) => {
    return typeof table?.[label] === 'string';
  });

  if (isKey) {
    return { text: translateString(engine, label) ?? label, key: label };
  }

  return { text: label, key: null };
};

/**
 * The writing direction of a language, from the language code in its
 * metadata ('ar', 'fa-IR', 'az-Arab'). Unknown codes are left to right.
 */
export const languageDirection = (code: string): 'ltr' | 'rtl' => {
  const [primary, ...subtags] = code.trim().toLowerCase().split(/[-_]/);
  const script = subtags.find((subtag) => /^[a-z]{4}$/.test(subtag));

  if (typeof script === 'string') {
    return RIGHT_TO_LEFT_SCRIPTS.includes(script) ? 'rtl' : 'ltr';
  }

  return RIGHT_TO_LEFT_LANGUAGES.includes(primary) ? 'rtl' : 'ltr';
};

/**
 * Translate the text and attributes marked with `data-string` inside
 * `root`, as localize () does for the whole game.
 */
export const localizeWithin = (engine: VisualNovelEngine, root: ParentNode): void => {
  for (const element of root.querySelectorAll<HTMLElement>('[data-string]')) {
    const key = element.dataset.string;

    if (!key) {
      continue;
    }

    const translation = translateString(engine, key);

    if (typeof translation === 'string' && translation !== '' && element.textContent !== translation) {
      element.textContent = translation;
    }
  }

  for (const attribute of TRANSLATED_ATTRIBUTES) {
    for (const element of root.querySelectorAll(`[data-string-${attribute}]`)) {
      const key = element.getAttribute(`data-string-${attribute}`);

      if (key === null || key === '') {
        continue;
      }

      const translation = translateString(engine, key);

      if (typeof translation === 'string' && translation !== '' && element.getAttribute(attribute) !== translation) {
        element.setAttribute(attribute, translation);
      }
    }
  }
};

export const localize = (engine: VisualNovelEngine): void => {
  engine.trigger('willLocalize');

  // Setup the correct locale for the dates
  const language = engine.preference('Language') as string;

  const langMetadata = engine._languageMetadata[language];

  if (langMetadata?.code) {
    Settings.defaultLocale = langMetadata.code;

    // The page's language, for screen readers and the browser's own text
    // (spell checking, hyphenation, fonts), and the writing direction.
    if (typeof document === 'object') {
      document.documentElement.setAttribute('lang', langMetadata.code);
      document.documentElement.setAttribute('dir', languageDirection(langMetadata.code));
    }
  }

  engine.element().find('[data-string]').each((element) => {
    const stringKey = $_(element).data('string');

    if (stringKey) {
      const string_translation = translateString(engine, stringKey);

      // Check if the translation actually exists and is not empty before
      // replacing the text.
      if (typeof string_translation !== 'undefined' && string_translation !== '') {
        $_(element).text(string_translation);
      }
    }
  });

  for (const attribute of TRANSLATED_ATTRIBUTES) {
    engine.element().find(`[data-string-${attribute}]`).each((element) => {
      const key = element.getAttribute(`data-string-${attribute}`);

      if (key === null || key === '') {
        return;
      }

      const translation = translateString(engine, key);

      if (typeof translation === 'string' && translation !== '') {
        element.setAttribute(attribute, translation);
      }
    });
  }

  engine.trigger('didLocalize');
};

/**
 * Follow a dotted key through a language's table: 'Menu.Start' reads the
 * Start string of the Menu group. A key that doesn't end on a string gives
 * undefined.
 */
const lookupKey = (table: Record<string, unknown>, key: string): string | undefined => {
  let data: unknown = table;

  for (const part of key.split('.')) {
    if (typeof data !== 'object' || data === null) {
      return undefined;
    }

    data = (data as Record<string, unknown>)[part];
  }

  return typeof data === 'string' ? data : undefined;
};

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
export const translate = (engine: VisualNovelEngine, statement: string): string => {
  const language = engine.preference('Language') as string;
  const tables = [tableFor(engine, language), tableFor(engine, FALLBACK_LANGUAGE)].filter((table) => typeof table !== 'undefined');

  // A key is everything between "_(" and the first ")", without spaces or
  // parentheses, so "(_(Day))" and "_(Day)/_(Night)" are found too. The
  // callback inserts the translation as written, "$" included.
  return statement.replace(/_\(([^()\s]+)\)/g, (match: string, key: string) => {
    for (const table of tables) {
      const value = lookupKey(table, key);

      if (typeof value === 'string') {
        return value;
      }
    }

    return match;
  });
};

/**
 * One pass of replaceVariables(): translate the markers, then replace every
 * {{variable}} with its value. A missing variable stays as written.
 */
const replaceVariablesOnce = (engine: VisualNovelEngine, statement: string, options: ReplaceVariablesOptions, reported: Set<string>): string => {
  const translated = translate(engine, statement);

  return translated.replace(/{{\S+?}}/g, (match: string) => {
    const path = match.slice(2, -2).split('.');

    let data: unknown = engine.storage();

    for (const name of path) {
      if (typeof data === 'object' && data !== null && name in data) {
        data = (data as Record<string, unknown>)[name];
        continue;
      }

      if (options.reportMissing !== false && !reported.has(match)) {
        reported.add(match);

        FancyError.show('engine:storage:variable_not_found', {
          variable: match,
          statement: escapeHtml(translated),
          partNotFound: name,
          availableVariables: typeof data === 'object' && data !== null ? Object.keys(data) : [],
        });
      }

      // Leave the variable as written, so the rest of the text still shows
      return match;
    }

    // A game that keeps markup in its variables turns the escaping off
    const escape = options.escapeValues === true && engine.setting('AllowHTMLInVariables') !== true;

    return escape ? escapeHtml(String(data)) : String(data);
  });
};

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
export const replaceVariables = (engine: VisualNovelEngine, statement: string, options: ReplaceVariablesOptions = {}): string => {
  const reported = new Set<string>();

  let current = statement;

  for (let pass = 0; pass < MAX_VARIABLE_PASSES; pass++) {
    const next = replaceVariablesOnce(engine, current, options, reported);

    // Nothing left to replace: every variable was replaced, or the ones
    // left are missing
    if (next === current || !/{{\S+?}}/.test(next)) {
      return next;
    }

    current = next;
  }

  if (options.reportMissing !== false) {
    reportOnce(`loop\u0000${statement}`, () => {
      FancyError.show('engine:storage:variable_loop', {
        statement: escapeHtml(statement),
        result: escapeHtml(current),
        passes: MAX_VARIABLE_PASSES,
      });
    });
  }

  return current;
};

export const translation = (engine: VisualNovelEngine, language: string, strings?: Record<string, string>): Record<string, string> => {
  if (typeof strings === 'undefined') {
    return engine._translations[language];
  }

  if (typeof engine._translations[language] !== 'undefined') {
    engine._translations[language] = Object.assign({}, engine._translations[language], strings);
  } else {
    engine._translations[language] = strings;
  }

  return engine._translations[language];
};

/**
 * Read the strings of every language, of one language, or add strings to
 * the languages an object names. Each language in the object is merged into
 * the strings it already has, or added when it's new.
 */
export const translations = (engine: VisualNovelEngine, object: string | Record<string, Record<string, string>> | null = null): Record<string, string> | Record<string, Record<string, string>> | undefined => {
  if (object === null) {
    return engine._translations;
  }

  if (typeof object === 'string') {
    return engine._translations[object];
  }

  for (const language of Object.keys(object)) {
    translation(engine, language, object[language]);
  }

  return engine._translations;
};

export const languageMetadata = (engine: VisualNovelEngine, language: string, object: { code?: string; icon?: string } | null = null): { code: string; icon: string } | Record<string, { code: string; icon: string }> | undefined => {
  if (typeof language !== 'undefined') {
    if (object !== null) {
      if (typeof engine._languageMetadata[language] !== 'object') {
        engine._languageMetadata[language] = { code: '', icon: '' };
      }

      engine._languageMetadata[language] = Object.assign({}, engine._languageMetadata[language], object) as { code: string; icon: string };
    }

    return engine._languageMetadata[language];
  }

  return engine._languageMetadata;
};
