---
title: Guides
order: 2
description: How-tos for one task at a time, from writing dialog and choices to saving, translating and releasing your game.
style: styles/docs.css
---

# Guides

Each guide shows how to do one thing in your game: make a character speak, add a choice, play music, let the player save. They start from the starter game's files and give you examples to paste in, with what you should see once you do.

If you're new to Monogatari, do [Start Here](../start-here/README.md) first: it explains the game folder, how to open the game and where each file is. The guides build on it.

> [!NOTE]
> Everything in these guides needs a browser and a way to edit text files, nothing else. That can be a computer, a tablet or a phone, as long as your editor can open the game's folder, change its `.js`, `.css` and `.html` files, and show the game in a browser. When a task can also be done with more tools, that part is labelled optional and comes after the way without them.

## Telling the story

The story itself: what the player reads, sees and hears, and the paths it can take.

<div class="docs-paths">

- [Script and Labels](script-and-labels.md)
  How the script is organized, how to jump between labels and end the game, and how to run your own code.
- [Writing Dialog](writing-dialog.md)
  Narration, character lines, full-screen NVL pages, centered titles, text effects and variables in a line.
- [Characters and Sprites](characters.md)
  Declare characters, show them on the left, center or right, change their expression, and add side images.
- [Scenes and Images](scenes-and-images.md)
  Backgrounds, colors and animations between scenes, and pictures over the scene.
- [Music, Sound and Voice](music-sound-and-voice.md)
  Background music, sound effects and voiced lines: play, loop, fade, pause and stop them.
- [Choices and Branching](choices-and-branching.md)
  Let the player choose, remember the choice, branch on it later, and add a time limit.
- [Variables and Storage](variables-and-storage.md)
  Remember things about the player, undo changes when they go back, and keep data across playthroughs.

</div>

## The game around the story

Everything the player uses besides the story: the menus, their saves, the language, who can play it, and how they get the game in the first place.

<div class="docs-paths">

- [The Game's Interface](the-interface.md)
  The main menu, the quick menu and the screens, and how to change them.
- [Saving and Loading](saving-and-loading.md)
  Save slots, autosaves, and what the player sees.
- [Translating Your Game](translating-your-game.md)
  Offer the game in several languages.
- [Accessibility](accessibility.md)
  What the engine does for players with disabilities, and what you can add in your own files.
- [Releasing Your Game](releasing/README.md)
  Put the finished game on the web, on the desktop, or on phones and tablets.

</div>

## Which file to edit

The guides send you to the same few files of the game folder:

| File or folder | What goes in it |
| :--- | :--- |
| `js/script.js` | The story: labels and statements, characters, and the list of assets (scenes, images, music). |
| `js/storage.js` | Your variables, with the value each one starts with. |
| `js/options.js` | The game's settings, like its name or whether lines type out. |
| `js/main.js` | Your own JavaScript that runs when the game starts, and the debug level. |
| `style/main.css` | Your own styles, to change how the game looks. |
| `index.html` | The page itself: which parts of the interface the game has, and which files it loads. |
| `assets/` | The files: `scenes`, `characters`, `images`, `music`, `sounds`, `voices`, `videos` and more, one folder for each. |

[The Project Folder](../start-here/the-project-folder.md) walks through all of them.

## Looking up every option

The guides show the common way to do each task and link to the full details. For every option of a statement, a component or a setting, go to the references:

- [Script Actions](../script-actions/README.md): every statement you can write in the script.
- [Components](../components/README.md): every part of the interface, its markup and its styles.
- [Configuration](../configuration-options/README.md): every setting and player preference.
- [Engine API](../engine-api/README.md): every method of the `monogatari` object, for your own code.

To write statements or parts of the interface of your own, see [Extending Monogatari](../extending/README.md).
