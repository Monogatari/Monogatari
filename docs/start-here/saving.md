---
title: Saving and Loading
order: 11
description: What players can do in every Monogatari game without any work from you, from saving and loading to going back, the log and the keyboard keys.
style: styles/docs.css
---

# Saving and Loading

Your story is written. This page doesn't change it: it shows what players can already do in your game, because every Monogatari game comes with it. Try each part as you read.

## The bar under the text box

While the story plays, a row of buttons sits at the bottom right of the screen: the **quick menu**.

| Button | What it does |
| :--- | :--- |
| **Back** | Goes back one line, with the screen as it was. Players can go back several lines, past a choice too, and pick another answer. |
| **Hide** | Hides the text box to see the picture. Click **Show**, which takes its place, or press <kbd>H</kbd>, to bring it back. |
| **Log** | Shows the lines read so far. |
| **Auto** | Turns on auto-play: the story moves on by itself, one line after another. |
| **Save** | Opens the save screen. |
| **Load** | Opens the load screen. |
| **Settings** | Opens the settings: text speed, the volume of music, voices, sound and video, and more. |
| **Quit** | Ends the game, after asking, and goes back to the main menu. |

## Save a game

Click **Save**. The save screen opens, with a field for the save's name, already filled in with the date and time. Type a name if you like, such as *By the palace*, and click the **Save** button next to it. A card for your save appears, with a picture on it.

The picture depends on how the game was opened. Opened from its file, it's black, with only the text box's line in small letters: the browser doesn't let the game copy the backgrounds and characters into a picture. Once the game is served (see [Open your game](open-your-game.md#what-works-opened-from-a-file)), the picture shows the moment you saved.

<div class="docs-compare">

![The save screen: a field with "By the palace" and a Save button, and one save card below whose picture is black, with a small line of text at its bottom and the date under it|Opened from the file: a black picture.](../assets/start-here/save-screen-from-file.webp)

![The same save screen, where the card's picture shows the palace with the text box and its line at the bottom|Served: the card shows the moment you saved.](../assets/start-here/save-screen.webp)

</div>

Clicking a card that's already there saves over it, after asking you to confirm. The **×** at the card's corner deletes the save, after asking too. The arrow at the top left goes back to the game.

## Load a game

Click **Load** in the quick menu, or on the main menu. The load screen lists your saves under *Saved Games*; click one, and the game continues from that moment, with the same background, characters and variables. Try it: save in the middle of the story, reload the page, and load your save from the main menu.

## The keyboard

On a computer, players can play without the mouse:

| Key | What it does |
| :--- | :--- |
| <kbd>Space</kbd> or <kbd>→</kbd> | Next line |
| <kbd>←</kbd> | Back one line |
| <kbd>H</kbd> | Hide or show the text box |
| <kbd>Esc</kbd> | Open or close the settings |
| <kbd>Shift</kbd>+<kbd>S</kbd> | Open the save screen |
| <kbd>Shift</kbd>+<kbd>L</kbd> | Open the load screen |
| <kbd>Shift</kbd>+<kbd>Q</kbd> | Quit to the main menu, after asking |

The **Help** button on the main menu shows the quick menu's buttons and these keys to your players.

## Autosave

The game can also save by itself every few minutes. The starter game has it off. To turn it on, open `js/options.js` and set `'AutoSave'` to a number of minutes:

```js
  // Time interval between autosaves (In Minutes). Default: 0 (Off)
  'AutoSave': 5,
```

Autosaves get their own part of the load screen, *Auto Saved Games*. The game fills the autosave slots one after another, as many as the `'Slots'` setting says (10 in the starter game), then writes over the oldest one.

## Where saves are kept

Saves aren't files in your game's folder. Each player's browser keeps them, on their own device, for the address the game was opened from. So:

- Your saves while you work from the file are separate from the ones you'll have once the game is served or online.
- A player who clears their browser's data loses their saves.
- Saves are kept under your game's name, the `'Name'` setting in `js/options.js`. Choose the name before you share the game: if you change it later, players' saves seem to disappear.

The player's settings are kept the same way, so the text speed or volume they chose is still there next time.

[Saving and loading](../guides/saving-and-loading.md) explains what your game can change: the number of slots, where saves are kept, turning off going back, and more.

## Next

[When something goes wrong](when-something-goes-wrong.md): read the messages Monogatari shows, and fix the usual mistakes.
