---
title: Engine API
order: 8
description: The monogatari object your game's JavaScript files talk to, with every public method and property grouped by what it is for.
style: styles/docs.css
---

# Engine API

The engine is one JavaScript object, `monogatari`. Your game talks to it from its own files: `js/options.js` hands it the settings, `js/storage.js` declares the game's variables, `js/script.js` gives it the characters, the assets and the script, and `js/main.js` starts it with `monogatari.init()`. This section lists everything that object offers, grouped by what you use it for.

You don't need any tools for this. Every example in this section is plain JavaScript that goes in one of your game's `js/*.js` files, the same files the starter game already has, and runs when the browser opens `index.html`. If you haven't made a game yet, start with [Start Here](../start-here/README.md): it shows where those files are and how to edit them.

This section documents Monogatari 2.9.0.

[TOC]

## Where the `monogatari` object comes from

The starter game's `index.html` loads the debug module (`engine/debug/debug.js`), then the engine (`engine/core/monogatari.js`), then your own files. The engine file creates two global names your files can use:

| Name | What it is |
| :--- | :--- |
| `monogatari` | The engine: the object every page in this section describes. |
| `Monogatari` | Everything else the engine file brings. `Monogatari.default` is the engine again, the same object as `monogatari`. |

What `Monogatari` holds:

| Names | What they are |
| :--- | :--- |
| `Action`, `Component`, `ShadowComponent`, `ScreenComponent`, `MenuComponent` | The base classes for your own actions and components (see [Extending Monogatari](../extending/README.md)). |
| `AudioPlayer` | The class that plays music, sound and voice (see [Assets and Audio](assets-and-audio.md#mediaplayers)). |
| `FancyError` | The error dialogs of the debug module (see [Debugging](debugging.md#fancyerror)). |
| `$_`, `$_ready`, `$_create`, `DOM`, `Util`, `Text`, `Platform`, `Preload`, `Request`, `Form`, `FileSystem`, `Space`, `SpaceAdapter`, `Debug`, `DebugLevel`, the `LocalStorage`, `SessionStorage`, `IndexedDB` and `RemoteStorage` adapters and their error classes | The helpers of Artemis, the library the engine is built on. `$_ready` runs a function once the page has loaded; `$_` finds elements in the page. |
| `Luxon` | The Luxon date library the engine formats save dates with. |
| `RandomJS` | The random number library behind [`random()`](script-and-flow.md#random). |
| `tsParticles`, `loadSlim` | The particles library behind the `show particles` statement. |

This is why the starter game's `js/main.js` has this line near its top:

```js
const { $_ready, $_ } = Monogatari;
```

If you build your game as a JavaScript project with a bundler instead, the engine is the default export of the `@monogatari/core` package. That path is optional and needs extra tools: see [Using a Bundler](bundlers.md).

## When your code can call what

The browser reads `index.html` from the top. It runs the files in its `<head>` one after the other (the debug module, the engine, `js/options.js`, `js/storage.js`, `js/script.js`, `js/main.js`) before it has read the `<body>`, where the game's elements are. What you can call depends on when your code runs:

1. **At the top of your files** (everything outside `$_ready(…)`): the page's elements don't exist yet. Hand the engine what the game is made of: settings, preferences, variables, the script, characters, assets, translations, your own actions and components. These calls only store what you give them.
2. **Inside `$_ready(() => { … })` in `js/main.js`**, before `monogatari.init()`: the page has loaded and the `<visual-novel>` element exists, so this is where event listeners go ([`on()`](events.md#on)). Anything that reaches the game's elements needs this point at least.
3. **After `init()` resolved** (inside `monogatari.init('#monogatari').then(() => { … })`): the engine is set up and the player's saved preferences have been read. In a served game the loading screen is showing while the assets load, and the main menu appears once they finish. Methods that move the game, open screens or save belong here, or in code that runs while the game plays (an event listener, a function in your script, a button's listener).

```js
// js/main.js
const { $_ready, $_ } = Monogatari;

// 1. The page is still loading: describe the game
monogatari.debug.level(5);

$_ready(() => {
  // 2. The page has loaded: listen to events
  monogatari.on('didInit', () => {
    console.log('The engine finished setting up');
  });

  monogatari.init('#monogatari').then(() => {
    // 3. The engine runs
  });
});
```

Open the game and the [browser console](../start-here/when-something-goes-wrong.md) prints `The engine finished setting up`.

## How the methods behave

A few patterns repeat across the whole API:

- **One method reads and writes.** `monogatari.storage()` returns every variable, `monogatari.storage('points')` returns one, and `monogatari.storage({ points: 3 })` changes it. The same goes for `state()`, `settings()`, `characters()`, `assets()` and most of the others. Each method's section says which forms it has.
- **Objects merge.** Giving an object to `settings()`, `preferences()`, `storage()`, `state()`, `characters()` or `configuration()` merges it into what's there: the keys you don't mention keep their values.
- **Methods that take time return a promise.** `init()`, `proceed()`, `rollback()`, `saveTo()`, `loadFromSlot()` and the rest resolve when they finished. Use `.then()` or, inside an `async` function, `await`.
- **A refused move rejects.** `proceed()` rejects when something holds the game: a line still typing, a choice waiting for a pick, a menu open. See [The Script and Its Flow](script-and-flow.md#why-a-move-is-refused).
- **`this` is the engine in script functions.** A function in your script runs with the engine as `this`, so `this.storage('points')` works there.
- **A misspelled name is an error.** `setting('Nmae')` and `preference('Nmae')` throw an error; most other readers return `undefined`.

## The pages

<div class="docs-paths">

- **[Setting Up and Starting](setting-up.md)**
  `init()`, `settings()`, `preferences()`, `configuration()`, `script()`, `label()`, placeholders with `$()`, `version`, and the steps `init()` runs.
- **[The Script and Its Flow](script-and-flow.md)**
  `proceed()`, `rollback()`, `run()`, `next()`, auto-play, skip, distraction-free mode, the checks that hold the game, `resetGame()` and `random()`.
- **[State and Storage](state-and-storage.md)**
  `state()`, `storage()`, `history()`, `global()`, `temp()`, `object()` and variables in text.
- **[Saving and Loading](saving-and-loading.md)**
  `saveTo()`, `loadFromSlot()`, slot keys, what a save holds, `upgrade()`, the `Storage` object and save screenshots.
- **[Screens and Interface](screens-and-interface.md)**
  `showScreen()`, `alert()`, the game's elements, buttons with `registerListener()` and keyboard shortcuts.
- **[Assets and Audio](assets-and-audio.md)**
  `assets()`, `asset()`, `preload()`, the caches, the media players and the main menu's music.
- **[Characters](characters.md)**
  `characters()` and `character()`, and every property a character can have.
- **[Translations](translations.md)**
  `translation()`, `translations()`, `string()`, `translate()`, `localize()` and `languageMetadata()`.
- **[Events](events.md)**
  `on()`, `off()`, `trigger()`, and every event the engine fires.
- **[Debugging](debugging.md)**
  The debug module, `debug` and its levels, and `FancyError`.
- **[Registering Actions and Components](registration.md)**
  `registerAction()`, `registerComponent()` and the methods that look them up.
- **[Using a Bundler](bundlers.md)**
  Optional, needs Node or Bun: the `@monogatari/core` npm package and its entry points.

</div>

## Internal members

The engine object also carries members that hold its own bookkeeping. They are not part of the API: they can change in any release, and changing them by hand skips the work the public methods do (merging, events, saving). Use the method in the last column instead.

| Member | What it holds | Use instead |
| :--- | :--- | :--- |
| `_settings`, `_preferences` | The settings and the player's preferences. | [`settings()`](setting-up.md#settings), [`preferences()`](setting-up.md#preferences) |
| `_state`, `_storage`, `_history`, `_globals`, `_temp` | The stores. | [`state()`](state-and-storage.md#state), [`storage()`](state-and-storage.md#storage), [`history()`](state-and-storage.md#history), [`global()`](state-and-storage.md#global), [`temp()`](state-and-storage.md#temp) |
| `_script`, `_characters`, `_assets`, `_translations`, `_languageMetadata`, `_configuration` | What the game registered. | [`script()`](setting-up.md#script), [`characters()`](characters.md#characters), [`assets()`](assets-and-audio.md#assets), [`translations()`](translations.md#translations), [`languageMetadata()`](translations.md#languagemetadata), [`configuration()`](setting-up.md#configuration) |
| `_actions`, `_components` | The registered actions and components. | [`actions()`](registration.md#actions), [`components()`](registration.md#components) |
| `_listeners` | The listeners registered by name. | [`registerListener()`](screens-and-interface.md#registerlistener) |
| `_$`, `_functions`, `_templates` | What `$()`, `fn()` and `template()` stored. | [`$()`](setting-up.md#placeholders), [`fn()`](state-and-storage.md#fn), [`template()`](state-and-storage.md#template) |
| `_mediaPlayers` | The players of music, sound, voice and video. | [`mediaPlayers()`](assets-and-audio.md#mediaplayers) |
| `_audioBufferCache`, `_imageCache`, `_audioBufferSpace`, `_screenshotSpace`, `_indexedDBAvailable` | The asset caches and the IndexedDB databases behind them. | The cache methods in [Assets and Audio](assets-and-audio.md#the-caches) |
| `_upgrade` | The storage upgrades. | [`upgrade()`](saving-and-loading.md#upgrade) |
| `_pendingScreenshot`, `_hasCustomSaveScreenshot` | The screenshot taken when the save screen opened, and whether the game replaced `onSaveScreenshot`. | [Save screenshots](saving-and-loading.md#save-screenshots) |
| `_selector`, `_id` | The selector `init()` received, and the name `'visual-novel'`. | [`parentElement()`](screens-and-interface.md#parentelement), [`element()`](screens-and-interface.md#element) |
| `_events` | An empty object the engine never reads. Deprecated. | [`on()`](events.md#on) |
| `_setupRegistry()` | Connects the component registry's error and mount reports to the engine. `init()` calls it. | Nothing: `init()` does it. |
| `asEngine()`, `_blobToDataURL()`, `_onSaveScreenshot` | Private to the engine's own code. | Nothing. |

Your game's own data has a public home: variables in [`storage()`](state-and-storage.md#storage), values that live only while the page is open in [`global()`](state-and-storage.md#global).
