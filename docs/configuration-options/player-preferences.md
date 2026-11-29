---
title: Player Preferences
order: 2
description: The preferences players change on the settings screen, the defaults your game gives them, and how to read and change them from code.
---

# Player Preferences

[TOC]

Player preferences are what players change themselves on the settings screen: the volume, the text speed, the auto-play speed and, in some games, the language and the window size. The game keeps them in its storage under the name `Settings` as soon as they change, and reads them back the next time it opens. They belong to the player, not to a playthrough: save files don't include them, and going back in the story doesn't undo them.

![The settings screen: four volume sliders for music, sound, voice and video on the left; Text Speed and Autoplay Speed sliders on the right|The starter game's settings screen.](../assets/configuration/settings-screen.webp)

## Set the defaults

The end of `js/options.js` sets the preferences a new player starts with:

```js
// Initial Settings
monogatari.preferences({

  // Initial Language for Multilanguage Games or for the Default GUI Language.
  'Language': 'English',

  // Initial Volumes from 0.0 to 1.
  'Volume': {
    'Music': 1,
    'Voice': 1,
    'Sound': 1,
    'Video': 1,
  },

  // The size of the desktop app's window when the ForceAspectRatio setting
  // is 'Global'. It must have the shape of the AspectRatio setting: the
  // settings screen offers sizes from 640x360 up to the screen's size, such
  // as 1024x576, 1280x720 and 1920x1080 for 16:9. This has no effect on web
  // deployed novels.
  'Resolution': '1280x720',

  // Speed at which dialog text will appear
  'TextSpeed': 20,

  // Speed at which the Auto Play feature will show the next statement
  // It is measured in seconds and starts counting after the text is
  // completely displayed.
  'AutoPlaySpeed': 5,
});
```

Change a value there and reload to try it.

> [!WARNING]
> These are defaults for players who have never opened your game. The first time someone does, the game stores all of their preferences, so a default you change in a later update doesn't reach them: they keep the value stored on their device. To see a new default yourself, open the game in a private (incognito) window, which starts without any stored data, or clear the stored data of the game's address in your browser's site settings.

This call does one more thing: it sets up the game's storage, from the `Name`, `Version` and `Storage` settings above it. Keep it at the end of `js/options.js`, after `monogatari.settings({ … })`. See [Storage Engines](storage-engines.md).

## All preferences

| Preference | Type | Default | Starter game | What it is | Where the player changes it |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Language` | text | `'English'` | same | The language of the interface and, in a [multi-language game](internationalization.md), of the story. | The language selection screen and the settings screen, in a multi-language game only. |
| `Volume` | object | `{ 'Music': 1, 'Voice': 1, 'Sound': 1, 'Video': 1 }` | same | The volume of each kind of audio, from `0` (silent) to `1` (full). | The four volume sliders. |
| `TextSpeed` | number | `20` | same | The pause between two letters of the typing animation, in milliseconds. Lower is faster. | **Text Speed**, from `50` at its left end to `1` at its right end. |
| `AutoPlaySpeed` | number | `5` | same | Seconds auto-play waits before moving on. | **Autoplay Speed**, from `0` to `60`. |
| `Resolution` | text | `'1280x720'` | same | The window size of a desktop build, as `'1280x720'`, or `'fullscreen'`. Not used on the web. | **Resolution**, in some desktop builds only (see [Window size](#window-size-in-desktop-builds)). |

## Read and change preferences from code

```js
// Read one preference.
const language = monogatari.preference('Language');
const musicVolume = monogatari.preference('Volume').Music;

// Change one preference. It's stored right away.
monogatari.preference('TextSpeed', 30);
```

`monogatari.preference(name, value)` changes a preference and stores it. `monogatari.preferences({ … })` merges several into the current ones for this session only, which is what `js/options.js` does to set the defaults. Add `true` to store them as well:

```js
monogatari.preferences({ 'AutoPlaySpeed': 3 }, true);
```

`Volume` is one preference holding four channels. `monogatari.preference('Volume', value)` replaces the whole object, so pass all four channels, or the ones you leave out are lost:

```js
monogatari.preference('Volume', {
  'Music': 0.3,
  'Voice': 1,
  'Sound': 0.3,
  'Video': 1,
});
```

Reading a preference that doesn't exist throws an error (`Tried to access non existent preference with name 'Volumes'.`). Passing `null` as the value reads the preference instead of changing it. `monogatari.preferences()` with no argument returns them all.

You can change preferences from your script, for example in a function statement that answers a choice:

```js
monogatari.script({
  'Start': [
    () => {
      monogatari.preference('Volume', {
        'Music': 0.3,
        'Voice': 1,
        'Sound': 0.3,
        'Video': 1,
      });

      return true;
    },
    'The music is quieter now.',
    'end',
  ],
});
```

After a function statement, the game moves on to the next line by itself unless the function returns `false`. The change is stored like any other preference, so it stays after the player loads a save or reopens the game.

## Volume

| Channel | What it controls |
| :--- | :--- |
| `Music` | [`play music`](../script-actions/play-music.md), and the main menu's music. |
| `Voice` | [`play voice`](../script-actions/play-voice.md). |
| `Sound` | [`play sound`](../script-actions/play-sound.md). |
| `Video` | The sound of [videos](../script-actions/show-video.md). |

When the player moves a slider, the new volume applies to what's already playing and is stored.

On an iPhone, web pages can't set the volume of each sound, so the settings screen shows **Audio settings are not supported on iOS** instead of the sliders. The game decides this from the browser's description of the device (it says iPhone or iPod), so an iPad still shows the sliders.

## Text speed

`TextSpeed` is the pause, in milliseconds, between two letters as a line types out. Each pause is a little longer at random, by up to half of it, so the typing looks less mechanical. Lower is faster: in a test, a line of 92 letters took about 1.2 seconds at `1`, 2.5 seconds at `20` (the default) and 5.5 seconds at `50`. At `1` the speed is limited by how often the screen redraws.

The **Text Speed** slider is faster to the right: its right end sets `1` and its left end `50`. Before 2.9.0 it ran the other way, with the slowest speed at the right. A default above `50` works, but the slider shows it at its left end and sets it to `50` or less as soon as the player moves it.

A change from your code (`monogatari.preference('TextSpeed', 30)`) applies from the next line on.

When the `TypeAnimation` setting is off, lines appear at once and the slider is hidden. [Text, Skip and Auto-play](text-and-auto-play.md) has the settings around it.

## Auto-play speed

`AutoPlaySpeed` is how many seconds auto-play waits between lines. The **Autoplay Speed** slider goes from `0` to `60`. Auto-play reads the value when the player turns it on, so a change made while it runs applies the next time it's turned on. See [Auto-play](text-and-auto-play.md#auto-play).

## Language

`Language` picks the interface's language and, in a multi-language game, the version of the script the player reads:

```js
monogatari.preferences({
  'Language': 'Español',

  // …the other preferences
});
```

The value is the language's name as Monogatari's interface translations call it (`'Español'`, not `'Spanish'`). [Internationalization](internationalization.md#the-languages-monogatari-ships) lists them. In a game with a single script, `Language` only changes the interface, and the player has no way to change it: the language selector appears on the settings screen of multi-language games only.

## Window size in desktop builds

This part only applies to games packaged as desktop apps with Electron or Electrobun, which needs a computer with tools installed (see [Desktop](../guides/releasing/desktop.md)). The behavior below was checked in the starter game's Electron and Electrobun apps, on Linux.

With the `ForceAspectRatio` setting at `'Global'`, the desktop window can't be resized by dragging (in the Electron app; Electrobun can't lock a window's size). The settings screen then lists window sizes in your `AspectRatio` shape and **Full Screen**: for `16:9`, from 640 × 360 up to the size of the screen, in steps of 128 × 72. When the game starts, it sets the window to the `Resolution` preference, and it stores every size the player picks.

A `Resolution` the list doesn't offer opens the window at the largest listed size that fits inside it, so the window keeps your game's shape: `'800x600'` in a `16:9` game opens at 768 × 432, and that size is stored as the player's preference. Before 2.9.0, the default was `'800x600'` and the window opened at that size.

With any other `ForceAspectRatio`, the window can be resized freely, the settings screen hides **Resolution** and the preference isn't used.

## Related pages

- [Game Settings](game-settings.md): the settings only you change.
- [Settings Screen](../components/settings-screen.md): the screen itself, and how to change it.
- [Saving and loading](../guides/saving-and-loading.md): what the player keeps in save files.
