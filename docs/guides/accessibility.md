---
title: Accessibility
order: 11
description: What Monogatari 2.10.0 does for players with disabilities, what it doesn't do, and what you can do in your own files so your story reaches more players.
---

# Accessibility

Some of your players will play with a keyboard alone, read slowly, need larger text, use a screen reader, or get sick from moving pictures. This page lists what Monogatari 2.10.0 does for them, what it doesn't, and what you can do in your game's files. It only describes what the engine really does; where it falls short, the page says so.

[TOC]

## What the engine does

### Keyboard play

The menus are made of real buttons, so a keyboard can reach them: <kbd>Tab</kbd> moves from button to button and <kbd>Enter</kbd> presses the one with the focus. During the story, <kbd>Space</kbd> or <kbd>→</kbd> shows the next line and <kbd>←</kbd> goes back, and other keys open the save, load and settings screens. [Keyboard shortcuts](the-interface.md#keyboard-shortcuts) lists them all.

Two things trip keyboard players up:

- <kbd>Space</kbd> doesn't press a button. During the story it moves the story on instead, even when a quick menu button has the focus. Use <kbd>Enter</kbd>.
- Auto-play has no key: the quick menu's **Auto** button is the way to turn it on. Before 2.9.0, the help screen listed an <kbd>A</kbd> key for it that did nothing.

### Reading at the player's pace

- **Text speed.** The Text Speed slider on the settings screen sets the pause between letters as the text types out: to the right is faster, to the left slower. Clicking while a line types shows the rest of it.
- **No time pressure by default.** The story waits for the player after each line. Auto-play only runs when the player turns it on, and its speed is a slider on the settings screen too.
- **The log.** The **Log** button of the quick menu shows the lines the player has read so far.
- **Hide.** The **Hide** button and the <kbd>H</kbd> key hide the text box, so the player can look at the whole scene.

### Sound

The settings screen has separate volumes for music, sound effects, voices and videos, so a player can turn the music down and keep the voices. On iPhones and iPads the sliders aren't there: the device's own volume controls all sound.

### Screen readers

A **screen reader** reads the screen aloud (or on a braille display) for players who can't see it.

- **New lines are read as they appear.** Each line of dialog is read whole, with the speaker's name first ("Yui: Hello there."), as soon as it appears, while the text box types it out for everyone else. Lines are not read while the player skips through them.
- **Character sprites are described** by the character's name and the sprite's name: `show character y happy` is read as "Yui, happy". Name your sprites with words (`happy`, `worried`) rather than numbers, and players who can't see them still know who is on stage and how they look.
- **Every button and slider has a name.** The round back buttons are read as "Back", the quick menu's buttons by their labels even on phones, where only their icons show, and the settings sliders by the text above them ("Music Volume", "Text Speed").

### Zoom

On a computer, players can zoom the page with the browser. On phones and tablets, they can pinch to zoom the starter game; a quick double tap still only moves the story on.

### Reduced motion

Every major system has an accessibility setting to reduce motion. When it's on, the engine's transitions and animations (the ones you write with `with`, like `show scene afternoon with fadeIn` or `show character y happy with bounceIn`) finish at once instead of playing. The text still types out letter by letter; set the text speed to its fastest, or turn off `TypeAnimation` in `js/options.js`, for text that appears whole.

### The page's language

The page's `lang` attribute follows the player's language, so a screen reader reads the game with the right voice. A language written from right to left, such as Arabic, turns the page right to left.

## What the engine doesn't do

- **Backgrounds and images have no descriptions.** A screen reader can't say what a scene or an image from `show image` shows. Describe what matters in a line of narration (see below).
- **No text size setting.** The game has no font size choice of its own; players zoom the page instead.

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

### Let players zoom on phones

A game started from 2.8.1 or earlier turns pinch zoom off in its `index.html`. Find the viewport line near the top:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, maximum-scale=1">
```

and remove `, user-scalable=no, maximum-scale=1`, so it reads:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

### Set the game's language

Screen readers pick their voice from the page's language. The engine sets it from the `Language` preference: a game in Spanish has `'Language': 'Español'` in `js/options.js`, and the page then says `lang="es"`, also when the player changes the language. See [Translating Your Game](translating-your-game.md#a-game-in-one-language-other-than-english).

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
