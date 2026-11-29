---
title: Accessibility
order: 11
description: What Monogatari 2.8.1 does for players with disabilities, what it doesn't do, and what you can do in your own files so your story reaches more players.
---

# Accessibility

Some of your players will play with a keyboard alone, read slowly, need larger text, use a screen reader, or get sick from moving pictures. This page lists what Monogatari 2.8.1 does for them, what it doesn't, and what you can do in your game's files. It only describes what the engine really does; where it falls short, the page says so.

[TOC]

## What the engine does

### Keyboard play

The menus are made of real buttons, so a keyboard can reach them: <kbd>Tab</kbd> moves from button to button and <kbd>Enter</kbd> presses the one with the focus. During the story, <kbd>Space</kbd> or <kbd>→</kbd> shows the next line and <kbd>←</kbd> goes back, and other keys open the save, load and settings screens. [Keyboard shortcuts](the-interface.md#keyboard-shortcuts) lists them all.

Two things trip keyboard players up:

- <kbd>Space</kbd> doesn't press a button. During the story it moves the story on instead, even when a quick menu button has the focus. Use <kbd>Enter</kbd>.
- The help screen lists <kbd>A</kbd> for auto-play and <kbd>S</kbd> for skipping, and neither key does anything in 2.8.1.

### Reading at the player's pace

- **Text speed.** The Text Speed slider on the settings screen sets the pause between letters as the text types out: to the left is faster, to the right slower. Clicking while a line types shows the rest of it.
- **No time pressure by default.** The story waits for the player after each line. Auto-play only runs when the player turns it on, and its speed is a slider on the settings screen too.
- **The log.** The **Log** button of the quick menu shows the lines the player has read so far.
- **Hide.** The **Hide** button and the <kbd>H</kbd> key hide the text box, so the player can look at the whole scene.

### Sound

The settings screen has separate volumes for music, sound effects, voices and videos, so a player can turn the music down and keep the voices. On iPhones and iPads the sliders aren't there: the device's own volume controls all sound.

### Reduced motion

Every major system has an accessibility setting to reduce motion. When it's on, the engine's transitions and animations (the ones you write with `with`, like `show scene classroom with fadeIn` or `show character y happy with bounceIn`) finish at once instead of playing. The text still types out letter by letter; set the text speed to its fastest, or turn off `TypeAnimation` in `js/options.js`, for text that appears whole.

## What the engine doesn't do

- **Screen readers aren't told about new lines.** A **screen reader** reads the screen aloud (or on a braille display) for players who can't see it. The text box is plain text on the page, so a screen reader can read it when the player moves to it, but nothing announces a new line when it appears.
- **Pictures have no descriptions.** Characters, backgrounds and images have no alternative text, so a screen reader can't say what they show.
- **Some controls have no names.** The round back buttons of the screens are an arrow icon with no text, and the settings sliders aren't labelled for screen readers: a screen reader says "button" and "slider" with no name.
- **No text size setting.** The game has no font size choice of its own. On a computer, players can zoom the page with the browser. On phones and tablets, the starter's `index.html` turns pinch zoom off: its viewport tag says `user-scalable=no, maximum-scale=1`.
- **The page's language isn't set for the player's language.** `index.html` says English (`lang="en"`) until you change it, whatever language the game is in.

## What you can do

### Keep words in text, not only in pictures and sound

- **Words drawn in a picture** (a sign, a note, a title card) can't be read aloud or translated. Put them in the dialog as well.
- **Voiced lines** should also be in the text, as they are when the voice plays with a dialog line. A sound that matters to the story (a knock at the door) deserves a line of narration.
- **What a picture shows**, when it matters to the story, can go in a line of narration: `'The letter is in Yui\'s handwriting.'` serves every player.

### Leave time to read and choose

Timed choices and timers give a slow reader less time than everyone else. Use them rarely, give them a generous time, or keep a way through the story that doesn't depend on them.

### Keep the text readable

- If you change colors in `style/main.css` (a name color, a text box color, a title over a picture), check that the text still stands out from what's behind it. Light text over a light picture is a common problem; see the title screen example in [The Game's Interface](the-interface.md#give-it-a-background-picture).
- Don't let color alone carry meaning. If a choice in red is the dangerous one, say so in its words too.

### Set the page's language

Change `lang="en"` at the top of `index.html` to your game's language code (`lang="es"` for Spanish, `lang="ja"` for Japanese). Screen readers use it to pick their voice. See [Translating Your Game](translating-your-game.md#a-game-in-one-language-other-than-english).

### Don't remove the ways to slow down

Keep the Log and Hide buttons, the text speed setting and the Back button unless your story truly needs them gone: some players can't play without them.

## Check your game

- **Keyboard.** Put the mouse away and play from the title screen to the end: start, read, choose, save, load, change a setting, quit. Every place you get stuck is a place a keyboard player gets stuck.
- **Slow reading.** Set the text speed slider all the way to the right and play a scene.
- **Reduced motion.** Turn on your system's reduce motion setting and play a scene with transitions.
- **Zoom.** Zoom the browser to 150% on a computer and look at every screen.

## Related

- [The Game's Interface](the-interface.md): the menus, the settings screen and the keyboard shortcuts.
- [Player Preferences](../configuration-options/player-preferences.md): the starting text speed, auto-play speed and volumes.
- [Style and Design](../style-and-design/README.md): changing colors and fonts in `style/main.css`.
