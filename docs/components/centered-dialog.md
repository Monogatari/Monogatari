---
title: Centered Dialog
order: 12
description: The text shown in the middle of the screen, without the text box, for centered lines like a time skip or a chapter title.
---

# Centered Dialog

A `centered` line shows its text in the middle of the game screen instead of in the text box: "The next morning…", a chapter title, a thought that stands alone. While it's shown the text box is hidden; the next line removes it and brings the text box back.

![The rooftop at sunset with "The next morning..." in small dark gray letters in the middle of the screen, and no text box|A centered line with the engine's default style](../assets/components/centered-dialog.webp)

| | |
| --- | --- |
| Tag | `<centered-dialog>` |
| Where it lives | Created by the Dialog action inside `<game-screen>`, for each `centered` line |
| Built on | `Component` |
| Source | [`src/components/centered-dialog/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/centered-dialog) |

## How to show one

Start a line with `centered`:

```js
'centered The next morning...',
'y Good morning.'
```

The text is typed out like any line, unless the `CenteredTypeAnimation` setting is `false`, and it can use the [type writer's markers](type-writer.md#markers-in-your-text). Classes after `centered::` are added to the element, separated by `|`: `'centered::dramatic The next morning...'` gives it the class `dramatic`. The line is added to the [Dialog Log](dialog-log.md), bold and centered.

The element is removed when the story moves on, when the player goes back, and when the game ends. Never write `<centered-dialog>` in `index.html`.

## Markup

```html
<centered-dialog class="dramatic animated" data-component="centered-dialog">
  <type-writer data-content="wrapper" data-component="type-writer">…</type-writer>
</centered-dialog>
```

| Hook | What it is |
| --- | --- |
| `centered-dialog` | The element, centered on the game screen. |
| `[data-content="wrapper"]` | The [Type Writer](type-writer.md) that types the line, its text centered. |

## Properties and attributes

None. The Dialog action gives it the line with the type writer's `setContent()`.

## Events

None of its own.

## Style it

The engine places the element in the middle of the game screen (`position: absolute`, centered with a transform) and centers its text, but gives it no color or size of its own: the text has the page's `--text-color` (a dark gray) and font size, which is hard to read on a dark scene. Give it its own look in your game's `style/main.css`:

```css
centered-dialog {
  color: #ffffff;
  font-size: 2rem;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.6);
}

centered-dialog.dramatic {
  letter-spacing: 0.2em;
}
```

![The same rooftop with "The next morning..." in large white spaced-out letters with a soft shadow|The rules above, on 'centered::dramatic The next morning...'](../assets/components/centered-dialog-styled.webp)

## Replace or extend it

The Dialog action creates the element with `document.createElement('centered-dialog')` and types into its `[data-content="wrapper"]` type writer, so a subclass registered with the tag `centered-dialog` must keep that element. Most games only need the CSS above.

## Related pages

- [Dialogs](../script-actions/dialogs.md): centered lines and the other kinds of lines.
- [Text Box](text-box.md): where the other lines go.
- [Type Writer](type-writer.md): the typing and its markers.
