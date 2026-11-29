---
title: When Something Goes Wrong
order: 12
description: Read Monogatari's error dialogs, open the browser console in Chrome, Firefox, Safari and Edge, and fix the mistakes beginners make most, including the ones that show no message.
style: styles/docs.css
---

# When Something Goes Wrong

Everyone who writes a game makes mistakes: a missing comma, a name spelled two ways. Monogatari points out many of them, and this page lists the ones it doesn't, so you can recognize them all.

[TOC]

## Where Monogatari tells you

### Error dialogs while you play

When a statement can't run, because it names a character, a sprite or a label that doesn't exist, a dialog opens when the story reaches it:

![A dialog titled 'The sprite "suprised" for character "y" does not exist'. Under Details it lists Character: y, Missing Sprite: suprised, Available Sprites: normal, happy, surprised, sad, the statement "show character y suprised", Label: Start and Step: 7, and a Help section below|A misspelled sprite name. The dialog lists the names that do exist.](../assets/start-here/sprite-not-found.webp)

The dialog says what's wrong in its title, then lists the details:

- **The names that exist**, such as *Available Sprites*, so you can see the right spelling.
- **The statement** as you wrote it.
- **The label and the step**: where the statement is. Steps are counted from 0, so *Step: 7* is the *eighth* statement of the label `'Start'`.

Fix the name in `js/script.js`, and save. To close the dialog, scroll down to the **Ok** button at its bottom. After a dialog like this, the game can't go past the statement that failed, so reload the page before you try again.

### The browser console

The **console** is a panel of the browser where web pages write messages for their developers. Monogatari writes a lot there while you make your game: every statement it runs, every warning and every error, including the ones that never get a dialog. Players don't see it unless they open it.

To open it, on a computer:

| Browser | Windows and Linux | macOS |
| :--- | :--- | :--- |
| Chrome | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>J</kbd> | <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>J</kbd> |
| Edge | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>J</kbd> | <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>J</kbd> |
| Firefox | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>K</kbd> | <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>K</kbd> |
| Safari | | Once: **Safari** › **Settings…** › **Advanced**, and check **Show features for web developers**. Then <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>C</kbd>. |

The console opens at the side or the bottom of the window. Errors are red, and warnings are yellow. Next to each message, the console names the file and the line it comes from.

> [!NOTE]
> Browsers on phones and tablets have no console. There, the dialogs are what you have, and the mistakes on this page that show no dialog are worth checking one by one.

A few messages are normal, and you can ignore them:

- *Lit is in dev mode*, a warning from a library the engine uses.
- *Persistent Storage permission has been denied*, in Chrome.
- *There was no settings saved*, the first time a game opens in a browser.
- Opened from the file: *Service Workers are not available when opening the index.html file directly in your browser*. Offline play needs the game served.
- Opened from the file, in Chrome: *Not allowed to load local resource: blob:null/…* and *Failed to load worklet*, twice each. They're about audio effects, which need the game served.

## The game doesn't start: a comma, a quote or a bracket

This is the most common mistake. You changed `js/script.js`, reloaded, and the game won't start.

A typo stops the browser from running `js/script.js` at all, so Monogatari never received your script. Your labels are still in the file. A dialog titled *An Unknown Error Occurred* opens, and what it says depends on the browser and on how you opened the game:

- **Served, in any browser,** it shows the browser's message, the file and the line.
- **Opened from the file, in Chrome,** it only says *Script error.*, with an empty file and line 0. Chrome doesn't tell the page where the error is.
- **Opened from the file, in Firefox,** it says *Script error.* and names the file, with line 0.

<div class="docs-compare">

![A dialog titled "An Unknown Error Occurred" that says "Script error.", with an empty File and Line 0, and help about missing commas|Opened from the file, in Chrome: no file, no line.](../assets/start-here/script-error-file.webp)

![The same dialog, served: "Uncaught SyntaxError: Unexpected string", File: http://127.0.0.1:5412/js/script.js, Line: 107|Served: the file and the line. Look at line 107, and at the line before it.](../assets/start-here/script-error-served.webp)

</div>

When you close it, a second dialog says *"Start" Label was not found*, because the script never arrived. Close that one too: the page stays blank, without the main menu, until you fix the typo.

The console always names the file and the line, in Chrome and Firefox, opened from the file or served. The line is where the browser noticed the problem. The mistake is on that line or the one before it: for a missing comma, it's usually the line before.

The usual causes:

<div class="docs-compare">

```js
// A missing comma after a statement
'The last bell of the day rings.'
'show scene classroom with fadeIn',

// An apostrophe between single quotes
'y Oh, you're still here too?',

// A curly quote around a statement
‘y Hey, look.’,
```

```js
// Fixed
'The last bell of the day rings.',
'show scene classroom with fadeIn',

// Fixed: double quotes around the line
"y Oh, you're still here too?",

// Fixed: straight quotes
'y Hey, look.',
```

</div>

A missing bracket does the same: every `{` needs its `}`, and every `[` its `]`. Look first at the last thing you changed. A code editor helps here, because its colors change at the exact place a quote or a bracket goes wrong.

### A typo in js/main.js

A typo in `js/main.js` shows **no dialog at all**: the page stays blank, light gray, without the main menu. A typo stops the browser from running the whole file, and the line that turns Monogatari's dialogs on, `monogatari.debug.level(5);`, is in it. The console names the file and the line, as for `js/script.js`. On a phone, if the page is blank and no dialog opens, check the last change you made to `js/main.js`.

## A name is misspelled

A misspelled name for a character in `show character`, for one of its sprites, or for a label in `jump`, opens a dialog when the story reaches it, as at the top of this page. Three kinds of typo get past the dialogs:

- **A misspelled background.** `'show scene clasroom'` turns the screen black where the classroom should be. Monogatari doesn't know a background called `clasroom`, so it tries to use the word as a color, and there's no such color.
- **A misspelled instruction.** `'shwo scene classroom'` isn't an instruction Monogatari knows, so the text box shows the words *shwo scene classroom* as narration. Instructions are case-sensitive too: `'Show scene classroom'` has the same problem.
- **A misspelled character id in a line.** `'yu Hey, look.'` shows *yu Hey, look.* as narration, with no name above it.

## A picture doesn't show

The background turns black, or a character doesn't appear, and there's no dialog. The file isn't where Monogatari looks for it:

- **The folder:** backgrounds go in `assets/scenes/`, and a character's sprites in `assets/characters/`, inside the character's `directory` (`assets/characters/yui/` for Yui).
- **The file name:** it must match what you wrote, capitals and extension included: `normal.png` isn't `Normal.png` or `normal.PNG`. Some computers ignore the difference, and web hosts don't, so a game that works on your computer can lose pictures online.

On a computer, the console names the file it couldn't find, with an error such as *Failed to load resource: net::ERR_FILE_NOT_FOUND* in Chrome.

## The game stops before a play statement

The game stays on a line, or on an empty text box, and no click moves it. No dialog opens. Look at the statement after it in your script: if it's a `play music`, `play sound` or `play voice`, the game couldn't read the audio file.

- **Opened from the file,** that's expected: music, sounds and voices need the game served. [Music and sound](music-and-sound.md#where-a-play-statement-can-go) shows where a `play` can go so that the game goes on without it, and [Open your game](open-your-game.md#serve-your-game) how to serve your game.
- **Served,** the file isn't where Monogatari looked. Check the name in the list of music or sounds, the folder (`assets/music/` for music, `assets/sounds/` for sounds) and the file name, the same way as for a picture. The console shows the address it tried, with a `404` error.

Reload the page after you fix it: the game can't go on from where it stopped.

## Still stuck

[Troubleshooting](../help/troubleshooting.md) covers more problems, and [Diagnosing Errors](../help/diagnosing-errors.md) explains every error dialog by its title. If none of them helps, [ask for help](../help/README.md#ask-for-help): describe what you see, and paste the part of your script it's about.

## Next

[Share your game](share-your-game.md): put it online.
