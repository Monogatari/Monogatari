---
title: Save Screen
order: 20
description: The screen where players name a save and store their progress in a new slot or over an existing one.
---

# Save Screen

The save screen is where players keep their progress. They type a name for the save (the date and time are filled in for them), press **Save**, and a new slot appears below, with a picture of the moment they saved. Clicking an existing slot offers to save over it.

![The save screen: a name field with "Mio arrives" and a Save button, and two saves below it, each with a picture of the game, its name in a corner and its date|The save screen with two saves](../assets/components/save-screen.webp)

| | |
| --- | --- |
| Tag | `<save-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `save` |
| Source | [`src/components/save-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/save-screen) |

## When it opens

The quick menu's **Save** button opens it, and so do <kbd>Shift</kbd> + <kbd>S</kbd> and `monogatari.showScreen('save')` while a game is being played. When the `Screenshots` setting is `true` (as in the starter game), the engine first takes a small picture of the game screen, then shows the save screen; that picture goes with the next save. With `Screenshots` off, a save shows its scene's background instead. [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file) says whether the pictures work when the game isn't served.

## What the player can do on it

- **Save in a new slot**: the name field holds the date and time each time the screen opens (written the way the player's language writes dates). The player can keep it or type their own, then press **Save**. A name made only of spaces saves nothing, without a message.
- **Save over a slot**: clicking a slot asks "Are you sure you want to overwrite this slot?" in an [Alert Modal](alert-modal.md), with the slot's name in a field the player can change. **Overwrite** saves the game as it is now into that slot, with that name.
- **Delete a slot**: each slot has a delete button (×) in its corner, which asks first.
- **Leave**: the back button returns to the game.

The list is a [Slot Container](slot-container.md) for the saves whose names start with the `SaveLabel` setting's value (`Save` in the starter game). It updates by itself as saves are written and deleted. Each save is stored under `Save_` and the time it was made, in milliseconds, like `Save_1795891820557`, and the list shows them oldest first.

## Markup

```html
<save-screen data-screen="save" class="animated active">
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
  <div class="horizontal horizontal--center">
    <input type="text" placeholder="Save Slot Name" data-string-placeholder="SaveSlotName" data-input="slotName" data-content="slot-name" required>
    <button data-string="Save" data-action="save">Save</button>
  </div>
  <div data-ui="slots" data-content="slots">
    <slot-container label="Save" type="save"></slot-container>
  </div>
</save-screen>
```

Unlike the load screen, it has no title.

| Hook | What it is |
| --- | --- |
| `[data-action="back"]` | The round back button at the top left. |
| `[data-content="slot-name"]` | The name field. |
| `[data-action="save"]` | The **Save** button. |
| `[data-ui="slots"]` | Around the list of slots. |
| `slot-container` | The list ([Slot Container](slot-container.md)), with `type="save"`. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. Opening it fills the name field with the date and time. |

## Events

None of its own. The **Save** button runs the `save` listener, which reads the name field.

## Style it

The name field has a white background and a grey border; the **Save** button is the engine's plain button. The slots wrap onto as many rows as they need, centered, with `2rem` between them ([Save Slot](save-slot.md) has their styles). In your game's `style/main.css`:

```css
save-screen [data-content="slot-name"] {
  font-size: 1.25rem;
  border-radius: 0.5rem;
}

save-screen {
  background-color: #efe9f7;
}
```

## Replace or extend it

The words come from translation strings (`Save`, `SlotOverwrite`, `Overwrite`, `Cancel`, and `SaveSlotName` for the field's placeholder, which `data-string-placeholder` names). To draw the screen differently, subclass it or give it a template (see [Components](README.md#change-or-replace-a-component)); keep the `[data-content="slot-name"]` field (the `save` listener reads it) and a `<slot-container type="save">` whose `label` is your `SaveLabel`.

## Related pages

- [Load Screen](load-screen.md): where saves are loaded.
- [Slot Container](slot-container.md) and [Save Slot](save-slot.md): the list and its slots.
- [Saving and loading](../guides/saving-and-loading.md): what a save holds, and the save settings.
