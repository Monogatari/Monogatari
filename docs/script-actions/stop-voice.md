---
title: Stop Voice
order: 36
description: Stop a voice before the player moves on, at once or with a fade-out.
---

# Stop Voice

`stop voice` stops voices that [`play voice`](play-voice.md) started: one voice by its name, or every voice. With `fade`, the voice fades out before it stops.

Most games never need it: a voice already stops when the player moves on to the next line, or goes back. Use `stop voice` to cut a voice short while the player stays on the same line, for example a looping voice (a character humming, a radio host talking) under statements that move on by themselves.

> [!IMPORTANT]
> Voices only play in a game that is **served** (from a web host or a local server). Opened from its file, no voice plays, so there is nothing to stop. See [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## Syntax

```js
'stop voice [<name>] [with fade <seconds>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | every voice | The name of the voice to stop, as written in its `play voice` statement. Without it, every voice stops. |
| `with` | word | | Reads well before `fade`, and is ignored. Without a name, write `with` before `fade` (`'stop voice with fade 1'`): `'stop voice fade 1'` would look for a voice named `fade`. |
| `fade <seconds>` | number | no fade | Fade out over this many seconds, then stop. `fade` must be followed by a number. |

Stopping a voice that isn't playing does nothing, and the game goes on.

## Cut a voice short

```js
monogatari.assets('voices', {
  'radio': 'radio-host.mp3',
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
    'y Someone left the radio on.',
    'play voice radio with loop',
    'wait 3000',
    'stop voice radio with fade 1',
    'y Much better.',
    'end',
  ],
});
```

Put the recording, `radio-host.mp3`, in `assets/voices/`. When the player clicks past Yui's first line, the radio talks for three seconds, fades out over one more, and then Yui's second line shows. The `stop voice` is needed because no click comes between the voice and the end of the [`wait`](wait.md): a click would have stopped the voice by itself.

The game waits for the fade, as with music: see [Stop Music](stop-music.md#the-game-waits-for-the-fade). Name the voice when you fade it out; `stop voice with fade <seconds>` without a name has the same problem with saves and going back as `stop music`.

## How it advances

Without `fade`, the voice stops and the game moves on at once. With `fade`, it moves on when the fade ends.

## Going back

`stop voice` isn't a statement the player stops at. Going back past it plays the voice again, from the beginning, unless going back continues past the `play voice` too, which stops it.

## What the debug module reports

`stop voice` opens no error dialog. A misspelled kind fails, as described in [When a statement fails](README.md#when-a-statement-fails), and is only reported in the browser's console.

## Related pages

- [Play Voice](play-voice.md): voice lines, and when they stop on their own.
- [Stop Music](stop-music.md): the same statement for music, in more detail.
- [Wait](wait.md): pause between statements that move on by themselves.
