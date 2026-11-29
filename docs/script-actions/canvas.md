---
title: Canvas
order: 1
description: Show a canvas object you draw with your own JavaScript, as a background, an image, a character, a modal or a full-screen view.
---

# Canvas

`show canvas` shows a **canvas object**: a small piece of your own JavaScript that draws on one or more HTML `<canvas>` elements. Use it for animated backgrounds, drawn effects, mini-games or anything else you want to draw yourself. You register the object once, in `js/script.js`, and show it from the script by its name. [`hide canvas`](hide-canvas.md) takes it off again.

[TOC]

![Yui standing in front of a dark blue night sky full of small white stars, drawn on a canvas|A canvas object shown in the background mode](../assets/script-actions/canvas-stars.webp)

## Syntax

```js
'show canvas <name> [<mode> [with <classes>]]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name of a canvas object registered with `monogatari.action('Canvas').objects({ … })`. |
| `<mode>` | text | `displayable` | Where and how the canvas shows: `displayable`, `background`, `character`, `modal` or `immersive`. See [Modes](#modes). |
| `with <classes>` | text | none | CSS classes for the container, usually an animation such as `fadeIn`. The `animated` class is always added. |

The word right after the name is always read as the mode. To add classes, write the mode too: `'show canvas stars displayable with fadeIn'`. Written without it, `'show canvas stars with fadeIn'` reads `with` as the mode and fails.

## Register a canvas object

Register canvas objects through the Canvas action, in `js/script.js`:

```js
monogatari.action('Canvas').objects({
  'square': {
    start: function ({ base }) {
      base.width = 150;
      base.height = 150;

      const context = base.getContext('2d');
      context.fillStyle = 'green';
      context.fillRect(0, 0, 150, 150);
    },
  },
});

monogatari.script({
  'Start': [
    'show scene #1a1a2e',
    'show canvas square',
    'A green square drawn on a canvas.',
    'hide canvas square',
    'end',
  ],
});
```

A green square appears in the middle of the dark blue scene, with the line of narration under it.

A canvas object can have these properties, all optional:

| Property | Type | Default | What it does |
| --- | --- | --- | --- |
| `layers` | list of text | `['base']` | The names of the canvas layers. Each one becomes a `<canvas data-layer="<name>">`, stacked in the order you list them, the last on top. |
| `props` | object | `{}` | Values and helper functions your object's functions share, which don't change. |
| `state` | object | `{}` | Values that change while the canvas runs. Each `show canvas` gets its own copy. |
| `start` | function | none | Runs once the canvas is on screen. Draw here, and start any animation. |
| `stop` | function | none | Runs before the canvas is removed. Stop animations and timers here. |
| `resize` | function | none | Runs when the window changes size, for canvases in the `background` and `immersive` modes only. |

`start`, `stop` and `resize` all receive the same four values:

```js
function (layers, props, state, container) { … }
```

- `layers`: the canvas elements, by layer name, such as `{ sky: <canvas>, stars: <canvas> }`. Write `{ sky, stars }` in place of `layers` to get them directly, as the examples do.
- `props` and `state`: the object's `props` and its copy of `state`.
- `container`: the `canvas-container` element that holds the layers. `container.props.mode` is the mode it was shown in.

Inside them, `this` is the engine (the `monogatari` object), as long as you write them as `function () { … }`. `this.width()` and `this.height()` give the game's size in pixels.

A `<canvas>` element starts at 300 × 150 pixels. Set each layer's `width` and `height` in `start` before you draw.

> [!WARNING]
> `state` is copied for each `show canvas`, but only one level deep: a list or an object inside it is shared between shows. Create those in `start` (`state.stars = [];`) instead of filling the ones you declared.

## Modes

| Mode | Where it shows | How the game goes on |
| --- | --- | --- |
| `displayable` | In the middle of the stage, with characters and images. | At once. |
| `background` | In the background, behind characters and images. Calls `resize`. | At once. |
| `character` | Standing at the bottom of the stage, like a character sprite. Add the class `left` or `right` to place it. | At once. |
| `modal` | In the middle of the stage, over the scene. | It holds the game until a `hide canvas` removes it. |
| `immersive` | Over the whole game screen, on black. Calls `resize`. | It holds the game until a `hide canvas` removes it. |

## An animated background

This object draws a night sky on one layer and twinkling stars on another, animates them with `requestAnimationFrame`, stops the animation in `stop`, and redraws the sky in `resize`:

```js
monogatari.action('Canvas').objects({
  'night': {
    layers: ['sky', 'stars'],
    props: {
      drawSky: function (sky) {
        const context = sky.getContext('2d');
        const gradient = context.createLinearGradient(0, 0, 0, sky.height);

        gradient.addColorStop(0, '#0b1d3a');
        gradient.addColorStop(1, '#2a4d7a');
        context.fillStyle = gradient;
        context.fillRect(0, 0, sky.width, sky.height);
      },
      drawStars: function (canvas, stars, time) {
        const context = canvas.getContext('2d');

        context.clearRect(0, 0, canvas.width, canvas.height);

        for (const star of stars) {
          const glow = 0.5 + 0.5 * Math.sin(time / 500 + star.phase);

          context.fillStyle = 'rgba(255, 255, 255, ' + glow + ')';
          context.fillRect(star.x * canvas.width, star.y * canvas.height, 2, 2);
        }
      },
    },
    state: {
      stars: [],
      frame: null,
    },
    start: function ({ sky, stars }, props, state) {
      for (const layer of [sky, stars]) {
        layer.width = this.width();
        layer.height = this.height();
      }

      state.stars = [];

      for (let i = 0; i < 150; i++) {
        state.stars.push({ x: Math.random(), y: Math.random(), phase: Math.random() * 6 });
      }

      props.drawSky(sky);

      const draw = (time) => {
        props.drawStars(stars, state.stars, time);
        state.frame = requestAnimationFrame(draw);
      };

      state.frame = requestAnimationFrame(draw);
    },
    stop: function (layers, props, state) {
      cancelAnimationFrame(state.frame);
    },
    resize: function ({ sky, stars }, props) {
      for (const layer of [sky, stars]) {
        layer.width = this.width();
        layer.height = this.height();
      }

      props.drawSky(sky);
    },
  },
});

monogatari.script({
  'Start': [
    'show canvas night background with fadeIn',
    'show character y normal',
    'y Look how they twinkle.',
    'hide canvas night with fadeOut',
    'y They\'re gone.',
    'end',
  ],
});
```

With Yui declared as in [Characters](characters.md), the sky fades in behind her and the stars twinkle until `hide canvas` fades them out.

> [!IMPORTANT]
> Always stop in `stop` what you started in `start`. An animation or a timer that keeps running after the canvas is removed keeps using the player's processor and battery.

## A canvas that holds the game

In the `modal` and `immersive` modes, the game doesn't go on until the canvas is hidden: clicks and the advance keys do nothing. Your object hides it with `this.run('hide canvas <name>')`, which removes it and goes on to the next statement:

```js
monogatari.action('Canvas').objects({
  'target': {
    start: function ({ base }) {
      base.width = 300;
      base.height = 150;

      const context = base.getContext('2d');
      context.fillStyle = '#2a4d7a';
      context.fillRect(0, 0, base.width, base.height);
      context.fillStyle = '#ffffff';
      context.font = '24px sans-serif';
      context.fillText('Click to continue', 55, 85);

      base.addEventListener('click', () => {
        this.run('hide canvas target');
      });
    },
  },
});

monogatari.script({
  'Start': [
    'y Try this.',
    'show canvas target modal',
    'y You did it!',
    'end',
  ],
});
```

A blue box appears after Yui's line, and the game waits until the player clicks it.

> [!WARNING]
> In the `modal`, `displayable` and `character` modes, the stage's particles layer sits on top of the canvas and catches the player's clicks. Add this to `style/main.css` so a modal canvas can be clicked:
>
> ```css
> canvas-container[mode="modal"] {
>   z-index: 2;
> }
> ```
>
> The `immersive` mode is already above it.

`this.run('hide canvas <name>')` always goes on to the next statement. To hide a canvas from its own code while the game is waiting on a line of dialog, without moving on, use `this.run('hide canvas <name>', false)`.

## How it advances

`displayable`, `background` and `character` canvases move on to the next statement at once. `modal` and `immersive` canvases hold the game until they're hidden.

## Going back

`show canvas` isn't a statement the player stops at. Going back over it calls the object's `stop` and removes the canvas.

Two cases go wrong in 2.8.1:

- Going back while a `modal` or `immersive` canvas is waiting leaves the canvas on screen. The game keeps waiting for it, and once its code hides it, the `show canvas` statement runs again.
- A canvas hidden by its own code (with `this.run(…)`) instead of a `hide canvas` statement in the script can't be gone back over: going back from the line after it types that line again.

The canvases on screen are part of the game state, so loading a save shows them again: each gets a new copy of `state`, and `start` runs again.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The canvas mode provided ("<mode>") is not valid.` | The word after the name isn't a mode, often because the mode was left out before `with`. The dialog lists the modes. | Write a mode, or fix its spelling. |
| `The canvas object "<name>" was not found or is invalid` | No canvas object has that name. The dialog lists the ones you registered. | Fix the name, or register the object. |

| `Error in component <canvas-container> during connectedCallback` | Your `start` function threw an error. The canvas stays on screen with what it drew so far, and the game goes on. | Fix `start`: the dialog shows the error message, and the console shows where it happened. |

The first two make the statement fail: see [When a statement fails](README.md#when-a-statement-fails).

## Related pages

- [Hide Canvas](hide-canvas.md): stop and remove a canvas.
- [Show Particles](particles.md): ready-made particle effects, without drawing them yourself.
- [Canvas container component](../components/canvas-container.md): the element that holds the layers.
- [Extending Monogatari](../extending/README.md): add behaviour of your own.
