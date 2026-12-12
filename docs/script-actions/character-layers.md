---
title: Character Layers
order: 2
description: Build character sprites from stacked layers, and change or hide one layer at a time (experimental).
---

# Character Layers

A layered sprite is a character image made of several images stacked on top of each other: a body, a face, clothes, accessories. Instead of drawing a full sprite for every combination, you draw each part once and change one layer at a time, such as the face for an expression or a hat that comes and goes.

> [!WARNING]
> Layered sprites are an **experimental feature** in 2.10.0. They only work with `'ExperimentalFeatures': true` in `js/options.js`, and they have known problems, listed on this page. Without the setting, a layered sprite shows nothing, and the layer statements below are shown as lines of narration.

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
    color: '#c28cf0',
    directory: 'yui',
    layers: ['body', 'mouth', 'eyes', 'eyebrows', 'ribbon', 'blush', 'sweat'],
    layer_assets: {
      body: {
        relaxed: 'layers/base/pose-1.png',
        fist: 'layers/base/pose-2.png',
      },
      mouth: {
        smile: 'layers/mouth/small-smile.png',
        grin: 'layers/mouth/grinning.png',
        open: 'layers/mouth/oh.png',
      },
      eyes: {
        open: 'layers/eyes/default.png',
        closed: 'layers/eyes/closed-up.png',
        aside: 'layers/eyes/looking-left.png',
      },
      eyebrows: {
        calm: 'layers/eyebrows/normal.png',
        worried: 'layers/eyebrows/worried.png',
      },
      ribbon: {
        on: 'layers/ribbon/on.png',
      },
      blush: {
        on: 'layers/blush/on.png',
      },
      sweat: {
        on: 'layers/sweat/on.png',
      },
    },
    sprites: {
      'calm': { body: 'relaxed', mouth: 'smile', eyes: 'open', eyebrows: 'calm', ribbon: 'on' },
      'cheering': { body: 'fist', mouth: 'grin', eyes: 'closed', eyebrows: 'calm', ribbon: 'on', blush: 'on' },
    },
  },
});
```

- **`layers`**: the layer names, from the back to the front. A layer later in the list is drawn on top: here the ribbon, which sits in her hair over her eyebrows, comes after the face.
- **`layer_assets`**: for each layer, the images it can show, by name. The files go in `assets/characters/`, inside the character's `directory`: `assets/characters/yui/layers/mouth/small-smile.png`. Every layer of Yui and Mio, drawn by Queen BeeBee, is in [`monogatari-characters-v2.9.0.zip`](https://storage.monogatari.io/releases/monogatari-characters-v2.9.0.zip): copy its `yui` folder to `assets/characters/yui/`, and this example works as written. Its `definitions` folder has a declaration with every layer and 16 sprites made of them. Read [their terms](../help/faq.md#can-i-use-yui-mio-and-the-tutorials-backgrounds-in-my-game) before you use them: free games only, never with AI, and always with credit to Queen BeeBee.
- **`sprites`**: a sprite made of layers is an object that says which image each layer starts with. Layers it doesn't mention start empty, like `blush` and `sweat` in `calm`.

Draw every layer image at the same size, with the parts in place and the rest transparent, so they line up when they're stacked. Every image a sprite or a statement names must exist. The sprite waits for all of its layer images to load before it draws them, so one missing file keeps the change from showing: the character doesn't appear, or keeps its old look.

## Change and remove layers

```js
monogatari.script({
  'Start': [
    'show scene afternoon',
    'show character y calm at right',
    'y Good afternoon!',
    'show character y:eyes aside',
    'show character y:eyebrows worried',
    'y Wait, where did I put my sketchbook?',
    'show character y:sweat on with fadeIn',
    'y It was right here...',
    'hide character y:sweat',
    'show character y:eyes open',
    'show character y:mouth grin',
    'y Found it!',
    'end',
  ],
});
```

Yui appears smiling. At the second line only her eyes and eyebrows change: she looks aside, worried. At the third, a drop of sweat fades in on top. At *Found it!* the sweat is gone, she looks back and grins.

![The palace in the afternoon with Yui on the right, looking aside with worried eyebrows and a drop of sweat on her cheek, saying "It was right here..."|A layered sprite after three layer statements: her eyes, her eyebrows and the sweat changed, the rest of her didn't](../assets/script-actions/character-layers-yui.webp)

`'show character y cheering'` changes the whole sprite: every layer takes the images the `cheering` sprite names (her other pose, her eyes closed, a grin and a blush), and the layers it doesn't name (the sweat) are emptied.

## Show the character first

A layer statement changes a sprite that's on screen. Run `show character <id> <sprite>` with a layered sprite before any `show character <id>:<layer>`: a layer statement for a character that isn't on screen shows nothing.

## Hiding a layer

`hide character y:sweat` removes that layer's image. With an exit animation (`'hide character y:sweat with fadeOut'`, or an `end-` class from the statement that showed the layer), the image plays it first and the other layers stay as they are.

An `end-` class also plays when the layer changes: after `'show character y:mouth smile with fadeIn end-fadeOut'`, the next `show character y:mouth …` fades the smile out while the new mouth comes in.

`hide character y`, without a layer, removes the whole character, with its exit animation as usual (see [Hide Character](hide-character.md)).

## How it advances

Both statements move on to the next statement at once.

## Going back

Layer statements aren't statements the player stops at. Going back over a `show character <id>:<layer>` puts back the image the layer had before, or empties the layer if it had none, and going back over a `hide character <id>:<layer>` shows the layer again.

Going back over a `show character` that changed the whole sprite brings back every layer the character had before it, a layer shown on its own included. Up to 2.9.0, a layer that only the earlier sprite had (a blush) stayed off, and going back from a sprite that's a single picture could mix another character's layers into this one.

The layers on screen are part of the game state, so loading a save shows each character with the layers it had.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The character "<id>" does not exist` | No character has that id. | Fix the id, or declare the character. |
| `The sprite "<name>" for layer "<layer>" of character "<id>" does not exist` | `layer_assets` has no such layer, or the layer has no image with that name. The dialog lists the names the layer has. | Fix the layer or image name, or add it to `layer_assets`. |
| `The character layer "<layer>" can't hide because it's not being shown` | `hide character <id>:<layer>` ran while that layer was empty. | Check the layer's name, and that a statement showed it before. |
| `The layer "<layer>" isn't in the layers of character "<id>"` | `layer_assets` has images for the layer, but `layers` doesn't list it, so the sprite never draws it. | Add the layer to `layers`, in the place it's drawn: the first one is at the back. |

The first three make the statement fail: see [When a statement fails](README.md#when-a-statement-fails). A layer name that isn't in the character's `layer_assets` at all (a typo such as `y:eye`) opens the sprite dialog. The last one doesn't stop anything: the game goes on without the layer, as it did without a word before 2.9.0.

## Related pages

- [Characters](characters.md): show a character, layered or not.
- [Hide Character](hide-character.md): remove a whole character.
- [Character sprite component](../components/character-sprite.md): the element that stacks the layers.
- [Configuration](../configuration-options/README.md): the `ExperimentalFeatures` setting.
