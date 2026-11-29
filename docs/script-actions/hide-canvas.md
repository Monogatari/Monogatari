---
title: Hide Canvas
order: 11
description: Stop a canvas object shown with show canvas and remove it, at once or with an exit animation.
---

# Hide Canvas

`hide canvas` stops a canvas object that [`show canvas`](canvas.md) put on screen and removes it. It calls the object's `stop` function first, so animations and timers end, then takes the canvas off at once or after an exit animation.

## Syntax

```js
'hide canvas <name> [with <classes>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name of the canvas object, as in its `show canvas` statement. |
| `with <classes>` | text | none | Exit animation and other CSS classes, for example `fadeOut`. Without one, the canvas is removed at once. |

The word right after the name is skipped, whatever it is, and the words after it are the classes. Write `with` there: `'hide canvas stars fadeOut'` skips `fadeOut` and removes the canvas at once.

## Examples

```js
monogatari.script({
  'Start': [
    'show canvas night background with fadeIn',
    'Look how the stars twinkle.',
    'hide canvas night with fadeOut',
    'They\'re gone.',
    'end',
  ],
});
```

With the `night` object from [Canvas](canvas.md#an-animated-background) registered, the night sky fades out after the first line. Its `stop` runs before the fade starts, so the stars stop twinkling while they fade.

More forms:

```js
// Remove it at once
'hide canvas night'

// Zoom out instead of fading
'hide canvas night with zoomOut'
```

## Hide a canvas from its own code

A canvas object can hide itself, for example when the player finishes a mini-game shown in the `modal` mode:

```js
this.run('hide canvas target');
```

That runs `hide canvas` and goes on to the next statement. Add `false` to hide it without moving on: `this.run('hide canvas target', false)`. See [A canvas that holds the game](canvas.md#a-canvas-that-holds-the-game).

## What happens to the container

- **No classes:** every canvas with that name is removed at once, whatever its mode.
- **With classes:** the first canvas with that name gets the classes and a `data-visibility="invisible"` attribute, and is removed when its CSS animation ends. A class that doesn't animate anything leaves it on screen.

The canvas leaves the game state at once, even while its animation still plays.

Avoid showing the same object twice at the same time (in two modes): `hide canvas` without classes removes both, but only the first one's `stop` runs, and the second stays in the game state, so a save brings it back.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide canvas` isn't a statement the player stops at. Going back over it shows the canvas again, as its last `show canvas` statement showed it: the object's `start` runs again, with a new copy of its `state`.

A canvas hidden from its own code isn't brought back this way, and the player can't go back past its `show canvas` (see [Canvas](canvas.md#going-back)).

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The canvas "<name>" can't hide because it's not being shown` | No canvas with that name is on screen. | Check that a `show canvas` with the same name ran before, and that its own code didn't already hide it. |

The statement fails: see [When a statement fails](README.md#when-a-statement-fails).

## Related pages

- [Canvas](canvas.md): register and show canvas objects.
- [Hide Particles](hide-particles.md): stop a particle effect.
- [Canvas container component](../components/canvas-container.md): the element it removes.
