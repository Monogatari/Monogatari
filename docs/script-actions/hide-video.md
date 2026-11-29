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

The word right after the name is skipped, whatever it is, and the words after it are the classes. Write `with` there: `'hide video rain fadeOut'` skips `fadeOut` and removes the video at once.

## Turn off a video with a fade

```js
monogatari.assets('videos', {
  'rain': 'rain.mp4',
});

monogatari.characters({
  'y': { name: 'Yui', color: '#5bcaff' },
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

A video shown in the `modal`, `immersive` or `fullscreen` mode holds the game: the player can't click on while it plays. Those modes are meant to play to the end, with the `close` option letting the game go on when the video ends (see [Show Video](show-video.md)). `hide video` is for videos shown in the `background` and `displayable` modes, which let the game go on.

> [!WARNING]
> Don't use `hide video` on a video shown in the `modal`, `immersive` or `fullscreen` mode. It removes the video, but the game stays held: clicks do nothing until the page is reloaded.

## Hide a video that isn't shown

If no video with that name is on screen, `hide video` does nothing, without an error.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide video` isn't a statement the player stops at. Going back over it shows the video again, as its last `show video` statement showed it, from the start.

> [!NOTE]
> In 2.8.1 that happens even when the video wasn't showing when `hide video` ran, so going back over a `hide video` for a video that was already gone can leave a copy of it on screen.

Loading a save made after the `hide video` doesn't show it.

## What the debug module reports

`hide video` has no error dialogs of its own.

## Related pages

- [Show Video](show-video.md): play a video, and its modes.
- [Hide Image](hide-image.md): the same for images.
- [Style and Design](../style-and-design/README.md): the animations you can use.
