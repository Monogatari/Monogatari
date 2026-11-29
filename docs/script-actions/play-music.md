---
title: Play Music
order: 24
description: Play background music, looping or once, with a fade, a volume of its own and audio effects.
---

# Play Music

`play music` plays a music track. Several tracks can play at once, each known by its name. Without a name, the same statement resumes the music that [`pause`](pause.md) paused.

The first time a track plays, Monogatari downloads the file and decodes it with the browser's Web Audio feature, then plays it. [`preload`](preload.md) does the downloading and decoding ahead of time, so the track starts at once.

> [!IMPORTANT]
> Music only plays in a game that is **served**: from a web host, or from a local server on your computer. Opened from its file (an address that starts with `file://`), the browser refuses to let the game read the track, and the statement fails. See [Opened from a file](#opened-from-a-file) and [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

[TOC]

## Syntax

```js
'play music <name> [with] [loop] [fade <seconds>] [volume <percent>] [<effect> <values>…]'
'play music'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required to start a track) | The name of a track you declared with `monogatari.assets('music', { … })`. A name you didn't declare is used as a file name in `assets/music/`, so write it with its extension: `'play music theme.mp3'`. |
| `with` | word | | Reads well before the other words, and is ignored. Don't write it without a name: `'play music with fade 2'` resumes paused audio, but badly (see [Pause](pause.md#resume-with-a-plain-play)). |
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
  'afternoon': 'afternoon.mp3',
  'rain': 'rain.mp3',
});
```

The browser decodes the files, so any format it can play works. MP3 plays in every current browser; the [MDN guide to audio formats](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Audio_codecs) covers the others.

## Play a track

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
    'play music afternoon with loop fade 2',
    'y Classes are over. Finally.',
    'end',
  ],
});
```

Put `afternoon.mp3` in `assets/music/` and `classroom.svg` in `assets/scenes/`. When the game starts, the classroom shows, the music fades in over two seconds and Yui's line shows at the same time. The music plays on, looping, until a [`stop music`](stop-music.md).

Without `loop`, the track plays once and stops.

## Play it quieter

```js
'play music afternoon with loop volume 40'
```

The percentage applies on top of the player's own music volume, which they set with the music slider of the settings screen. If the player set music to 50%, this track plays at 50% × 40% = 20%. Moving the slider while the track plays changes it at once and keeps the 40%.

## Play two tracks at once

Each name is its own track, so music and a background noise can play together:

```js
monogatari.assets('music', {
  'afternoon': 'afternoon.mp3',
  'rain': 'rain.mp3',
});

monogatari.script({
  'Start': [
    'play music afternoon with loop',
    'play music rain with loop volume 30',
    'y It\'s raining again.',
    'stop music rain with fade 2',
    'y There, it stopped.',
    'end',
  ],
});
```

Put both files in `assets/music/`. `stop music rain` stops only the rain; `stop music` without a name would stop both. See [Stop Music](stop-music.md).

## Playing a track that's already playing

Playing a name that's already playing doesn't start it over: the track goes on, with the `loop` and `volume` of the new statement (a `loop` you don't repeat is turned off). Its effects stay as they were.

> [!WARNING]
> Avoid it anyway. The game then remembers the track twice: going back past the second `play` stops the track altogether, and a save made after it plays the track twice when loaded. To change a track's volume or effects, stop it and play it again: `'stop music afternoon with fade 1'`, then `'play music afternoon with loop volume 40'`.

## Audio effects

An effect is its name followed by its values, in the order of the table. Values you leave out take their defaults, so the name alone works when it's the last word of the statement: `'play music afternoon with loop tremolo'`.

```js
'play music afternoon with loop filter lowpass 600'
'play music afternoon with loop filter highpass 2000 1 0 tremolo 4 0.5'
```

> [!WARNING]
> An effect reads the words right after it as its values, whatever they are. In `'play music afternoon with filter highpass 2000 tremolo'`, `tremolo` is read as the filter's third value, the filter can't be built and is left out (the console says *Error creating effect 'filter'*). Put an effect last, or give it all its values when another word follows it, as in the second example above.

| Effect | Values, in order, with their defaults | What it does |
| --- | --- | --- |
| `filter` | `type` `lowpass`, `frequency` `800` (Hz), `Q` `1`, `gain` `0` (dB) | A filter. `type` is a Web Audio filter type: `lowpass`, `highpass`, `bandpass`, `lowshelf`, `highshelf`, `peaking`, `notch` or `allpass`. |
| `compressor` | `threshold` `-24` (dB), `knee` `30`, `ratio` `12`, `attack` `0.003` (s), `release` `0.25` (s) | Evens out loud and quiet parts. |
| `tremolo` | `frequency` `5` (Hz), `depth` `0.8` | Makes the volume waver. It also makes the track louder. |
| `distortion` | `amount` `50`, `oversample` `4x` | Distorts the sound. `oversample` is `none`, `2x` or `4x`. |
| `convreverb` | `seconds` `2`, `decay` `2`, `reverse` off | Reverb, as in a large room. Write `1` as the third value to reverse it. |
| `bitcrusher` | `bits` `4`, `frequency` `0.1` | A lo-fi, retro sound. Needs a secure page (see below). |
| `panner` | `x` `0`, `y` `0`, `z` `0` | Places the sound in space: `x` from left (negative) to right (positive). |
| `wah` | `baseFrequency` `350` (Hz), `Q` `15`, `depth` `1500`, `frequency` `2` (Hz) | A wah-wah pedal: a narrow band of the sound sweeps up and down. |
| `saturator` | `drive` `5` | A warm, driven sound. It also makes the track louder. |
| `limiter` | `threshold` `-1` (dB), `release` `0.05` (s) | Keeps peaks under the threshold. |
| `fadein` | `duration` `1` (s) | Fades in each time the track starts or resumes. |
| `fadeout` | `duration` `1` (s) | Fades out after it starts, then the track goes on, silent, until it's stopped or ends. |
| `delay`, `autowah`, `phaser`, `chorus`, `ringmod` | | **No audible effect in 2.8.1.** They are accepted, but the sound comes out unchanged. |

Several effects can go in one statement. They apply in the order of the table, whatever order you write them in.

- `bitcrusher` needs the browser's AudioWorklet feature, which browsers only give to a secure page: a game served over `https://`, or from your own computer (`http://localhost`, `http://127.0.0.1`). On a plain `http://` address, the sound passes through unchanged, and the console says *AudioWorklet not supported in this browser. Some effects may not work.*
- Effects are set when a track starts. Playing a track that's already playing with other effects doesn't change them.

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

A value that reads as a number reaches `create` as a number; any other word, as text. `create` can also return an object `{ node, stop, disconnect }`, for an effect that runs an oscillator: `stop()` and `disconnect()` are called when the track stops. The sound goes into `node` and comes out of that same `node`, so an effect made of several nodes has to end its chain on it. See [Extending Monogatari](../extending/README.md) for more on the engine's classes.

## How it advances

The game moves on to the next statement once the track has loaded and started. The first time a track plays, the download and decoding can take a moment on a slow connection; [preload](preload.md) it to avoid the wait.

A track that can't be loaded (a file that isn't there, a name with a typo, a format the browser can't decode) fails: the console shows the error (for a missing file, *Unable to decode audio data*), no error dialog opens, and the game stops as described in [When a statement fails](README.md#when-a-statement-fails). A misspelled second word (`'play musik afternoon'`) fails the same way.

## Going back

`play music` isn't a statement the player stops at.

- Going back to an earlier line while the music plays leaves it playing, untouched.
- Going back past the `play music` statement stops the track.
- On the very first line of the game, there is nothing earlier to go back to: going back runs the statements before that line again, so a track they play starts over.

A save remembers the tracks playing and paused. Loading it plays each track again **from the beginning**, with the words of its statement (`loop`, `volume`, effects, `fade`). A track that ended on its own (without `loop`) is no longer in the save.

## Opened from a file

Opened from its file, Chrome and Firefox both refuse to let the game read the track: the statement fails, no error dialog opens, and the console shows a *CORS* error. Whether the game then stops responding or only needs one more click depends on the statement before it: [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) has the details, and the ways to serve a game without installing anything. The main menu's music, played by the `MainScreenMusic` setting, is the exception: it plays opened from a file too.

## Things to know

- Browsers don't let a page play sound before the player has clicked or tapped it. The story's music starts after the player clicked **Start**, so it isn't held back. The main menu's music, which the `MainScreenMusic` setting plays, is another matter: see [Music, sound and voice](../guides/music-sound-and-voice.md).
- Each `play` downloads and decodes the file again, unless it was [preloaded](preload.md). The browser's cache usually makes the download fast.
- A track's name must be one word: the statement is split at the spaces.

## What the debug module reports

`play music` opens no error dialog: its failures are only reported in the browser's console (see [How it advances](#how-it-advances)).

## Related pages

- [Stop Music](stop-music.md): stop one track or all of them, with a fade.
- [Pause](pause.md): pause music, sounds and voices, and resume them.
- [Play Sound](play-sound.md) and [Play Voice](play-voice.md): sound effects and voice lines, with the same words and effects.
- [Preload](preload.md): load audio before it's needed.
- [Music, sound and voice](../guides/music-sound-and-voice.md): the guide to audio in a game.
