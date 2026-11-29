---
title: End
order: 8
description: End the game, reset it, and go back to the main menu.
---

# End

`end` finishes the game. It resets everything the story changed and shows the main menu, where the player can start again or load a save. Put it at the end of every label that ends the story; a label that runs out of statements without one leaves the player with nothing to click on to.

## Syntax

```js
'end'
```

It takes no other words.

## What end does

1. Closes every screen.
2. Stops auto-play and skipping.
3. Resets the variables to the values you declared in `js/storage.js`.
4. Moves the game back to the first statement of the start label (the `Label` setting).
5. Empties the game's history, so the player can't go back past this point.
6. Clears the stage: the scene, characters, images, canvases, particles, videos, music and sounds, the text in the text box and the dialog log.
7. Shows the main menu.

If the `ShowMainScreen` setting is `false`, there's no main menu to show: the game starts again from the start label right away.

Saves aren't touched, and neither are the images unlocked in the [gallery](image-gallery.md).

> [!WARNING]
> A text box hidden with [`hide textbox`](hide-textbox.md) stays hidden in the next game. Put `'show textbox'` before `'end'` if you hid it.

## End the game

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#5bcaff' },
});

monogatari.script({
  'Start': [
    'y This is where the story ends.',
    'y Thank you for playing.',
    'end',
  ],
});
```

After *Thank you for playing.*, the next click shows the main menu.

### Several endings

Each ending is its own label, and each one finishes with `end`:

```js
monogatari.script({
  'Start': [
    {
      'Choice': {
        'Dialog': 'y Will you come with me?',
        'Yes': {
          'Text': 'Go with Yui',
          'Do': 'jump GoodEnding',
        },
        'No': {
          'Text': 'Stay behind',
          'Do': 'jump SadEnding',
        },
      },
    },
  ],

  'GoodEnding': [
    'y Let\'s go together.',
    'centered Good Ending',
    'end',
  ],

  'SadEnding': [
    'y I see. Goodbye, then.',
    'centered Sad Ending',
    'end',
  ],
});
```

## Quit from the game

The **Quit** button in the quick menu and the <kbd>Shift</kbd> + <kbd>Q</kbd> keys ask *Do you want to quit?*. Picking **Quit** runs `end`, with the same result as the statement.

## How it advances

`end` doesn't move on: the game is over, and the main menu waits for the player.

## Going back

The player can't go back past `end`: it empties the history, and a new game starts from the beginning.

## What the debug module reports

`end` has no error dialogs of its own.

## Related pages

- [Jump](jump.md): go to an ending's label.
- [Choices](choices.md): let the player pick an ending.
- [Saving and loading](../guides/saving-and-loading.md): what saves keep.
