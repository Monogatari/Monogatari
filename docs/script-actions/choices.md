---
title: Choices
order: 4
description: Let the player pick between options, each running a statement, with optional conditions, disabled options, your own code and a countdown.
---

# Choices

A `Choice` shows a list of buttons and holds the game until the player picks one. Each option runs a [statement](README.md#statements-and-labels) when it's picked, so a choice can jump to another label, show a line of dialog, or carry on with the script. Options can be hidden or disabled by a condition, can run your own code when picked, and the whole menu can have a countdown.

[TOC]

![The classroom with Yui in the middle, three buttons over her (Read the first page, Find its owner, and a dimmed Give it to the teacher) and her line at the bottom|A choice with a Dialog line and a disabled option, dimmed with the CSS from Hide or disable an option](../assets/script-actions/choices-menu.webp)

## Syntax

```js
{
  'Choice': {
    'Dialog': '<a dialog statement shown with the options>',
    'Class': '<classes for the menu>',
    'Timer': { time: 5000, callback: function () { … } },
    '<option key>': {
      'Text': '<button label>',
      'Do': '<statement to run>',
      'Condition': function () { … },
      'Clickable': function () { … },
      'Class': '<classes for the button>',
      'onChosen': function () { … },
      'onRevert': function () { … },
    },
  },
},
```

The choice's own settings:

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `Dialog` | text | none | A dialog statement shown with the options, such as `'y What now?'`. |
| `Class` | text | none | CSS classes for the menu (the `choice-container` element), separated by spaces. |
| `Timer` | object | none | A countdown: `{ time: <milliseconds>, callback: function }`. See [Add a countdown](#add-a-countdown). |

Every other key that holds an object is an option. The key identifies the option: it becomes the button's `data-choice` attribute, and it's what the [choice history](#look-back-at-the-players-picks) records. Players see its `Text`. Don't use `Dialog`, `Class` or `Timer` as option keys.

Each option:

| Property | Type | Default | What it does |
| --- | --- | --- | --- |
| `Text` | text | (required) | The button's label. HTML and `{{variables}}` work in it. |
| `Do` | text | (required) | The statement to run when it's picked: a text statement such as a line of dialog, `'jump Label'` or `'next'`. Object statements don't work here. |
| `Condition` | function | always shown | The option only shows when it returns `true`. |
| `Clickable` | function | always clickable | The option shows disabled unless it returns `true`. |
| `Class` | text | none | CSS classes for the option's button. |
| `onChosen` | function | none | Runs when the option is picked, before its `Do`. If it returns a Promise, the `Do` waits for it. |
| `onRevert` | function | none | Undoes what `onChosen` did when the player goes back over the choice. Without it, an option with an `onChosen` can't be gone back past. |

Inside these functions and the timer's `callback`, `this` is the engine (the `monogatari` object), as long as you write them as `function () { … }`.

> [!WARNING]
> Every option needs a `Do` with a text statement. Picking an option without one, or with an object in it, closes the menu and leaves the game stuck: clicks do nothing until the page is reloaded.

## A basic choice

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#5bcaff' },
});

monogatari.script({
  'Start': [
    {
      'Choice': {
        'Dialog': 'y Have you already read some documentation?',
        'Yes': {
          'Text': 'Yes',
          'Do': 'jump Yes',
        },
        'No': {
          'Text': 'No',
          'Do': 'jump No',
        },
      },
    },
  ],

  'Yes': [
    'y That\'s awesome.',
    'end',
  ],

  'No': [
    'y You can read it now.',
    'end',
  ],
});
```

Yui asks her question, and the two buttons show in the middle of the screen. Picking **Yes** goes to the `Yes` label. Clicking anywhere else does nothing: the game waits for a pick.

## Hide or disable an option

`Condition` hides an option; `Clickable` shows it, disabled:

```js
monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
    directory: 'yui',
    sprites: {
      'normal': 'normal.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene classroom',
    'show character y normal',
    {
      'Choice': {
        'Dialog': 'y Someone left a notebook. What should we do?',
        'Read': {
          'Text': 'Read the first page',
          'Do': 'jump Read',
        },
        'Owner': {
          'Text': 'Find its owner',
          'Do': 'jump Owner',
        },
        'Teacher': {
          'Text': 'Give it to the teacher',
          'Do': 'jump Teacher',
          'Clickable': function () {
            return this.storage('teacherIsHere') === true;
          },
        },
        'Keep': {
          'Text': 'Keep it',
          'Do': 'jump Keep',
          'Condition': function () {
            return this.storage('feelingBold') === true;
          },
        },
      },
    },
  ],

  'Read': ['y It\'s a diary...', 'end'],
  'Owner': ['y Let\'s ask around.', 'end'],
  'Teacher': ['y Good idea.', 'end'],
  'Keep': ['y That\'s not very nice.', 'end'],
});
```

Declare the variables in `js/storage.js`:

```js
monogatari.storage({
  teacherIsHere: false,
  feelingBold: false,
});
```

**Give it to the teacher** shows but can't be clicked, and **Keep it** doesn't show at all. Return `true` or `false` from these functions: returning nothing counts as `false`. They can also return a Promise; it counts as `false` only when it resolves to `false` or fails.

A disabled option's button has the `disabled` attribute. By default it looks like the other buttons, so give it a style in `style/main.css` that tells the player it can't be picked:

```css
choice-container button[disabled] {
  opacity: 0.5;
}
```

## Run code when an option is picked

`onChosen` runs your own JavaScript before the option's `Do`. Pair it with an `onRevert` that undoes it, so the player can still go back over the choice:

```js
monogatari.script({
  'Start': [
    'y I made too much food today.',
    {
      'Choice': {
        'Dialog': 'y Want some of my lunch?',
        'Yes': {
          'Text': 'Yes, please',
          'Do': 'next',
          'onChosen': function () {
            this.storage({ affection: this.storage('affection') + 1 });
          },
          'onRevert': function () {
            this.storage({ affection: this.storage('affection') - 1 });
          },
        },
        'No': {
          'Text': 'No, thanks',
          'Do': 'next',
        },
      },
    },
    'y Let\'s go to the rooftop, then.',
    'end',
  ],
});
```

With `affection: 0` declared in `js/storage.js`, picking **Yes, please** adds one to it, and the game goes on to the next line. Going back from that line shows the menu again and takes the point away.

> [!WARNING]
> Give an option that has an `onChosen` a `Do` that moves on, such as `'next'` or a `jump`. When the `Do` is a line of dialog, going back from that line skips the menu: the player lands on the line before the choice, `onRevert` doesn't run, and the pick stays in the [choice history](#look-back-at-the-players-picks). Picking again then runs `onChosen` a second time.

## Carry on with the script

An option's `Do` runs as if it were written where the choice is. `'next'` goes on to the statement after the choice. A line of dialog shows that line, and the next click goes on to the statement after the choice:

```js
monogatari.script({
  'Start': [
    {
      'Choice': {
        'Dialog': 'y Tea or coffee?',
        'Tea': {
          'Text': 'Tea',
          'Do': 'y Tea it is.',
        },
        'Coffee': {
          'Text': 'Coffee',
          'Do': 'next',
        },
      },
    },
    'y Let\'s sit down.',
    'end',
  ],
});
```

Picking **Tea** shows *Tea it is.*, then *Let's sit down.*; picking **Coffee** goes straight to *Let's sit down.* To run several statements for one option, put them in a label of their own and `jump` to it.

## Style a menu

`Class` on the choice adds classes to the `choice-container` element, and `Class` on an option adds classes to its button:

```js
{
  'Choice': {
    'Class': 'tight',
    'Run': { 'Text': 'Run!', 'Do': 'jump Run', 'Class': 'danger' },
    'Hide': { 'Text': 'Hide', 'Do': 'jump Hide' },
  },
},
```

```css
choice-container.tight button {
  margin: 0.25em;
}

choice-container button.danger {
  background: #b33a3a;
}
```

See the [choice container component](../components/choice-container.md) for the element and its default styles.

## Add a countdown

`Timer` shows a bar along the top of the game screen that shrinks over `time` milliseconds. When it runs out, the engine calls `callback` and removes the bar. The callback decides what happens: it can pick an option by clicking its button.

```js
{
  'Choice': {
    'Dialog': 'y Quick! Left or right?',
    'Timer': {
      time: 5000,
      callback: function () {
        this.element().find('[data-choice="Left"]').get(0).click();
      },
    },
    'Left': { 'Text': 'Left', 'Do': 'y You went left.' },
    'Right': { 'Text': 'Right', 'Do': 'y You went right.' },
  },
},
```

If the player picks an option first, the timer stops and the callback never runs. A callback that doesn't pick anything leaves the menu waiting, without the bar.

![The classroom with Yui, the two buttons Left and Right over her, and a thin pale bar along the top left edge of the screen|A choice with a countdown: the bar at the top shrinks](../assets/script-actions/choices-timer.webp)

## The menu in NVL mode

When the text box is on an [NVL page](dialogs.md#nvl-a-page-of-text), the menu shows inside the page, after the lines, instead of in the middle of the screen. A `Dialog` with `nvl` (or by an NVL character) is added to the page first.

## Look back at the player's picks

The engine records the key of every option picked, in order, in the choice history:

```js
monogatari.history('choice');
```

It returns a list such as `['Tea', 'Left']`. Going back over a choice takes its key off the list. To decide something later in the story, store what you need in a variable from `onChosen` instead: variables are saved with the game and are easier to read from a [Conditional](conditionals.md).

## How it advances

The choice holds the game until the player picks an option: clicks elsewhere and the advance keys do nothing. Picking an option closes the menu and runs its `Do`, which decides what comes next.

## Going back

Going back from the statement after a choice, or from the first line of the label an option jumped to, shows the menu again: the engine undoes the picked option's `Do` statement, runs its `onRevert`, and takes the pick off the choice history. Going back while the menu shows closes it and goes to the line before the choice.

Going back from a line that an option's `Do` showed skips the menu and lands on the line before the choice, without running `onRevert` (see [Run code when an option is picked](#run-code-when-an-option-is-picked)).

If the picked option has an `onChosen` but no `onRevert`, the player can't go back past the choice: going back types the current line again, and the console shows *The choice taken is not reversible because it did not defined a `onRevert` function.*

## What the debug module reports

The choice has no error dialogs of its own. The `Do` statement opens its own dialogs when it fails (a `jump` to a label that doesn't exist, for example), and a mistake in `Condition`, `Clickable` or `onChosen` shows in the console.

## Related pages

- [Jump](jump.md): send an option to another label.
- [Conditionals](conditionals.md): branch on the player's earlier picks.
- [Input](input.md): ask the player to type a value instead.
- [Choices and branching](../guides/choices-and-branching.md): a guide to branching stories.
- [Choice container component](../components/choice-container.md) and [timer display component](../components/timer-display.md): the elements the menu is made of.
