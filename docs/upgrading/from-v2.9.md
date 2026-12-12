---
title: Upgrading from 2.9
order: 1
description: How to move a game made with Monogatari 2.9.0 to 2.10.0, and every change in 2.10.0 that a game could notice.
---

# Upgrading from 2.9

Monogatari 2.10.0 redraws the quick menu on phones so it can be seen over any scene, and fixes a few problems found while building games with 2.9.0: a quick double tap that could skip a menu, music the browser held back that stopped the game, screens that went back to English, particles that covered the whole page. Your script, your settings and your players' saves keep working, and nothing was renamed or removed. Most games only need a new `engine` folder.

This page is for a game made with 2.9.0. To check yours, open the game, open the [console](../help/diagnosing-errors.md#the-browser-console), type `monogatari.version` and press <kbd>Enter</kbd>. A game made with 2.8 follows [Upgrading from 2.8](from-v2.8.md) first, then this page.

[TOC]

## Update your game

:::steps

1. **Keep a copy of your game folder**, so you can go back to it.
2. **Download the 2.10.0 starter game** from [Get the Starter Game](../start-here/get-the-starter-game.md) and unpack it somewhere else.
3. **Replace your game's `engine/core/` folder** with the starter's. That's the engine: everything on this page comes with it.
4. **Play your game from the start, on a phone too.** The quick menu looks different there (see [The quick menu](#the-quick-menu) below). If your `style/main.css` restyles the quick menu, check it on a narrow screen.

:::

The other starter files (`engine/debug/`, the desktop folders in `engine/`, `service-worker.js`, `serve.ts`, `index.html`, `js/`, `style/main.css`) didn't change in 2.10.0, so a game that already has 2.9.0's copies keeps them.

## Saves and players' data

- **Saves made with 2.9.0 load in 2.10.0**, and going back from them works.
- Nothing about how the game stores its data changed.

## The quick menu

![The quick menu on a phone: a row of light rounded buttons with dark icons at the top of the screen, over the night sky|On a phone held upright, the quick menu's buttons sit on pills at the top.](../assets/components/quick-menu-mobile.webp)

- **On phones held upright** (screens narrower than `601px`), the quick menu stays at the top, but each button sits on a pill: a light, see-through background with a dark icon. In 2.9.0 the icons were grey and see-through, and they vanished over a dark scene. Only the icons show, and screen readers still read each button's name. More buttons than the screen fits scroll sideways.
- **From `601px` up**, the bar at the bottom shows each icon with its name, as before, but a name never wraps under its icon any more: when the buttons don't fit (a long translation, buttons your game added), the bar scrolls sideways. In 2.9.0 a name that didn't fit was cut in half.
- **Hide keeps the bar.** In 2.9.0 the bar went see-through while **Hide** kept the text box away. The `.transparent` class is still on the bar then, for a game that wants to style it.
- **The Log icon shows whole.** Its speech bubbles were cut off at the top and the bottom.
- **An NVL page on a phone stops below the quick menu** instead of running under it.
- **Five new CSS variables** style the pills: `--quick-menu-button-background-color`, `--quick-menu-button-hover-background-color`, `--quick-menu-button-text-color`, `--quick-menu-button-hover-text-color` and `--quick-menu-button-border-color`. `--quick-menu-text-color` no longer colors the phone icons: it only draws the line under a hovered button on the bar. See [Quick Menu](../components/quick-menu.md#style-it) and [CSS Variables](../style-and-design/css-variables.md).

## The script

- **A quick tap can no longer skip a menu.** After a jump, or after picking an option whose `Do` jumps, the game is held until the label it went to reaches a statement that waits for the player, as it is after any click. The Start button holds it the same way. In 2.9.0, a second tap in the first instant (a double tap, two fingers, an automated test) could move the game past the menu the label showed and end on *The label "…" ran out of statements*, or leave a `centered` line on screen. A test that waited before its second click, to get around this, can stop waiting.
- **An input's `Default` replaces variables in text fields too.** `'Default': '{{player.name}}'` starts the field with the player's name; in 2.9.0 only lists, radio buttons and checkboxes replaced them, and a text field showed the braces. See [Input](../script-actions/input.md).

## Characters

- **Going back brings back every layer of a layered sprite** (an experimental feature). Going back over a `show character` that changed the whole sprite restores the layers only the earlier sprite had, like a blush, and layers shown on their own. Going back from a sprite that's a single picture no longer mixes another character's layers into this one. See [Character Layers](../script-actions/character-layers.md#going-back).

## Music and particles

- **Music the browser holds back no longer stops the game.** A browser can hold sound back until the player taps, clicks or presses a key on the page. In 2.9.0, a `play` statement that ran before that (a game that starts without a click, a test that clicks from a script) could stop the game there for good. Now the story goes on, the *Click here to allow audio playback* notice the main menu uses shows at the top, and the track starts on the player's next tap, click or key. See [Play Music](../script-actions/play-music.md).
- **Particles stay inside the game.** A particle system without a `fullScreen` option now draws inside the game screen; in 2.9.0 it covered the whole page, past the edges of a game with a forced aspect ratio. A system that sets `fullScreen: { enable: false }` itself works as before, and `fullScreen: { enable: true }` covers the page again. See [Particles](../script-actions/particles.md#where-the-particles-are-drawn).

## Translations

- **Screens stay in the player's language when they redraw.** In 2.9.0, unlocking a picture redrew the gallery with its title and back button in English, and any screen that drew itself again after a change could do the same. A game that worked around it (translating the gallery again from `js/main.js` after each change) can drop that code.

## Your own actions, components and code

- **Your components' text is translated each time they draw.** Elements with `data-string` (and `data-string-…` attributes) in a component's own markup get the player's language after every render, as the rest of the page gets it at the start. A key the language doesn't have shows the *key not found* dialog while you develop, as it does for the page.
- **`monogatari.run('jump …')` settles later.** A jump's run now settles once the label it went to reaches a statement that waits for the player, instead of right away.
- **`monogatari.proceed()` has one more reason to refuse**: *The game moved on while the proceed was being checked.*, when the game moved while its checks ran. It rejects like the other refusals, so code that calls it should catch them, as the engine's own click handler does.

The [Engine API](../engine-api/README.md) and [Extending Monogatari](../extending/README.md) pages describe each of these as 2.10.0 has them.

## Related pages

- [Upgrading from 2.8](from-v2.8.md): for a game made with 2.8.0 or 2.8.1, before this page.
- [Upgrading from v1.4.1](from-v1.4.1.md): for a game made with Monogatari v1.
- [Help](../help/README.md): when something on this page doesn't work as described.
