---
title: Load Screen
order: 21
description: The screen that lists the player's saves, and their autosaves when autosave is on, and loads the one they click.
---

# Load Screen

The load screen lists every save, each with its picture, name and date. Clicking one loads it: the game returns to the moment it was saved. When your game saves automatically, the autosaves have their own list below.

![The load screen: the title Load, the heading Saved Games and two saves with their pictures, names and dates|The load screen with two saves](../assets/components/load-screen.webp)

| | |
| --- | --- |
| Tag | `<load-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `load` |
| Source | [`src/components/load-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/load-screen) |

## When it opens

The main menu's **Load** button, the quick menu's **Load** button, <kbd>Shift</kbd> + <kbd>L</kbd> while playing, and `monogatari.showScreen('load')`.

## What the player can do on it

- **Load a save**: clicking a slot loads it. The engine clears the current game, restores the saved one (scene, characters, music, variables), shows the game screen and runs the statement the save was made on.
- **Delete a save**: the delete button (×) in a slot's corner asks first, in an [Alert Modal](alert-modal.md).
- **Leave**: the back button returns to where the player came from, the main menu or the game.

With no saves, the list reads "No saved games".

## Autosaves

When the `AutoSave` setting is a number above `0`, the engine saves the game by itself every that many minutes while it's being played, and the load screen adds a second list, **Auto Saved Games**. Autosaves take turns in a fixed number of slots, the `Slots` setting (`10` in the starter game): `AutoSave_1`, `AutoSave_2`, and so on, then the one written longest ago. Their names are the date and time they were made, like "Nov 28, 2026, 4:54:08 PM". The starter game has `'AutoSave': 0`, so it has no autosave list.

![The load screen with "No saved games" under Saved Games, and one save under Auto Saved Games whose name is its date and time|With AutoSave on and one autosave](../assets/components/load-screen-autosave.webp)

## Markup

```html
<load-screen data-screen="load" class="animated active">
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
  <h2 data-string="Load">Load</h2>
  <div data-ui="saveSlots">
    <h3 data-string="LoadSlots">Saved Games</h3>
    <div data-ui="slots">
      <slot-container label="Save" type="load"></slot-container>
    </div>
  </div>
  <div data-ui="autoSaveSlots">
    <h3 data-string="LoadAutoSaveSlots">Auto Saved Games</h3>
    <div data-ui="slots" data-content="slots">
      <slot-container label="AutoSave" type="load"></slot-container>
    </div>
  </div>
</load-screen>
```

The `autoSaveSlots` part is there only when `AutoSave` is on.

| Hook | What it is |
| --- | --- |
| `[data-ui="saveSlots"]` | The saves' heading and list. |
| `[data-ui="autoSaveSlots"]` | The autosaves' heading and list. |
| `slot-container` | Each list ([Slot Container](slot-container.md)), with `type="load"` and the `SaveLabel` or `AutoSaveLabel` setting as `label`. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |

## Events

None of its own. Loading triggers the engine's `willLoadGame` event ([Events](../engine-api/events.md)).

## Style it

The headings have `2rem` of space above and below. The slots wrap onto as many rows as they need, centered ([Save Slot](save-slot.md) has their styles). In your game's `style/main.css`:

```css
load-screen [data-ui="autoSaveSlots"] {
  border-top: 1px solid rgba(0, 0, 0, 0.15);
}

load-screen h3 {
  font-size: 1.5rem;
}
```

## Replace or extend it

The words come from translation strings (`Load`, `LoadSlots`, `LoadAutoSaveSlots`, `NoSavedGames`). To draw the screen differently, subclass it or give it a template (see [Components](README.md#change-or-replace-a-component)); keep a `<slot-container type="load">` for each list, with the right `label`.

## Related pages

- [Save Screen](save-screen.md): where saves are made.
- [Slot Container](slot-container.md) and [Save Slot](save-slot.md): the lists and their slots.
- [Saving and loading](../guides/saving-and-loading.md): autosave and the other save settings.
