---
title: Quick Menu
order: 10
description: The bar of buttons the player uses during the game (Back, Hide, Log, Auto, Save, Load, Settings, Quit) and how to change them.
---

# Quick Menu

The quick menu is the bar of buttons the player has while playing: go back a step, hide the text box, open the log, turn auto-play on, save, load, change the settings, quit. Like the [Main Menu](main-menu.md), its buttons come from a list in the engine's configuration, which you can add to, remove from and reorder.

![The quick menu bar with the Back, Hide, Log, Auto, Save, Load, Settings and Quit buttons, each with an icon and a label|The quick menu on a wide screen](../assets/components/quick-menu.webp)

| | |
| --- | --- |
| Tag | `<quick-menu>` |
| Where it lives | In `index.html`, inside `<game-screen>` (the starter game has it) |
| Built on | `MenuComponent` |
| Source | [`src/components/quick-menu/`](https://github.com/Monogatari/Monogatari/tree/v2.9.0/src/components/quick-menu) |

## The buttons it shows

| Button (`string`) | Label | Icon | `data` | What it does |
| --- | --- | --- | --- | --- |
| `Back` | Back | `fas fa-arrow-left` | `action: 'back'` | Goes back one step, like the <kbd>←</kbd> key. Removed when the game starts if the `AllowRollback` setting is `false`. |
| `Hide` | Hide | `fas fa-eye` | `action: 'distraction-free'` | Hides the text box so the player can look at the scene, like the <kbd>H</kbd> key. While it's hidden the button reads **Show**, with the `fas fa-eye-slash` icon, and the bar loses its background. |
| `Log` | Log | `far fa-comments` | `action: 'dialog-log'` | Opens the [Dialog Log](dialog-log.md). The dialog log adds this button after **Hide** when the game starts. |
| `AutoPlay` | Auto | `fas fa-play-circle` | `action: 'auto-play'` | Turns auto-play on: the game moves to the next line by itself every few seconds (the player's Auto Play Speed). While it's on, the button reads **Stop** with the `fas fa-stop-circle` icon. |
| `Skip` | Skip | `fas fa-fast-forward` | `action: 'skip'` | Turns skip mode on, and off again with a second press (the <kbd>S</kbd> key does the same). Removed when the game starts if the `Skip` setting is `0` or less, which is the starter game's value. While it runs, the icon is `far fa-play-circle`. |
| `Save` | Save | `fas fa-save` | `action: 'open-screen'`, `open: 'save'` | Opens the [Save Screen](save-screen.md). |
| `Load` | Load | `fas fa-undo` | `action: 'open-screen'`, `open: 'load'` | Opens the [Load Screen](load-screen.md). |
| `Settings` | Settings | `fas fa-cog` | `action: 'open-screen'`, `open: 'settings'` | Opens the [Settings Screen](settings-screen.md). |
| `Quit` | Quit | `fas fa-times-circle` | `action: 'end'` | Asks "Do you want to quit?" in an [Alert Modal](alert-modal.md), then ends the game and shows the main menu. |

Opening any screen turns auto-play and skip mode off.

![The game screen with the text box hidden: the two characters in front of the palace, and the quick menu without its background, with Show instead of Hide|After pressing Hide: no text box, a see-through bar, and Show](../assets/components/quick-menu-hidden.webp)

## Add, remove or reorder buttons

The quick menu has the same methods as the main menu: `addButton()`, `addButtonAfter()`, `addButtonBefore()`, `removeButton()`, `buttons()` and `button()`. The [Main Menu](main-menu.md#add-remove-or-reorder-buttons) page describes each one and the keys of a button. They work anywhere in your game's files; inside the `init` part of `js/main.js`, the `.then(…)` after `monogatari.init('#monogatari')`, they also see the **Log** button the dialog log adds when the game starts, and **Back** and **Skip** are already gone when the game turns them off.

This adds a **Help** button before **Save** and removes **Quit**. `Help` already has a translation, so it needs no new string:

```js
// js/main.js, inside $_ready(…)
monogatari.init('#monogatari').then(() => {
  const quickMenu = monogatari.component('quick-menu');

  quickMenu.addButtonBefore('Save', {
    string: 'Help',
    icon: 'fas fa-question-circle',
    data: {
      action: 'open-screen',
      open: 'help',
    },
  });

  quickMenu.removeButton('Quit');
});
```

The bar now reads **Back**, **Hide**, **Log**, **Auto**, **Help**, **Save**, **Load**, **Settings**. A button with a new `string` needs a translation, as on the main menu.

To set the whole list before the game starts, write it to the configuration, anywhere in `js/script.js` or `js/main.js`: `monogatari.configuration('quick-menu', { buttons: [ … ] })`. The list you give replaces the old one. Keep a button with the `string` `Hide` if you want the **Log** button: the dialog log adds it after **Hide**, and adds nothing when there's none.

> [!NOTE]
> **Back** and **Skip** are removed once, when the game starts, if their settings say so. Changing `AllowRollback` or `Skip` later doesn't bring them back; add them with `addButton()` if you need to.

## Markup

```html
<quick-menu data-component="quick-menu" class="animated">
  <button data-action="back" icon="fas fa-arrow-left" string="Back" tabindex="0" aria-labelledby="quick-menu-label-0">
    <svg class="svg-inline--fa fa-arrow-left" data-icon="arrow-left" …></svg>
    <span data-string="Back" id="quick-menu-label-0">Back</span>
  </button>
  …
  <button data-action="end" icon="fas fa-times-circle" string="Quit" tabindex="0">…</button>
</quick-menu>
```

The buttons are built like the main menu's (see its [markup](main-menu.md#markup)): Font Awesome replaces each icon's `<span class="fas fa-…">` with an inline `<svg>`. The menu redraws its buttons whenever the list changes, so anything you write inside `<quick-menu>` is replaced. Clicks on its buttons don't move the story forward.

| Hook | What it is |
| --- | --- |
| `[data-action="…"]` | One button, by what it does: `quick-menu [data-action="end"]` is **Quit**. |
| `[data-open="…"]` | A button that opens a screen: `quick-menu [data-open="save"]`. |
| `[data-string]` | A button's label. |
| `.transparent` | On the bar while the text box is hidden with **Hide**. The engine's styles leave the bar as it is then (up to 2.9.0 it went see-through); style it in your game to change that. |
| `.splash-screen` | On the bar while the splash screen label plays. The bar is hidden then. |

## Properties and attributes

None you set on the element. The buttons come from the configuration.

## Events

None of its own. The engine updates the **Hide**, **Auto** and **Skip** buttons in place when their mode changes.

## Style it

The quick menu has two looks:

- **Narrower than `601px`** (phones held upright): a row of buttons at the top of the game screen, with no bar under them. Each button is a pill, a light see-through background with a dark icon, so it reads over any scene, dark or light. Only the icons show; screen readers still read each button's label. More buttons than the screen fits scroll sideways. The text box stays at the bottom, and an NVL page stops below the buttons.
- **From `601px` up**: a bar at the bottom of the game screen, on a `--main-color` background, with light icons and labels. The text box sits right above it. A label never wraps under its icon: when the buttons don't fit (a long translation, a game's own buttons), the bar scrolls sideways.

While **Hide** keeps the text box away, the quick menu stays as it is: the pills on a phone, the bar elsewhere. A hovered or focused button gets a line under it on the bar, and a darker pill on a phone. Version 3 draws its quick menu on phones the same way.

![The quick menu on a phone: a row of light rounded buttons with dark icons at the top of the screen, over the night sky, without labels|The quick menu on a narrow screen](../assets/components/quick-menu-mobile.webp)

Up to 2.9.0, the icons on phones were grey and see-through, and vanished over a dark scene; between `601px` and `992px` a label that didn't fit wrapped under its icon, where the bar cut it in half; **Hide** made the bar see-through; and the top and bottom of the **Log** icon were cut off.

| Variable | What it styles |
| --- | --- |
| `--quick-menu-height` | The height of the quick menu's row (`2.5rem`). From `601px` up, the text box sits that far above the bottom; narrower, an NVL page stops that far below the top. |
| `--quick-menu-bar-text-color`, `--quick-menu-bar-hover-text-color` | The bar's icons and labels, and a hovered button's. |
| `--quick-menu-text-color` | The line under a hovered button on the bar. |
| `--quick-menu-button-background-color`, `--quick-menu-button-hover-background-color` | The pills, and a hovered pill. |
| `--quick-menu-button-text-color`, `--quick-menu-button-hover-text-color` | The icons and labels on the pills, and a hovered pill's. |
| `--quick-menu-button-border-color` | The pills' edge. |
| `--main-color` | The bar's background (and every other button's). |

For example, in your game's `style/main.css`:

```css
:root {
  --quick-menu-height: 3rem;
}

quick-menu [data-action="end"] {
  color: #ff8a80;
}
```

## Replace or extend it

The methods and the configuration cover most changes. A replacement keeps the tag `quick-menu` (the engine looks for `[data-component="quick-menu"]` to update **Hide**, **Auto** and **Skip**), and keeps each button's `[data-string]` label and Font Awesome icon, which those updates rewrite. Subclass it in `js/main.js` above `$_ready(…)`, override `render()`, and register it with `monogatari.registerComponent()`.

## Related pages

- [Main Menu](main-menu.md): the same button methods, on the title screen.
- [Dialog Log](dialog-log.md): adds the **Log** button.
- [Help Screen](help-screen.md): explains these buttons to the player.
- [Configuration](../configuration-options/README.md): the `Skip` and `AllowRollback` settings.
