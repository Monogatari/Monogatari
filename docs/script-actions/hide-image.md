---
title: Hide Image
order: 13
description: Remove an image shown with show image, at once or with an exit animation.
---

# Hide Image

`hide image` removes an image that a [`show image`](show-image.md) statement put on screen. It can take the image off at once or play an exit animation first, and it can move the image to another position while it leaves.

## Syntax

```js
'hide image <image> [at <position>] [with <classes>] [duration <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<image>` | text | (required) | The name the image was shown with: the asset name declared with `monogatari.assets('images', { … })`, or the file name if the `show image` statement used one. |
| `at <position>` | text | the image's current position | Moves the image to this position (`left`, `right`, `top`, `bottom` or `center`) while it leaves. |
| `with <classes>` | text | none | Exit animation and other CSS classes, for example `fadeOut`. Without one, the image leaves at once. |
| `duration <time>` | CSS time | the animation's own | How long the exit animation lasts, for example `duration 2s`. |

`at` and `with` only join the parts: every other word after the image name is added to the image as a class. If the same image is on screen more than once, all of its copies leave.

## Fade an image out

```js
monogatari.assets('images', {
  'note': 'note.png',
});

monogatari.characters({
  'y': { name: 'Yui', color: '#5bcaff' },
});

monogatari.script({
  'Start': [
    'show image note at left with fadeIn',
    'y Someone left this note on my desk.',
    'hide image note with fadeOut duration 2s',
    'y I\'ll read it later.',
    'end',
  ],
});
```

Put `note.png` in `assets/images/`. After Yui's first line, the note fades out over two seconds while her next line shows: the game doesn't wait for the animation.

More forms:

```js
// Remove it at once
'hide image note'

// Move it to the right while it fades out
'hide image note at right with fadeOut'

// An image shown by its file name is hidden by the same name
'hide image note.png with zoomOut'
```

> [!NOTE]
> Unlike characters, images don't use `end-` classes: a plain `hide image` removes the image at once, even if its `show image` statement had a class such as `end-fadeOut`. Write the exit animation in the `hide image` statement.

## What happens to the element

- **No animation:** the image is removed at once.
- **With an animation:** the image gets the classes and a `data-visibility="invisible"` attribute, and is removed when its CSS animation ends.

The image leaves the game state at once, even while its animation still plays.

> [!WARNING]
> The classes after `with` must include an animation. With a class that doesn't animate anything (a typo, or a class of your own without an animation), the image never leaves the screen, although the game no longer counts it as shown.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide image` isn't a statement the player stops at. Going back over it shows the image again, as its last `show image` statement showed it, with that statement's animation.

Loading a save made after the `hide image` doesn't show it.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The image "<image>" can't hide because it's not being shown` | No image with that name is on screen. | Check that a `show image` with the same name ran before, and that no `show scene` took it away. |

The statement fails: see [When a statement fails](README.md#when-a-statement-fails).

## Related pages

- [Show Image](show-image.md): put an image on screen.
- [Hide Character](hide-character.md): the same for character sprites.
- [Show Scene](show-scene.md): a new scene removes every image.
- [Style and Design](../style-and-design/README.md): the animations you can use.
