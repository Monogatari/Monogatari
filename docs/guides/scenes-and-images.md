---
title: Scenes and Images
order: 4
description: Set the scene with a background picture or a color, change it with an animation, and show and hide other pictures over it.
---

# Scenes and images

The **scene** is the picture behind everything: the classroom, the street, the night sky. Over it go the characters, and any other picture the story needs, like a letter or a photo. This page shows how to add both to your game and change them as the story goes.

[TOC]

## Add a scene

Put the picture in the `assets/scenes` folder of your game:

```text
assets/
  scenes/
    classroom.svg
    rooftop.svg
```

Declare it in `js/script.js`, in the `monogatari.assets('scenes', { … })` call the starter game already has. Each entry pairs a name, which your script uses, with the file name:

```js
monogatari.assets('scenes', {
  classroom: 'classroom.svg',
  rooftop: 'rooftop.svg',
});
```

Then show it from the script:

```js
'Start': [
  'show scene classroom with fadeIn',
  'The bell had rung an hour ago.',
  'end',
],
```

Any picture a browser shows works: PNG, JPG, WebP or SVG. The picture covers the whole game screen behind the text box, centered. When its shape differs from the screen's, its edges are cropped: a picture in the shape of the screens you expect, like 1920 × 1080 for a 16:9 screen, loses the least.

## What a new scene clears

`show scene` starts a fresh stage. Along with the background, it takes away:

- every character, and every image shown with `show image`;
- the text on screen, including a page of NVL text.

Music, sound and voice keep playing.

When you only want a different background, and the characters should stay, use `show background` instead:

```js
'show scene classroom',
'show character y normal at left',
'show background rooftop with fadeIn',
'y The sky is beautiful from up here.',
```

Yui stays on the left while the background changes behind her. [Show Scene](../script-actions/show-scene.md) and [Show Background](../script-actions/show-background.md) have the details.

## Use a color as the scene

A CSS color works as a scene, with no picture to declare, and so does a gradient:

```js
'show scene #101418',
'show scene rgb(240, 236, 228) with fadeIn',
'show scene black',
'show scene linear-gradient(#ffd6a5, #a0c4ff)',
```

> [!WARNING]
> A color name followed by `with` doesn't work: `'show scene black with fadeIn'` leaves the screen empty. Write the color as a code when you add an animation: `'show scene #000000 with fadeIn'`.

A word that is neither a declared scene nor a color, like a misspelled scene name, leaves the screen black behind the text box, and no error dialog opens. Check the spelling against your `monogatari.assets('scenes', { … })` call when that happens.

## Change scenes with an animation

`with` and an animation's name play that animation on the new scene as it appears:

```js
'show scene classroom with fadeIn',
'show scene rooftop with fadeIn duration 3s',
```

The animations are the classes of [Animate.css](https://animate.style/) 4, written without its `animate__` prefix: `fadeIn`, `zoomIn`, `slideInLeft` and the rest. `duration` and a time after the animation set how long it takes. The new scene replaces the old one at once and the animation plays on it, so `fadeIn` fades it in from the black of the empty screen, not from the old scene.

## Show a picture over the scene

Pictures that aren't scenes or characters (a letter, a photo, a map) go in `assets/images`:

```text
assets/
  images/
    note.svg
```

Declare them with `monogatari.assets('images', { … })` in `js/script.js`:

```js
monogatari.assets('images', {
  note: 'note.svg',
});
```

Show and hide them from the script:

```js
'Start': [
  'show scene classroom',
  'show image note at right with fadeIn',
  'A folded note was taped to my desk.',
  'hide image note with fadeOut',
  'end',
],
```

![A classroom with a handwritten note on the right that says Meet me on the roof after class|An image shown at right over the scene.](../assets/guides/scene-with-image.webp)

- **`at`** places the image: `left`, `right`, `top` or `bottom` puts it against that edge, and without `at` it's in the middle.
- **`with`** takes the same animations as scenes and characters.
- **Showing an image that is already on screen** adds a second copy of it, and `hide image` then hides both.
- **Hiding an image that isn't on screen** opens a dialog that says so, and the game stops on that statement.

[Show Image](../script-actions/show-image.md) and [Hide Image](../script-actions/hide-image.md) have the details.

## Load pictures before they're needed

With the game served, Monogatari loads every scene, image and character picture you declared while the loading screen shows, so none of them pops in late during play (the `'Preload': true` setting in `js/options.js`). Opened from a file, some of this doesn't work: [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) says what. [Asset Preloading](../configuration-options/asset-preloading.md) explains the setting.

## Videos, particles and canvases

The scene can hold more than pictures:

- [Show Video](../script-actions/show-video.md): a video as the background, over the scene, or full-screen.
- [Particles](../script-actions/particles.md): snow, rain, sparks.
- [Canvas](../script-actions/canvas.md): anything you draw with your own code.

`show scene` doesn't take these away: hide each with its own `hide` statement.

## Related

- [Characters and Sprites](characters.md): the characters that stand on the scene.
- [Show Scene](../script-actions/show-scene.md), [Show Background](../script-actions/show-background.md), [Show Image](../script-actions/show-image.md) and [Hide Image](../script-actions/hide-image.md): the statements, in full.
