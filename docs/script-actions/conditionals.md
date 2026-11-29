---
title: Conditionals
order: 6
description: Run one of several statements depending on what a Condition function returns.
---

# Conditionals

A `Conditional` runs your own function, the `Condition`, and then runs one statement out of several depending on what it returns: one for `true`, one for `false`, or one named by a text the function returns. Use it to show a different line, send the player down a route, or skip part of the story depending on the game's variables.

[TOC]

## Syntax

```js
{
  'Conditional': {
    'Condition': function() {
      return <true, false, a branch name or a whole number>;
    },
    'True': '<statement>',
    'False': '<statement>',
    '<branch name>': '<statement>',
  },
},
```

| Key | Type | What it does |
| --- | --- | --- |
| `Condition` | function | Decides which branch runs. Inside it, `this` is the engine, so `this.storage('affection')` reads a variable. It can return a Promise. |
| `True` | statement | Runs when the `Condition` returns `true`. |
| `False` | statement | Runs when it returns `false`, anything that isn't `true`, a text or a number, or when it fails. |
| any other key | statement | A branch that runs when the `Condition` returns its name. |

A branch is one statement of any kind: a text statement (a line of dialog, a `jump`, `'next'`), an object statement (a [Choice](choices.md), another Conditional) or a function.

When the branch the `Condition` picks isn't there (a `false` result without a `False` key, for example), the Conditional goes on to the next statement, as if that branch were `'next'`. So a Conditional with only a `True` branch runs it when the `Condition` returns `true`, and does nothing otherwise.

## How the result picks a branch

| The `Condition` returns | Branch that runs |
| --- | --- |
| `true` | `True` |
| `false` | `False` |
| a text, such as `'Rival'` | the branch with that name. If there's none, an error dialog opens and `False` runs (or the next statement, without a `False`). |
| a whole number of 0 or more, such as `2` | the branch whose name is that number, `'2'`. |
| a negative number or a number with decimals | an error dialog opens and `False` runs. |
| anything else (`undefined`, `null`, an object) | `False` |
| a Promise | the branch for the value it resolves to. A rejected Promise runs `False`. |

If the `Condition` throws an error, `False` runs, and the error isn't shown.

Only the `Condition` decides. When the branch it picked fails (a `jump` to a label that doesn't exist, for example), that statement's own error dialog opens, and no other branch runs.

## Show a different line

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    {
      'Conditional': {
        'Condition': function() {
          return this.storage('player').name === 'Mio';
        },
        'True': 'y Mio! I didn\'t know you were coming.',
        'False': 'y Nice to meet you, {{player.name}}.',
      },
    },
    'end',
  ],
});
```

The starter game's `js/storage.js` already declares `player.name`. Yui greets Mio by name with surprise, and anyone else politely.

## Send the player down a route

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

Declare `affection` in `js/storage.js`:

```js
monogatari.storage({
  affection: 0,
});
```

## More than two branches

Return the name of a branch:

```js
{
  'Conditional': {
    'Condition': function() {
      return this.storage('route');
    },
    'Friend': 'jump FriendRoute',
    'Rival': 'jump RivalRoute',
    'False': 'jump CommonRoute',
  },
},
```

With `route: ''` declared in `js/storage.js` and set to `'Friend'` or `'Rival'` somewhere in the story, the Conditional jumps to that route. While `route` is still `''`, no branch has that name: an error dialog opens while you develop, and `False` runs. Keep the names you return and the keys in the same case.

A whole number works the same way, with numbers as branch names:

```js
{
  'Conditional': {
    'Condition': function() {
      return this.storage('day');
    },
    '1': 'jump DayOne',
    '2': 'jump DayTwo',
    'False': 'jump LaterDays',
  },
},
```

## Combine several checks

The `Condition` is plain JavaScript, so it can check as much as you need:

```js
{
  'Conditional': {
    'Condition': function() {
      const affection = this.storage('affection');
      const metMio = this.storage('metMio');

      if (affection >= 50 && metMio) {
        return 'Both';
      }

      if (affection >= 50) {
        return 'Close';
      }

      return false;
    },
    'Both': 'jump EndingTogether',
    'Close': 'jump EndingYui',
    'False': 'jump EndingAlone',
  },
},
```

## Conditionals inside conditionals

A branch can be another Conditional:

```js
{
  'Conditional': {
    'Condition': function() {
      return this.storage('affection') >= 50;
    },
    'True': {
      'Conditional': {
        'Condition': function() {
          return this.storage('metMio');
        },
        'True': 'jump EndingTogether',
        'False': 'jump EndingYui',
      },
    },
    'False': 'jump EndingAlone',
  },
},
```

## A condition that takes time

The `Condition` can return a Promise, for example one that waits for data from your own code. The game waits for it before running a branch:

```js
{
  'Conditional': {
    'Condition': function() {
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 1000);
      });
    },
    'True': 'y That took a second.',
    'False': 'y Something went wrong.',
  },
},
```

## How it advances

The branch decides. A line of dialog waits for a click; `'next'`, a scene change or a function moves on by itself; a `jump` goes to the other label. A branch that holds the game, such as a [Choice](choices.md), holds it as usual.

## Going back

Going back over a Conditional undoes the branch that ran, and lands where that branch would: on the branch's line of dialog, or, when the branch moved on by itself, on the line the player saw before the Conditional. The `Condition` isn't run again until the player goes forward.

The branch each Conditional took is part of the game's history, so a Conditional is undone correctly after loading a save.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `Conditional attempted to execute a non existent branch "<branch>"` | The `Condition` returned a text with no branch of that name. `False` runs. | Add the branch, or fix the name (the dialog lists the branches you have). |
| `Conditional condition returned a non-integer value "<value>".` | It returned a number with decimals. `False` runs. | Round the number, or return a branch name. |
| `Conditional condition returned a negative number "<value>".` | It returned a number below 0. `False` runs. | Return 0 or more, or a branch name. |

A `Condition` that throws an error runs `False` without a dialog. To find the error, open the browser's console (see [When something goes wrong](../start-here/when-something-goes-wrong.md)) and call your function's code there, or wrap it in `try` and `console.error` what it catches.

## Related pages

- [Jump](jump.md): go to another label from a branch.
- [Choices](choices.md): let the player decide instead.
- [Functions](javascript.md): run your own code without branching.
- [Variables and storage](../guides/variables-and-storage.md): the variables a Condition reads.
