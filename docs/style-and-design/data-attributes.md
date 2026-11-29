---
title: HTML Data Attributes
order: 4
description: The data- attributes that mark Monogatari 2's screens, components and parts, the ones the engine writes on sprites, the text box and the game screen as the story moves, and the data-action values that make buttons work.
style: styles/docs.css
---

# HTML Data Attributes

A data attribute is an attribute whose name starts with `data-`, such as `data-screen="settings"`. Monogatari marks its elements with them, finds its own elements through them, and writes new ones as the story moves: who is speaking, which label is playing, where a sprite stands. In CSS you select them with square brackets, `[data-screen="settings"]`, which makes them the most dependable hooks for your own rules.

[TOC]

## What each part of the interface is

These attributes are in the markup from the start. They tell you what an element is.

| Attribute | On | Values |
| :--- | :--- | :--- |
| `data-component` | every component, with its tag name as the value | `text-box`, `quick-menu`, `main-menu`, `save-slot`, `choice-container`… `[data-component="text-box"]` and the tag name `text-box` select the same element. |
| `data-screen` | every screen | `main`, `game`, `load`, `save`, `settings`, `help`, `credits`, `loading`, `language-selection`, and `gallery` when the game declares gallery images (without them the engine removes the gallery screen). |
| `data-content` | the parts inside a component | In the text box: `name`, `character-name`, `side-image`, `character-expression`, `text`, `dialog`. In the game screen: `visuals`, the area that holds the scene and the sprites. In a save slot: `background`, the slot's picture. Each [component's page](../components/README.md) lists its own. |
| `data-ui` | parts the engine fills in, an older naming that's still in use | `who` (the speaking character's name), `say` (the dialog), `face` (the expression next to the text), `background` (the scene), `particles`, `slots`, `message-content`, `broadcast` (the bar at the top of the screen that asks the player to allow audio, or says a new version of the game is ready), `announcer` (the hidden element that screen readers read new dialog lines from). |
| `data-string` | text the engine translates | The key of the text in the translations, such as `data-string="Start"`. The engine replaces the element's text when the language changes. |
| `data-settings` | the groups on the settings screen | `audio`, `text-speed`, `auto-play-speed`, `language`, `resolution`. `[data-settings="audio"]` selects the volume sliders and their titles. |

Some parts carry two of these at once. The name in the text box is `<span data-ui="who" data-content="character-name">`, and either attribute selects it.

## What the engine writes as the story moves

These attributes change while the game plays. Each one is a way to style a moment of the story.

| Attribute | On | Value |
| :--- | :--- | :--- |
| `data-character` | a character sprite | The character's id from `monogatari.characters()`, such as `y`. |
| `data-sprite` | a character sprite | The sprite being shown, such as `happy`. |
| `data-position` | a character sprite or an image | The word after `at` in the statement, or `center` when there was none. The same word is also a [class](classes.md#on-sprites-and-images-positions-and-animations). |
| `data-image` | an image shown with `show image` | The image's name. |
| `data-visibility` | a sprite, image, canvas or video being hidden with an animation | `invisible`, from the start of the hiding animation until the element is removed when it ends. |
| `data-layer` | each part of a [layered character](../script-actions/character-layers.md) | The layer's name. |
| `data-video`, `data-mode` | a video | The video's name, and the mode it plays in (`background`, `immersive`, `fullscreen`, `modal`, `displayable`). |
| `mode` | the text box | `adv` for the regular text box, `nvl` while it shows NVL lines (full screen). It has no `data-` in front. |
| `data-speaking` | the text box | Who said the current line: the character's id, or `_narrator`. |
| `data-expression` | the text box | The expression shown next to the text, while one is shown. |
| `data-spoke` | each line of an NVL text box, and each entry of the dialog log | Who said it: the character's id, `_narrator`, or `centered`. |
| `data-label` | the game screen | The label the game is playing, such as `Start`. It changes with every `jump`. |
| `data-effect-…` | each letter inside a text effect | One attribute per effect, such as `data-effect-wave` for letters in `{wave}…{/wave}`. Only on letters that were typed: the [Type Writer](../components/type-writer.md) page has the details. |
| `data-alert-id` | an alert box | Which alert it is, such as `quit-warning` or `orientation-warning`. |

### Style a character's lines

`data-speaking` lets the text box look different for each character:

```css
[data-component="text-box"][data-speaking="m"] {
  background-color: rgba(60, 30, 70, 0.8);
}
```

The text box is purple while Mio (`m`) speaks and goes back to the usual color on the next line by someone else. Use `[data-speaking="_narrator"]` for the narrator.

### Style a chapter

`data-label` lets a part of the story look different. With the story's second chapter in a label named `Chapter2`:

```css
game-screen[data-label="Chapter2"] text-box {
  background-color: rgba(20, 60, 40, 0.8);
}
```

The text box turns green as soon as the game jumps to `Chapter2`, and stays green until it jumps to another label.

![Yui says "This is chapter two." in a dark green text box|The text box in the label Chapter2](../assets/style-and-design/label-attribute.webp)

## Buttons that do something: data-action

A button with a `data-action` attribute runs one of the engine's actions when clicked, anywhere inside the game. The built-in menus are made of them, and the buttons you add to the main menu or the quick menu name one in their `data` (see [Main Menu](../components/main-menu.md) and [Quick Menu](../components/quick-menu.md)).

| `data-action` | With | What it does |
| :--- | :--- | :--- |
| `start` | | Starts the game. |
| `open-screen` | `data-open="<screen>"` | Shows the screen named in `data-open` (`settings`, `save`, `load`, `help`, `credits`, `gallery`, `main`) and hides the others. |
| `back` | | On the game screen, goes back one step. On another screen, closes it and shows the game, or the main menu when no game is being played. |
| `jump` | `data-jump="<label>"` | Jumps to that label. A `jump` button inside a message jumps but leaves the message open. |
| `end` | | Asks the player whether to quit to the main menu. |
| `distraction-free` | | Hides the text box, or shows it again (the quick menu's **Hide**). |
| `auto-play` | | Turns auto-play on or off. |
| `skip` | | Turns skipping on or off, when the `Skip` setting is above 0. |
| `dialog-log` | | Opens or closes the dialog log. |
| `dismiss-alert` | | Closes every open alert. |
| `set-volume` | `data-target="music"` (or `sound`, `voice`, `video`) | On a slider (`<input type="range">` from 0 to 1): sets that volume when the player clicks it. |

Other values in the engine's markup, such as `save`, `set-text-speed`, `set-language` or `close`, are handled by the component they belong to and do nothing on a button of your own. Every element with a `data-action` gets a pointer (hand) cursor.

To style them, select the action: `[data-action="start"]` is the main menu's **Start** button, and `[data-screen="main"] [data-open="load"]` its **Load** button.

## Related pages

- [CSS Classes](classes.md): the classes that sit next to these attributes.
- [Components](../components/README.md): the full markup of each component.
- [Your Game's Stylesheet](stylesheet.md#choose-selectors-that-last): why attribute selectors last.
