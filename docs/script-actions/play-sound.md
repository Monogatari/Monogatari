---
title: Play Sound
order: 25
description: Play a sound effect, such as a bell, a door or the rain, once or looping.
---

# Play Sound

`play sound` plays a sound effect: a school bell, a door slamming, footsteps, the rain outside. It takes the same words as [`play music`](play-music.md) (loop, fade, volume and effects), but sounds have their own folder, their own declarations and their own volume slider in the settings screen. Several sounds can play at once, each known by its name.

> [!IMPORTANT]
> Sounds only play in a game that is **served**: from a web host, or from a local server on your computer. Opened from its file, the statement fails without an error dialog, and the game can stop responding. See [Opened from a file](play-music.md#opened-from-a-file) and [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'play sound <name> [with] [loop] [fade <seconds>] [volume <percent>] [<effect> <values>…]'
'play sound'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required to start a sound) | The name of a sound you declared with `monogatari.assets('sounds', { … })`. A name you didn't declare is used as a file name in `assets/sounds/`, with its extension. |
| `with` | word | | Reads well before the other words, and is ignored. Don't write it without a name: `'play sound with fade 2'` resumes paused audio, but badly (see [Pause](pause.md#resume-with-a-plain-play)). |
| `loop` | word | off | Start the sound again each time it ends, until it's stopped. Use it for ambiences: rain, a crowd, a clock. |
| `fade <seconds>` | number | no fade | Fade in from silence over this many seconds. |
| `volume <percent>` | whole number | `100` | The sound's volume, as a percentage of the player's sound volume. |
| `<effect> <values>…` | words | none | Audio effects, the same as music's: see [Audio effects](play-music.md#audio-effects). |

`'play sound'` with nothing after it resumes every paused sound: see [Pause](pause.md).

## Declare your sounds

Put your sound files in `assets/sounds/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('sounds', { })` block for it (`sounds`, plural):

```js
monogatari.assets('sounds', {
  'bell': 'bell.mp3',
  'rain': 'rain.mp3',
});
```

## Ring the bell

```js
monogatari.assets('sounds', {
  'bell': 'bell.mp3',
});

monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'show scene classroom',
    'y Is it time yet?',
    'play sound bell',
    'y There it is. Let\'s go!',
    'end',
  ],
});
```

Put `bell.mp3` in `assets/sounds/` and `classroom.svg` in `assets/scenes/`. When the player clicks past "Is it time yet?", the bell rings and Yui's next line shows at the same time. The game doesn't wait for the sound to end.

## A looping ambience

```js
monogatari.assets('sounds', {
  'rain': 'rain.mp3',
});

monogatari.script({
  'Start': [
    'play sound rain with loop volume 50',
    'y It\'s been raining all day.',
    'y I hope it stops before we go home.',
    'stop sound rain with fade 2',
    'y Finally.',
    'end',
  ],
});
```

The rain plays under the first two lines, then fades out over two seconds. See [Stop Sound](stop-sound.md).

## How it advances

The game moves on to the next statement once the sound has loaded and started, without waiting for it to end.

A sound that can't be loaded fails, without an error dialog, as music does: see [Play Music](play-music.md#how-it-advances) and [When a statement fails](README.md#when-a-statement-fails).

## Going back

`play sound` isn't a statement the player stops at.

- Going back past the `play sound` statement stops the sound, if it's still playing.
- Going back to a line after it doesn't play the sound again: in the bell example, going back from a later line to "There it is. Let's go!" is silent.

A save remembers the sounds still playing (a sound that ended on its own isn't in it). Loading the save plays them again from the beginning.

## What the debug module reports

`play sound` opens no error dialog: its failures are only reported in the browser's console.

## Related pages

- [Stop Sound](stop-sound.md): stop one sound or all of them.
- [Play Music](play-music.md): every word of `play`, in detail, and the audio effects.
- [Play Voice](play-voice.md): voice lines.
- [Pause](pause.md): pause sounds and resume them.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
