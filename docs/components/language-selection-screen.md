---
title: Language Selection Screen
order: 2
description: The screen that asks the player to pick a language the first time a game in several languages is opened.
---

# Language Selection Screen

A game written in several languages can greet a new player with this screen: one big button per language, with its flag, and a title that cycles through "Select your language" in each of them. The player's pick becomes their language, and the game moves on to the loading screen and the main menu. The screen appears only once: from then on the player changes the language on the [Settings Screen](settings-screen.md).

![The language selection screen with three buttons, each with a flag and a language name: English, Español and 日本語|The language selection screen for a game in three languages](../assets/components/language-selection-screen.webp)

| | |
| --- | --- |
| Tag | `<language-selection-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `language-selection` |
| Source | [`src/components/language-selection-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/language-selection-screen) |

## When it appears

The engine opens this screen when the game starts, before preloading anything, if all three are true:

- the `MultiLanguage` setting is `true` in `js/options.js` (the starter game has `false`);
- the `LanguageSelectionScreen` setting is `true` (the starter game has `true`);
- the player's preferences haven't been saved yet, which means it's the first time this browser opens the game.

Otherwise the engine skips it. With `MultiLanguage` on and `LanguageSelectionScreen` off, the game starts in the `Language` preference from `js/options.js`.

A game in several languages writes its script with one block per language, named like the engine's translations:

```js
// js/script.js
monogatari.script({
  'English': {
    'Start': [
      'y Hi!',
      'end',
    ],
  },
  'Español': {
    'Start': [
      'y ¡Hola!',
      'end',
    ],
  },
});
```

The screen shows one button per block, in this order. [Translating your game](../guides/translating-your-game.md) explains the rest.

## What the player can do on it

- **Pick a language**: clicking a button sets the player's `Language` preference, translates the interface, saves the preferences and continues to the loading screen (when preloading is on) and the main menu.

While the screen is open, its title changes every 2 seconds to the next language's translation of `SelectYourLanguage`, so a player who doesn't read the first language still finds their way.

## Markup

```html
<language-selection-screen data-screen="language-selection" class="animated active" timeout="2000">
  <div data-content="wrapper">
    <h1 data-content="title" data-string="SelectYourLanguage">Select your language</h1>
    <div data-content="buttons">
      <button data-language="English" title="English">
        <span data-content="icon">🇺🇸</span>
        <span data-content="language">English</span>
      </button>
      <button data-language="Español" title="Español">
        <span data-content="icon">🇲🇽</span>
        <span data-content="language">Español</span>
      </button>
    </div>
  </div>
</language-selection-screen>
```

| Hook | What it is |
| --- | --- |
| `[data-content="title"]` | The title that cycles through the languages. |
| `[data-content="buttons"]` | The row of buttons. It wraps onto more lines when they don't fit. |
| `[data-language="…"]` | One language's button, by its name. |
| `[data-content="icon"]` | The flag (any text: an emoji by default). |
| `[data-content="language"]` | The language's name. |

When the game isn't multi-language, the screen still renders its title, with no buttons, and stays hidden.

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `languages` | `string[]` | The names of the script's blocks | The languages to offer, in order. |
| `timeout` | `number` | `2000` | Milliseconds between two titles. |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |

## Add a language the engine doesn't know

Each button needs the language's metadata: a code (the engine uses it to write dates, like the ones on save slots, the way that language does) and an icon. The engine has it for its 18 interface languages (English, Español, Français, Deutsch, 日本語 and the others). For any other language, add it in `js/main.js`, above `$_ready(…)`, along with the interface strings ([Translating your game](../guides/translating-your-game.md) shows those):

```js
// js/main.js, above $_ready(…)
monogatari.languageMetadata('Esperanto', {
  code: 'eo',
  icon: '🟩',
});
```

Without it, the debug module shows "Metadata for language "Esperanto" could not be found." and the screen leaves that language out.

## Events

None of its own. The choice triggers the engine's `didLocalize` event, which is how the engine knows to move on.

## Style it

The buttons have a `4px` border in `--main-color`, rounded corners and the page's `--text-color`. On hover or keyboard focus the language's name is underlined. The flags use `font-size: 3rem`, and `6rem` when the window is at least `21.87em` tall.

```css
/* style/main.css */
language-selection-screen button {
  border-color: #5bcaff;
  margin: 0.5rem;
}

language-selection-screen [data-content="title"] {
  font-size: 2rem;
}
```

## Replace or extend it

To draw the screen differently, subclass it in `js/main.js` above `$_ready(…)` and override `render()`. Keep a `[data-language]` attribute on each button (the screen listens for clicks on them) and a `[data-content="title"]` element if you want the title to keep cycling. Register it with `monogatari.registerComponent()`. [Components](README.md#change-or-replace-a-component) shows the pattern.

## Related pages

- [Translating your game](../guides/translating-your-game.md): writing a game in several languages.
- [Settings Screen](settings-screen.md): where the player changes the language later.
- [Loading Screen](loading-screen.md): the screen that comes next.
