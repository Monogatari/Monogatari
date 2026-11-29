---
title: Message Modal
order: 16
description: The window a show message statement opens, with a title, a subtitle and a body, which waits for the player to close it.
---

# Message Modal

A message is a window over the game with a title, a subtitle and a body, which can hold any HTML: links, lists, pictures. The game waits until the player presses **Close**, then moves on. Use it for a letter the character reads, a note found on a desk, or links at the end of a demo.

![A white window over the dimmed classroom with the title Help, the subtitle Some useful links, a link to Monogatari and a Close button|A message with a link](../assets/components/message-modal.webp)

| | |
| --- | --- |
| Tag | `<message-modal>` |
| Where it lives | Created by the Message action inside `<game-screen>` |
| Built on | `Component` |
| Source | [`src/components/message-modal/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/message-modal) |

## How to show one

Declare the message in `js/script.js`, then show it from your script by its name ([Message](../script-actions/message.md) has the details):

```js
// js/script.js
monogatari.action('message').messages({
  'Letter': {
    title: 'A letter',
    subtitle: 'Left on your desk',
    body: '<p>Meet me on the rooftop after class.</p><p>{{player.name}}, don\'t be late.</p>'
  }
});
```

```js
'show message Letter'
```

The `title`, `subtitle`, `body` and `actionString` can use variables like `{{player.name}}`. Words after the message's name in the statement become classes on the element: `'show message Letter handwritten'` adds `handwritten`.

Never write `<message-modal>` in `index.html`.

## What the player can do

- **Close it**: the window disappears and the story moves on.
- **Go back** (the **Back** button or <kbd>←</kbd>): the window disappears and the game goes back a step.

Clicks anywhere else do nothing while it's open.

## Markup

```html
<message-modal data-component="message-modal" class="animated modal modal--active" title="Help" subtitle="Some useful links" body="…" actionstring="Close">
  <div class="modal__content">
    <div data-ui="message-content">
      <h3 data-content="title">Help</h3>
      <p data-content="subtitle">Some useful links</p>
      <p data-content="body">…</p>
    </div>
    <div class="horizontal horizontal--center" data-ui="inner-menu">
      <button data-action="close" data-close="message-modal" data-string="Close">Close</button>
    </div>
  </div>
</message-modal>
```

A title, subtitle or body that's empty is left out. The body goes inside a `<p>`, so paragraphs in it end up next to that `<p>` rather than inside it; style `[data-ui="message-content"] p` to reach them all.

| Hook | What it is |
| --- | --- |
| `.modal__content` | The white window. |
| `[data-ui="message-content"]` | The text: title, subtitle and body, left-aligned and selectable. |
| `[data-content="title"]`, `[data-content="subtitle"]`, `[data-content="body"]` | Each part. |
| `[data-ui="inner-menu"]` | The row with the **Close** button. |
| `[data-action="close"]` | The **Close** button. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `null` | The title. |
| `subtitle` | `string` | `null` | The subtitle. |
| `body` | `string` | `''` | The body, as HTML. |
| `actionString` | `string` | `'Close'` | The button's label, as the name of a translation string. |

> [!NOTE]
> The button keeps `data-string="Close"`, so when the interface is translated again (for example after the player changes the language) it reads **Close** in that language, even with another `actionString`.

## Events

None of its own. While it's open, the component tells the engine not to move forward.

## Style it

The window covers the game screen with a translucent black layer and shows a white box in the middle, 90% of the screen wide. Links in it are `#00bcd4`. In your game's `style/main.css`, a class from the statement lets you style one message differently:

```css
message-modal .modal__content {
  max-width: 40rem;
}

message-modal.handwritten [data-ui="message-content"] {
  font-family: 'Brush Script MT', cursive;
  font-size: 1.5rem;
}
```

## Replace or extend it

The Message action creates the element with `document.createElement('message-modal')` and closes it on clicks on `[data-component="message-modal"] [data-action="close"]`, so a subclass that overrides `render()` must keep a button with `data-action="close"`. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`.

## Related pages

- [Message](../script-actions/message.md): declaring and showing messages.
- [Alert Modal](alert-modal.md): the engine's own questions to the player.
