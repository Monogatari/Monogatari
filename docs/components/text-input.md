---
title: Text Input
order: 14
description: The window an Input statement shows to ask the player something, like their name, and what it does with the answer.
---

# Text Input

When your script asks the player something ("What is your name?"), the engine shows a window over the game with the question, a field and an **OK** button. The game waits until the player answers. The window is a `<text-input>`, made for that question and removed when the answer is accepted. Despite its name, it can also show a number field, a date picker, a list, radio buttons or checkboxes.

![A white window over the dimmed palace scene with the question "What is your name?", an empty grey field and an OK button|The starter game's name question](../assets/components/text-input.webp)

| | |
| --- | --- |
| Tag | `<text-input>` |
| Where it lives | Created by the Input action inside `<game-screen>` |
| Built on | `Component` |
| Source | [`src/components/text-input/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/text-input) |

## How to show one

Write an `Input` statement in your script; the starter game's `js/script.js` begins with one, and [Input](../script-actions/input.md) describes every key. These keys shape the window:

| Key | What it does |
| --- | --- |
| `Text` | The question. It can use variables like `{{player.name}}`. |
| `Type` | The kind of field: `text` (the default), `password`, `email`, `url`, `number`, `color`, `file`, `date`, `datetime-local`, `month`, `time`, `week`, `tel`, `range`, `textarea`, `select`, `radio` or `checkbox`. |
| `Options` | For `select`, `radio` and `checkbox`: a list of `{ value, label }`. |
| `Default` | The starting value, for every type but `file`. For a list, radio buttons or checkboxes, the `value` of the option to start selected. |
| `Attributes` | Extra HTML attributes for the field, like `{ maxlength: 12 }` or `{ min: 10, max: 99 }`. |
| `Class` | Classes added to the `<text-input>`, separated by spaces. |
| `actionString` | The button's label: the key of a translation string (`'OK'` by default) or the text itself. |
| `Warning` | The text shown under the field when `Validation` refuses the answer. |
| `Timer` | Shows a [Timer Display](timer-display.md) at the top of the screen. |

```js
{
  'Input': {
    'Text': 'Pick a club',
    'Type': 'radio',
    'Options': [
      { value: 'art', label: 'Art' },
      { value: 'music', label: 'Music' }
    ],
    'Default': 'music',
    'Validation': function(input) {
      return input !== '';
    },
    'Save': function(input) {
      this.storage({ player: { club: input } });
      return true;
    },
    'Revert': function() {
      this.storage({ player: { club: '' } });
    },
    'Warning': 'Pick one.'
  }
}
```

Never write `<text-input>` in `index.html`.

## What happens with the answer

The player sends the answer with the button, or with the <kbd>Enter</kbd> key in a field that takes one line of text. Then:

1. The answer is read: the field's text for most types, the chosen `value` for `radio` (`''` when none is chosen), and a list of the checked values for `checkbox`. Numbers arrive as text too (`'17'`).
2. `Validation(answer)` decides whether it's accepted. Returning `true` accepts it; `false`, or returning nothing, shows the `Warning` under the field and keeps the window open. (A promise works too: it refuses the answer when it resolves to `false` or fails.)
3. `Save(answer)` runs, with `this` set to the engine, to store the answer.
4. The window closes and the story moves on.

The field gets the keyboard focus when the window opens, with the cursor after any `Default` text.

## Markup

```html
<text-input data-component="text-input" class="animated modal modal--active" text="What is your name?" type="text" warning="You must enter a name!" actionstring="OK" classes="">
  <form class="modal__content">
    <p data-content="message">What is your name?</p>
    <input data-content="field" name="field" type="text" tabindex="0">
    <small data-content="warning" class="block"></small>
    <div>
      <button type="submit" tabindex="0" data-string="OK">OK</button>
    </div>
  </form>
</text-input>
```

A `textarea` or `select` replaces the `<input>`. Radio buttons and checkboxes are one `<div class="input-pair">` per option, each with its `<input data-content="field">` and a `<label>`.

| Hook | What it is |
| --- | --- |
| `.modal__content` | The white window (a `<form>`). |
| `[data-content="message"]` | The question. |
| `[data-content="field"]` | The field, or each radio button or checkbox. |
| `.input-pair` | One radio button or checkbox with its label. |
| `[data-content="warning"]` | Where the `Warning` appears. |
| `button[type="submit"]` | The button. |

## Properties and attributes

The Input action sets them from the statement:

| Name | Type | What it is |
| --- | --- | --- |
| `text` | `string` | The question. |
| `type` | `string` | The field's type. |
| `options` | `object[]` | The options of a list, radio buttons or checkboxes. |
| `default` | `string` or `number` | The starting value. |
| `warning` | `string` | The text shown when validation fails. |
| `actionString` | `string` | The button's label: the key of a translation string, or the text itself. |
| `attributes` | `object` | The field's extra attributes. |
| `classes` | `string` | The classes of the element. |
| `validate`, `onSubmit`, `callback` | functions | `Validation`, `Save`, and what the action does when the window closes. |

## Events

None of its own. While the window is open, the component tells the engine not to move forward.

## Style it

The window covers the game screen with a translucent black layer, and shows a white box in the middle, 90% of the screen wide on a phone and narrower on wider screens (40% at 1280 pixels; [Responsiveness](../style-and-design/responsiveness.md#how-the-interface-adapts) lists each width). The question is `1rem` (`1.5rem` from `601px` up), the field has a light grey background and at least half the box's width, and the button is small (`3.5rem` by `2rem`, `5rem` by `3rem` from `601px` up). Use the `Class` key to style one question differently:

```css
/* style/main.css */
text-input .modal__content {
  background-color: #1f1a2b;
  color: #f2eefa;
}

text-input [data-content="field"] {
  font-size: 1.25rem;
  text-align: center;
}

text-input.club-picker .input-pair {
  justify-content: flex-start;
}
```

> [!TIP]
> The button's label can be a translation key or text. `actionString: 'Send it'` shows "Send it" in every language; a key, added with `monogatari.translation()` for each language, shows in the player's language and follows a language change. Before 2.9.0, only keys worked, and text showed "undefined".

## Replace or extend it

A subclass can override `render()` to draw the window differently. Keep a `<form>` (the component listens for its `submit` event), the `[data-content="field"]` elements and a `[data-content="warning"]` element. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`.

## Related pages

- [Input](../script-actions/input.md): the `Input` statement and its keys.
- [Variables and storage](../guides/variables-and-storage.md): storing the answer.
- [Timer Display](timer-display.md): timed questions.
