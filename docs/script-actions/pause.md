---
title: Pause
order: 22
description: Pause music, sounds or voices where they are, to resume them later with play.
---

# Pause

`pause` stops music, sounds or voices where they are, without forgetting them, so you can resume them later from the same moment with [`play`](play-music.md). Use it for a moment of silence: a dramatic line, a phone call, a scene where the music should hold its breath.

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
  'theme': 'theme.mp3',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'play music theme with loop',
    'y Listen...',
    'pause music',
    'y Did you hear that?',
    'play music',
    'y Never mind, it was nothing.',
    'end',
  ],
});
```

Put `theme.mp3` in `assets/music/`. The music stops on "Did you hear that?" and picks up from the same moment on the next line, still looping.

`play music`, with nothing after it, resumes every paused music track where it stopped, with the `loop` and `volume` it was started with. `play sound` and `play voice` do the same for sounds and voices.

## Pause one track

When several tracks of the same kind play at once, name the one to pause:

```js
monogatari.assets('music', {
  'theme': 'theme.mp3',
  'rain': 'rain.mp3',
});

monogatari.script({
  'Start': [
    'play music theme with loop',
    'play music rain with loop volume 40',
    'y It\'s pouring outside.',
    'pause music theme',
    'y Only the rain now.',
    'play music',
    'y And the radio is back.',
    'end',
  ],
});
```

Put `theme.mp3` and a recording of rain, `rain.mp3`, in `assets/music/`. `play music` resumes `theme`, the only music track paused. `rain` keeps playing all along.

## Resume with a plain `play`

Resume paused audio with `play music`, `play sound` or `play voice` and nothing after it, or with `with fade` to fade it back in:

```js
'play music',               // resumes every paused music track
'play music with fade 2',   // the same, fading in over 2 seconds
'play music theme',     // resumes only theme, as it was
```

A track resumed by its name keeps its `loop` and volume, unless the statement gives its own: see [Playing a track that's already there](play-music.md#playing-a-track-thats-already-there).

## How it advances

The audio pauses, and the game moves on to the next statement at once.

`pause music theme` when `theme` isn't playing (it was never played, it ended, or it was stopped) has nothing to pause: it does nothing, and the game goes on. `pause music` without a name doesn't fail either, even with no music playing. Before 2.9.0, a named track that wasn't playing failed the statement.

A misspelled kind (`'pause musik'`) fails, as described in [When a statement fails](README.md#when-a-statement-fails).

## Going back

`pause` isn't a statement the player stops at. Going back past it resumes the audio it paused.

Going back past a `play music` that resumed audio pauses again only the tracks it resumed: in the example above, going back from "And the radio is back." pauses `theme`, and the rain plays on. In the same way, going back past `pause music` resumes only the tracks it paused, not the ones that were paused already.

A save remembers which tracks are paused. Loading it brings them back paused, ready for the next `play music`; tracks that were playing start again from the beginning.

## What the debug module reports

A misspelled kind opens **A statement failed**, whose **Error Message** says *"musik" is not a kind of audio: pause takes music, sound or voice.* A track that isn't playing opens nothing; at debug level `4` or `5` the console's trace notes that there was nothing to pause.

## Related pages

- [Play Music](play-music.md), [Play Sound](play-sound.md), [Play Voice](play-voice.md): start, and resume, audio.
- [Stop Music](stop-music.md): stop music for good.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
