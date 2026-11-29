---
title: Translations
order: 8
description: The methods that hold the interface strings of each language, read them, put them in text and in the page, and describe each language.
---

# Translations

The words of the interface (the menu buttons, the settings, the dialogs) are **interface strings**: each one has a key, like `Start` or `Save`, and a text in each language. The engine comes with the strings in 18 languages and shows the ones of the player's `Language` preference. This page lists the methods that hold the strings and put them on the screen. [Translating Your Game](../guides/translating-your-game.md) shows how to translate a whole game, script included.

[TOC]

## Strings

### `translation()`

Reads the strings of one language, or adds some.

```ts
translation(language: string): object | undefined
translation(language: string, strings: object): object
```

With strings, it merges them into the language's own, and creates the language if it's new. It returns the language's strings either way.

```js
monogatari.translation('English', {
  'SkipChapter': 'Skip to the next chapter?',
});
```

Add your own keys this way, to use them in an [`alert()`](screens-and-interface.md#alert), in the script with `_(SkipChapter)`, or on an element with `data-string="SkipChapter"`. Giving a key the engine has (`'Start': 'Begin'`) changes the engine's text.

The languages the engine has strings for, by the names the `Language` preference uses: `Bahasa Indonesia`, `Български`, `Беларуская`, `Deutsch`, `English`, `Español`, `Français`, `Magyar`, `Nederlands`, `Português`, `Português do Brasil`, `Русский`, `اللغه العربية`, `한국어`, `日本語`, `繁體中文`, `简体中文` and `toki pona`.

### `translations()`

Reads every language's strings, or replaces whole languages.

```ts
translations(): object
translations(language: string): object | undefined
translations(object: object): object
```

`translations()` returns every language, `translations('English')` one of them. With an object, each language it names replaces that language's strings entirely; use `translation()` to add to a language instead.

### `string()`

Returns the interface string of a key, in the player's language.

```ts
string(key: string): string | undefined
```

```js
monogatari.string('Start'); // 'Start' in English, 'Comenzar' in Español
```

It returns `undefined` when the key or the language has no string. With the debug module, a missing key also opens an error dialog titled `Translation for string "…" could not be found`, and a missing language one titled `Language could not be found`.

### `translate()`

Replaces every `_(Key)` in a text with its interface string.

```ts
translate(text: string): string
```

```js
monogatari.translate('_(Start) or _(Load)'); // 'Start or Load'
```

A key with dots reaches into an object of strings: `_(Chapters.One)` reads `{ Chapters: { One: '…' } }`. A key without a string stays as it was, and the key can't hold spaces.

The engine runs every text statement through it (as part of [`replaceVariables()`](state-and-storage.md#replacevariables)), so `_(Key)` works in dialog and in any statement of the script:

```js
monogatari.script({
  'Start': [
    'y _(SkipChapter)',
    'end',
  ],
});
```

## Translate the page

### `localize()`

Writes the interface strings of the player's language into the page.

```ts
localize(): void
```

It fires `willLocalize`, then sets every element inside `<visual-novel>` that has a `data-string` attribute to the string of that key, and fires `didLocalize`. An element whose key has no string (or an empty one) keeps its text; with the debug module, a key the language doesn't have also opens an error dialog. It also sets the language dates are written in, from the language's `code` (see below).

`init()` calls it, and so does the settings screen when the player picks another language. After you change the `Language` preference from code, call it yourself:

```js
monogatari.preference('Language', 'Español');
monogatari.localize();
```

The menus switch to Spanish: **Save** reads **Guardar**.

Give an element of your own a `data-string` attribute and it gets translated with the rest:

```html
<p data-string="SkipChapter"></p>
```

## Describe a language

### `languageMetadata()`

Reads or sets what the engine knows about a language beyond its strings.

```ts
languageMetadata(): object
languageMetadata(language: string): { code: string; icon: string } | undefined
languageMetadata(language: string, metadata: { code?: string; icon?: string }): { code: string; icon: string }
```

| Key | What it is |
| :--- | :--- |
| `code` | The language's code, such as `'es'` or `'pt-br'`. The save screens write dates in this language. |
| `icon` | What the language selection screen shows next to the language's name: the engine uses flag emoji. |

```js
monogatari.languageMetadata('English'); // { code: 'en', icon: '🇺🇸' }

monogatari.languageMetadata('Euskara', {
  code: 'eu',
  icon: '🏳️',
});
```

Every language of a multi-language script needs metadata: on the language selection screen, a language without it gets no button, and the debug module opens an error dialog naming it.
