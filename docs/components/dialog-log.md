---
title: Dialog Log
order: 11
description: The window that lists every line said so far in the game, opened with the quick menu's Log button.
---

# Dialog Log

The dialog log lets the player read back what was said. Every line the game shows is added to it, with the speaker's name in their color, and the quick menu's **Log** button opens and closes it. Going back a step removes the last line, and the log empties when the game ends.

![A white window over the dimmed game listing three lines: Yui's, then Mio's, then Yui's again, each name in its color, with a Close button at the bottom|The dialog log after three lines](../assets/components/dialog-log.webp)

| | |
| --- | --- |
| Tag | `<dialog-log>` |
| Where it lives | In `index.html`, inside `<game-screen>` (the starter game has it) |
| Built on | `Component` |
| Source | [`src/components/dialog-log/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/dialog-log) |

## What it does

- When the game starts, it adds the **Log** button to the [Quick Menu](quick-menu.md), right after **Hide**. Without a **Hide** button there, it adds none.
- Each dialog line, NVL and `centered` lines included, is added at the bottom, without its [text markers](type-writer.md#markers-in-your-text). A choice's `Dialog` line is added too.
- **Log** and the log's own **Close** button open and close it; when it opens, it scrolls to the latest line.
- Going back with **Back** or <kbd>←</kbd> removes the last line.
- Quitting or ending the game, and loading a save, empty it.

Before the first line it shows "No dialogs available. Dialogs will appear here as they show up".

## Markup

```html
<dialog-log data-component="dialog-log" class="animated modal modal--active">
  <div class="modal__content">
    <div data-content="log">
      <div data-spoke="y" class="named">
        <span style="color:#5bcaff;">Yui </span>
        <p>Hi! This is the text box.</p>
      </div>
      <div data-spoke="_narrator" class="unnamed">
        <p>The bell rang, and the classroom emptied in a minute.</p>
      </div>
    </div>
    <button data-string="Close" data-action="dialog-log">Close</button>
  </div>
</dialog-log>
```

| Hook | What it is |
| --- | --- |
| `.modal--active` | On the log while it's open. |
| `.modal__content` | The white window. |
| `[data-content="log"]` | The scrolling list. |
| `[data-spoke="…"]` | One line, by the id of who said it: a character's id, `_narrator`, or `centered`. |
| `.named`, `.unnamed` | A character's line (with a name) and a narrator's or centered line (without). |
| `[data-content="placeholder"]` | The "No dialogs available" text, before the first line. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `active` (state) | `boolean` | `false` | Whether the log is open. |

The engine uses two methods: `write({ id, character, dialog })` adds a line and `pop()` removes the last one.

## Events

None of its own. The quick menu's button runs the `dialog-log` listener, which opens or closes every log on the page. Your own code can do the same with `monogatari.runListener('dialog-log')`, for example from a button of yours or a keyboard shortcut. (`monogatari.trigger('dialog-log')` sends an event nobody listens to, and does nothing.)

## Style it

The log covers the game screen with a translucent black layer and shows its list in a white window, 95% of the screen tall, up to `1000px` wide, in `--text-color`. Each line has a thin line under it; names are a little smaller than the text. `centered` lines are bold and centered.

```css
/* style/main.css */
dialog-log .modal__content {
  background-color: #1f1a2b;
  color: #f2eefa;
}

dialog-log [data-spoke="_narrator"] p {
  font-style: italic;
}
```

The engine's stylesheet also has a rule for `[data-spoke="narrator"]`, but the narrator's lines are `_narrator`, so it never applies in 2.8.1; use `_narrator` in your own rules.

## Replace or extend it

The engine calls `write()` and `pop()` on every `<dialog-log>`, and the Choice and Dialog actions find it with `monogatari.component('dialog-log')`. To change how each line looks, subclass it in `js/main.js` above `$_ready(…)` and override `write()`; to change the window, override `render()` and keep the `[data-content="log"]` element. Register it with `monogatari.registerComponent()`. Removing `<dialog-log>` from `index.html` leaves a **Log** button that does nothing, so remove the button too (see [Quick Menu](quick-menu.md)).

## Related pages

- [Quick Menu](quick-menu.md): the **Log** button.
- [Text Box](text-box.md): where the lines are first shown.
- [Dialogs](../script-actions/dialogs.md): the lines themselves.
