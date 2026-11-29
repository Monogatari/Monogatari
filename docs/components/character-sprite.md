---
title: Character Sprite
order: 19
description: The element that draws a character from several stacked images (layers), so a game can change one part, like the face or an accessory, on its own. Experimental.
---

# Character Sprite

Most characters are one picture per sprite. A layered character is drawn from several pictures stacked on top of each other: a body, a face, an accessory. Each layer can be changed or hidden on its own, so a few pictures make many combinations. When `show character` shows a layered sprite, the engine draws it with a `<character-sprite>`.

![Yui standing in the classroom with a yellow star clip in her hair; the star is a second picture stacked on her sprite|A sprite made of two layers, with the fix described below](../assets/components/character-sprite.webp)

| | |
| --- | --- |
| Tag | `<character-sprite>` |
| Where it lives | Created by `show character` in the scene, for layered sprites |
| Built on | `Component` |
| Source | [`src/components/character-sprite/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/character-sprite) |

> [!WARNING]
> Layered characters are **experimental** in Monogatari 2.8.1: they work only with `'ExperimentalFeatures': true` in `js/options.js`, and they may change. Without that setting, `show character` with a layered sprite shows nothing, with no error. See also the known problem below.

## How to show one

A layered character declares its layers, bottom first, the pictures of each layer, and sprites that combine them:

```js
// js/script.js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
    directory: 'yui',
    layers: ['base', 'accessory'],
    layer_assets: {
      base: {
        normal: 'normal.png',
        happy: 'happy.png'
      },
      accessory: {
        star: 'star.png'
      }
    },
    sprites: {
      normal: 'normal.png',
      starred: {
        base: 'normal',
        accessory: 'star'
      }
    }
  }
});
```

```js
'show character y starred at center',
'y A sprite made of two layers.',
'show character y:base happy',
'hide character y:accessory'
```

A sprite whose value is an object (`starred`) is layered: each key is a layer and each value one of that layer's pictures. `show character y:base happy` changes one layer, and `hide character y:accessory` removes one. [Character layers](../script-actions/character-layers.md) covers those statements. Every picture of a character should be the same size, so the layers line up.

## Known problem: the sprite is cut in half

![Yui's sprite in the classroom with its left half missing, cut along a vertical line through her face|A layered sprite without the fix](../assets/components/character-sprite-clipped.webp)

In 2.8.1 a layered sprite shows only its right half. Each layer is an image with a `data-sprite` attribute, and the game screen's rule for sprites (`[data-sprite]`, which centers a character with `translate: -50%`) also moves every layer half its width to the left, where the sprite cuts it off. Add this rule to your game's `style/main.css`:

```css
character-sprite [data-layer] {
  translate: none;
}
```

The first screenshot on this page has it.

## Markup

```html
<character-sprite data-component="character-sprite" class="animated center" data-character="y" data-sprite="starred" data-position="center" directory="assets/characters/yui/" width="458" height="1350" ratio="0.339">
  <div data-content="wrapper" style="height: 1350px; width: 195px;">
    <img src="assets/characters/yui/normal.png" data-layer="base" data-sprite="normal" style="z-index: 0;">
    <img src="assets/characters/yui/star.png" data-layer="accessory" data-sprite="star" style="z-index: 1;">
  </div>
</character-sprite>
```

| Hook | What it is |
| --- | --- |
| `[data-character="…"]` | The character, by id, like any sprite. Its position classes (`center`, `left`, `right`) and `focus` work as on a plain sprite. |
| `[data-content="wrapper"]` | The stack of layers. |
| `[data-layer="…"]` | One layer's image, by layer name; its `data-sprite` is the picture it shows. Layers lower in the `layers` list have a lower `z-index`. |

## Properties and attributes

| Name | Type | What it is |
| --- | --- | --- |
| `character` | `object` | The character's declaration, with `layers` and `layer_assets`. |
| `directory` | `string` | The folder of its pictures. |
| `width`, `height`, `ratio` | `number` | The size of its largest picture, which the component measures to scale the layers. |
| `layers` (state) | `object` | The picture and classes of each layer shown. Changing it redraws the sprite. |

The component scales itself again when the window changes size.

## Events

None of its own.

## Style it

The sprite stands on the bottom edge of the scene, `80svh` tall (80% of the screen's height), as wide as its pictures at that height, and hides whatever overflows it. Style a layer of one character in your game's `style/main.css`:

```css
character-sprite[data-character="y"] [data-layer="accessory"] {
  filter: drop-shadow(0 0 4px #ffd23f);
}
```

## Replace or extend it

The ShowCharacter and ShowCharacterLayer actions create the element with `document.createElement('character-sprite')`, set its `character` and `directory`, and change its `layers` state. Because the feature is experimental, prefer CSS over a subclass.

## Related pages

- [Character layers](../script-actions/character-layers.md): showing and hiding layers.
- [Characters](../guides/characters.md): declaring characters and sprites.
- [Game Screen](game-screen.md): where sprites are placed.
