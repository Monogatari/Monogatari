---
title: Pause
order: 22
description: Pause music, sounds or voices where they are, to resume them later with play.
---

# Pause

`pause` stops music, sounds or voices where they are, without forgetting them, so you can resume them later from the same moment with [`play`](play-music.md). Use it for a moment of silence: a dramatic line, a phone call, a scene where the music should hold its breath.

> [!IMPORTANT]
> Audio only plays in a game that is **served** (from a web host or a local server). Opened from its file, nothing plays, so there is nothing to pause. See [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'pause <kind> [<name>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<kind>` | `music`, `sound` or `voice` | (required) | The kind of audio to pause. |
| `<name>` | text | every track of that kind | The name of the track to pause, as written in its `play` statement. Without it, every track of that kind that's playing pauses. |

## Pause and resume the music

```js
monogatari.assets('music', {
  'afternoon': 'afternoon.mp3',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'play music afternoon with loop',
    'y Listen...',
    'pause music',
    'y Did you hear that?',
    'play music',
    'y Never mind, it was nothing.',
    'end',
  ],
});
```

Put `afternoon.mp3` in `assets/music/`. The music stops on "Did you hear that?" and picks up from the same moment on the next line, still looping.

`play music`, with nothing after it, resumes every paused music track where it stopped, with the `loop` and `volume` it was started with. `play sound` and `play voice` do the same for sounds and voices.

## Pause one track

When several tracks of the same kind play at once, name the one to pause:

```js
monogatari.assets('music', {
  'afternoon': 'afternoon.mp3',
  'rain': 'rain.mp3',
});

monogatari.script({
  'Start': [
    'play music afternoon with loop',
    'play music rain with loop volume 40',
    'y It\'s pouring outside.',
    'pause music afternoon',
    'y Only the rain now.',
    'play music',
    'y And the radio is back.',
    'end',
  ],
});
```

Put `afternoon.mp3` and a recording of rain, `rain.mp3`, in `assets/music/`. `play music` resumes `afternoon`, the only music track paused. `rain` keeps playing all along.

## Resume with a plain `play`

Resume paused audio with `play music`, `play sound` or `play voice` and nothing after it. The other ways of resuming do start the audio again, but leave the game confused about it:

- `play music afternoon` resumes `afternoon` from where it stopped, but without its `loop` (unless you write it again), and from then on the game remembers the track twice: a save made later brings it back paused, together with a second copy of it playing, and going back past the `pause` stops working.
- `play music with fade 2` resumes every paused track with a fade, but a save made later brings them back paused, and going back past it doesn't pause them again.

There is no way to fade in resumed audio that stays correct in saves.

## How it advances

The audio pauses, and the game moves on to the next statement at once.

`pause music afternoon` when `afternoon` isn't playing (it was never played, it ended, or it was stopped) fails, as described in [When a statement fails](README.md#when-a-statement-fails). `pause music` without a name never fails, even with no music playing. A misspelled kind (`'pause musik'`) fails too. Neither opens an error dialog.

## Going back

`pause` isn't a statement the player stops at. Going back past it resumes the audio it paused.

Going back past a plain `play music` that resumed audio pauses every music track that's playing, not only the ones it resumed: in the example above, going back from "And the radio is back." pauses the rain too.

A save remembers which tracks are paused. Loading it brings them back paused, ready for the next `play music`; tracks that were playing start again from the beginning.

## What the debug module reports

No error dialog: a `pause` that fails is only reported in the browser's console. For a track that isn't playing, the console says *Media player was not defined.*

## Related pages

- [Play Music](play-music.md), [Play Sound](play-sound.md), [Play Voice](play-voice.md): start, and resume, audio.
- [Stop Music](stop-music.md): stop music for good.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
