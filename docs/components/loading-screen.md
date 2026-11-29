---
title: Loading Screen
order: 3
description: The screen shown while the game downloads its images and sounds before the main menu appears.
style: styles/docs.css
---

# Loading Screen

Before the main menu appears, the engine can download every image, sound and piece of music your game declares, so nothing pops in late during the story. While it does, the player sees this screen: a "Loading" title, a progress bar and a short message.

![The loading screen: the word Loading, an empty progress bar and the message Wait while the assets are loaded|The loading screen as Monogatari 2.8.1 shows it: the bar stays empty](../assets/components/loading-screen.webp)

| | |
| --- | --- |
| Tag | `<loading-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `loading` |
| Source | [`src/components/loading-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/loading-screen) |

## When it appears

The engine preloads, and shows this screen, when the game starts if:

- the `Preload` setting is `true` in `js/options.js` (the starter game has `true`);
- the game is served from a web host or a local server. A game opened from a file (an address starting with `file://`) skips preloading, and so does a desktop build. [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) has the full list.

The screen opens when preloading starts and closes when every file has arrived; then the main menu (or the splash screen) appears. With your files on the same computer, that takes a moment too short to see. On a real web host, with a slow connection, players watch it for longer.

What gets preloaded: every asset your game declares with `monogatari.assets()` (music, sounds, voices, videos, images, scenes, gallery images) and every image of every character (sprites, expressions, side images and layers). A `default` block for the [Preload](../script-actions/preload.md) action narrows it to that block's assets.

## Markup

```html
<loading-screen data-screen="loading" class="animated active" max="8">
  <div data-content="wrapper">
    <h2 data-string="Loading" data-content="title">Loading</h2>
    <progress value="0" max="8" data-content="progress"></progress>
    <small data-string="LoadingMessage" data-content="message">Wait while the assets are loaded</small>
  </div>
</loading-screen>
```

| Hook | What it is |
| --- | --- |
| `[data-content="title"]` | The title, from the `Loading` translation string. |
| `[data-content="progress"]` | The progress bar. |
| `[data-content="message"]` | The message, from the `LoadingMessage` string. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `max` | `number` | `0` | How many files the engine queued. It goes up by one for each asset and by one for each character, and the component copies it to the bar's `max`. |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |
| `progress` (state) | `number` | `0` | How many files have arrived, one for each asset and one for each character image. |

## Events

The screen listens to four engine events: `willPreloadAssets` opens it, `assetQueued` raises `max`, `assetLoaded` raises `progress`, and `didPreloadAssets` closes it. Your own code can listen to the same events with `monogatari.on()`; [Events](../engine-api/events.md) describes them.

## Known problem: the bar doesn't fill

In Monogatari 2.8.1 the progress bar stays empty the whole time. The screen counts the files, but it moves the bar with a helper that only sets the value of form fields (inputs, lists, text areas), and a `<progress>` bar isn't one. You can fill it yourself by listening to the same event. In `js/main.js`, inside `$_ready(…)` and before `monogatari.init(…)`:

```js
// js/main.js, inside $_ready (() => { … }), before monogatari.init
let loaded = 0;

monogatari.on('assetLoaded', () => {
  loaded += 1;
  document.querySelector('loading-screen progress').value = loaded;
});
```

![The loading screen with the progress bar three quarters full|The same screen with the listener above, while the last images download](../assets/components/loading-screen-filled.webp)

The bar can reach its end before the last files arrive: a character counts once in `max`, but each of its images counts in `loaded`.

## Style it

The engine turns off the browser's own look for the bar (`appearance: none`) and draws a faint inset shadow with a `#f16272` fill. The bar takes half the wrapper's width (`80%` from `601px` up), and the wrapper `90%` of the screen's. In your game's `style/main.css`:

```css
loading-screen [data-content="progress"]::-webkit-progress-value {
  background-color: #5bcaff;
}

loading-screen [data-content="progress"]::-moz-progress-bar {
  background-color: #5bcaff;
}
```

The engine colors the fill with both pseudo-elements, `::-webkit-progress-value` for Chrome and the browsers built like it and `::-moz-progress-bar` for Firefox, so change both. The title and the message follow `--text-color`.

## Replace or extend it

The words come from the `Loading` and `LoadingMessage` translation strings, which your game's translations can change. To draw the screen differently, subclass it in `js/main.js` above `$_ready(…)`, override `render()`, and keep a `[data-content="progress"]` element. Register it with `monogatari.registerComponent()`. [Components](README.md#change-or-replace-a-component) shows the pattern.

## Related pages

- [Preload](../script-actions/preload.md): preloading blocks of assets during the game.
- [Main Screen](main-screen.md): the screen that comes next.
- [Configuration](../configuration-options/README.md): the `Preload` setting.
