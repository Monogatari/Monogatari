---
title: Jump
order: 18
description: Continue the story from the first statement of another label.
---

# Jump

`jump` moves the story to the first statement of another [label](README.md#statements-and-labels). It's how you go from one chapter, route or scene to the next. The game doesn't come back by itself after a jump: the new label carries on until it jumps somewhere else or reaches `end`.

## Syntax

```js
'jump <label>'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<label>` | text | (required) | The name of the label to continue from. It must be a label in your script. Label names are case-sensitive and can't contain spaces. |

The label name can use a variable: `'jump Day{{day}}'` goes to `Day3` while the `day` variable is `3`.

## What a jump does

1. Checks that the label exists.
2. Pauses the main menu's music (the `MainScreenMusic` setting), if it's playing.
3. Shows the game screen, if another screen is showing.
4. Moves the game to the label's first statement.
5. Empties the text box, unless it's in NVL mode.
6. Runs the label's first statement.

The scene, characters, images, music and sounds stay as they are.

## Go to the next chapter

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
  'nightLight': 'night-light.jpg',
});

monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'y It all started after class...',
    'jump ChapterOne',
  ],

  'ChapterOne': [
    'show scene nightLight',
    'y Chapter 1: A new beginning.',
    'end',
  ],
});
```

Put `afternoon.jpg` and `night-light.jpg` in `assets/scenes/`. After Yui's first line, the next click jumps to `ChapterOne`: the palace at night shows and Yui says her second line.

## Let the player choose where to go

Each option of a [choice](choices.md) can jump to its own label, and those labels can jump back to a shared one:

```js
monogatari.script({
  'Start': [
    {
      'Choice': {
        'Dialog': 'y Should we take the bus or walk?',
        'Bus': {
          'Text': 'Take the bus',
          'Do': 'jump Bus',
        },
        'Walk': {
          'Text': 'Walk',
          'Do': 'jump Walk',
        },
      },
    },
  ],

  'Bus': [
    'y The bus is packed.',
    'jump School',
  ],

  'Walk': [
    'y It\'s a nice afternoon for a walk.',
    'jump School',
  ],

  'School': [
    'y Here we are.',
    'end',
  ],
});
```

## Jump depending on the player's choices so far

A [Conditional](conditionals.md) with a `jump` in each branch sends the player down one route or another:

```js
monogatari.script({
  'Start': [
    'y Thank you for today.',
    {
      'Conditional': {
        'Condition': function() {
          return this.storage('affection') >= 50;
        },
        'True': 'jump GoodRoute',
        'False': 'jump NormalRoute',
      },
    },
  ],

  'GoodRoute': [
    'y You\'ve been so kind to me.',
    'end',
  ],

  'NormalRoute': [
    'y It was nice meeting you.',
    'end',
  ],
});
```

Declare the variable in `js/storage.js`:

```js
monogatari.storage({
  affection: 0,
});
```

A function statement that returns `'jump GoodRoute'` doesn't jump: the engine never runs what a function returns as a statement. Use a Conditional.

## Jump from a button

Any element with `data-action="jump"` and a `data-jump` attribute runs `jump <data-jump>` when the player clicks it. For example, a button inside the game screen:

```html
<button data-action="jump" data-jump="SecretEnding">Secret ending</button>
```

Clicking it goes to the first statement of `SecretEnding`.

## How it advances

The jump runs the target label's first statement right away. What happens next depends on that statement: a line of dialog waits for a click, a scene change moves on. Until the label reaches a statement that waits for the player, the game is held, as it is during any statements a click moved on to: a click in that moment is ignored, so it can't skip a menu or a line the label is about to show. Up to 2.9.0, a click right after a jump (or right after picking an option whose `Do` jumps) could move the game past the next menu.

A jump to a label that doesn't exist fails. While you develop, an error dialog opens (see [below](#what-the-debug-module-reports)); the game stays where it was, and the next click goes on with the statement after the jump, as described in [When a statement fails](README.md#when-a-statement-fails).

A jump to an empty label (`'Chapter2': []`) moves the game there and empties the text box, but there is nothing to go on to: the dialog *The label "Chapter2" ran out of statements* opens. **Back** returns to the label the jump came from.

> [!WARNING]
> Don't make a label jump to itself, or two labels jump to each other, without a statement that waits for the player in between. `'Loop': ['jump Loop']` would run forever: after a thousand jumps in a row without the player doing anything, Monogatari stops and opens *The game jumped 1000 times without stopping*.

## Going back

`jump` isn't a statement the player stops at. Going back from the first line of the new label returns the player to the last line they stopped at before the jump, in the old label, and undoes what ran in between (a scene change, a character).

A save remembers the label and the statement the game is on, so loading it continues in the label the jump led to.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The label "<label>" does not exist` | The label isn't in your script. The dialog lists the labels you have under *You may have meant one of these*. | Fix the name (labels are case-sensitive), or add the label. |
| `The label "<label>" ran out of statements` | The label you jumped to is empty, or the game reached its end without an `end` or a `jump`. | Add statements to the label, and an `end` or a `jump` as its last one. |
| `The game jumped 1000 times without stopping` | Labels jumped to each other a thousand times in a row, with nothing that waits for the player in between. | Put a line of dialog, a choice or a `wait` in the loop. |

## Related pages

- [End](end.md): end the game.
- [Choices](choices.md): let the player choose where to jump.
- [Conditionals](conditionals.md): jump depending on the game's variables.
- [Script and labels](../guides/script-and-labels.md): how labels organise a story.
