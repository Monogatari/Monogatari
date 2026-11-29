---
title: Show Image
order: 29
description: Show a picture over the scene, such as a letter, a photo or an item, in a position and with an animation.
---

# Show Image

`show image` puts a picture on the stage, over the scene: a letter, a photo, a map, an item the player finds. It stays there until [`hide image`](hide-image.md) removes it or a new [scene](show-scene.md) clears the stage. For characters, use [`show character`](characters.md), which knows their sprites and expressions.

![The palace in the afternoon with the image of a sealed letter on the left and Yui on the right, facing it, saying "Is that letter for me?"|show image letter at left with fadeIn, next to Yui](../assets/script-actions/show-image-letter.webp)

## Syntax

```js
'show image <image> [at <position>] [with <animation>] [<classes>…] [duration <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<image>` | text | (required) | The name of an image declared with `monogatari.assets('images', { … })`. A name you didn't declare is used as a file name in `assets/images/`, with its extension: `'show image letter.png'`. |
| `at <position>` | words | `center` | Where to show it: `center`, `left`, `right`, `top`, `bottom`, or two of them, as in `at top left`. |
| `with <animation>` | word | none | An animation to show it with, such as `fadeIn`. See [Animations](show-background.md#animations). |
| `<classes>` | words | none | Other words are added as CSS classes to the image. |
| `duration <time>` | CSS time | `1s` | How long the animation lasts, with its unit: `duration 2s`. |

## Declare your images

Put your images in `assets/images/` and declare each one under a name in `js/script.js`. The starter game has an empty `monogatari.assets('images', { })` block for it:

```js
monogatari.assets('images', {
  'letter': 'letter.svg',
});
```

The image shows at its own size, made smaller if it's bigger than the game screen: prepare it at the size it should have on a screen of the size you design for.

## Show a letter next to Yui

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
});

monogatari.assets('images', {
  'letter': 'letter.svg',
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
    'show scene afternoon',
    'show image letter at left with fadeIn',
    'show character y happy at right',
    'y Is that letter for me?',
    'hide image letter with fadeOut',
    'y It\'s gone!',
    'end',
  ],
});
```

Put `afternoon.jpg` in `assets/scenes/`, `letter.svg` in `assets/images/` and `happy.png` in `assets/characters/yui/`. The letter fades in on the left while Yui stands on the right; on the next click it fades out.

## Positions

| Position | Where the image goes |
| --- | --- |
| `center` (the default) | In the middle of the game screen. |
| `left`, `right` | Against that side, centered from top to bottom. |
| `top`, `bottom` | Against that edge, centered from side to side. |
| `top left`, `bottom right`… | In that corner. |

The position words become classes of the image (`left`, `top`…), and the first one is also written in its `data-position` attribute. Any other word becomes a class too, so you can style one image in `style/main.css`:

```js
'show image letter with tilted'
```

```css
[data-image].tilted {
  rotate: -8deg;
}
```

The image is an `<img data-image="letter">` inside the game screen's `[data-content="visuals"]`.

## How it advances

The image shows, and the game moves on to the next statement at once, without waiting for the animation to end.

A file that isn't there shows the browser's broken-image icon, or nothing: no error dialog opens, and the game goes on.

## Going back

`show image` isn't a statement the player stops at. Going back past it removes the image.

Showing the same image twice puts two copies on the stage. Going back past the second `show image` removes the second copy and leaves the first. To move an image instead, hide it and show it again in its new position.

A new scene removes every image, and going back past that scene brings them back. A save remembers the images on the stage, and loading it shows them again.

## What the debug module reports

`show image` opens no error dialog.

## Related pages

- [Hide Image](hide-image.md): remove an image, with an animation.
- [Characters](characters.md): characters and their sprites.
- [Show Background](show-background.md): the animations, and backgrounds.
- [Preload](preload.md): load images before they're needed.
- [Scenes and images](../guides/scenes-and-images.md): the guide to scenes and pictures.
