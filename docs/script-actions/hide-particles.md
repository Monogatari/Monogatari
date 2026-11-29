---
title: Hide Particles
order: 14
description: Stop the particle effect on screen and remove it.
---

# Hide Particles

`hide particles` stops the particle effect that [`show particles`](particles.md) started, such as rain or snow, and clears it from the screen. Only one particle effect shows at a time, so the statement doesn't need its name.

## Syntax

```js
'hide particles'
```

Any words after `particles` are ignored: `'hide particles snow'` does the same, and so does `'hide particles with fadeOut'`. There's no exit animation; the particles disappear at once.

## Stop the snow

```js
monogatari.action('Particles').particles({
  'snow': {
    particles: {
      number: { value: 60 },
      color: { value: '#ffffff' },
      size: { value: 3 },
      move: { enable: true, speed: 2, direction: 'bottom' },
    },
  },
});

monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    'show particles snow',
    'y It\'s snowing!',
    'hide particles',
    'y And now it stopped.',
    'end',
  ],
});
```

White snow falls during Yui's first line and is gone at the second. See [Show Particles](particles.md) for writing particle effects.

## When nothing is showing

If no particle effect is on screen, `hide particles` does nothing, without an error.

## How it advances

The game moves on to the next statement at once.

## Going back

`hide particles` isn't a statement the player stops at. Going back over it starts again the particle effect that was showing when it ran. If nothing was showing, for example after an earlier `hide particles`, nothing comes back.

Whether particles are showing is part of the game state, so loading a save made after `hide particles` doesn't show them.

## What the debug module reports

`hide particles` has no error dialogs of its own.

## Related pages

- [Show Particles](particles.md): start a particle effect.
- [Hide Canvas](hide-canvas.md): stop an effect you drew yourself.
