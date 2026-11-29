---
title: Wait
order: 39
description: Pause the script for a number of milliseconds, or until the player clicks.
---

# Wait

`wait` pauses the script. With a time, the game holds for that long and then goes on by itself; the player's clicks don't shorten it. Without a time, the game stops until the player clicks, as it does after a line of dialog, but without showing a new line.

## Syntax

```js
'wait [<milliseconds>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<milliseconds>` | whole number | none: wait for a click | How long to wait, in milliseconds (1000 is one second). Only whole milliseconds count: `wait 1.5` waits 1 ms. A word that isn't a number also waits for a click, without an error dialog. |

## Pause for a moment

```js
monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'y The truth is...',
    'wait 2000',
    'y I\'ve always liked this school.',
    'end',
  ],
});
```

When the player clicks past "The truth is...", the line stays on screen for two more seconds, then Yui's next line appears by itself. Clicking during those two seconds does nothing.

Waits also time a run of statements that don't stop for the player, such as scene changes and sounds:

```js
monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
  'rooftop': 'rooftop.svg',
});

monogatari.assets('sounds', {
  'bell': 'bell.mp3',
});

monogatari.script({
  'Start': [
    'show scene classroom with fadeIn',
    'wait 1500',
    'play sound bell',
    'wait 3000',
    'show scene rooftop with fadeIn',
    'y Finally, lunch.',
    'end',
  ],
});
```

Put the scenes in `assets/scenes/` and `bell.mp3` in `assets/sounds/`. The classroom fades in, the bell rings a moment later, and three seconds after that the rooftop shows with Yui's line. The bell only rings in a served game: see [Play Sound](play-sound.md).

## Wait for a click

`wait` on its own stops the game until the player clicks, where the next statement wouldn't wait. Use it to let the player look at a new scene before the text comes back:

```js
monogatari.assets('scenes', {
  'rooftop': 'rooftop.svg',
});

monogatari.script({
  'Start': [
    'y Come, I want to show you something.',
    'hide textbox',
    'show scene rooftop with fadeIn',
    'wait',
    'show textbox',
    'y Beautiful, isn\'t it?',
    'end',
  ],
});
```

With auto-play on, a click-wait lasts as long as the player's auto-play speed, like a line of dialog. Skip mode passes it.

## How it advances

| Statement | The game moves on |
| --- | --- |
| `wait <milliseconds>` | By itself, when the time is up. Until then, clicks, the advance keys, auto-play and skip mode don't move it on. |
| `wait` | When the player clicks (or presses an advance key, or auto-play or skip mode moves on). |

During a timed wait the game isn't frozen: the player can open the menus. If they open one, the wait still ends on time and the game goes on behind the menu.

## Going back

`wait` isn't a statement the player stops at: going back passes over it and lands on the line the player stopped at before it.

During a timed wait that follows a line the player clicked past, **Back** does nothing: the player can go back once the wait is over.

## What the debug module reports

Nothing. A time that isn't a number makes `wait` wait for a click, without an error dialog.

## Related pages

- [Next](next.md): go on to the next statement at once.
- [Show Text Box](show-textbox.md): bring the text box back after the player looked at the scene.
- [Dialog](dialogs.md): lines the player clicks through.
