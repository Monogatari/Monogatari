---
title: Characters
order: 3
description: Show a character's sprite with show character, change its expression, move it and animate it.
---

# Characters

`show character` puts a character's sprite on the stage: an image of the character standing in the scene. Showing the same character again changes their sprite or position in place, so the same statement is how you change an expression or move someone. [`hide character`](hide-character.md) takes them off again.

[TOC]

![The Palacio de Bellas Artes in the afternoon, Mio standing on the left and Yui on the right, facing each other, and Mio's line at the bottom left|Two characters, at left and right](../assets/script-actions/characters-two.webp)

## Syntax

```js
'show character <id> <sprite> [at <position>] [with <classes>] [duration <time>] [transition <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<id>` | text | (required) | The character's id, as declared with `monogatari.characters()`. |
| `<sprite>` | text | (required) | The name of one of the character's `sprites`. |
| `at <position>` | text | `center` | Where the character stands: `left`, `center` or `right`. |
| `with <classes>` | text | none | CSS classes for the sprite, usually an animation such as `fadeIn`. A class written `end-<animation>` (`end-fadeOut`) names the animation the sprite leaves with. |
| `duration <time>` | CSS time | the animation's own | How long the animation lasts, for example `duration 2s`. |
| `transition <time>` | CSS time | `0.2s` | How long the sprite takes to slide to a new position, when it has the `move` class. |

`at` and `with` only join the parts: every other word after the sprite name is added to the sprite as a class, so the order of the parts doesn't matter. The sprite always gets the `animated` class too.

## Declare the character and its sprites

Sprites are declared with the character, in `js/script.js`:

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
    directory: 'yui',
    sprites: {
      'happy': 'happy.png',
      'smiling': 'smiling.png',
      'worried': 'worried.png',
    },
  },
});
```

The files go in `assets/characters/`, inside the character's `directory` if it has one: `assets/characters/yui/happy.png`. A character needs a `sprites` object to be shown, even if it has a single sprite. See [Characters](../guides/characters.md) for everything a character's declaration can hold.

## Show a character and change the expression

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'show character y happy with fadeIn',
    'y Hi! I\'m Yui.',
    'show character y smiling',
    'y I\'m happy to meet you.',
    'end',
  ],
});
```

Put `afternoon.jpg` in `assets/scenes/`. Yui fades in at the center. At the next click her sprite changes to `smiling.png` where she stands, and she says her second line.

Showing a character who is already on screen changes the same image: the new sprite replaces the old one, the old classes are replaced by the new statement's, and its animation plays again.

> [!IMPORTANT]
> A `show character` without `at` puts the character in the center, even if they were standing somewhere else. To change the expression of a character at the left, write the position again: `'show character m smiling at left'`.

## Two characters on stage

```js
monogatari.characters({
  'm': {
    name: 'Mio',
    color: '#ff8aa8',
    directory: 'mio',
    sprites: {
      'happy': 'happy.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'show character m happy at left with fadeIn',
    'show character y happy at right with fadeIn',
    'm You two know each other?',
    'end',
  ],
});
```

Add this character to the `monogatari.characters()` call that declares Yui, and put Mio's `happy.png` in `assets/characters/mio/`. Both statements move on by themselves, so the two characters fade in together, before Mio's line.

While a character speaks, their sprite gets the `focus` class (see [Dialog](dialogs.md#a-character-speaks)), which you can style in `style/main.css` to make the speaker stand out.

## Crossfade between expressions

Give a sprite an `end-` class, and the next `show character` for the same character plays that animation on the old sprite while the new one comes in:

```js
'show character y happy with fadeIn end-fadeOut',
'y Hmm...',
'show character y smiling with fadeIn end-fadeOut',
'y Got it!',
```

At *Got it!*, `happy.png` fades out while `smiling.png` fades in over it. Without the `end-` class, the image changes at once. The entry animation (the class written right before the `end-` one) comes off the old sprite, so it doesn't play again.

## Leave with an exit animation

The same `end-` class is the animation the sprite leaves with: `'hide character y'` after `'show character y happy with fadeIn end-fadeOut'` fades her out. See [Hide Character](hide-character.md).

## Move a character

`at` places the character at once. To slide from one position to the next, add the `move` class, and `transition` for the time it takes:

```js
'show character y happy at right',
'y I\'ll stand over here.',
'show character y happy at center with move transition 1s',
'y Actually, over here is better.',
```

Yui slides from the right to the center over one second. Without `transition`, the slide takes `0.2s`, the `--character-move-speed` CSS variable.

## Time an animation

`duration` sets how long the animation of the `with` classes lasts:

```js
'show character y happy with fadeIn duration 3s',
```

The animations come from [animate.css](https://animate.style/) 4 and [CSShake](https://elrumordelaluz.github.io/csshake/), both included with the engine: `fadeIn`, `fadeInLeft`, `bounceIn`, `zoomIn`, `shake` and many more. See [Style and Design](../style-and-design/README.md).

## Layered sprites

A sprite can also be made of stacked layers (a body, a face, clothes) that you change one at a time. That's an experimental feature: see [Character Layers](character-layers.md).

## How it advances

The game moves on to the next statement at once, without waiting for the animation. Several `show character` statements in a row run together.

## Going back

`show character` isn't a statement the player stops at. Going back over it puts back what that statement replaced: the character's previous sprite, position and classes, or nothing if they weren't on screen.

The characters on screen are part of the game state, so loading a save shows them again, each as its last `show character` statement showed it. [Show Scene](show-scene.md) takes every character off the stage.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The character "<id>" does not exist` | No character has that id. The dialog lists the ids you have. | Fix the id (they're case-sensitive), or declare the character. |
| `The sprite "<sprite>" for character "<id>" does not exist` | The character has no sprite of that name. The dialog lists the sprites it has. | Fix the name, or add it to the character's `sprites`. |

Either way, the statement fails: see [When a statement fails](README.md#when-a-statement-fails).

A character declared without a `sprites` object fails without any dialog or console message. A sprite whose file is missing doesn't fail: the browser shows a small broken-image icon in its place, and the console reports the missing file (a 404). Check the file's name and folder.

## Related pages

- [Hide Character](hide-character.md): take a character off the stage.
- [Dialog](dialogs.md): make the character speak, with side images.
- [Character Layers](character-layers.md): sprites made of layers (experimental).
- [Characters guide](../guides/characters.md): declaring characters.
- [Show Scene](show-scene.md): change the background and clear the stage.
