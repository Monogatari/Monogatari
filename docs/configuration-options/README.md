---
title: Configuration
order: 5
description: Where a Monogatari 2.9.0 game's settings and player preferences live, and a guide to every page about them.
style: styles/docs.css
---

# Configuration

Configuring a Monogatari game means editing text files in its folder and reloading `index.html` in a browser. There's nothing to install and no command to run, so you can do it on a computer, a tablet or a phone, with any editor that can open a folder and change `.js` files. If you haven't opened the starter game yet, begin with [Start Here](../start-here/README.md).

## The files you configure

```text
js/
  options.js    Settings, and the preferences a new player starts with
  storage.js    The variables your story keeps
  script.js     Your characters, assets and story
  main.js       Code that runs once the game has started
index.html      Loads the engine and the files above, in this order
service-worker.js   Keeps the game's files for offline play on the web
```

Three kinds of values decide how the game behaves, and they live in different places:

| Kind | Who changes it | Where you set it | Kept |
| :--- | :--- | :--- | :--- |
| **Settings** | You | `monogatari.settings({ … })` at the top of `js/options.js` | In the game's files |
| **Preferences** | The player, on the settings screen | Their starting values, in `monogatari.preferences({ … })` at the end of `js/options.js` | On the player's device |
| **Variables** | Your story | `js/storage.js` (see [Variables and storage](../guides/variables-and-storage.md)) | In each save |

## Pages in this section

<div class="docs-paths">

- [Game Settings](game-settings.md) Every setting the engine reads, its type, its default, what the starter game sets, and which are read only at start.
- [Player Preferences](player-preferences.md) Volume, text speed, auto-play speed, language and window size, and the defaults you give them.
- [Text, Skip and Auto-play](text-and-auto-play.md) How lines type out, what a click does while they type, skipping and auto-play.
- [Aspect Ratio and Orientation](aspect-ratio-and-orientation.md) Keeping the game in the shape its art was drawn for, and asking phone players to turn their device.
- [Skip the Main Menu](skip-main-menu.md) Starting the story as soon as the game loads, and playing a splash screen first.
- [Saving](saving.md) Manual saves, autosaves, save slot pictures, and saving and loading from code.
- [Storage Engines](storage-engines.md) Where saves and preferences are kept: the browser, your own server or a file, and keeping them across versions.
- [Asset Preloading](asset-preloading.md) Loading images and sounds before the game starts, and playing offline from the web.
- [Internationalization](internationalization.md) A game in several languages, and the eighteen languages of the interface.
- [Split Files](split-files.md) Spreading a long script over several files.

</div>

## How-to guides

The pages here describe each option. For a walk through a whole task, see the guides: [Saving and loading](../guides/saving-and-loading.md) and [Translating your game](../guides/translating-your-game.md).
