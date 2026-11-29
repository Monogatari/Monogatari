---
title: Stop Sound
order: 35
description: Stop one sound effect or all of them, at once or with a fade-out.
---

# Stop Sound

`stop sound` stops sounds that [`play sound`](play-sound.md) started: one sound by its name, or every sound. It's how a looping ambience (rain, a crowd, a clock) ends. With `fade`, the sound fades out before it stops. It works exactly as [`stop music`](stop-music.md) does, for sounds.

> [!IMPORTANT]
> Sounds only play in a game that is **served** (from a web host or a local server). Opened from its file, no sound plays, so there is nothing to stop. See [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'stop sound [<name>] [with fade <seconds>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | every sound | The name of the sound to stop, as written in its `play sound` statement. Without it, every sound stops, paused ones too. |
| `with` | word | | Reads well before `fade`, and is ignored. Without a name, write `with` before `fade` (`'stop sound with fade 2'`): `'stop sound fade 2'` would look for a sound named `fade`. |
| `fade <seconds>` | number | no fade | Fade out over this many seconds, then stop. `fade` must be followed by a number. |

Stopping a sound that isn't playing does nothing, and the game goes on. A sound without `loop` stops on its own when it ends, so `stop sound` is mostly for looping sounds.

## End the rain

```js
monogatari.assets('sounds', {
  'rain': 'rain.mp3',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'play sound rain with loop',
    'y Still raining...',
    'stop sound rain with fade 2',
    'y Oh, it stopped.',
    'end',
  ],
});
```

Put `rain.mp3` in `assets/sounds/`. When the player clicks past the first line, the rain fades out over two seconds, and then Yui's second line shows.

## The game waits for the fade

With `fade`, the next statement runs only when the sound has faded out, and clicks do nothing meanwhile. Without a name, the sounds fade out one after the other: two looping sounds with `fade 1` take two seconds.

> [!WARNING]
> `stop sound with fade <seconds>`, without a name, leaves the sounds in the game's record of what's playing: a save made afterwards can start them again when it's loaded, and going back past the statement doesn't bring them back. Name each sound instead: `'stop sound rain with fade 2'`. See [Stop Music](stop-music.md#the-game-waits-for-the-fade).

## How it advances

Without `fade`, the sound stops and the game moves on at once. With `fade`, it moves on when the fade ends.

## Going back

`stop sound` isn't a statement the player stops at. Going back past it plays the sound it stopped again, from the beginning, with the words of its `play sound` statement.

## What the debug module reports

`stop sound` opens no error dialog. A misspelled kind fails, as described in [When a statement fails](README.md#when-a-statement-fails), and is only reported in the browser's console.

## Related pages

- [Play Sound](play-sound.md): start a sound.
- [Stop Music](stop-music.md): the same statement for music, in more detail.
- [Pause](pause.md): stop a sound and resume it later from the same moment.
