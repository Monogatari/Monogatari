---
title: Hide Text Box
order: 15
description: Hide the dialog text box so the scene behind it shows, until a show textbox statement brings it back.
---

# Hide Text Box

`hide textbox` hides the text box, so the player sees the whole scene. It stays hidden until a [`show textbox`](show-textbox.md) statement brings it back.

## Syntax

```js
'hide textbox'
```

It takes no other words.

## Hold on a scene without the text box

A `wait` without a time waits for the player's click, which makes a moment to look at the scene:

```js
monogatari.assets('scenes', {
  'rooftop': 'rooftop.svg',
});

monogatari.characters({
  'y': { name: 'Yui', color: '#5bcaff' },
});

monogatari.script({
  'Start': [
    'show scene rooftop',
    'y Look at the sunset.',
    'hide textbox',
    'wait',
    'show textbox',
    'y Beautiful, isn\'t it?',
    'end',
  ],
});
```

Put `rooftop.svg` in `assets/scenes/`. After Yui's first line, the next click hides the text box and the sunset shows on its own. The click after that brings the text box back with her second line.

Use `'wait 3000'` instead of `'wait'` to hold the scene for three seconds without a click.

> [!WARNING]
> Bring the text box back before the next line of dialog. A line that runs while it's hidden goes into the hidden text box, so the player doesn't see it, and the debug module opens an error dialog.

## Not the same as the Hide button

The **Hide** button in the quick menu (or the <kbd>H</kbd> key) lets the player hide the text box to look at the scene, until they press **Show**. That's the player's choice, and the game doesn't go on while it's on. `hide textbox` is yours: it hides the text box from the script, and the game goes on.

## How it advances

The game moves on to the next statement at once, without waiting for a click.

## Going back

`hide textbox` isn't a statement the player stops at. Going back over it shows the text box again.

Whether the text box is hidden is part of the game state, so loading a save made while it was hidden hides it again.

> [!WARNING]
> In 2.8.1, `end` doesn't bring the text box back: if it's hidden when the game ends, the next game starts with it hidden. Run `'show textbox'` before `'end'`.

## What the debug module reports

`hide textbox` has no error dialogs of its own. A line of dialog that runs while the text box is hidden opens *A dialog is being shown while the textbox is hidden* (see [Dialog](dialogs.md#what-the-debug-module-reports)).

## Related pages

- [Show Text Box](show-textbox.md): bring the text box back.
- [Wait](wait.md): hold the game for a time or until a click.
- [Dialog](dialogs.md): the lines the text box shows.
- [Text box component](../components/text-box.md): the element it hides.
