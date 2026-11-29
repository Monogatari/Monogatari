---
title: Vibrate
order: 38
description: Make the player's phone or tablet vibrate, once or in a pattern.
---

# Vibrate

`vibrate` makes the player's device vibrate: the real vibration motor of a phone or tablet, not a shake of the screen. Use it for a jolt in the story: an explosion, a phone ringing in a character's pocket, a heartbeat.

It uses the browser's [Vibration feature](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate), which not every browser has. Read [Browsers without vibration](#browsers-without-vibration) before you use it.

## Syntax

```js
'vibrate <milliseconds> [<milliseconds>…]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<milliseconds>` | whole numbers | none | How long to vibrate, in milliseconds (1000 is one second). With several numbers, they alternate: vibrate, pause, vibrate, pause… Decimals are cut to whole milliseconds. |

`'vibrate'` with no number stops a vibration that's still going.

## A single buzz and a heartbeat

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'y Is that your phone?',
    'vibrate 400',
    'y It\'s ringing!',
    'vibrate 100 120 100 600 100 120 100',
    'y My heart is racing...',
    'end',
  ],
});
```

On a phone, the first vibration lasts 0.4 seconds. The second is two short beats, a pause, and two more: vibrate 100 ms, pause 120 ms, vibrate 100 ms, pause 600 ms, and so on.

## Browsers without vibration

- **A computer** has no vibration motor: in Chrome, `vibrate` does nothing, and the game goes on.
- **A browser without the Vibration feature**, such as Firefox, can't run the statement: it fails, as described in [When a statement fails](README.md#when-a-statement-fails), without an error dialog (the console says *Vibration is not supported in this platform.*). If the `vibrate` comes right after a line the player clicked past, the game stops responding.

The [MDN compatibility table](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate#browser_compatibility) lists which browsers have the feature. Since you can't know which browser your players use, check before vibrating, with a [Conditional](conditionals.md):

```js
monogatari.script({
  'Start': [
    'y Is that your phone?',
    {
      'Conditional': {
        'Condition': function () {
          return typeof navigator.vibrate === 'function';
        },
        'True': 'vibrate 400',
        'False': 'next',
      },
    },
    'y It\'s ringing!',
    'end',
  ],
});
```

Where vibration exists, the device vibrates; elsewhere, [`next`](next.md) runs instead and the story carries on. A [placeholder](placeholder.md) saves you from repeating the Conditional each time: register it once with `monogatari.$('buzz', { 'Conditional': … })` and write `'$ buzz'`.

## How it advances

The vibration starts, and the game moves on to the next statement at once, without waiting for the vibration to end.

## Going back

`vibrate` isn't a statement the player stops at. Going back passes over it, without vibrating again.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The specified time was not an integer` | A word in the pattern isn't a number: `'vibrate long'`. That word counts as 0 milliseconds, and the game goes on. | Write each time as a number of milliseconds. |

## Related pages

- [Conditionals](conditionals.md): run a statement only where it can work.
- [Placeholder](placeholder.md): reuse a statement under a name.
- [Notifications](notifications.md): another statement that depends on what the browser can do.
