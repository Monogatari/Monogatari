---
title: Save Slot
order: 23
description: One save on the save and load screens, with its picture, name, date and delete button.
---

# Save Slot

Each save on the save and load screens is a save slot: a card with a picture of the game at that moment, the save's name in a corner, its date and time below, and a round delete button. The [Slot Container](slot-container.md) makes one per save.

![A save slot: a picture of the game with Yui in front of the palace, the name "The sketchbook" in the top left corner, the date below, and a round × button on the top right corner|One save slot](../assets/components/save-slot.webp)

| | |
| --- | --- |
| Tag | `<save-slot>` |
| Where it lives | Created by the [Slot Container](slot-container.md), one per save |
| Built on | `Component` |
| Source | [`src/components/save-slot/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/save-slot) |

## What it shows

- **The picture**: the screenshot taken when the save was made, when the `Screenshots` setting was on. Otherwise the scene that was showing (its background image, or its color for a scene like `show scene #f7f6f6`).
- **The name**: what the player typed, or for autosaves the date and time they were made, written like the date below.
- **The date and time** the save was made, written the way the player's language writes dates, like "Nov 28, 2026, 12:50:20 PM".
- **The delete button**: asks "Are you sure you want to delete this slot?" with the save's name, then deletes the save and its picture.

Saves made with Monogatari 1 (an older save format) are converted for display: their name, date and scene are read from the old fields.

![The save screen dimmed behind a window asking "Are you sure you want to delete this slot?", with "Mio arrives" under it and the buttons Delete and Cancel|The delete button's question](../assets/components/alert-modal-delete.webp)

## Markup

```html
<save-slot data-component="save-slot" class="animated" slot="Save_1795891820557" name="The sketchbook" date="2026-11-28T12:50:20.557-06:00" image="afternoon" screenshot="data:image/jpeg;base64,…">
  <button data-delete="Save_1795891820557" aria-label="Delete Slot The sketchbook"><span class="fas fa-times"></span></button>
  <small class="badge">The sketchbook</small>
  <div data-content="background" style="background-image: url(data:image/jpeg;base64,…)"></div>
  <figcaption>Nov 28, 2026, 12:50:20 PM</figcaption>
</save-slot>
```

| Hook | What it is |
| --- | --- |
| `[slot="…"]` | The save's storage key. |
| `[data-delete]` | The delete button, at the top right corner, half outside the card. |
| `.badge` | The name, in the top left corner of the picture. |
| `[data-content="background"]` | The picture, `10rem` tall, covering its box. |
| `figcaption` | The date and time. |

The starter game's `style/main.css` has empty rules for the slot and its picture. A game started from 2.8.1 or earlier has `[data-component="save-slot"] figure` and `img` there instead, which match nothing: use the hooks above.

## Properties and attributes

The slot reads the save from storage itself, from its `slot` key, and fills in the rest:

| Name | Type | What it is |
| --- | --- | --- |
| `slot` | `string` | The save's storage key. |
| `name` | `string` | The save's name. |
| `date` | `string` | When it was saved, as an ISO date. |
| `image` | `string` | The name of the scene asset that was showing. |
| `screenshot` | `string` | The picture, as a data URL, when there is one. |

## Events

None of its own. A click on the slot is handled by its [Slot Container](slot-container.md); a click on the delete button by the engine's `delete-slot` listener.

## Style it

The card is `20rem` wide, with the `--main-color` background, white text and slightly rounded corners. The name's badge is small italic bold text on the same background; the delete button is a `2rem` circle. In your game's `style/main.css`:

```css
save-slot {
  width: 16rem;
  border-radius: 0.75rem;
  overflow: hidden;
}

save-slot .badge {
  font-style: normal;
}

save-slot [data-delete] {
  top: 0.5rem;
  right: 0.5rem;
}
```

The last rule moves the delete button inside the card, which `overflow: hidden` would otherwise cut.

## Replace or extend it

The delete listener reads the `data-delete` attribute, and the slot container reads the `slot` attribute. A subclass or a template (see [Components](README.md#change-or-replace-a-component)) must keep both, and a `[data-content="background"]` element if you want the picture.

## Related pages

- [Slot Container](slot-container.md): the list of slots.
- [Save Screen](save-screen.md) and [Load Screen](load-screen.md): where slots appear.
- [Saving and loading](../guides/saving-and-loading.md): what a save holds, and the `Screenshots` setting.
