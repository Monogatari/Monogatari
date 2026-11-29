---
title: Show Text Box
order: 32
description: Show the text box again after hide textbox hid it.
---

# Show Text Box

`show textbox` brings back the [text box](../components/text-box.md) that [`hide textbox`](hide-textbox.md) hid. Use the pair to let the player look at a scene, a picture or a video without the text box covering part of it, then go back to the dialog.

## Syntax

```js
'show textbox'
```

The statement is the two words `show textbox`, in lowercase and as one word `textbox`. It takes nothing else.

## Hide the text box for a moment

```js
monogatari.assets('scenes', {
  'nightLight': 'night-light.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'y Come, I want to show you something.',
    'hide textbox',
    'show scene nightLight with fadeIn',
    'wait',
    'show textbox',
    'y Beautiful, isn\'t it?',
    'end',
  ],
});
```

Put `night-light.jpg` in `assets/scenes/`. After Yui's first line, the text box disappears and the palace at night fades in. [`wait`](wait.md) holds the game until the player clicks; then the text box comes back with Yui's next line.

The text box appears at once, without an animation. If it isn't hidden, `show textbox` changes nothing.

## How it advances

The text box shows, and the game moves on to the next statement at once.

## Going back

`show textbox` isn't a statement the player stops at. Going back past it hides the text box again if a `hide textbox` had hidden it, and leaves it showing if it was already showing.

Before 2.9.0, going back past a `show textbox` always hid the text box, even if it hadn't been hidden.

A save remembers whether the text box is hidden, and loading it hides it again if it was.

## What the debug module reports

`show textbox` itself reports nothing. A line of dialog shown while the text box is hidden opens *A dialog is being shown while the textbox is hidden*: see [Dialog](dialogs.md).

## Related pages

- [Hide Text Box](hide-textbox.md): hide the text box.
- [Wait](wait.md): let the player look before the dialog comes back.
- [Text box component](../components/text-box.md): the element, its markup and its styles.
