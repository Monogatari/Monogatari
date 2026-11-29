---
title: Internationalization
order: 9
description: The settings, the preference and the calls that put a Monogatari 2.8.1 game's script and interface in several languages, and the eighteen interface languages it ships.
---

# Internationalization

[TOC]

A Monogatari game can tell its story in several languages, with a copy of the script for each, and its interface (menus, buttons, messages) comes translated in eighteen languages. This page describes the settings and calls involved. For a walk through translating a whole game, see [Translating your game](../guides/translating-your-game.md).

## The settings and the preference

| Name | Kind | Default | What it does |
| :--- | :--- | :--- | :--- |
| `MultiLanguage` | setting | `false` | The script holds one copy of the story per language. |
| `LanguageSelectionScreen` | setting | `true` | With `MultiLanguage` on, ask new players to pick a language before anything else. |
| `Language` | [preference](player-preferences.md#language) | `'English'` | The language the game starts in, for the interface and, with `MultiLanguage` on, the story. |

A game with one script can still show its interface in another language: set the `Language` preference in `js/options.js` to one of the [languages Monogatari ships](#the-languages-monogatari-ships). Its players can't change it, since the settings screen only offers a language selector in multi-language games.

## A script in several languages

### 1. Turn on MultiLanguage

In `js/options.js`, set `MultiLanguage` to `true`:

```js
	// Change to true for a MultiLanguage GameScreen.
	'MultiLanguage': true,
```

Reload now and the game reports an error, because the script isn't in several languages yet. With the language selection screen on, it says **Metadata for language "Start" could not be found.**: the game took your labels for languages. With it off, it says **Script Language "English" Was Not Found**.

### 2. Put each language's labels in its own object

A single-language script has its labels at the top:

```js
monogatari.script ({
	'Start': [
		'Hi, welcome to your first Visual Novel with Monogatari.',
		'jump Other'
	],
	'Other': [
		'Another label!',
		'end'
	]
});
```

A multi-language script has languages at the top, and each holds the same labels, translated:

```js
monogatari.script ({
	'English': {
		'Start': [
			'Hi, welcome to your first Visual Novel with Monogatari.',
			'jump Other'
		],
		'Other': [
			'Another label!',
			'end'
		]
	},
	'Español': {
		'Start': [
			'Hola, bienvenido a tu primera novela visual con Monogatari.',
			'jump Other'
		],
		'Other': [
			'¡Otro label!',
			'end'
		]
	}
});
```

Reload: the language selection screen appears.

### 3. Set the default language

The `Language` preference at the end of `js/options.js` is the language a player starts in when they don't pick one, and the one a game without the selection screen uses:

```js
	// Initial Language for Multilanguage Games or for the Default GUI Language.
	'Language': 'Español',
```

### Language names

The name of each language in your script must be the name Monogatari's interface translations use: `'Español'`, not `'Spanish'` or `'es'`. The game uses it to find the interface's strings and, on the selection screen, the language's flag. The [table below](#the-languages-monogatari-ships) lists them. For a language Monogatari doesn't ship, add its strings and its metadata yourself (see [Adding an interface language](#adding-an-interface-language)); without them, the selection screen reports **Metadata for language "…" could not be found.**

### Keep the labels the same in every language

A save remembers the label and the step (the position in that label) the player was at, not the language. A game saved in one language and loaded in another resumes at the same step of the same label in the other script. Give every language the same label names and the same number of statements in each label, so each step is the same moment of the story in all of them. Where a translation needs one line less, a [`next`](../script-actions/next.md) statement, which moves on at once, keeps the count.

A `jump` to a label that one language lacks shows **The label "…" does not exist** to players of that language.

### Spreading languages over several files

Each language can live in its own file. A second `monogatari.script({ 'English': { … } })` call, however, replaces the whole English script with the labels it gives. To add labels to a language from another file, use `monogatari.label()`. [Split Files](split-files.md#split-a-game-in-several-languages) shows both.

## The language selection screen

![A screen titled "Select your language" with two buttons, a United States flag over "English" and a Mexican flag over "Español"|The language selection screen of a game in English and Spanish.](../assets/configuration/language-selection-screen.webp)

With `MultiLanguage` and `LanguageSelectionScreen` both on, the first time a player opens the game it shows a button for each language of your script, in the order the script lists them, with the language's flag. The title cycles every two seconds through each language's way of saying "Select your language". The player's choice is stored with their preferences, and the game goes on to its loading screen and main menu.

The screen only appears to players who have no stored preferences yet. To see it again yourself, open the game in a private window, or clear the stored data of the game's address in your browser's site settings.

With `LanguageSelectionScreen` off, the game starts in the `Language` preference and players change it on the settings screen.

## The settings screen's language selector

![The settings screen in Spanish, titled Configuración, with a Lenguaje section holding a drop-down list|The settings screen of a multi-language game, with the language selector.](../assets/configuration/settings-screen-language.webp)

In a multi-language game, the settings screen has a **Language** selector listing your script's languages. A new choice changes the interface at once and is stored. The line on screen stays as it is; the next line comes from the new language's script, at the same label and step.

> [!NOTE]
> In 2.8.1, after a player picks a language on the selection screen, the settings screen's selector keeps showing the language it showed before, until the page is reloaded. The game itself uses the language the player picked.

## Removing a language later

A player's language stays stored after an update. If a new version of your game drops a language that a player picked, that player gets a blank page (while you develop, the error **Script Language "…" Was Not Found**). Keep every language you've released in the script, even as a copy of another one.

## The languages Monogatari ships

The interface comes translated in these eighteen languages. The name is what you write in `Language` and in your script; the code formats the dates on save slots; the icon is the flag on the selection screen.

| Name | Code | Icon | Strings identical to English |
| :--- | :--- | :--- | :--- |
| `Bahasa Indonesia` | `id` | 🇮🇩 | 4 |
| `Български` | `bg` | 🇧🇬 | 0 |
| `Беларуская` | `be` | 🇧🇾 | 1 |
| `Deutsch` | `de` | 🇩🇪 | 19 |
| `English` | `en` | 🇺🇸 | (all 61) |
| `Español` | `es` | 🇲🇽 | 3 |
| `Français` | `fr` | 🇫🇷 | 4 |
| `Magyar` | `hu` | 🇭🇺 | 2 |
| `Nederlands` | `nl` | 🇳🇱 | 22 |
| `Português` | `pt` | 🇵🇹 | 4 |
| `Português do Brasil` | `pt-br` | 🇧🇷 | 3 |
| `Русский` | `ru` | 🇷🇺 | 1 |
| `اللغه العربية` | `ar` | 🇦🇪 | 1 |
| `한국어` | `ko` | 🇰🇷 | 0 |
| `日本語` | `ja` | 🇯🇵 | 17 |
| `繁體中文` | `zh-hant` | 🇹🇼 | 1 |
| `简体中文` | `zh-hans` | 🇨🇳 | 12 |
| `toki pona` | `en` | 🕮 | 1 |

Each language has the same 61 strings. The last column counts the strings whose text is the same as in English. Some are the same word in that language (**OK**, **Audio**, **Start** in German), but in Deutsch, Nederlands, 日本語 and 简体中文 most of them are untranslated English, such as **Gallery**, **Credits** and **Skip**, and several languages keep **Select your language** in English. You can fix any of them in your own game, as described next.

## Interface strings

`monogatari.translation(language)` returns a language's strings, and `monogatari.translations()` returns every language's:

```js
const spanish = monogatari.translation('Español');
console.log(spanish.Start); // 'Comenzar'
```

To change some strings of a language, give `monogatari.translation()` the ones to change; the rest stay as they are:

```js
monogatari.translation('Deutsch', {
	'Gallery': 'Galerie',
	'Credits': 'Mitwirkende'
});
```

Put these calls in `js/script.js`, before the game starts. The English strings, with their keys, are in Monogatari's repository (`src/translations/English.ts`), or in your game: open the browser's console and type `monogatari.translation('English')`.

### Adding an interface language

For a language Monogatari doesn't ship, give it all 61 strings and its metadata. Starting from a copy of the English strings keeps the game from showing an error for a string you haven't translated yet:

```js
monogatari.translation('tlhIngan Hol', {
	...monogatari.translation('English'),
	'Start': 'tagh',
	'SelectYourLanguage': 'Hol yIwIv'
});

monogatari.languageMetadata('tlhIngan Hol', {
	code: 'en',
	icon: '🖖'
});
```

The language then appears on the selection screen and in the settings screen's selector as soon as your script has a copy of the story under the same name.

### Language metadata

| Field | What it is |
| :--- | :--- |
| `code` | A language code ([ISO 639-1](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes), such as `es`), used to write the dates on save slots in that language: `28 nov 2026, 13:19:50` in Spanish. |
| `icon` | The text shown above the language's name on the selection screen, usually a flag emoji. |

`monogatari.languageMetadata(language, { … })` sets them, keeping the fields you leave out. `monogatari.languageMetadata(language)` reads them.

### Translated text in your own HTML

An element inside the game whose `data-string` attribute names a string shows that string in the player's language, and changes when they switch:

```html
<p data-string="Greeting">Welcome back</p>
```

The string must exist in every language the game offers (`monogatari.translation('English', { 'Greeting': 'Welcome back' })` and so on).

## Interface strings inside your script

`_(Key)` in a line of dialog is replaced with the string of that key in the player's language. A key you add with `monogatari.translation()` works too:

```js
monogatari.translation('English', { 'Greeting': 'Welcome back' });
monogatari.translation('Español', { 'Greeting': 'Bienvenido de nuevo' });
```

```js
'_(Greeting), Yui.'
```

The line reads "Welcome back, Yui." in English and "Bienvenido de nuevo, Yui." in Spanish. A key with no string in that language is left as it was written.

## Related pages

- [Translating your game](../guides/translating-your-game.md): the whole process, step by step.
- [Split Files](split-files.md): one file per language.
- [Language Selection Screen](../components/language-selection-screen.md) and [Settings Screen](../components/settings-screen.md): the screens.
- [Translations](../maintainers/translations.md): adding or fixing a language in Monogatari itself.
