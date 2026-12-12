---
title: Alert Modal
order: 17
description: The window the engine uses to ask the player to confirm something, like quitting or overwriting a save, and how to show your own.
---

# Alert Modal

When the engine needs the player to confirm something, it shows an alert: a short question in a window over the game, sometimes a detail or an editable field under it, and a row of buttons. Quitting, overwriting a save and deleting a save all ask this way. Your game can show its own alerts with `monogatari.alert()`.

![A white window over the dimmed game with "Do you want to quit?" and two buttons, Quit and Cancel|The alert of the quick menu's Quit button](../assets/components/alert-modal.webp)

| | |
| --- | --- |
| Tag | `<alert-modal>` |
| Where it lives | Created by the engine at the start of `<visual-novel>` (`monogatari.alert()`) |
| Built on | `Component` |
| Source | [`src/components/alert-modal/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/alert-modal) |

## The engine's alerts

| Id | When | Message | Buttons |
| --- | --- | --- | --- |
| `quit-warning` | The quick menu's **Quit**, or <kbd>Shift</kbd> + <kbd>Q</kbd>, while playing | "Do you want to quit?" | **Quit**, **Cancel** |
| `slot-overwrite` | A click on a slot of the [Save Screen](save-screen.md) | "Are you sure you want to overwrite this slot?", with the save's name in an editable field | **Overwrite**, **Cancel** |
| `slot-deletion` | A slot's delete button | "Are you sure you want to delete this slot?", with the save's name | **Delete**, **Cancel** |
| `orientation-warning` | On a phone or tablet held the wrong way for the `Orientation` setting | "Please rotate your device to play" | **OK**, which closes it. It also goes away when the device is turned, and comes back if it's turned the wrong way again |

The starter game's `js/options.js` sets `'Orientation': 'landscape'`, so a player who opens it on a phone held upright sees the rotation alert. They can turn the phone, or press **OK** and play upright. Set it to `'any'` to never ask.

![The save screen dimmed behind a window asking "Are you sure you want to overwrite this slot?", with the field "The sketchbook" and the buttons Overwrite and Cancel|The overwrite alert, with its editable name](../assets/components/alert-modal-overwrite.webp)

## Show your own

`monogatari.alert(id, options)` shows an alert, and `monogatari.dismissAlert(id)` removes it (without an id, it removes every alert). The options:

| Option | Type | What it is |
| --- | --- | --- |
| `message` | `string` | The question: the key of a translation string, or the text itself. |
| `context` | `string` | Optional. A line of text under the question. |
| `editable` | `boolean` | Optional. Shows `context` in a text field the player can change. |
| `actions` | `object[]` | The buttons: each has a `label` (the key of a translation string, or the text itself) and a `listener` (the listener it runs). |

`dismiss-alert` is the engine's listener that closes the alert its button is in, leaving any other alert open. For any other button, register your own listener. In `js/main.js`, inside the `init` part:

```js
// js/main.js, inside monogatari.init('#monogatari').then(() => { … })
monogatari.translation('English', {
  'ResetProgress': 'Erase every save and start over?',
  'Erase': 'Erase',
});

monogatari.registerListener('erase-progress', {
  callback: () => {
    // Erase the saves here
    monogatari.dismissAlert('erase-progress');
  },
});
```

And where you want to ask, for example in a button's listener or a function in your script:

```js
monogatari.alert('erase-progress', {
  message: 'ResetProgress',
  context: 'This cannot be undone.',
  actions: [
    { label: 'Erase', listener: 'erase-progress' },
    { label: 'Cancel', listener: 'dismiss-alert' },
  ],
});
```

The alert shows "Erase every save and start over?", "This cannot be undone." in small text, and the **Erase** and **Cancel** buttons.

`message` and every `label` can be the key of a translation string or the text to show. A key (`'ResetProgress'`, `'Cancel'`) shows its translation in the player's language, and changes with it. Anything that isn't a key shows as written: `message: 'The bridge is out.'` shows "The bridge is out.", in every language. Use keys in a game with several languages. Before 2.9.0, text that wasn't a key showed "undefined".

## Markup

```html
<alert-modal data-alert-id="slot-overwrite" data-component="alert-modal" class="animated modal modal--active" active="true" message="SlotOverwrite" context="The sketchbook" editable="true">
  <div class="modal__content" data-content="wrapper">
    <p data-string="SlotOverwrite" data-content="message">Are you sure you want to overwrite this slot?</p>
    <input type="text" data-content="context" value="The sketchbook">
    <div data-content="actions">
      <button data-action="overwrite-slot" data-string="Overwrite">Overwrite</button>
      <button data-action="dismiss-alert" data-string="Cancel">Cancel</button>
    </div>
  </div>
</alert-modal>
```

Without `editable`, the context is a `<small data-content="context">`.

| Hook | What it is |
| --- | --- |
| `[data-alert-id="…"]` | One alert, by its id. |
| `.modal__content` | The white window. |
| `[data-content="message"]` | The question. |
| `[data-content="context"]` | The detail, or the editable field. |
| `[data-content="actions"]` | The row of buttons; each has the `data-action` of its listener. |

## Properties and attributes

The options above are its properties (`message`, `context`, `editable`, `actions`), plus `active` (`true`). The engine sets `data-alert-id` from the id.

## Events

None of its own. Each button runs its listener through the engine.

## Style it

The alert covers the game with a translucent black layer and shows a white box in the middle, 90% of the screen wide on a phone and narrower on wider screens (40% at 1280 pixels; [Responsiveness](../style-and-design/responsiveness.md#how-the-interface-adapts) lists each width). The question is `1.5rem`; the editable field is centered. In your game's `style/main.css`:

```css
alert-modal .modal__content {
  background-color: #1f1a2b;
  color: #f2eefa;
}

alert-modal[data-alert-id="quit-warning"] [data-action="quit"] {
  background-color: #b3261e;
}
```

## Replace or extend it

The engine creates every alert with `document.createElement('alert-modal')`, and the overwrite listener reads the new name from the `[data-content="context"]` field inside `[data-content="wrapper"]`. A subclass that overrides `render()` must keep both and the buttons' `data-action`. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`.

## Related pages

- [Save Screen](save-screen.md) and [Save Slot](save-slot.md): where the save alerts come from.
- [Message Modal](message-modal.md): a window your script shows, with a title and a body.
- [Translating your game](../guides/translating-your-game.md): translation strings.
