---
title: Hide Video
order: 16
description: Stop a video shown with show video and remove it, at once or after an exit animation.
---

# Hide Video

`hide video` stops a video that [`show video`](show-video.md) put on screen and removes it, at once or after an exit animation.

## Syntax

```js
'hide video <name> [with <classes>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The video's name, as in its `show video` statement. |
| `with <classes>` | text | none | Exit animation and other CSS classes, for example `fadeOut`. Without one, the video stops and is removed at once. |

`with` reads well before the classes, and can be left out: `'hide video rain fadeOut'` fades the video out too.

Before 2.9.0, the word right after the name was skipped whatever it was, so `'hide video rain fadeOut'` removed the video at once.

## Turn off a video with a fade

```js
monogatari.assets('videos', {
  'rain': 'rain.mp4',
});

monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    'show video rain background loop',
    'y Listen to that rain.',
    'hide video rain with fadeOut',
    'y It finally stopped.',
    'end',
  ],
});
```

Put `rain.mp4` in `assets/videos/`. The video plays in a loop behind Yui's first line, and fades out at the second.

## What happens to the video

- **No classes:** every video with that name is paused, emptied and removed at once.
- **With classes:** the videos with that name get the classes and a `data-visibility="invisible"` attribute. Each one is paused and removed when its CSS animation ends. A class that doesn't animate anything leaves it on screen, still playing.

The video leaves the game state at once, even while its animation still plays.

## Videos that hold the game

A video shown in the `modal`, `immersive` or `fullscreen` mode holds the game: the player can't click on while it plays (see [Show Video](show-video.md#modes)). A `modal` video lets the next statement run behind it, so that statement can be a `hide video` that cuts it short: once it's hidden, the player can move on again.

## Hide a video that isn't shown

If no video with that name is on screen, `hide video` does nothing, without an error.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide video` isn't a statement the player stops at. Going back over it shows the video it hid again, as its `show video` statement showed it, from the start. When the video wasn't showing as `hide video` ran (it was never shown, or it had already ended with `close`), going back over it shows nothing.

Loading a save made after the `hide video` doesn't show it.

## What the debug module reports

`hide video` has no error dialogs of its own.

## Related pages

- [Show Video](show-video.md): play a video, and its modes.
- [Hide Image](hide-image.md): the same for images.
- [Style and Design](../style-and-design/README.md): the animations you can use.
