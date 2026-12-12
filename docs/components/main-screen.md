---
title: Main Screen
order: 4
description: The title screen that holds the main menu and plays the menu music.
---

# Main Screen

The main screen is the first thing players see after the game loads: the title screen, with the [Main Menu](main-menu.md) in its corner. It's where your game's title, artwork and menu music go. When the player starts or loads a game, it closes and the [Game Screen](game-screen.md) opens.

![The default main screen: a plain light background with the Start, Load, Settings, Help, Credits and Gallery buttons stacked at the bottom right|The main screen as the starter game draws it, with credits and gallery images declared](../assets/components/main-screen.webp)

| | |
| --- | --- |
| Tag | `<main-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `main` |
| Source | [`src/components/main-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/main-screen) |

## When it appears

After the loading screen, the engine plays your splash screen label if your script has one (the label named by the `SplashScreenLabel` setting, `_SplashScreen` in the starter game), then opens the main screen. It opens again when the player quits a game, and when they press the back button of a screen they opened from the main menu.

With the `ShowMainScreen` setting set to `false` in `js/options.js`, the engine never shows it: the story starts as soon as the game has loaded.

## Add your title and artwork

The main screen draws nothing of its own and keeps whatever you write inside it in `index.html`. Put your game's title next to the menu:

```html
<main-screen>
  <h1 class="game-title">After the Bell</h1>
  <main-menu></main-menu>
</main-screen>
```

Then give the screen a picture and style the title in `style/main.css`. Paths in a CSS file are relative to that file, so a picture in `assets/scenes/` is `../assets/scenes/…` from `style/main.css`:

```css
main-screen {
  background-image: url('../assets/scenes/afternoon.jpg');
}

main-screen .game-title {
  color: #ffffff;
  margin-top: 3rem;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}
```

![The main screen with the Palacio de Bellas Artes in the afternoon behind it, the title After the Bell at the top and the menu buttons at the bottom right|The same screen with the title and the background above](../assets/components/main-screen-styled.webp)

Every screen already covers its picture (`background-size: cover`, centered), so one rule is enough.

## Menu music

The main screen plays the music named by the `MainScreenMusic` setting while it's open, on a loop, at the player's music volume. The setting takes the name of a music asset you declared in `js/script.js`, not a file name:

```js
// js/script.js
monogatari.assets('music', {
  'theme': 'theme.mp3',
});
```

```js
// js/options.js, inside monogatari.settings({ … })
'MainScreenMusic': 'theme',
```

The music keeps playing while the player visits the settings, help or load screens from the main menu, and stops when the game starts. If no music asset has that name, the debug module shows "The music "afternoon" is not defined." and the screen stays silent.

Browsers may refuse to play sound before the player has clicked or tapped the page. When that happens, the engine shows a bar at the top of the game, "Click here to allow audio playback"; clicking it starts the music. [Music, sound and voice](../guides/music-sound-and-voice.md) covers audio in general, and [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) says what changes when the game isn't served.

## Markup

```html
<main-screen data-screen="main" class="animated active">
  <main-menu data-component="main-menu" class="animated">…</main-menu>
</main-screen>
```

| Hook | What it is |
| --- | --- |
| `[data-screen="main"]` | The screen. The starter game's `style/main.css` already has an empty rule for it. |
| `main-menu` | The menu ([Main Menu](main-menu.md)). |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. Opening it plays the menu music; closing it while a game is running stops it. |

## Events

None of its own.

## Style it

The engine gives the main screen no style of its own beyond what every screen has: it fills the game (`width` and `height` `100%`), stacks its content in a column, scrolls when it's too tall, and covers any background picture. The page's `--screen-background-color` (`#f7f7f7`) shows through when it has none. The menu sits at the bottom right ([Main Menu](main-menu.md) has its styles).

## Replace or extend it

Everything a game usually changes (title, artwork, music) needs no code. A subclass can change what happens when the screen opens or closes: override `onStateUpdate(property, oldValue, newValue)` and call `super.onStateUpdate(...)` to keep the music. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`. [Components](README.md#change-or-replace-a-component) shows the pattern.

## Related pages

- [Main Menu](main-menu.md): the buttons inside this screen.
- [Game Screen](game-screen.md): the screen that replaces it when the game starts.
- [Configuration](../configuration-options/README.md): the `ShowMainScreen`, `MainScreenMusic` and `SplashScreenLabel` settings.
