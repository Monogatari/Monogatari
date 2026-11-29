---
title: Show Video
order: 33
description: Play a video as a cutscene, over the scene, or as the background, in one of five modes.
---

# Show Video

`show video` plays a video in the game: a cutscene that fills the screen, a clip shown over the scene while the story goes on, or a moving background. Its **mode** decides where the video shows and whether the game waits for it.

![The classroom with a video of a rooftop at sunset in the middle of the screen, and Yui's line in the text box over it|show video sunset displayable with fadeIn loop: the story goes on while it plays](../assets/script-actions/show-video-displayable.webp)

## Syntax

```js
'show video <name> [<mode>] [with] [<animation>] [close] [loop] [controls] [<classes>…]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name of a video declared with `monogatari.assets('videos', { … })`. Videos must be declared: a file name doesn't work. |
| `<mode>` | `modal`, `immersive`, `fullscreen`, `displayable` or `background` | `modal` | Where the video shows, and whether the game waits for it: see [Modes](#modes). It must come right after the name. |
| `with` | word | | Reads well before the other words, and is ignored. |
| `<animation>` | word | none | An animation to show the video with, such as `fadeIn`. See [Animations](show-background.md#animations). |
| `close` | word | off | Remove the video when it ends. In the modes that wait, also move the game on. |
| `loop` | word | off | Play the video again each time it ends. |
| `controls` | word | off | Show the browser's play, pause and volume controls on the video. |
| `<classes>` | words | none | Every word after the mode is also added as a CSS class to the `<video>` element. |

The words after the mode can come in any order.

> [!WARNING]
> The mode is the word right after the name, so it can only be left out when nothing follows the name. `'show video intro with close'` reads `with` as the mode: the video doesn't play, and while you develop an error dialog says *The video mode provided ("with") is not valid*. Write `'show video intro modal with close'`.

## Declare your videos

Put your videos in `assets/videos/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('videos', { })` block for it:

```js
monogatari.assets('videos', {
  'sunset': 'sunset.mp4',
});
```

The browser plays the file, so it must be in a format the browser supports. MP4 (H.264 video, AAC audio) and WebM are the usual choices; the [MDN guide to video formats](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Video_codecs) has the details.

The video plays with its sound, at the player's video volume from the settings screen.

## Modes

| Mode | Where it shows | Does the game wait? |
| --- | --- | --- |
| `immersive` | Fills the game screen, over everything, with black around the picture if its shape differs. | Yes, until it ends. With `close`, the game then goes on by itself. |
| `fullscreen` | The browser's full screen mode, over the whole computer screen. | Yes, as `immersive`. With `close`, it leaves full screen when it ends. |
| `modal` (the default) | Over the game screen, centered, at its own size (no bigger than the game screen). | The next statement shows behind it right away, but the player can't move on until the video ends (see the warning below). |
| `displayable` | Over the scene, centered, at its own size. | No: the story goes on while it plays. It stays until [`hide video`](hide-video.md), or until it ends with `close`. |
| `background` | Behind the characters, filling the background, cropped to cover it. | No. |

**For a cutscene, use `immersive` with `close`**: the game waits for the video, then removes it and goes on by itself.

> [!WARNING]
> - In `immersive`, `fullscreen` and `modal`, a video **without `close`** stays on screen at its last frame when it ends, and the player can't move on. In `immersive` and `fullscreen`, going back doesn't remove it either, and loading a save doesn't free the game: it's stuck until the page is reloaded.
> - A `modal` video with `close` skips a line: the statement after the video shows behind it while it plays, and when the video ends, the game moves on again, past that statement. Put a statement the player doesn't need to read after a modal video, or use `immersive`.
> - With `loop`, a video never ends: don't use `loop` in the modes that wait.

## Play a cutscene

```js
monogatari.assets('videos', {
  'sunset': 'sunset.mp4',
});

monogatari.assets('scenes', {
  'rooftop': 'rooftop.svg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'y Do you remember our school trip?',
    'show video sunset immersive with fadeIn close',
    'show scene rooftop',
    'y That sunset was something else.',
    'end',
  ],
});
```

Put `sunset.mp4` in `assets/videos/` and `rooftop.svg` in `assets/scenes/`. When the player clicks past the first line, the video fades in over the whole game screen. Clicks do nothing while it plays. When it ends, it disappears, the rooftop shows and Yui's next line appears.

## Show a clip while the story goes on

```js
monogatari.assets('videos', {
  'sunset': 'sunset.mp4',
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
    'show video sunset displayable with fadeIn loop',
    'y This is the video from the school trip.',
    'y I could watch it all day.',
    'hide video sunset',
    'y Anyway, back to class.',
    'end',
  ],
});
```

The video plays in a loop in the middle of the classroom while the player reads Yui's lines, and goes away with `hide video`.

## A moving background

```js
'show video sunset background with loop'
```

The video plays behind the characters, in place of the scene's picture, and the story goes on. A new [`show scene`](show-scene.md) or [`show background`](show-background.md) doesn't remove it: use `hide video sunset`.

## Styling the video

The video is a `<video data-video="sunset" data-mode="displayable">` element with the class `animated` and every word after the mode as a class: `close`, `loop` and `controls` too. Style it in `style/main.css`:

```js
'show video sunset displayable with rounded'
```

```css
video[data-video].rounded {
  border-radius: 16px;
}
```

## How it advances

| Mode | The game moves on |
| --- | --- |
| `immersive`, `fullscreen` | When the video ends, if it has `close`. Never, without `close`. |
| `modal` | At once, to the next statement, shown behind the video; the player's clicks wait for the video to end. With `close`, the game moves on once more when it ends. |
| `displayable`, `background` | At once. |

A name that isn't declared plays nothing: the console says *Failed to load video: &lt;name&gt;*, no error dialog opens, and the game goes on as the mode says (a `modal` or `immersive` video that never loads keeps the game waiting).

Videos play with the game opened from its file too.

## Going back

`show video` isn't a statement the player stops at. Going back past it removes the video.

Going back while an `immersive` or `fullscreen` video plays goes back a line, but doesn't remove the video, which keeps the game waiting. With `close`, when it ends, the game runs the `show video` statement again: the video plays a second time, then the story goes on.

A save remembers the videos on screen, and loading it plays them again from the beginning.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The video mode provided ("<mode>") is not valid.` | The word after the name isn't a mode: a typo, or `with` with the mode left out. The dialog lists the modes. The game stops as described in [When a statement fails](README.md#when-a-statement-fails). | Write one of the five modes right after the name. |

## Related pages

- [Hide Video](hide-video.md): remove a video, with an animation.
- [Show Background](show-background.md): the animations.
- [Play Music](play-music.md): music, which a cutscene often replaces.
