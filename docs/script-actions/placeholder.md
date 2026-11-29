---
title: Placeholder
order: 23
description: Register a statement once under a name and run it from anywhere in the script with $.
---

# Placeholder

A placeholder is a statement you register once, under a name, and run wherever you need it with `'$ <name>'`. Use it for a statement you repeat often, such as a choice menu the player comes back to, or for a statement your own code decides when the game reaches it.

## Syntax

```js
'$ <name> [<arguments>…]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name the statement was registered with. Names are case-sensitive. |
| `<arguments>` | words | none | Only for names that start with `_` (see [A statement your code builds](#a-statement-your-code-builds)): the words after the name, passed to your function. |

The first word is the `$` sign, followed by a space.

## Register a placeholder

Register placeholders in `js/script.js`, with `monogatari.$()`:

```js
monogatari.$('greet', 'y Good morning!');
```

The first argument is the name, the second the statement: anything you could write in the script, as text or as an object. Registering a name again replaces its statement. To register several at once, pass an object:

```js
monogatari.$({
  'greet': 'y Good morning!',
  'bell': 'play sound bell',
});
```

The placeholder is looked up when the game reaches the `$` statement, so it can be registered anywhere in `js/script.js` or `js/main.js`, before or after `monogatari.script()`.

## Reuse a choice menu

A menu the player sees several times is the classic use:

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.$('ask', {
  'Choice': {
    'Dialog': 'y What do you want to know?',
    'School': {
      'Text': 'About the school',
      'Do': 'jump School',
    },
    'Town': {
      'Text': 'About the town',
      'Do': 'jump Town',
    },
    'Done': {
      'Text': 'Nothing, thanks',
      'Do': 'jump Bye',
    },
  },
});

monogatari.script({
  'Start': [
    'y Hi, I\'m Yui. I\'m new here too.',
    '$ ask',
  ],

  'School': [
    'y The school is older than it looks.',
    '$ ask',
  ],

  'Town': [
    'y The town has one bakery and three bookshops.',
    '$ ask',
  ],

  'Bye': [
    'y See you around, then.',
    'end',
  ],
});
```

After each answer, the same menu comes back, until the player picks **Nothing, thanks**.

## A statement your code builds

When the name starts with an underscore (`_`), the placeholder holds a function instead of a statement. When the game reaches `'$ _name'`, Monogatari calls the function and runs the statement it returns. Words after the name are passed to the function as arguments, as text:

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.$('_greet', function (time) {
  if (time === 'morning') {
    return 'y Good morning!';
  }

  return 'y Good evening!';
});

monogatari.script({
  'Start': [
    '$ _greet morning',
    '$ _greet evening',
    'end',
  ],
});
```

The first line shows "Good morning!", the second "Good evening!".

- Inside a `function () { … }`, `this` is the game (`monogatari`), so `this.storage('player')` reads a variable. An arrow function (`() => …`) doesn't get `this`; use `monogatari` there.
- The function can return text or an object statement, such as a `{ 'Choice': … }` it builds.
- It can be `async`, or return a promise: the game waits for the statement it resolves to.
- Arguments are split at the spaces, so each word is one argument. `{{variables}}` in the line are replaced before your function is called: `'$ _greet {{time}}'` passes the variable's value.

A function registered under a name without the underscore isn't called: the statement fails.

## How it advances

Like the statement the placeholder holds: `'$ greet'` waits for a click because a line of dialog does, `'$ bell'` moves on because a sound does. See the page of that statement.

A name that was never registered fails, as described in [When a statement fails](README.md#when-a-statement-fails). No error dialog opens; the browser's console shows a `TypeError`.

## Going back

Going back past a placeholder undoes the statement it holds, as that statement's page describes. It's a statement the player stops at only if the statement it holds is one.

A function placeholder is called **again** when the player goes back past it, with the same words, and Monogatari undoes the statement it returns this time. Make the function return the same statement for the same words (don't base it on something that changes, such as a random number or the clock), or going back undoes the wrong thing.

## What the debug module reports

The placeholder itself reports nothing. The statement it runs reports its own errors, on its own page.

## Related pages

- [Choices](choices.md): the menus placeholders often hold.
- [Functions](javascript.md): run your own JavaScript as a statement.
- [Conditionals](conditionals.md): choose a statement with a function, with going back handled for you.
