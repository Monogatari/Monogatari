---
title: Gallery Screen
order: 26
description: The screen of pictures the player unlocks while playing, shown full size when clicked.
---

# Gallery Screen

The gallery collects artwork the player unlocks during the story: a special scene, an ending, a character's portrait. Locked pictures show a padlock; unlocked ones show the picture, and a click opens it full size. Unlocked pictures stay unlocked across every game played in that browser, so the gallery fills up over several playthroughs.

![The gallery: the title Gallery, an unlocked picture of the classroom and a locked card with a padlock|The gallery with one picture unlocked, with the fix described below](../assets/components/gallery-screen.webp)

| | |
| --- | --- |
| Tag | `<gallery-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `gallery` |
| Source | [`src/components/gallery-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/gallery-screen) |

## Set up a gallery

Put the pictures in your game's `assets/gallery/` folder and declare them in `js/script.js` (the starter game has an empty `gallery` block ready):

```js
// js/script.js
monogatari.assets('gallery', {
  'classroom': 'classroom.png',
  'rooftop': 'rooftop.png'
});
```

Then unlock a picture from your script when the player reaches it, by its name:

```js
'gallery unlock classroom'
```

`gallery lock classroom` locks it again. [Image Gallery](../script-actions/image-gallery.md) covers the statements.

With at least one picture declared, the engine adds a **Gallery** button to the [Main Menu](main-menu.md) when the game starts. With none, it removes `<gallery-screen>` from the page, so a game without a gallery shows neither.

## What the player can do on it

- **Look at an unlocked picture**: clicking it opens it in a viewer over the screen, as large as fits; a click anywhere closes it.
- **Leave**: the back button returns to the main menu, or to the game if they opened it while playing.

The unlocked pictures are kept in the game's storage under the key `gallery`, apart from the saves: loading a save or starting a new game doesn't lock them again.

![The classroom picture shown large in a white frame over the dimmed gallery|The viewer, after a click on the picture](../assets/components/gallery-viewer.webp)

## Known problem: the pictures have no width

![The gallery in 2.8.1 without the fix: the title and a narrow card holding only a padlock; the unlocked picture doesn't show at all|The gallery without the fix](../assets/components/gallery-screen-default.webp)

In 2.8.1 the cards get their width from grid classes (`row__column--6` and the like) that the engine's stylesheet no longer has. A locked card is only as wide as its padlock, and an unlocked picture has no width at all, so the player can't see or click it. Give the cards a width in your game's `style/main.css`:

```css
gallery-screen [data-ui="gallery"] figure {
  width: 15rem;
}
```

The first screenshot on this page has it.

## Markup

```html
<gallery-screen data-screen="gallery" class="animated active">
  <div class="modal" data-ui="image-viewer">
    <figure class="modal__content"></figure>
  </div>
  <button class="fas fa-arrow-left top left" data-action="back"></button>
  <h2 data-string="Gallery">Gallery</h2>
  <div data-ui="gallery">
    <figure class="card--depth--2 row__column row__column--6 …" data-image="classroom" style="background-image: url('assets/gallery/classroom.png')"></figure>
    <figure class="card--depth--2 row__column row__column--6 …"><span class="fas fa-lock"></span></figure>
  </div>
</gallery-screen>
```

Font Awesome replaces the back button itself with an `<svg data-action="back">` (it has the icon's classes), which still works as a back button.

| Hook | What it is |
| --- | --- |
| `[data-ui="gallery"]` | The cards, in centered rows with `2rem` between them. |
| `figure[data-image="…"]` | An unlocked picture, by its name, shown as the card's background. |
| `[data-ui="gallery"] figure:not([data-image])` | A locked card, with its padlock. |
| `[data-ui="image-viewer"]` | The viewer; it has the class `modal--active` while it's open. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |
| `unlocked` (state) | `string[]` | what's stored | The names of the unlocked pictures. Changing it redraws the gallery and stores the list. |

## Events

None of its own.

## Style it

The cards are at least `10rem` tall (`15rem` from `601px` up), with a shadow, and the picture covers each card. The padlock is `2rem`. The viewer is a white frame 90% of the screen wide and 80% tall, with the picture inside it at its own proportions. In your game's `style/main.css`:

```css
gallery-screen [data-ui="gallery"] figure {
  width: 15rem;
  border-radius: 0.5rem;
}

gallery-screen [data-ui="gallery"] figure:not([data-image]) {
  background-color: #ddd5e8;
}
```

## Replace or extend it

The cards are drawn from the `gallery` assets and the `unlocked` state, and the screen listens for clicks on `[data-image]` and on `[data-ui="image-viewer"]`. A subclass or a template (see [Components](README.md#change-or-replace-a-component)) must keep those, and the `[data-ui="image-viewer"]` element with a `figure` inside.

## Related pages

- [Image Gallery](../script-actions/image-gallery.md): unlocking and locking pictures.
- [Main Menu](main-menu.md): the **Gallery** button.
- [The project folder](../start-here/the-project-folder.md): where `assets/gallery/` is.
