---
title: Text Box
order: 7
description: The box at the bottom of the game screen that shows who's speaking and what they say, in ADV or NVL mode.
---

# Text Box

The text box is where the story is read: the speaker's name, their side image when they have one, and the line itself, typed out letter by letter by the [Type Writer](type-writer.md) inside it. It has two modes. In ADV mode (the default) it's a band at the bottom of the screen with one line at a time. In NVL mode it covers the whole game screen and keeps adding lines below each other, like the page of a book.

![The text box: Yui's side image on the left, her name in purple and the line "Look, my face is in the text box."|The text box with a side image](../assets/components/text-box.webp)

| | |
| --- | --- |
| Tag | `<text-box>` |
| Where it lives | In `index.html`, inside `<game-screen>` (the starter game has it) |
| Built on | `Component` |
| Source | [`src/components/text-box/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/text-box) |

## What fills it

Every dialog line of your script goes through the text box ([Dialogs](../script-actions/dialogs.md) covers the syntax):

- **A character's line** (`'y Hi!'`) shows the character's `name` in their `color`, or in `--character-name-color` (white) when they have none.
- **A side image** appears when the line names an expression (`'y:happy Hi!'`) that the character declares in `expressions`, or when the character has a `default_expression`. The side images in these screenshots are Yui's, by Queen BeeBee: [`monogatari-characters-v2.9.0.zip`](https://storage.monogatari.io/releases/monogatari-characters-v2.9.0.zip) has one for each of Yui's and Mio's 16 expressions, in each character's `expressions` folder, under [their terms](../help/faq.md#can-i-use-yui-mio-and-the-tutorials-backgrounds-in-my-game).
- **A narrator's line** (any line that doesn't start with a character's id) has no name.
- **An `nvl` line**, or a line of a character with `nvl: true`, switches the box to NVL mode.
- **A `centered` line** hides the text box and shows a [Centered Dialog](centered-dialog.md) instead.

`hide textbox` and `show textbox` hide and show it from the script ([Hide Text Box](../script-actions/hide-textbox.md)). The quick menu's **Hide** button (and the <kbd>H</kbd> key) hides it too, until the player presses it again.

## Markup

```html
<text-box data-component="text-box" mode="adv" data-speaking="y" data-expression="happy">
  <div data-content="name">
    <span data-ui="who" data-content="character-name" style="color: rgb(91, 202, 255);">Yui</span>
  </div>
  <div data-content="side-image">
    <img data-ui="face" data-content="character-expression" alt="" src="assets/characters/yui/happy.png">
  </div>
  <div data-content="text">
    <type-writer data-ui="say" data-content="dialog">…</type-writer>
  </div>
</text-box>
```

| Hook | What it is |
| --- | --- |
| `[mode="adv"]`, `[mode="nvl"]` | The current mode. |
| `[data-speaking="…"]` | The id of the character speaking; `_narrator` for the narrator. |
| `[data-expression="…"]` | The expression of the side image, while one is shown. |
| `[data-content="name"]` | The name's row. The name itself is `[data-ui="who"]`, colored with an inline style. |
| `[data-content="side-image"]` | The side image's cell. The image is `[data-ui="face"]`, hidden when the line has none. |
| `[data-content="text"]` | The text's cell. It scrolls when the text is longer than the box. |
| `[data-ui="say"]` | The [Type Writer](type-writer.md) that types the line. In NVL mode, each line is a `<div data-spoke="…">` inside it, with a type writer of its own. |
| `.unread` | In NVL mode, while there's text below what the box shows. A shadow appears at the bottom until the player scrolls down. |

### Classes from your script

The text box loses its classes on every line, and gets the classes the line asks for: everything after a second `:` in the line's first word, separated by `|`. `'y:happy:big|shaky Hi!'` adds `big` and `shaky`. Your game's CSS decides what they do. The engine's stylesheet has three ready:

| Class | What it does |
| --- | --- |
| `rtl` | Moves the side image to the right, and puts the name and the line on the right too. In a game in a language written from right to left, the box is already laid out that way, and the class changes nothing. |
| `side-image--non-independent` | Keeps the side image beside the text only, and lets the name run across the top of the box. By default the side image takes the full height of the box and the name starts above the text. |
| `side-image--unconstrained` | Gives the name and the text half of the box each, with the name at the bottom of its half. |

![The text box with the rtl class: Yui's side image, her name and the line on the right|'y:happy:rtl The rtl class puts it on the other side.'](../assets/components/text-box-rtl.webp)

### NVL mode

![The NVL text box covering the whole game screen, with two narrator lines at the top left|NVL mode: the box covers the game screen and lines pile up](../assets/components/text-box-nvl.webp)

In NVL mode each line is added below the previous one:

```html
<type-writer data-ui="say" data-content="dialog">
  <div data-spoke="_narrator" class="unnamed"><type-writer>The path was quiet.</type-writer></div>
  <div data-spoke="y" class="named"><span style="color: #c28cf0;">Yui: </span><type-writer>Wait for me!</type-writer></div>
</type-writer>
```

A character's name appears before their first line of a run (`named`), and the last line before another speaker gets the class `nvl-dialog-footer`. The box goes back to ADV mode, and clears, on the next line that isn't NVL. The `clear` statement empties it and stays in NVL mode.

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `mode` | `'adv'` or `'nvl'` | `'adv'` | The mode. The Dialog action sets it, and it shows as the `mode` attribute. |
| `hidden` (state) | `boolean` | `false` | Hidden by `hide textbox`. While it's `true`, the box stays hidden even when a line is shown. |

It has two methods the engine calls: `show()` shows the box unless `hidden` is `true`, and `checkUnread()` adds or removes `unread`.

> [!WARNING]
> A dialog line while the text box is hidden by `hide textbox` stays invisible. With the debug module loaded, the engine shows "A dialog is being shown while the textbox is hidden". Put a `show textbox` before the next line.

## Events

None of its own.

## Style it

The text box is a grid at the bottom of the game screen: a header row for the name, and below it the side image and the text. It's a quarter of the screen tall, with `--main-color` as its background (black at 50%) and white text, above the scene (`z-index: 10`). On screens at least `601px` wide it sits right above the quick menu (`bottom: var(--quick-menu-height)`); narrower, the quick menu is at the top. In NVL mode it covers the game screen, minus the quick menu.

```css
/* style/main.css */
text-box {
  background-color: rgba(30, 20, 50, 0.85);
  min-height: 30%;
  max-height: 30%;
}

text-box [data-ui="who"] {
  font-weight: bold;
}

text-box[data-speaking="y"] {
  border-top: 4px solid #5bcaff;
}
```

The last rule gives the box a blue top border while Yui speaks.

| Variable | What it styles |
| --- | --- |
| `--main-color` | The background. It also styles every button, so set `background-color` on `text-box` to change the box alone. |
| `--character-name-color` | The name of a character without a `color`. |
| `--quick-menu-height` | How far above the bottom the box sits from `601px` up, and how much of the screen an NVL page leaves for the quick menu. |

## Replace or extend it

The engine finds the text box by `[data-component="text-box"]` and writes into its `[data-ui="who"]`, `[data-ui="face"]` and `[data-ui="say"]` elements, and calls its `show()` and `checkUnread()` methods. A replacement must keep the tag (a subclass does) and those three elements. Subclass it in `js/main.js` above `$_ready(…)`, override `render()`, and register it with `monogatari.registerComponent()`. [Components](README.md#change-or-replace-a-component) shows the pattern.

## Related pages

- [Dialogs](../script-actions/dialogs.md): the syntax of dialog lines, NVL and centered lines.
- [Type Writer](type-writer.md): the text animation and its effects.
- [Characters](../guides/characters.md): names, colors, expressions and side images.
