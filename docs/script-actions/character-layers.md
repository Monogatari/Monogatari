---
title: Character Layers
order: 2
description: Build character sprites from stacked layers, and change or hide one layer at a time (experimental).
---

# Character Layers

A layered sprite is a character image made of several images stacked on top of each other: a body, a face, clothes, accessories. Instead of drawing a full sprite for every combination, you draw each part once and change one layer at a time, such as the face for an expression or a hat that comes and goes.

> [!WARNING]
> Layered sprites are an **experimental feature** in 2.8.1. They only work with `'ExperimentalFeatures': true` in `js/options.js`, and they have known problems, listed on this page. Without the setting, a layered sprite shows nothing, and the layer statements below are shown as lines of narration.

[TOC]

## Syntax

```js
'show character <id> <sprite> [at <position>] [with <classes>]'
'show character <id>:<layer> <name> [with <classes>] [duration <time>]'
'hide character <id>:<layer>'
```

| Part | Type | What it does |
| --- | --- | --- |
| `<id>` | text | The character's id. |
| `<sprite>` | text | One of the character's `sprites` that is made of layers (see below). [Characters](characters.md) explains the rest of this statement. |
| `:<layer>` | text | The layer to change or hide, one of the character's `layers`, written right after the id with a colon. |
| `<name>` | text | The image to show on that layer, one of the names in the layer's `layer_assets`. |
| `with <classes>` | text | CSS classes for the layer's image, such as an animation. The `animated` class is always added. |
| `duration <time>` | CSS time | How long the animation lasts. |

## Declare a layered character

A layered character needs three things in its declaration:

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
    directory: 'yui',
    layers: ['body', 'face', 'accessory'],
    layer_assets: {
      body: {
        uniform: 'body-uniform.png',
        casual: 'body-casual.png',
      },
      face: {
        smile: 'face-smile.png',
        frown: 'face-frown.png',
      },
      accessory: {
        glasses: 'accessory-glasses.png',
      },
    },
    sprites: {
      'school': { body: 'uniform', face: 'smile' },
      'weekend': { body: 'casual', face: 'smile' },
    },
  },
});
```

- **`layers`**: the layer names, from the back to the front. A layer later in the list is drawn on top.
- **`layer_assets`**: for each layer, the images it can show, by name. The files go in `assets/characters/`, inside the character's `directory`: `assets/characters/yui/face-smile.png`.
- **`sprites`**: a sprite made of layers is an object that says which image each layer starts with. Layers it doesn't mention start empty, like `accessory` here.

Draw every layer image at the same size, with the parts in place and the rest transparent, so they line up when they're stacked. Every image a sprite or a statement names must exist. The sprite waits for all of its layer images to load before it draws them, so one missing file keeps the change from showing: the character doesn't appear, or keeps its old look.

## Change and remove layers

```js
monogatari.script({
  'Start': [
    'show scene classroom',
    'show character y school at left',
    'y Good morning!',
    'show character y:face frown',
    'y Wait, I forgot my homework.',
    'show character y:accessory glasses with fadeIn',
    'y Let me check my bag.',
    'hide character y:accessory',
    'show character y:face smile',
    'y Found it!',
    'end',
  ],
});
```

Yui appears in her uniform, smiling. At the second line only her face changes; at the third, her glasses fade in on top. At *Found it!* the glasses are gone and she smiles again.

`'show character y weekend'` changes the whole sprite: every layer takes the images the `weekend` sprite names, and the layers it doesn't name (the glasses) are emptied.

## Show the character first

A layer statement changes a sprite that's on screen. Run `show character <id> <sprite>` with a layered sprite before any `show character <id>:<layer>`: a layer statement for a character that isn't on screen shows nothing.

## Hiding a layer

`hide character y:accessory` removes that layer's image at once. In 2.8.1, an exit animation (with `with fadeOut` or an `end-` class) doesn't get to play: the sprite redraws its layers and the image is gone right away.

`hide character y`, without a layer, removes the whole character, with its exit animation as usual (see [Hide Character](hide-character.md)).

## How it advances

Both statements move on to the next statement at once.

## Going back

Layer statements aren't statements the player stops at. Going back over a `show character <id>:<layer>` puts back the image the layer had before, and going back over a `hide character <id>:<layer>` shows the layer again.

> [!NOTE]
> In 2.8.1, going back over several layer changes in a row can bring back a layer that should be gone: after going back over the statement that added it, a later redraw of the sprite shows it again.

The layers on screen are part of the game state, so loading a save shows each character with the layers it had.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The character "<id>" does not exist` | No character has that id. | Fix the id, or declare the character. |
| `The sprite "<name>" for layer "<layer>" of character "<id>" does not exist` | The layer's `layer_assets` has no image with that name. The dialog lists the names it has. | Fix the name, or add it to `layer_assets`. |
| `The character layer "<layer>" can't hide because it's not being shown` | `hide character <id>:<layer>` ran while that layer was empty. | Check the layer's name, and that a statement showed it before. |

Each of these makes the statement fail: see [When a statement fails](README.md#when-a-statement-fails). A layer name that isn't in the character's `layer_assets` at all (a typo such as `y:fac`) fails too, without a dialog.

## Related pages

- [Characters](characters.md): show a character, layered or not.
- [Hide Character](hide-character.md): remove a whole character.
- [Character sprite component](../components/character-sprite.md): the element that stacks the layers.
- [Configuration](../configuration-options/README.md): the `ExperimentalFeatures` setting.
