---
title: Help Screen
order: 25
description: The screen that explains to players how to move the story forward, what the quick menu buttons do, and the keyboard shortcuts.
style: styles/docs.css
---

# Help Screen

The help screen tells players how to play: click, tap or press space to read on, what each quick menu button does, and the keyboard shortcuts. Its content is fixed and translated into the player's language; your game can add to it, trim it or replace it.

![The help screen: "To advance through the game, left-click or tap anywhere on the game screen or press the space key", then two columns, Quick Menu with an icon and a description for each button, and Keyboard Shortcuts with a key and a description for each|The help screen](../assets/components/help-screen.webp)

| | |
| --- | --- |
| Tag | `<help-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `help` |
| Source | [`src/components/help-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.9.0/src/components/help-screen) |

## What it says

The main menu's **Help** button opens it, and so does `monogatari.showScreen('help')`. It has three parts:

- one sentence on moving forward ("To advance through the game, left-click or tap anywhere on the game screen or press the space key");
- **Quick Menu**: the icon and purpose of each button (back, hide, log, auto, skip, save, load, settings, quit);
- **Keyboard Shortcuts**: <kbd>←</kbd> go back, <kbd>H</kbd> hide the text box, <kbd>S</kbd> skip, <kbd>Shift</kbd> + <kbd>S</kbd> save screen, <kbd>Shift</kbd> + <kbd>L</kbd> load screen, <kbd>Esc</kbd> settings, <kbd>Shift</kbd> + <kbd>Q</kbd> quit.

The rows for **Skip** (the button and <kbd>S</kbd>) are there only when the `Skip` setting is above `0`, and the rows for going back only when `AllowRollback` is `true`, the same as the quick menu's buttons. The starter game has `Skip` at `0`, so its help screen has no Skip rows. Auto-play has a quick menu button and no key. The rest is the same in every game: buttons you add to the quick menu don't appear here.

Before 2.9.0, the screen listed every row in every game, and an <kbd>A</kbd> key for auto-play that the engine doesn't have.

## Markup

```html
<help-screen data-screen="help" class="animated active">
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
  <h2 data-string="Help">Help</h2>
  <div data-content="help">
    <p data-string="AdvanceHelp">To advance through the game, …</p>
    <div class="help__sections">
      <div class="help__section">
        <h3 data-string="QuickMenu">Quick Menu</h3>
        <div class="help__section__item">
          <div data-content="symbols"><span class="fas fa-arrow-left" data-content="icon"></span></div>
          <div data-content="instruction"><span data-string="BackButton">Go back</span></div>
        </div>
        …
      </div>
      <div class="help__section">
        <div class="row__column--12"><h3 data-string="KeyboardShortcuts">Keyboard Shortcuts</h3></div>
        <div class="help__section__item">
          <div data-content="symbols"><span data-content="shortcut">H</span></div>
          <div data-content="instruction"><span data-string="HideButton">Hide the text box</span></div>
        </div>
        …
      </div>
    </div>
  </div>
</help-screen>
```

| Hook | What it is |
| --- | --- |
| `[data-content="help"]` | Everything under the title, at most `1000px` wide. |
| `.help__section` | One column: the quick menu, or the shortcuts. |
| `.help__section__item` | One row: a symbol and its instruction. |
| `[data-content="shortcut"]` | A key, drawn as a small dark box. |
| `[data-string="…"]` | An instruction, by its translation string: `BackButton`, `HideButton`, `DialogLogButton`, `AutoPlayButton`, `SkipButton`, `SaveButton`, `LoadButton`, `SettingsButton`, `QuitButton`. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |

## Events

None.

## Style it

The two columns sit one above the other, and side by side from `768px` up. The keys are boxes in `--text-color` with white letters, `1.5rem` square (`2rem` from `768px` up). A row is a `.help__section__item`, so a rule in your game's `style/main.css` can hide one by the string it holds. This hides the row about the dialog log, for a game that removed the **Log** button:

```css
help-screen .help__section__item:has([data-string="DialogLogButton"]) {
  display: none;
}
```

## Replace or extend it

The words come from translation strings (`Help`, `AdvanceHelp`, `QuickMenu`, `KeyboardShortcuts` and the `…Button` strings above), which your game's translations can change. To add a paragraph, subclass the screen and add to `super.render()`; the example on the [Components](README.md#change-or-replace-a-component) page does exactly that. To write your own help from scratch, give the class a template, shown on the same page. Keep the back button (`data-action="back"`).

## Related pages

- [Quick Menu](quick-menu.md): the buttons this screen describes.
- [Game Screen](game-screen.md): how the story moves forward.
- [Translating your game](../guides/translating-your-game.md): changing the strings.
