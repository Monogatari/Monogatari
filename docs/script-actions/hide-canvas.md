---
title: Hide Canvas
order: 11
description: Stop a canvas object shown with show canvas and remove it, at once or with an exit animation.
---

# Hide Canvas

`hide canvas` stops a canvas object that [`show canvas`](canvas.md) put on screen and removes it. It calls the object's `stop` function first, so animations and timers end, then takes the canvas off at once or after an exit animation.

## Syntax

```js
'hide canvas <name> [with] [<classes>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name of the canvas object, as in its `show canvas` statement. |
| `with <classes>` | text | none | Exit animation and other CSS classes, for example `fadeOut`. Without one, the canvas is removed at once. |

`with` is optional: `'hide canvas stars fadeOut'` and `'hide canvas stars with fadeOut'` do the same. Before 2.9.0, the word right after the name was skipped whatever it was, so `'hide canvas stars fadeOut'` removed the canvas at once.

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

- **No classes:** the canvas is removed at once.
- **With classes:** the canvas gets the classes and a `data-visibility="invisible"` attribute, and is removed when its CSS animation ends. With a class that doesn't animate anything, it's removed at once.

The canvas leaves the game state at once, even while its animation still plays.

When the same object is shown twice at the same time (in two modes), `hide canvas` hides the one shown first: its `stop` runs, it's removed, and it leaves the game state, while the other stays on screen. A second `hide canvas` hides the other one. Before 2.9.0, `hide canvas` without classes removed both, ran only the first one's `stop`, and left the second in the game state, so a save brought it back.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide canvas` isn't a statement the player stops at. Going back over it shows again the canvas it hid, as that canvas's `show canvas` statement showed it, in the same mode: the object's `start` runs again, with a new copy of its `state`. Before 2.9.0, it showed the object's last `show canvas` again, which was the wrong one when the object was on screen in two modes.

A canvas hidden from its own code isn't brought back this way, since no `hide canvas` in the script ran; going back past its `show canvas` works as usual (see [Canvas](canvas.md#going-back)).

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The canvas "<name>" can't hide because it's not being shown` | No canvas with that name is on screen. | Check that a `show canvas` with the same name ran before, and that its own code didn't already hide it. |

The statement fails: see [When a statement fails](README.md#when-a-statement-fails).

## Related pages

- [Canvas](canvas.md): register and show canvas objects.
- [Hide Particles](hide-particles.md): stop a particle effect.
- [Canvas container component](../components/canvas-container.md): the element it removes.
