---
title: Show Particles
order: 30
description: Fill the screen with moving particles, such as snow, rain or stars, drawn by the tsParticles library.
---

# Show Particles

`show particles` starts a particle system: many small shapes that move over the scene, such as falling snow, rain, fireflies or stars. You describe each system once, under a name, and start it from the script by that name. [`hide particles`](hide-particles.md) stops it.

Monogatari 2.10.0 draws the particles with [tsParticles](https://particles.js.org/) 3.9, in its *slim* edition. A particle system is a tsParticles options object.

![Snowflakes falling over the palace at night, its lamps lit, with Yui's line in the text box|show particles snow, with the snow options below](../assets/script-actions/particles-snow.webp)

## Syntax

```js
'show particles <name>'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name the particle system was registered with. Names are case-sensitive. Words after it are ignored. |

Only one particle system shows at a time: starting another one replaces the one on screen.

## Register a particle system

The starter game's `js/script.js` has an empty `monogatari.action('particles').particles({ })` block for your systems. Each name holds the options of one system:

```js
monogatari.action('Particles').particles({
  'snow': {
    particles: {
      number: { value: 120 },
      color: { value: '#ffffff' },
      shape: { type: 'circle' },
      opacity: { value: { min: 0.4, max: 0.9 } },
      size: { value: { min: 2, max: 6 } },
      move: {
        enable: true,
        direction: 'bottom',
        speed: 2,
        outModes: { default: 'out' },
      },
    },
  },

  'rain': {
    particles: {
      number: { value: 200 },
      color: { value: '#a8c8ff' },
      shape: { type: 'line' },
      stroke: { width: 1, color: { value: '#a8c8ff' } },
      size: { value: { min: 8, max: 16 } },
      rotate: { value: 90 },
      move: {
        enable: true,
        direction: 'bottom',
        speed: 20,
        straight: true,
        outModes: { default: 'out' },
      },
    },
  },
});
```

`snow` is a hundred and twenty white dots of different sizes drifting down; `rain` is two hundred thin blue lines falling fast and straight. `outModes: { default: 'out' }` makes a particle that leaves the screen come back from the other side, so the snow never runs out.

The options are the ones the [tsParticles documentation](https://particles.js.org/docs/) describes, for version 3. Its [samples](https://particles.js.org/samples/) are a good place to start: copy a sample's options into a name of your own. The slim edition has circles, squares, polygons, stars, lines, images and emoji as shapes, the usual movements and the mouse interactions; a sample that needs a tsParticles plugin outside the slim edition doesn't work.

Options written for the older particles.js library, with keys such as `line_linked`, `out_mode` or `value_area` (older Monogatari docs used them), still draw particles, but some keys are ignored: with `size: { value: 10, random: true }`, every particle has the same size. Write new systems with the tsParticles 3 names, as above.

## Make it snow at night

```js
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
    'show scene nightLight',
    'y Look up.',
    'show particles snow',
    'y It\'s snowing.',
    'hide particles',
    'y It stopped already.',
    'end',
  ],
});
```

Add the `snow` options above, and put `night-light.jpg` in `assets/scenes/`. After "Look up.", the next click starts the snow and shows Yui's next line together. The click after that stops it.

## Where the particles are drawn

The particles are drawn on a `<canvas>` inside the game screen's `<div id="tsparticles" data-ui="particles">`. The canvas covers the game screen, over the scene, characters and text box, and lets clicks through to the game. A system with `background` options paints that background over the game screen too, hiding the scene.

tsParticles' own default is to cover the whole browser window. Monogatari turns that off for every system that doesn't say otherwise, so the particles stay inside the game: with [`ForceAspectRatio`](../configuration-options/aspect-ratio-and-orientation.md) set to `'Global'`, they stop at the game's edges, not the window's. Up to 2.9.0 they covered the whole window unless the system turned it off itself. For particles over the whole page, set `fullScreen` in the system:

```js
monogatari.action('particles').particles({
  'fireworks': {
    // Over the whole page, not only the game
    fullScreen: { enable: true },
    particles: {
      number: { value: 60 },
    },
  },
});
```

## How it advances

The particles start, and the game moves on to the next statement at once.

A name that isn't registered fails: the browser's console says *The Particles &lt;name&gt; could not be shown because it doesn't exist in the particles object*, no error dialog opens, and the game stops as described in [When a statement fails](README.md#when-a-statement-fails).

## Going back

`show particles` isn't a statement the player stops at. Going back past it stops its particles and brings back what was showing before it: with `'show particles snow'` and later `'show particles rain'`, going back past the rain shows the snow again. If no particles were showing, none are.

Before 2.9.0, going back past a `show particles` stopped every particle system, including one that was showing before it.

A save remembers the particle system on screen, and loading it starts the system again.

## What the debug module reports

No error dialog: a name that isn't registered is only reported in the browser's console (see [How it advances](#how-it-advances)).

## Related pages

- [Hide Particles](hide-particles.md): stop the particles.
- [Show Scene](show-scene.md): the background the particles fall over.
- [Canvas](canvas.md): drawings and animations made with your own code.
