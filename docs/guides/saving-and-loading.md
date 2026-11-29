---
title: Saving and Loading
order: 9
description: How players save and load their game, what a save keeps, how to turn on autosaves, and how to keep old saves working when you update your game.
---

# Saving and loading

Players can stop your game and come back to it later. The starter game already lets them save and load, with no changes from you. This page shows what players can do, how your game can save on its own (autosaves), where saves are kept, and how to keep saves working when you release an update.

Settings go in `js/options.js`, inside `monogatari.settings({ … })`. Each one is described in full in [Saving](../configuration-options/saving.md).

[TOC]

## What a save keeps

A **save** is a copy of where the player is: the label and line of the script, the scene, the characters and images on screen, the music and sounds playing, the values of your game's variables (the ones in `js/storage.js`), and the history the Back button uses, so the player can still go back after loading. Each save sits in a **slot**, which the save and load screens show as a card with a picture, a name and a date.

## What the player can do

### Save

The **Save** button of the quick menu, or <kbd>Shift</kbd> + <kbd>S</kbd>, opens the save screen. Its name field starts with the date and time; the player can type a name of their own and press **Save**. Every save made this way goes in a new slot and appears on the screen at once. There's no other message. When the name field is empty, pressing Save does nothing.

![The save screen: a name field that says "Rooftop" and a Save button, and two saves below it, each a card with a picture of the game at that moment, a name in its corner and a date|The save screen with two saves, "Classroom" and "Rooftop".](../assets/guides/saving-save-screen.webp)

To replace an old save instead, the player clicks its card. The game asks "Are you sure you want to overwrite this slot?" and shows the save's name in a field, so the player can change it before pressing **Overwrite**.

![The question "Are you sure you want to overwrite this slot?" over the save screen, with the name "Classroom" in a field and the Overwrite and Cancel buttons|Overwriting a save. The name can be changed before overwriting.](../assets/guides/saving-overwrite.webp)

Players reach the save screen only during a game: the title screen has no Save button, and <kbd>Shift</kbd> + <kbd>S</kbd> does nothing there.

### Load

The **Load** button, on the main menu and on the quick menu, opens the load screen; during the game, <kbd>Shift</kbd> + <kbd>L</kbd> does too. Clicking a card loads that save: the current game is cleared, the saved one is put back, and its line shows again. From the main menu, that starts the game at that point. The load screen has up to two sections:

- **Saved Games**: the saves the player made.
- **Auto Saved Games**: the [autosaves](#turn-on-autosave). This section only appears when autosave is on.

![The load screen with a Saved Games section holding one save called Classroom, and an Auto Saved Games section holding three autosaves whose names are dates|The load screen with a save and three autosaves.](../assets/guides/saving-load-screen.webp)

After loading, the player can go back through the lines before the save with the Back button.

### Delete a save

Each card has a small round button with a cross in its corner. It asks "Are you sure you want to delete this slot?", with the save's name, and deletes the save when the player presses **Delete**.

## Where saves are kept

Saves are kept by the player's browser, on the player's device, separately for each website. A few things follow:

- The same game opened from a different place (from its files, then from a website, or from two websites) doesn't see the saves made in the other one.
- A player who clears the browser's data for the site, or plays in a private window and closes it, loses the saves.
- When the game starts, it asks the browser to keep its data even when the device runs low on space. A browser can say no; while you develop, the browser's console then shows "Persistent Storage permission has been denied".
- The game's `Name` setting is part of where its data is kept: the starter game's `'My Visual Novel'` becomes a database called `my-visual-novel`. Choose the name once, before you release the game, and don't change it afterwards: under a new name, the game finds no saves and no settings. Mark new releases with the `Version` setting instead.

The starter game keeps its data in the browser's IndexedDB database (the `Storage` setting in `js/options.js`). The pictures of the save cards go in a second database next to it, named after the first with `_Screenshots` at the end. Other places, such as a server of your own, are described in [Storage Engine](../configuration-options/storage-engines.md).

## Turn on autosave

Autosaves are off in the starter game. The `AutoSave` setting turns them on with a number of minutes:

```js
// Save every 5 minutes
'AutoSave': 5,
```

Autosaves go round a set of slots: the first in slot 1, the next in slot 2, and so on up to the number in the `Slots` setting (10 in the starter game), then slot 1 again. The load screen shows them under Auto Saved Games. An autosave has no name of its own, so its card shows the date and time it was made in its corner as well, written in the long form the computer stores (`2026-11-28T12:52:28.915-06:00`).

Some details that matter when you choose the number:

- The minutes count from the moment the game opens, on the title screen too. An autosave only happens while a game is being played; when the time comes on the title screen, nothing is saved, but the next autosave still moves on to the next slot.
- Every time the page opens, autosaves start again from slot 1, so the first autosave of a new visit replaces the one in slot 1, whatever its age.
- An autosave made while the game screen shows has a picture of it. One made while the player is on another screen (the settings, say) shows the scene behind it instead.

## Pictures on save cards

With the `Screenshots` setting on (it is in the starter game), each save keeps a small picture of the game screen. A save from the save screen keeps the picture taken as the screen opened. Without the setting, a card shows the scene's image instead, without the characters or the text box.

The pictures need the game to be served from a website or a local server. Opened from its file, a save's picture comes out black in Chrome and in Firefox, with only the text box in it, because the browser doesn't let the game read its own images. [Open your game](../start-here/open-your-game.md#what-works-opened-from-a-file) lists what else differs when the game is opened from a file.

The comment next to the setting in `js/options.js` also warns that images loaded from another website come out black unless that website allows it. Keep your images in your game's `assets` folder and this doesn't come up.

## Limit what players can do

- **No going back.** `'AllowRollback': false` removes the Back button and the <kbd>←</kbd> key. Saves still work.
- **No Save button.** Remove it from the quick menu inside the `init` function of `js/main.js` (see [The Game's Interface](the-interface.md#where-menu-changes-go)):

  ```js
  monogatari.component('quick-menu').removeButton('Save');
  ```

  <kbd>Shift</kbd> + <kbd>S</kbd> still opens the save screen; that shortcut can't be removed. Autosaves keep working.

## Keep saves working when you update your game

Players keep their saves when you release a new version. A save remembers its place as a label name and a line number in that label, so changing the script can move or break that place:

- **New labels** don't bother old saves.
- **Lines added or removed** in a label move its saves: a save loads at the same line number, which is now a different line. Add new lines after the place players are likely to have saved, or in new labels.
- **A renamed or deleted label** breaks every save made in it. Loading such a save leaves the player on an empty screen, and the browser's console shows `Cannot read properties of undefined (reading 'length')`. Keep the old label names.
- **A new variable in `js/storage.js`**: old saves get its starting value when they load.
- **The `Name` setting**: don't change it. Change `Version` for each release.

When an update needs to change the data your game has stored, `monogatari.upgrade()` lets you write the change: see [Storage Engine](../configuration-options/storage-engines.md).

## Save and load from your own code

`monogatari.saveTo()` and `monogatari.loadFromSlot()` let your own code save and load, and the `willLoadGame` and `didLoadGame` events tell it when a save loads. A save made while no game is being played (on the title screen) does nothing. See the [Engine API](../engine-api/README.md).

## Related

- [Saving](../configuration-options/saving.md): every save setting, with its default.
- [Save Screen](../components/save-screen.md), [Load Screen](../components/load-screen.md) and [Save Slot](../components/save-slot.md): the screens and cards, and how to style them.
- [The Game's Interface](the-interface.md): the quick menu and the keyboard shortcuts.
