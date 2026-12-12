---
title: FAQ
order: 3
description: Short answers to the questions people ask most about Monogatari 2.10.0, from licensing and the tools you need to keyboard shortcuts and where saves are kept.
---

# FAQ

[TOC]

## Is Monogatari free?

Yes. Monogatari is released under the MIT License: you can use it for free and commercial games alike, change it, and ship it with your game. Keep the `LICENSE` file that comes in the starter game's `engine/` folder. The sample art, Yui, Mio and the Palacio de Bellas Artes, isn't part of that: see the next question.

## Can I use Yui, Mio and the tutorial's backgrounds in my game?

Yui and Mio, the characters of the tutorial and of these docs, and the pictures of the Palacio de Bellas Artes used as their backgrounds, were drawn by [Queen BeeBee](https://queenbeebee.carrd.co/) for the Monogatari project. Unlike the engine, they aren't covered by the MIT License. They come with terms of their own, in `TERMS.txt` in the [tutorial assets](https://storage.monogatari.io/releases/monogatari-tutorial-assets-v2.9.0.zip) and in the [character art download](https://storage.monogatari.io/releases/monogatari-characters-v2.9.0.zip):

- **You may** use them to learn and to try things out, and in a game you give away for free, changed or not (cropped, mirrored, recolored, the characters' parts combined into new expressions).
- **You must always credit Queen BeeBee**, by name and with a link to `https://queenbeebee.carrd.co/`, in your game's credits and wherever you share it: "Yui, Mio and the backgrounds by Queen BeeBee (https://queenbeebee.carrd.co/)".
- **You may not use them in anything that makes money**: a game or app that is sold or asks for money (a price, pay-what-you-want, donations, paid content, in-app purchases, subscriptions or ads), merchandise, or selling the pictures.
- **You may not use them with AI**: to train or test a model, as input or reference for AI-made pictures or video, or by uploading them to a service that does that.

Any other use needs permission first; ask on [GitHub](https://github.com/Monogatari/Monogatari/issues) if you're not sure. For a game you'll sell, draw or commission pictures of your own: the engine itself is free for commercial games.

## Is it really a game engine?

For making a visual novel, yes. Under the hood, Monogatari is a library for building web pages that happen to be games: your game is a web page, and the browser does the drawing, the sound and the input. That's why it runs anywhere a modern browser does, and why a game is a folder of plain files you can open, edit and put online.

## What do I need to make a game?

A browser and a way to edit text files. Nothing to install, no terminal, no account. You write your story in `js/script.js` and open `index.html` in the browser to play it. [Start Here](../start-here/README.md) walks you through it.

Some optional tools need a computer: a local web server, the desktop builds, the npm package. Each page that uses one says so, and what it's for.

## Do I need a web server?

Not to start. Opened from its file (by double-clicking `index.html`), the game shows its scenes, characters and dialog. Some parts need the game **served**, from a web address that starts with `http://` or `https://`: opened from its file, the audio effects don't apply, save pictures come out black and the game can't play offline. Putting the game online serves it, with no tools. [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) has the full list.

## Can I make a game on a phone or a tablet?

Monogatari runs in phone and tablet browsers, and so do its error dialogs. To make a game on one, you need an app that can open the game's folder, edit its `.js` and `.css` files, and open `index.html` in a browser, or a way to put the folder online and open it from there. Most phone browsers have no console, so read problems from the error dialogs; [Diagnosing Errors](diagnosing-errors.md) explains them.

## Do I need to know JavaScript?

A little. The script is a list of lines in quotes, separated by commas, inside a few brackets, and the tutorials show every piece you write. Most mistakes are a missing comma or quote; [Troubleshooting](troubleshooting.md#the-game-doesnt-start-after-i-edited-a-file) shows how to find them. You don't need TypeScript: the engine is written in it, but your game is plain JavaScript.

## Which version of Monogatari do these docs describe?

Monogatari **2.10.0**, the version in `monogatari-v2.10.0.zip`. To check a game's version, open it in the browser, open the [console](diagnosing-errors.md#the-browser-console), type `monogatari.version` and press <kbd>Enter</kbd>: it answers `'2.10.0'`. A game made with Monogatari v1 has no `engine/` folder; see [Upgrading from v1.4.1](../upgrading/from-v1.4.1.md).

## What keyboard shortcuts do players have?

While playing:

| Keys | What they do |
| :--- | :--- |
| <kbd>Space</kbd>, <kbd>→</kbd> | Go on to the next line. |
| <kbd>←</kbd> | Go back, when the `AllowRollback` setting is `true`, as in the starter game. |
| <kbd>Esc</kbd> | Open or close the settings. |
| <kbd>H</kbd> | Hide or show the text box. |
| <kbd>S</kbd> | Start or stop skipping, when the `Skip` setting is above `0`. |
| <kbd>Shift</kbd> + <kbd>S</kbd> | Open the save screen. |
| <kbd>Shift</kbd> + <kbd>L</kbd> | Open the load screen. |
| <kbd>Shift</kbd> + <kbd>Q</kbd> | Quit to the main menu, after asking. |

A click or a tap on the game does what <kbd>Space</kbd> does.

## Where are the players' saves kept?

In the player's browser, for the site the game runs on. The starter game stores them with the browser's IndexedDB, under the game's `Name` setting. Clearing the browser's data for the site deletes them, and a game opened from its file and the same game online have separate saves. See [Saving and loading](../guides/saving-and-loading.md) and [Troubleshooting](troubleshooting.md#saves-disappeared-or-dont-load).

## My game is stuck or shows an error. What do I do?

Read the error dialog, if one opened: [Diagnosing Errors](diagnosing-errors.md) explains each one. If nothing opened, [Troubleshooting](troubleshooting.md) goes through the usual causes.

## Who makes Monogatari?

Monogatari is open source, made by its author and the people who contributed to it on [GitHub](https://github.com/Monogatari/Monogatari).
