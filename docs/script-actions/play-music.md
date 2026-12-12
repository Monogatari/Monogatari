---
title: Play Music
order: 24
description: Play background music, looping or once, with a fade, a volume of its own and audio effects.
---

# Play Music

`play music` plays a music track. Several tracks can play at once, each known by its name. Without a name, the same statement resumes the music that [`pause`](pause.md) paused.

The first time a track plays, Monogatari downloads the file and decodes it with the browser's Web Audio feature, then plays it. [`preload`](preload.md) does the downloading and decoding ahead of time, so the track starts at once.

> [!NOTE]
> Opened from its file (an address that starts with `file://`), the browser doesn't let the game decode a track, so Monogatari plays it through a plain audio player instead: everything on this page works except the [audio effects](#audio-effects). See [Opened from a file](#opened-from-a-file).

[TOC]

## Syntax

```js
'play music <name> [with] [loop] [fade <seconds>] [volume <percent>] [<effect> <values>…]'
'play music'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required to start a track) | The name of a track you declared with `monogatari.assets('music', { … })`. A name you didn't declare is used as a file name in `assets/music/`, so write it with its extension: `'play music theme.mp3'`. |
| `with` | word | | Reads well before the other words, and is ignored. Without a name, `'play music with fade 2'` resumes the paused music with a fade (see [Pause](pause.md#resume-with-a-plain-play)). |
| `loop` | word | off | Start the track again each time it ends, until it's stopped. |
| `fade <seconds>` | number | no fade | Fade in from silence over this many seconds. Decimals work: `fade 1.5`. `fade` must be followed by a number. |
| `volume <percent>` | whole number | `100` | The track's volume, as a percentage of the player's music volume. |
| `<effect> <values>…` | words | none | Audio effects, such as `filter lowpass 600`. See [Audio effects](#audio-effects). |

The words after the name can come in any order, except an effect's values, which come right after the effect's name.

`'play music'` with nothing after it resumes every paused music track: see [Pause](pause.md).

## Declare your music

Put your music files in `assets/music/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('music', { })` block for it:

```js
monogatari.assets('music', {
  'theme': 'theme.mp3',
  'rain': 'rain.mp3',
});
```

The browser decodes the files, so any format it can play works. MP3 plays in every current browser; the [MDN guide to audio formats](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Audio_codecs) covers the others.

## Play a track

```js
monogatari.assets('music', {
  'theme': 'theme.mp3',
});

monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'play music theme with loop fade 2',
    'y Classes are over. Finally.',
    'end',
  ],
});
```

Put `theme.mp3` in `assets/music/` and `afternoon.jpg` in `assets/scenes/`. When the game starts, the palace shows, the music fades in over two seconds and Yui's line shows at the same time. The music plays on, looping, until a [`stop music`](stop-music.md).

Without `loop`, the track plays once and stops.

## Play it quieter

```js
'play music theme with loop volume 40'
```

The percentage applies on top of the player's own music volume, which they set with the music slider of the settings screen. If the player set music to 50%, this track plays at 50% × 40% = 20%. Moving the slider while the track plays changes it at once and keeps the 40%.

## Play two tracks at once

Each name is its own track, so music and a background noise can play together:

```js
monogatari.assets('music', {
  'theme': 'theme.mp3',
  'rain': 'rain.mp3',
});

monogatari.script({
  'Start': [
    'play music theme with loop',
    'play music rain with loop volume 30',
    'y It\'s raining again.',
    'stop music rain with fade 2',
    'y There, it stopped.',
    'end',
  ],
});
```

Put both files in `assets/music/`. `stop music rain` stops only the rain; `stop music` without a name would stop both. See [Stop Music](stop-music.md).

## Playing a track that's already there

Playing a name that's already playing, or paused, doesn't start it over: the same track goes on.

- **With no other words** than `with` and `fade`, as in `'play music theme'` or `'play music theme with fade 2'`, the track keeps its `loop` and volume. A paused track resumes from where it stopped, fading in with `fade`.
- **With `loop` or `volume`**, as in `'play music theme with volume 40'`, the track takes the words of the new statement: `volume 40`, and no `loop` unless you write it again. A paused track resumes too.

Its effects stay as they were. To change them, stop the track and play it again: `'stop music theme with fade 1'`, then `'play music theme with loop filter lowpass 600'`.

Going back past the second `play` puts the track back as it was: its `loop` and volume, and paused if it was paused. A save made after it plays the track once.

## Audio effects

An effect is its name followed by its values, in the order of the table. Values you leave out take their defaults, so the name alone works when it's the last word of the statement: `'play music theme with loop tremolo'`.

```js
'play music theme with loop filter lowpass 600'
'play music theme with loop filter highpass 2000 1 0 tremolo 4 0.5'
```

> [!WARNING]
> An effect reads the words right after it as its values, whatever they are. In `'play music theme with filter highpass 2000 tremolo'`, `tremolo` is read as the filter's third value, the filter can't be built and is left out (the console says *Error creating effect 'filter'*). Put an effect last, or give it all its values when another word follows it, as in the second example above.

| Effect | Values, in order, with their defaults | What it does |
| --- | --- | --- |
| `filter` | `type` `lowpass`, `frequency` `800` (Hz), `Q` `1`, `gain` `0` (dB) | A filter. `type` is a Web Audio filter type: `lowpass`, `highpass`, `bandpass`, `lowshelf`, `highshelf`, `peaking`, `notch` or `allpass`. |
| `delay` | `time` `0.4` (s), `feedback` `0.5`, `mix` `0.5` | An echo: the sound comes again `time` seconds later. `feedback` is how much of each echo comes back once more, `mix` how loud the echoes are next to the sound itself. |
| `compressor` | `threshold` `-24` (dB), `knee` `30`, `ratio` `12`, `attack` `0.003` (s), `release` `0.25` (s) | Evens out loud and quiet parts. |
| `tremolo` | `frequency` `5` (Hz), `depth` `0.8` | Makes the volume waver. It also makes the track louder. |
| `distortion` | `amount` `50`, `oversample` `4x` | Distorts the sound. `oversample` is `none`, `2x` or `4x`. |
| `convreverb` | `seconds` `2`, `decay` `2`, `reverse` off | Reverb, as in a large room. Write `1` as the third value to reverse it. |
| `bitcrusher` | `bits` `4`, `frequency` `0.1` | A lo-fi, retro sound. Needs a secure page (see below). |
| `autowah` | `baseFrequency` `100` (Hz), `octaves` `6`, `sensitivity` `0.5`, `Q` `10` | A filter that opens as the sound gets louder. Only that band of the sound is heard. Needs a secure page (see below). |
| `panner` | `x` `0`, `y` `0`, `z` `0` | Places the sound in space: `x` from left (negative) to right (positive). |
| `phaser` | `frequency` `0.5` (Hz), `depth` `1000`, `feedback` `0.5`, `stages` `4` | A slow, sweeping swirl. |
| `chorus` | `frequency` `1.5` (Hz), `delay` `0.025` (s), `depth` `0.002`, `mix` `0.5` | A thicker sound, as of several instruments playing together. |
| `wah` | `baseFrequency` `350` (Hz), `Q` `15`, `depth` `1500`, `frequency` `2` (Hz) | A wah-wah pedal: a narrow band of the sound sweeps up and down. |
| `ringmod` | `frequency` `30` (Hz), `mix` `0.5` | A metallic, bell-like sound. |
| `saturator` | `drive` `5` | A warm, driven sound. It also makes the track louder. |
| `limiter` | `threshold` `-1` (dB), `release` `0.05` (s) | Keeps peaks under the threshold. |
| `fadein` | `duration` `1` (s) | Fades in each time the track starts or resumes. |
| `fadeout` | `duration` `1` (s) | Fades out after it starts, then the track goes on, silent, until it's stopped or ends. |

Several effects can go in one statement. They apply in the order of the table, whatever order you write them in.

- `bitcrusher` and `autowah` need the browser's AudioWorklet feature, which browsers only give to a secure page: a game served over `https://`, or from your own computer (`http://localhost`, `http://127.0.0.1`). On a plain `http://` address, the sound passes through unchanged, and the console says *AudioWorklet not supported in this browser. Some effects may not work.*
- Effects are set when a track starts. Playing a track that's already playing with other effects doesn't change them.
- Opened from a file, no effect applies: the track plays as it is, and the console says *Audio effects need the game to be served* once.

### Add an effect of your own

Effects come from a list you can add to with `Monogatari.AudioPlayer.effect()`, in `js/script.js`. `params` names the values a statement writes after the effect, in order; `create` gets the audio context and those values, and returns a [Web Audio node](https://developer.mozilla.org/en-US/docs/Web/API/AudioNode):

```js
Monogatari.AudioPlayer.effect('telephone', {
  description: 'A thin sound, as through a phone',
  params: ['frequency'],
  create: (audioContext, { frequency = 1500 }) => {
    const filter = audioContext.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.value = frequency;

    return filter;
  },
});
```

```js
'play voice yui_call with telephone 1800'
```

A value that reads as a number reaches `create` as a number; any other word, as text. `create` can also return an object `{ node, output, stop, disconnect }`, for an effect made of several nodes or one that runs an oscillator. The sound goes into `node` and comes out of `output`, or out of `node` itself when there's no `output`; `stop()` and `disconnect()` are called when the track stops. See [Extending Monogatari](../extending/README.md) for more on the engine's classes.

## How it advances

The game moves on to the next statement once the track has loaded and started. The first time a track plays, the download and decoding can take a moment on a slow connection; [preload](preload.md) it to avoid the wait.

A track that can't be loaded (a file that isn't there, a name with a typo, a format the browser can't decode) doesn't stop the story: the game goes on without it. While you develop, an error dialog names the file and says why (see [What the debug module reports](#what-the-debug-module-reports)), and the console says *The music "theme" could not be loaded from …*. A misspelled second word (`'play musik afternoon'`) does the same, with its own dialog.

## Going back

`play music` isn't a statement the player stops at.

- Going back to an earlier line while the music plays leaves it playing, untouched.
- Going back past the `play music` statement stops the track. When the statement played a track that was already there, going back puts the track back as it was instead (see [Playing a track that's already there](#playing-a-track-thats-already-there)).
- On the very first line of the game, there is nothing earlier to go back to: going back runs the statements before that line again, so a track they play starts over.

A save remembers the tracks playing and paused. Loading it plays each track again **from the beginning**, with the words of its statement (`loop`, `volume`, effects, `fade`). A track that ended on its own (without `loop`) is no longer in the save.

## Opened from a file

Opened from its file, Chrome and Firefox don't let the game read the track's data, which the Web Audio feature needs. Monogatari plays the track through a plain audio player instead, the way the browser plays an audio file. The track plays, loops, fades in and out, pauses, resumes and stops as it does served, follows the player's music volume, and comes back with a save. Only the [audio effects](#audio-effects) don't apply: the track plays as it is, and the console says so once.

The same happens on a served game when the track comes from another website that doesn't let the game read it (`AssetsPath` pointing at another site).

[What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) lists everything else that differs, and the ways to serve a game without installing anything.

## Things to know

- Browsers don't let a page play sound before the player has clicked or tapped it. The story's music starts after the player clicked **Start**, so it isn't held back. When a browser holds a track back anyway (a game that starts without a click, or a test that clicks from a script), the story goes on without waiting, the game shows the same *Click here to allow audio playback* message as the main menu, and the track starts on the player's next tap, click or key, which also takes the message away. Version 3 does the same with a *Tap to enable sound* notice. Up to 2.9.0, the game could stop at that `play` statement for good. The main menu's music, which the `MainScreenMusic` setting plays, is another matter: see [Music, sound and voice](../guides/music-sound-and-voice.md).
- Each `play` downloads and decodes the file again, unless it was [preloaded](preload.md). The browser's cache usually makes the download fast.
- A track's name must be one word: the statement is split at the spaces.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The music "<name>" could not be loaded.` | The file isn't there, its name or extension doesn't match the one in `monogatari.assets('music', …)`, or the browser can't play its format. The dialog shows the file's address and the reason. The game goes on without the track. | Check the file is in `assets/music/` and its name matches exactly, capital letters included. |
| `"<kind>" is not a kind of audio.` | The word after `play` isn't `music`, `sound` or `voice`. The game goes on. | Fix the typo. |

## Related pages

- [Stop Music](stop-music.md): stop one track or all of them, with a fade.
- [Pause](pause.md): pause music, sounds and voices, and resume them.
- [Play Sound](play-sound.md) and [Play Voice](play-voice.md): sound effects and voice lines, with the same words and effects.
- [Preload](preload.md): load audio before it's needed.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
