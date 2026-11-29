---
title: Stop Music
order: 34
description: Stop one music track or all of them, at once or with a fade-out.
---

# Stop Music

`stop music` stops music that [`play music`](play-music.md) started: one track by its name, or every track. With `fade`, the music fades out before it stops. A stopped track is forgotten: playing it again starts it from the beginning. To stop music and resume it later from the same moment, use [`pause`](pause.md).

> [!IMPORTANT]
> Music only plays in a game that is **served** (from a web host or a local server). Opened from its file, no music plays, so there is nothing to stop. See [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'stop music [<name>] [with fade <seconds>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | every track | The name of the track to stop, as written in its `play music` statement. Without it, every music track stops, paused ones too. |
| `with` | word | | Reads well before `fade`, and is ignored. Without a name, write `with` before `fade` (`'stop music with fade 2'`): `'stop music fade 2'` would look for a track named `fade`. |
| `fade <seconds>` | number | no fade | Fade out over this many seconds, then stop. Decimals work. `fade` must be followed by a number. |

Stopping a track that isn't playing does nothing, and the game goes on.

## Stop a track

```js
monogatari.assets('music', {
  'afternoon': 'afternoon.mp3',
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
    'play music afternoon with loop',
    'y Did you hear about the test?',
    'stop music afternoon with fade 3',
    'y We have one tomorrow.',
    'end',
  ],
});
```

Put `afternoon.mp3` in `assets/music/` and `classroom.svg` in `assets/scenes/`. When the player clicks past the first line, the music fades out over three seconds, and then Yui's second line shows.

## The game waits for the fade

With `fade`, the statement lasts as long as the fade: the next statement runs only when the music has faded out, and clicks do nothing meanwhile. In the example above, "We have one tomorrow." shows three seconds after the click.

Without a name, the tracks fade out **one after the other**, not together: two tracks with `fade 2` take four seconds, the second playing at full volume while the first fades.

> [!WARNING]
> `stop music with fade <seconds>`, without a name, stops the music but leaves it in the game's record of what's playing: a save made afterwards starts the music again when it's loaded, and going back past the statement doesn't bring the music back. Name the tracks instead, one statement each: `'stop music afternoon with fade 2'`. `stop music` without a name and without a fade has no such problem.

## How it advances

Without `fade`, the music stops and the game moves on to the next statement at once. With `fade`, it moves on when the fade ends (see above).

A misspelled kind (`'stop musik'`), or `stop` on its own, fails, as described in [When a statement fails](README.md#when-a-statement-fails), without an error dialog.

## Going back

`stop music` isn't a statement the player stops at. Going back past it plays the music it stopped again, from the beginning, with the words of its `play music` statement (`loop`, `volume`, effects, `fade`).

## What the debug module reports

`stop music` opens no error dialog: its failures are only reported in the browser's console.

## Related pages

- [Play Music](play-music.md): start music.
- [Pause](pause.md): stop music and resume it later from the same moment.
- [Stop Sound](stop-sound.md) and [Stop Voice](stop-voice.md): the same for sounds and voices.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
