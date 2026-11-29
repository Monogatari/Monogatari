---
title: Play Voice
order: 26
description: Play a recorded voice for a line of dialog; it stops when the player moves on.
---

# Play Voice

`play voice` plays a recorded voice, for the line of dialog that follows it. Voices work like [sounds](play-sound.md), with their own folder and volume slider, and one difference: **a voice stops as soon as the player moves on**, so a line the player clicks past doesn't keep talking over the next one.

> [!IMPORTANT]
> Voices only play in a game that is **served**: from a web host, or from a local server on your computer. Opened from its file, the statement fails without an error dialog, and the game can stop responding. See [Opened from a file](play-music.md#opened-from-a-file) and [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'play voice <name> [with] [loop] [fade <seconds>] [volume <percent>] [<effect> <values>…]'
'play voice'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required to start a voice) | The name of a voice you declared with `monogatari.assets('voices', { … })`. A name you didn't declare is used as a file name in `assets/voices/`, with its extension. |
| `with` | word | | Reads well before the other words, and is ignored. Don't write it without a name: `'play voice with fade 2'` resumes paused audio, but badly (see [Pause](pause.md#resume-with-a-plain-play)). |
| `loop` | word | off | Start the voice again each time it ends, until the player moves on. |
| `fade <seconds>` | number | no fade | Fade in from silence over this many seconds. |
| `volume <percent>` | whole number | `100` | The voice's volume, as a percentage of the player's voice volume. |
| `<effect> <values>…` | words | none | Audio effects, the same as music's: see [Audio effects](play-music.md#audio-effects). A `filter bandpass 1500` makes a voice sound like a phone call. |

`'play voice'` with nothing after it resumes every paused voice: see [Pause](pause.md).

## Declare your voices

Put your voice files in `assets/voices/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('voices', { })` block for it (`voices`, plural). With many lines, a naming scheme helps you find them: the character, then a number.

```js
monogatari.assets('voices', {
  'yui_001': 'yui-001.mp3',
  'yui_002': 'yui-002.mp3',
});
```

## Voice a line

Put the `play voice` right before the line it voices:

```js
monogatari.assets('voices', {
  'yui_001': 'yui-001.mp3',
  'yui_002': 'yui-002.mp3',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'play voice yui_001',
    'y Hi! I\'m Yui.',
    'play voice yui_002',
    'y Welcome to our school.',
    'y This line has no voice.',
    'end',
  ],
});
```

Put the two recordings in `assets/voices/`. Each line shows while its voice plays. If the player clicks before a voice ends, it stops, and the next line (and its voice) starts.

## When a voice stops

- **When the player moves on**: a click, the advance keys, auto-play or skip mode. Every voice playing stops before the next statement runs.
- **When the player goes back.**
- **When it ends**, unless it loops.
- With [`stop voice`](stop-voice.md).

Statements that move on by themselves (a scene change, a sound) don't stop the voice: only the player moving on does.

## Auto-play waits for the voice

With auto-play on, the game waits for the voice to end before it moves on, even when the auto-play speed is shorter than the recording. Clicks and skip mode don't wait: they cut the voice off.

## How it advances

The game moves on to the next statement once the voice has loaded and started. That's the line it voices, which then waits for the player.

A voice that can't be loaded fails, without an error dialog, as music does: see [Play Music](play-music.md#how-it-advances) and [When a statement fails](README.md#when-a-statement-fails).

## Going back

`play voice` isn't a statement the player stops at. Going back stops the voice that's playing, and going back to a voiced line doesn't play its voice again: the player hears it again only when they move forward onto it.

A save made while a voice is still playing plays it again from the beginning when loaded.

## What the debug module reports

`play voice` opens no error dialog: its failures are only reported in the browser's console.

## Related pages

- [Stop Voice](stop-voice.md): stop a voice before the player moves on.
- [Play Music](play-music.md): every word of `play`, in detail, and the audio effects.
- [Dialog](dialogs.md): the lines the voices go with.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
