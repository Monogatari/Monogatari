---
title: Show Scene
order: 31
description: Change the background and clear the stage of characters, images and text, to start a new scene.
---

# Show Scene

`show scene` starts a new scene: it changes the background, takes every character and image off the stage, and empties the text box. Use it when the story moves to another place or another time. To change the background and keep everything else, use [`show background`](show-background.md).

![The Palacio de Bellas Artes in the afternoon, with Yui smiling in the middle and her line in the text box|show scene afternoon with fadeIn, then show character y happy](../assets/script-actions/show-scene-afternoon.webp)

## Syntax

```js
'show scene <scene> [with <animation>] [<classes>…] [duration <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<scene>` | text | (required) | The name of a scene you declared with `monogatari.assets('scenes', { … })`, or a CSS color or background value (see [Colors and gradients](show-background.md#colors-and-gradients)). |
| `with <animation>` | word | none | An animation to show the scene with, such as `fadeIn`. See [Animations](show-background.md#animations). |
| `<classes>` | words | none | Other words are added as CSS classes to the background element. |
| `duration <time>` | CSS time | `1s` | How long the animation lasts, with its unit: `duration 3s`, `duration 500ms`. |

The scene's words are the same as [`show background`](show-background.md)'s, which does the background part of the work.

## Declare your scenes

Put your scene images in `assets/scenes/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('scenes', { })` block for it:

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
  'nightLight': 'night-light.jpg',
});
```

Any image format the browser shows works: JPEG, PNG, WebP, SVG. The image covers the whole game screen, centered: a picture with another shape than the screen is cropped at its edges, not stretched.

## Move the story to another place

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
  'nightLight': 'night-light.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
    directory: 'yui',
    sprites: {
      happy: 'happy.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon with fadeIn',
    'show character y happy',
    'y Good afternoon! Ready to draw?',
    'show scene nightLight with fadeIn',
    'y The palace looks even better at night.',
    'end',
  ],
});
```

Put the scenes in `assets/scenes/` and `happy.png` in `assets/characters/yui/`. The palace fades in with Yui in front of it. When the player clicks past her line, the palace at night fades in, without Yui: the new scene took her off the stage, and her next line shows with the text box emptied first.

## What a new scene clears

| Cleared | Kept |
| --- | --- |
| Every character on the stage | Music, sounds and voices |
| Every image shown with [`show image`](show-image.md) | Videos, particles and canvases |
| The text box: the name, the line, the side image, and NVL mode (the box goes back to its normal mode) | Whether the text box is hidden ([`hide textbox`](hide-textbox.md)) |

To keep a character through a change of place, use `show background`, or show the character again after the scene.

## How it advances

The scene shows, and the game moves on to the next statement at once, without waiting for the animation to end. A scene is usually followed by the statements that fill it (characters, music) and a line of dialog, which waits for the player.

A scene name that isn't declared is read as a CSS value. Most typos (`'show scene clasroom'`) are taken as a color name that doesn't exist: the background goes blank, no error dialog opens, and the game goes on.

## Going back

`show scene` isn't a statement the player stops at. Going back past it brings back what was on screen before it: the previous scene or background, the characters and images that were on the stage, and the text box's mode.

Going back past the **first** `show scene` of the game removes its background too, so the lines before it show over the game screen's own background, as they did the first time.

A save remembers the scene, and loading it shows it again, with the characters and images shown after it.

## What the debug module reports

`show scene` opens no error dialog.

## Related pages

- [Show Background](show-background.md): change the background only, and the details of colors and animations.
- [Characters](characters.md): put characters on the stage.
- [Show Image](show-image.md): pictures over the scene.
- [Preload](preload.md): load the next scene before it's needed.
- [Scenes and images](../guides/scenes-and-images.md): the guide to scenes in a game.
