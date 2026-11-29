---
title: Next
order: 20
description: Move on to the next statement without doing anything else.
---

# Next

`next` does nothing and moves on to the following [statement](README.md#statements-and-labels). Use it where the script needs a statement but nothing should happen: most often as the `Do` of a choice option that carries on with the story, or in place of a statement you removed from a game that players already have saves for.

## Syntax

```js
'next'
```

The statement is the one word `next`, in lowercase. Any words after it are ignored.

## Carry on after a choice

Each option of a [choice](choices.md) runs the statement in its `Do`. An option that should continue with the lines after the choice uses `'next'`:

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    {
      'Choice': {
        'Dialog': 'y Do you want to hear the story from the beginning?',
        'Yes': {
          'Text': 'Yes, please',
          'Do': 'jump Prologue',
        },
        'No': {
          'Text': 'No, go on',
          'Do': 'next',
        },
      },
    },
    'y Alright, where was I...',
    'end',
  ],

  'Prologue': [
    'y It all started a long time ago...',
    'end',
  ],
});
```

Picking **No, go on** shows "Alright, where was I..." right away. Picking **Yes, please** goes to the `Prologue` label instead.

## Keep saves working after removing a statement

A save remembers the label the player was in and the position of the statement in that label (its step: 0 for the first statement, 1 for the second…). If you remove a statement from a game you already released, every statement after it in that label moves up one place, and a save made further down loads one statement later than it should.

Put `'next'` where the removed statement was, and the positions stay the same:

```js
monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
});

monogatari.script({
  'Start': [
    'show scene classroom',
    'next',
    'y Good morning.',
    'end',
  ],
});
```

Here a `play music` statement that used to be second was removed. Saves made on "Good morning." still load on "Good morning.".

## A line of narration that starts with "next"

A text statement whose first word is `next` always runs this action, so `'next time, maybe'` isn't shown: the game passes over it. To show it as narration, start it with a capital letter (`'Next time, maybe'`), since statements are case-sensitive.

## How it advances

The game moves on to the next statement at once, without waiting for a click.

## Going back

`next` isn't a statement the player stops at: going back passes over it and lands on the statement the player stopped at before it. It changes nothing, so there's nothing to undo.

## What the debug module reports

Nothing: `next` can't fail.

## Related pages

- [Choices](choices.md): options the player picks from, each running a statement.
- [Jump](jump.md): continue the story from another label.
- [Wait](wait.md): pause for a time, or until a click, before going on.
- [Dialog](dialogs.md): narration and character lines.
