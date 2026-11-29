---
title: Hide Character
order: 12
description: Remove a character's sprite from the screen, at once or with an exit animation.
---

# Hide Character

`hide character` takes a character's sprite off the stage, the one a [`show character`](characters.md) statement put there. It can remove it at once or play an exit animation first, and it can move the sprite to another position while it leaves.

## Syntax

```js
'hide character <id> [at <position>] [with <classes>] [duration <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<id>` | text | (required) | The character's id. |
| `at <position>` | text | where the character stands | Moves the sprite to `left`, `center` or `right` as it leaves. |
| `with <classes>` | text | none | Exit animation and other CSS classes, for example `fadeOut`. Without one, the sprite plays the `end-` animation its `show character` statement gave it, or leaves at once if there's none. |
| `duration <time>` | CSS time | the animation's own | How long the exit animation lasts, for example `duration 2s`. |

`at` and `with` only join the parts: every other word after the id is added to the sprite as a class.

For one layer of a layered sprite, `'hide character <id>:<layer>'`, see [Character Layers](character-layers.md).

## Fade a character out

```js
monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
});

monogatari.characters({
  'm': {
    name: 'Mio',
    color: '#f2a1c3',
    directory: 'mio',
    sprites: {
      'normal': 'normal.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene classroom',
    'show character m normal at left with fadeIn',
    'm I have to go. See you tomorrow!',
    'hide character m at right with fadeOut duration 2s',
    'Mio walks off.',
    'end',
  ],
});
```

Put `classroom.svg` in `assets/scenes/` and Mio's `normal.png` in `assets/characters/mio/`. After her line, Mio jumps to the right side and fades out over two seconds while the narration shows: the game doesn't wait for the animation.

More forms:

```js
// Remove her at once
'hide character m'

// Fade out where she stands
'hide character m with fadeOut'

// Slide out of the screen
'hide character m with fadeOutLeft'
```

## Use the exit animation from show character

A `show character` statement can name the animation its sprite leaves with, as a class that starts with `end-`. A plain `hide character` then plays it:

```js
'show character m normal with fadeIn end-fadeOut',
'm Bye!',
'hide character m',
```

Mio fades out after *Bye!*

## What happens to the sprite

- **No animation:** the sprite is removed at once.
- **With an animation:** the sprite gets the classes and a `data-visibility="invisible"` attribute, and is removed when its CSS animation ends.

The character leaves the game state at once, even while the animation still plays.

> [!WARNING]
> The classes after `with` must include an animation. With a class that doesn't animate anything (a typo such as `fadeOt`, or a class of your own without an animation), the sprite never leaves the screen, although the game no longer counts it as shown. A later `show character` for the same character adds a second sprite.

## How it advances

The game moves on to the next statement at once, without waiting for a click or for the exit animation.

## Going back

`hide character` isn't a statement the player stops at. Going back over it shows the character again, as their last `show character` statement showed them, with that statement's animation.

Loading a save made after the `hide character` doesn't show them.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The character "<id>" does not exist` | No character has that id. | Fix the id, or declare the character. |
| `The character "<id>" can't hide because it's not being shown` | The character isn't on screen. | Check that a `show character` for them ran before, and that no `show scene` took them away. |

Either way, the statement fails: see [When a statement fails](README.md#when-a-statement-fails).

## Related pages

- [Characters](characters.md): show a character.
- [Hide Image](hide-image.md): the same for images.
- [Show Scene](show-scene.md): a new scene removes every character.
- [Style and Design](../style-and-design/README.md): the animations you can use.
