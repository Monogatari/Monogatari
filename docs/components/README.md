---
title: Components
order: 4
description: Every piece of Monogatari's interface, from the main menu to the text box, where each one lives, and how to restyle, replace or extend it.
---

# Components

Everything the player sees around the story is a component: the main menu, the text box, the save screen, the choices. A component is a custom HTML element, like `<text-box>` or `<main-menu>`, with its own markup, styles and behavior. You can restyle any of them from your game's CSS, change what some of them show from your game's JavaScript, and replace one with your own version.

This section has one page per component. Each says what it is, where it lives, its markup and the classes and attributes you can style, its properties, the CSS variables that style it, how to replace or extend it, and shows a screenshot of it from a real Monogatari 2.8.1 game.

> [!NOTE]
> Everything on these pages is done by editing your game's own files with a text editor: `index.html`, `style/main.css` and `js/main.js`. Nothing needs a build step or any tool installed. If you haven't opened those files yet, start with [Start Here](../start-here/README.md) and [The project folder](../start-here/the-project-folder.md).

## The two kinds of component

**In your page.** Screens, menus and the text box are written in your game's `index.html`, inside `<visual-novel>`, and stay there for the whole game. The starter game's `index.html` already has all of them. You change them by editing that file, and the engine shows and hides them.

**Created while the game runs.** Choices, text inputs, messages, alerts and the like are made by a script action (a statement of your script, like a `Choice`) or by the engine when they're needed, and removed afterwards. Never write these in `index.html`: they have nothing to show there, and the ones that cover the screen would sit over the game and catch the player's clicks.

A few are made by other components: the type writer writes each line inside the text box, and the slot containers and save slots fill the save and load screens.

## Every component

The table follows the order of the pages in this section, roughly the order a player meets them.

| Component | Tag | Where it lives |
| --- | --- | --- |
| [Visual Novel](visual-novel.md) | `<visual-novel>` | In your page: the element around all the others |
| [Language Selection Screen](language-selection-screen.md) | `<language-selection-screen>` | In your page |
| [Loading Screen](loading-screen.md) | `<loading-screen>` | In your page |
| [Main Screen](main-screen.md) | `<main-screen>` | In your page |
| [Main Menu](main-menu.md) | `<main-menu>` | In your page, inside `<main-screen>` |
| [Game Screen](game-screen.md) | `<game-screen>` | In your page |
| [Text Box](text-box.md) | `<text-box>` | In your page, inside `<game-screen>` |
| [Type Writer](type-writer.md) | `<type-writer>` | Created by the text box and the centered dialog |
| [Type Character](type-character.md) | `<type-character>` | Created by the type writer, one per letter |
| [Quick Menu](quick-menu.md) | `<quick-menu>` | In your page, inside `<game-screen>` |
| [Dialog Log](dialog-log.md) | `<dialog-log>` | In your page, inside `<game-screen>` |
| [Centered Dialog](centered-dialog.md) | `<centered-dialog>` | Created by the Dialog action, for `centered` lines |
| [Choice Container](choice-container.md) | `<choice-container>` | Created by the Choice action |
| [Text Input](text-input.md) | `<text-input>` | Created by the Input action |
| [Timer Display](timer-display.md) | `<timer-display>` | Created by the Choice and Input actions, for a `Timer` |
| [Message Modal](message-modal.md) | `<message-modal>` | Created by the Message action (`show message`) |
| [Alert Modal](alert-modal.md) | `<alert-modal>` | Created by the engine (`monogatari.alert()`) |
| [Canvas Container](canvas-container.md) | `<canvas-container>` | Created by the Canvas action (`show canvas`) |
| [Character Sprite](character-sprite.md) | `<character-sprite>` | Created by `show character`, for layered sprites (experimental) |
| [Save Screen](save-screen.md) | `<save-screen>` | In your page |
| [Load Screen](load-screen.md) | `<load-screen>` | In your page |
| [Slot Container](slot-container.md) | `<slot-container>` | Created by the save and load screens |
| [Save Slot](save-slot.md) | `<save-slot>` | Created by the slot container, one per save |
| [Settings Screen](settings-screen.md) | `<settings-screen>` | In your page |
| [Help Screen](help-screen.md) | `<help-screen>` | In your page |
| [Gallery Screen](gallery-screen.md) | `<gallery-screen>` | In your page |
| [Credits Screen](credits-screen.md) | `<credits-screen>` | In your page |

"In your page" without more means directly inside `<visual-novel>`. The [Visual Novel](visual-novel.md) page shows the starter game's whole block.

## What every component has in common

When a component appears on the page, the engine marks it in two ways you can use in CSS:

- a `data-component` attribute with its tag: `<text-box data-component="text-box">`;
- the class `animated`, which every component gets (the [Text Box](text-box.md) is the exception: the Dialog action clears its classes on every line).

Screens get two more. Each sets a `data-screen` attribute to its tag without `-screen` (`<settings-screen>` gets `data-screen="settings"`), and the open screen has the class `active`. Only one screen is open at a time. Buttons anywhere in the game open a screen with `data-action="open-screen"` and `data-open="<name>"`, and your own JavaScript can do the same with `monogatari.showScreen('settings')`.

## Style a component

Add CSS rules to your game's `style/main.css`. `index.html` loads it after the engine's stylesheet (`engine/core/monogatari.css`), so your rules win when they're as specific as the engine's.

Monogatari 2.8.1 has a short list of CSS variables (custom properties) for the colors and sizes most components share. They're set on `:root`, so you change them there:

| Variable | Default | What it styles |
| --- | --- | --- |
| `--main-color` | `rgba(0, 0, 0, 0.5)` | The background of buttons, the text box, the quick menu on wide screens, the save slots and the screens' round back buttons. |
| `--text-color` | `rgba(66, 66, 66, 0.9)` | The page's text color, which every screen inherits. |
| `--screen-background-color` | `#f7f7f7` | The page's background, which shows through every screen except the game. |
| `--character-name-color` | `#ffffff` | A speaker's name in the text box when the character has no `color`. |
| `--quick-menu-text-color` | `rgba(125, 125, 125, 0.5)` | The quick menu's icons on narrow screens. |
| `--quick-menu-height` | `2.5rem` | The quick menu's height. The text box sits right above it on wide screens. |
| `--cursor-blinker`, `--cursor-speed`, `--cursor-easing` | `'\|'`, `0.53s`, `cubic-bezier(1, 0, 0, 1)` | The typing cursor, when it's turned on (see [Type Writer](type-writer.md#show-a-typing-cursor)). |
| `--character-move-speed`, `--character-move-easing` | `0.2s`, `ease` | How fast a character slides when it moves to a new position. |

For example:

```css
/* style/main.css */
:root {
  --main-color: rgba(40, 20, 60, 0.8);
  --text-color: #2b2233;
}

main-menu [data-action="start"] {
  font-weight: bold;
}
```

Everything else is styled with ordinary selectors: the tag, its `data-component`, and the `data-content`, `data-ui`, `data-action` attributes and classes each page lists. [Style and Design](../style-and-design/README.md) covers restyling a whole game.

## Change or replace a component

Many components can be changed without replacing anything: the main and quick menus have methods to add and remove buttons, the credits and gallery read your game's configuration, and the actions that create components take options. Each page starts with those.

To change how a component works or what it draws, make your own version of it in `js/main.js`, above the `$_ready(…)` part. Take the built-in class with `monogatari.component('tag')`, extend it, and register yours with `monogatari.registerComponent()`. A class registered with the same tag before the game starts replaces the built-in one:

```js
// js/main.js, above $_ready(…)
const HelpScreen = monogatari.component('help-screen');

class StoryHelpScreen extends HelpScreen {
  render () {
    return super.render() + '<p class="story-help">Your choices change the ending. Save often.</p>';
  }
}

monogatari.registerComponent(StoryHelpScreen);
```

The help screen now ends with that paragraph. The new class keeps the tag `help-screen`, because it inherits it.

To replace only a component's markup, give its class a template instead, in the same place. A template is a string, or a function that receives the component and returns a string; it's used instead of the component's own `render()`:

```js
// js/main.js, above $_ready(…)
monogatari.component('help-screen').template((help) => `
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span></button>
  <h2>${help.engine.string('Help')}</h2>
  <p>Click or tap to read on. Your choices change the ending.</p>
`);
```

Whichever way you choose, keep the elements and attributes the engine uses (each page lists them under "Replace or extend it"); here, the back button's `data-action="back"`.

> [!WARNING]
> The built-in components are connected to the engine only when `monogatari.init()` runs. Their own methods that use the engine, like the menus' `addButton()`, throw a `TypeError` when called before that: in `js/script.js`, at the top of `js/main.js`, or inside `$_ready(…)` outside the `.then(…)` (Chrome says `Cannot read properties of undefined (reading 'configuration')`). The error stops the rest of that file, so in `js/main.js` the game never starts. Call them inside the `init` part of `js/main.js`, the `.then(() => { … })` after `monogatari.init('#monogatari')`: by then the engine has set every component up. Extending a class and registering it, as above, works anywhere before `init()`.

The engine finds most components by their tag or their `data-component` attribute: the Dialog action looks for `[data-component="text-box"]`, the menus look for `[data-component="quick-menu"]`, the choices are removed with `choice-container`. A replacement must keep the tag, which a subclass does.

## Write a component of your own

A component of your own, a quest log or an extra screen, is written the same way as the built-in ones, from the classes the engine exposes on the global `Monogatari` object: `Monogatari.Component`, `Monogatari.ScreenComponent` and `Monogatari.MenuComponent`. The [Main Menu](main-menu.md#open-a-screen-of-your-own) page shows a complete extra screen with its own menu button. [Writing components](../extending/components/README.md) explains them in depth, with their [life cycle](../extending/components/life-cycle.md), and [Changing built-in components](../extending/components/changing-built-ins.md) goes further into subclassing the ones on these pages.

## Related pages

- [Visual Novel](visual-novel.md): the starter game's `index.html` block.
- [The interface](../guides/the-interface.md): a guide to the screens and menus a game can change.
- [Style and Design](../style-and-design/README.md): restyling a game.
- [Writing components](../extending/components/README.md): your own components, and the [component reference](../extending/components/reference.md).
