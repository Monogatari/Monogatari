---
title: Choice Container
order: 13
description: The buttons a Choice statement shows, which wait for the player to pick one.
---

# Choice Container

When your script reaches a `Choice`, the engine shows its options as a column of buttons in the middle of the screen. The game waits: clicks elsewhere don't move it forward until the player picks one. The buttons are a `<choice-container>`, made for that choice and removed as soon as the player answers.

![The rooftop with Yui and three buttons in the middle: The library, The station and Straight home; her question is in the text box below|A choice with three options; the last one isn't available](../assets/components/choice-container.webp)

| | |
| --- | --- |
| Tag | `<choice-container>` |
| Where it lives | Created by the Choice action inside `<game-screen>` (inside the text box in NVL mode) |
| Built on | `Component` |
| Source | [`src/components/choice-container/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/choice-container) |

## How to show one

Write a `Choice` statement in your script; [Choices](../script-actions/choices.md) describes all its keys. The ones that shape the buttons:

```js
{
  'Choice': {
    'Dialog': 'y Where should we go after class?',
    'Library': {
      'Text': 'The library',
      'Do': 'jump Library'
    },
    'Home': {
      'Text': 'Straight home',
      'Do': 'jump Home',
      'Class': 'quiet',
      'Clickable': function () {
        return this.storage('player').name !== '';
      }
    }
  }
}
```

- `Text` is the button's label. It can use variables like `{{player.name}}`.
- `Class` adds classes to that button.
- `Clickable` is a function that decides whether the button can be clicked. A plain return value enables the option only when it's `true`: `false`, `undefined` and anything else disable it. A returned promise disables it when it resolves to `false` or fails. Inside it, `this` is the engine.
- A `Class` key next to the options, at the level of `Dialog`, adds classes to the whole container.
- `Dialog` is shown in the text box first, then the buttons appear.

Never write `<choice-container>` in `index.html`.

## What the player can do

- **Pick an option**: the buttons disappear, and the option's `Do` statement runs.
- **Go back** (the **Back** button or <kbd>←</kbd>): the buttons disappear and the game goes back a step.

Clicks on a disabled option do nothing. With a `Timer`, a [Timer Display](timer-display.md) runs at the top of the screen at the same time.

## Markup

```html
<choice-container data-component="choice-container" class="animated" classes="">
  <div data-content="wrapper">
    <button data-do="jump Library" data-choice="Library">The library</button>
    <button data-do="jump Station" data-choice="Station">The station</button>
    <button data-do="jump Home" data-choice="Home" class="quiet" disabled="">Straight home</button>
  </div>
</choice-container>
```

| Hook | What it is |
| --- | --- |
| `[data-content="wrapper"]` | The column of buttons. |
| `[data-choice="…"]` | One option, by its key in the `Choice` statement. |
| `[data-do]` | The statement the option runs. |
| `[disabled]` | An option whose `Clickable` said no. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `choices` | `object[]` | `[]` | The options: each has `Text`, `Do`, and optionally `Class` and `Clickable`. |
| `classes` | `string` | `''` | Classes for the container, from the statement's `Class`. |

## Events

None of its own. While a choice is on screen, the component tells the engine not to move forward.

## Style it

The container sits in the middle of the game screen, above the text box (`z-index: 11`). It's 90% of the screen wide on phones, then `70%` from `768px`, `50%` from `992px`, `40%` from `1200px` and `30%` from `1920px`, and it scrolls when there are more buttons than fit. The buttons are the engine's plain buttons (`--main-color` background, white text) with rounded corners. A disabled button looks like the others except for the mouse pointer, so give it a style of your own. In NVL mode the buttons sit in a row inside the text box, after the last line.

```css
/* style/main.css */
choice-container button {
  background-color: rgba(30, 20, 50, 0.85);
  border: 2px solid #5bcaff;
}

choice-container button:hover {
  background-color: #5bcaff;
  color: #1e1432;
}

choice-container button[disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
```

![The same choice with dark purple buttons outlined in blue, and the unavailable option faded|The rules above](../assets/components/choice-container-styled.webp)

## Replace or extend it

The engine handles clicks on `[data-choice]:not([disabled])` buttons anywhere in the game, and removes the container with `choice-container`. A subclass that overrides `render()` must keep a `data-choice` attribute (the option's key) and a `data-do` attribute on each button. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`.

## Related pages

- [Choices](../script-actions/choices.md): the `Choice` statement.
- [Choices and branching](../guides/choices-and-branching.md): a guide to branching stories.
- [Timer Display](timer-display.md): the countdown of a timed choice.
