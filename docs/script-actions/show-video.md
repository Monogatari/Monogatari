---
title: Show Video
order: 33
description: Play a video as a cutscene, over the scene, or as the background, in one of five modes.
---

# Show Video

`show video` plays a video in the game: a cutscene that fills the screen, a clip shown over the scene while the story goes on, or a moving background. Its **mode** decides where the video shows and whether the game waits for it.

![The palace in the afternoon with a video of the palace at night in the middle of the screen, and Yui's line in the text box over it|show video lamps displayable with fadeIn loop: the story goes on while it plays](../assets/script-actions/show-video-displayable.webp)

## Syntax

```js
'show video <name> [<mode>] [with] [<animation>] [close] [loop] [controls] [<classes>…]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name of a video declared with `monogatari.assets('videos', { … })`. Videos must be declared: a file name doesn't work. |
| `<mode>` | `modal`, `immersive`, `fullscreen`, `displayable` or `background` | `modal` | Where the video shows, and whether the game waits for it: see [Modes](#modes). It comes right after the name. |
| `with` | word | | Reads well before the other words, and is ignored. |
| `<animation>` | word | none | An animation to show the video with, such as `fadeIn`. See [Animations](show-background.md#animations). |
| `close` | word | off | Remove the video when it ends. In the modes that wait, also move the game on. |
| `loop` | word | off | Play the video again each time it ends. |
| `controls` | word | off | Show the browser's play, pause and volume controls on the video. |
| `<classes>` | words | none | Every word after the mode is also added as a CSS class to the `<video>` element. |

The words after the mode can come in any order. When you leave the mode out, the video plays as `modal`: `'show video intro with close'` is the same as `'show video intro modal with close'`. Any other word right after the name is read as a mode, so a typo there (`'show video intro immersve'`) doesn't play, and while you develop an error dialog says *The video mode provided ("immersve") is not valid*.

## Declare your videos

Put your videos in `assets/videos/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('videos', { })` block for it:

```js
monogatari.assets('videos', {
  'lamps': 'lamps.mp4',
});
```

The browser plays the file, so it must be in a format the browser supports. MP4 (H.264 video, AAC audio) and WebM are the usual choices; the [MDN guide to video formats](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Video_codecs) has the details.

The video plays with its sound, at the player's video volume from the settings screen.

## Modes

| Mode | Where it shows | Does the game wait? |
| --- | --- | --- |
| `immersive` | Fills the game screen, over everything, with black around the picture if its shape differs. | Yes, until it ends. With `close`, it then goes away and the game goes on by itself. Without `close`, it stays on its last frame until the player clicks. |
| `fullscreen` | The browser's full screen mode, over the whole computer screen. | Yes, as `immersive`. With `close`, it leaves full screen when it ends. |
| `modal` (the default) | Over the game screen, centered, at its own size (no bigger than the game screen). | The next statement shows behind it right away, but the player can't move on until the video ends. With `close`, it goes away when it ends; without, it stays on its last frame until the player clicks. |
| `displayable` | Over the scene, centered, at its own size. | No: the story goes on while it plays. It stays until [`hide video`](hide-video.md), or until it ends with `close`. |
| `background` | Behind the characters, filling the background, cropped to cover it. | No. |

**For a cutscene, use `immersive` with `close`**: the game waits for the video, then removes it and goes on by itself.

> [!WARNING]
> With `loop`, a video never ends, so the player can never move on in the modes that wait. Don't use `loop` with `immersive`, `fullscreen` or `modal`.

## Play a cutscene

```js
monogatari.assets('videos', {
  'lamps': 'lamps.mp4',
});

monogatari.assets('scenes', {
  'nightLight': 'night-light.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'y Do you remember the night we stayed until the lamps came on?',
    'show video lamps immersive with fadeIn close',
    'show scene nightLight',
    'y They lit up one by one.',
    'end',
  ],
});
```

Put `lamps.mp4` in `assets/videos/` and `night-light.jpg` in `assets/scenes/`. When the player clicks past the first line, the video fades in over the whole game screen. Clicks do nothing while it plays. When it ends, it disappears, the palace at night shows and Yui's next line appears.

## Show a clip while the story goes on

```js
monogatari.assets('videos', {
  'lamps': 'lamps.mp4',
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
    'show video lamps displayable with fadeIn loop',
    'y I filmed the lamps that night.',
    'y I could watch it all day.',
    'hide video lamps',
    'y Anyway, back to drawing.',
    'end',
  ],
});
```

The video plays in a loop in the middle of the screen, over the palace, while the player reads Yui's lines, and goes away with `hide video`.

## A moving background

```js
'show video lamps background with loop'
```

The video plays behind the characters, in place of the scene's picture, and the story goes on. A new [`show scene`](show-scene.md) or [`show background`](show-background.md) doesn't remove it: use `hide video lamps`.

## Styling the video

The video is a `<video data-video="lamps" data-mode="displayable">` element with the class `animated` and every word after the mode as a class: `close`, `loop` and `controls` too. Style it in `style/main.css`:

```js
'show video lamps displayable with rounded'
```

```css
video[data-video].rounded {
  border-radius: 16px;
}
```

## How it advances

| Mode | The game moves on |
| --- | --- |
| `immersive`, `fullscreen` | When the video ends, if it has `close`. Without `close`, at the player's first click after it ends, which also removes the video. |
| `modal` | At once, to the next statement, shown behind the video; the player's clicks wait for the video to end. When it ends, the player reads that statement and clicks on as usual; a video without `close` goes away with that click. |
| `displayable`, `background` | At once. |

A name that isn't declared, or a file that isn't there, plays nothing: the console says *Failed to load video: &lt;name&gt;*, no error dialog opens, and the game goes on. An `immersive` or `fullscreen` video that doesn't load moves the game on by itself; a `modal` one lets the player click on.

Videos play with the game opened from its file too.

## Going back

`show video` isn't a statement the player stops at. Going back past it removes the video.

Going back while an `immersive` or `fullscreen` video plays removes it, and goes back to the line before it. Moving on from there plays the video again from the start.

A save remembers the videos on screen, and loading it plays them again from the beginning.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The video mode provided ("<mode>") is not valid.` | The word after the name isn't a mode, nor `with`, `close`, `loop` or `controls`: usually a typo. The dialog lists the modes. The game stops as described in [When a statement fails](README.md#when-a-statement-fails). | Write one of the five modes right after the name, or leave it out for `modal`. |

## Related pages

- [Hide Video](hide-video.md): remove a video, with an animation.
- [Show Background](show-background.md): the animations.
- [Play Music](play-music.md): music, which a cutscene often replaces.
