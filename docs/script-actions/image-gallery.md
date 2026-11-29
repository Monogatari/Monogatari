---
title: Gallery
order: 10
description: Unlock images in the player's gallery screen, or lock them again.
---

# Gallery

The gallery is a screen of images, such as illustrations from key scenes, that players unlock by reaching points of the story. Locked images show a padlock; unlocked ones show the picture, which the player can open full size. `gallery unlock` unlocks an image, and `gallery lock` locks it again.

## Syntax

```js
'gallery unlock <image>'
'gallery lock <image>'
```

| Part | Type | What it does |
| --- | --- | --- |
| `unlock` or `lock` | word | Whether to unlock the image or lock it again. |
| `<image>` | text | The image's name, as declared with `monogatari.assets('gallery', { … })`. |

## Add images to the gallery

Declare the gallery's images in `js/script.js`, and put the files in `assets/gallery/`:

```js
monogatari.assets('gallery', {
  'palace-lamps': 'palace-lamps.png',
  'first-meeting': 'first-meeting.png',
});
```

Once at least one gallery image is declared, a **Gallery** button appears in the main menu. Without any, there's no gallery screen at all, and gallery statements do nothing. Every image starts locked, in the order you declared them.

## Unlock an image

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    'y Look at the palace with its lamps lit.',
    'gallery unlock palace-lamps',
    'y Let\'s remember this.',
    'end',
  ],
});
```

When the story reaches the second line, `palace-lamps` is unlocked. The player sees it the next time they open the gallery from the main menu.

`'gallery lock palace-lamps'` locks it again, for example in a story that takes something away from the player.

## Unlocks outlast the game

Unlocked images aren't part of a save. The engine keeps the list in the game's storage in the browser, next to the saves, so:

- `end` and starting a new game don't lock them;
- loading an older save doesn't lock them;
- clearing the browser's data for the game locks them all.

Unlocking an image that's already unlocked does no harm. A name that isn't declared is added to the list, but no image shows for it.

## How it advances

The game moves on to the next statement at once.

## Going back

`gallery` isn't a statement the player stops at. Going back over it puts the image back as it was before the statement ran:

- Going back over `gallery unlock` locks the image again, unless it was already unlocked, for example by an earlier playthrough or an earlier statement. Then it stays unlocked.
- Going back over `gallery lock` unlocks the image again, unless it was already locked.

Before 2.9.0, going back always locked or unlocked the image, even when it had been that way before the statement.

## What the debug module reports

`gallery` has no error dialogs of its own.

## Related pages

- [Gallery screen component](../components/gallery-screen.md): the screen and how to style it.
- [Main menu component](../components/main-menu.md): where the Gallery button appears.
- [Saving and loading](../guides/saving-and-loading.md): what saves keep.
