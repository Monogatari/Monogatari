---
title: Main Menu
order: 5
description: The buttons on the title screen (Start, Load, Settings, Help) and how to add, remove and reorder them.
---

# Main Menu

The main menu is the column of buttons on the title screen: **Start**, **Load**, **Settings**, **Help**, and **Credits** and **Gallery** when your game has them. Its buttons come from a list in the engine's configuration, so you can add, remove and reorder them without touching its markup.

![The main menu: six grey buttons stacked in a column, Start, Load, Settings, Help, Credits and Gallery|The main menu with credits and gallery images declared](../assets/components/main-menu.webp)

| | |
| --- | --- |
| Tag | `<main-menu>` |
| Where it lives | In `index.html`, inside `<main-screen>` (the starter game has it) |
| Built on | `MenuComponent` |
| Source | [`src/components/main-menu/`](https://github.com/Monogatari/Monogatari/tree/v2.10.0/src/components/main-menu) |

## The buttons it shows

| Button (`string`) | `data` | What it does |
| --- | --- | --- |
| `Start` | `action: 'start'` | Starts a new game: opens the [Game Screen](game-screen.md) and runs the first label (the `Label` setting, `Start` in the starter game). |
| `Load` | `action: 'open-screen'`, `open: 'load'` | Opens the [Load Screen](load-screen.md). |
| `Settings` | `action: 'open-screen'`, `open: 'settings'` | Opens the [Settings Screen](settings-screen.md). |
| `Help` | `action: 'open-screen'`, `open: 'help'` | Opens the [Help Screen](help-screen.md). |
| `Credits` | `action: 'open-screen'`, `open: 'credits'` | Opens the [Credits Screen](credits-screen.md). Added when the game starts, only if your credits aren't empty. |
| `Gallery` | `action: 'open-screen'`, `open: 'gallery'` | Opens the [Gallery Screen](gallery-screen.md). Added when the game starts, only if your game declares gallery images. |

The starter game declares no credits and no gallery images, so its menu has the first four.

## Add, remove or reorder buttons

The main menu has these methods. Each one changes the list and redraws the menu at once:

| Method | What it does |
| --- | --- |
| `addButton(button)` | Adds a button at the end. |
| `addButtonAfter(string, button)` | Adds a button right after the one whose `string` is given. Does nothing if there's no such button. |
| `addButtonBefore(string, button)` | Adds a button right before the one whose `string` is given. Does nothing if there's no such button. |
| `removeButton(string)` | Removes the buttons whose `string` is given. |
| `buttons()` | Returns the list of buttons. |
| `button(string)` | Returns the button whose `string` is given, or `undefined`. |

A button is an object with these keys:

| Key | Type | What it is |
| --- | --- | --- |
| `string` | `string` | The name of a translation string for its label. It's also the button's name for the methods above, so keep it unique. |
| `icon` | `string` | Optional. CSS classes for an icon before the label, like Font Awesome's `'fas fa-play'`. |
| `data` | `object` | The button's `data-*` attributes. `data.action` is the listener the button runs when clicked (see below). |
| `element` | `string` | Optional. The tag to draw instead of `button`. |

Call the methods in the `init` part of `js/main.js`, and add a translation for each new label above `$_ready(…)`. This replaces **Help** with a **Continue** button after **Start** that opens the load screen:

```js
// js/main.js, above $_ready(…)
monogatari.translation('English', {
  'Continue': 'Continue',
});
```

```js
// js/main.js, inside $_ready(…)
monogatari.init('#monogatari').then(() => {
  const mainMenu = monogatari.component('main-menu');

  mainMenu.addButtonAfter('Start', {
    string: 'Continue',
    icon: 'fas fa-play',
    data: {
      action: 'open-screen',
      open: 'load',
    },
  });

  mainMenu.removeButton('Help');
});
```

The menu now reads **Start**, **Continue**, **Load**, **Settings**, followed by **Credits** and **Gallery** if your game has them.

The methods work earlier too, in `js/script.js` or above `$_ready(…)`: the menu shows the change when it first appears. Keep a change that names **Credits** or **Gallery** in the `init` part, because the engine adds those buttons when the game starts. Before 2.9.0, the methods threw a `TypeError` anywhere but inside the `.then(…)` of `monogatari.init()`.

A button's `string` is either the name of an interface string, translated into the player's language, or text that shows as written. `'Continue'` above is a name, so the game needs its translation in each of its languages (a language that lacks it shows the English one). Text that isn't the name of any string, such as `'Visit our website'`, shows as written in every language. Before 2.9.0, such text showed "undefined".

### Set the whole list

To replace every button at once, give the menu a new list with `configuration('buttons', [ … ])`. It works anywhere, `js/script.js` included, and redraws the menu when it's already on screen; `configuration('buttons')` returns the list. Writing the list to the engine's configuration, as below, does the same. Either way, the list you give replaces the old one:

```js
// js/script.js
monogatari.component('main-menu').configuration('buttons', [
  { string: 'Start', icon: 'fas fa-play', data: { action: 'start' } },
  { string: 'Load', icon: 'fas fa-undo', data: { action: 'open-screen', open: 'load' } },
  { string: 'Settings', icon: 'fas fa-cog', data: { action: 'open-screen', open: 'settings' } },
  { string: 'Help', icon: 'fas fa-question-circle', data: { action: 'open-screen', open: 'help' } },
]);
```

The same list through the engine's configuration:

```js
// js/script.js
monogatari.configuration('main-menu', {
  buttons: [
    { string: 'Start', icon: 'fas fa-play', data: { action: 'start' } },
    { string: 'Load', icon: 'fas fa-undo', data: { action: 'open-screen', open: 'load' } },
    { string: 'Settings', icon: 'fas fa-cog', data: { action: 'open-screen', open: 'settings' } },
    { string: 'Help', icon: 'fas fa-question-circle', data: { action: 'open-screen', open: 'help' } },
  ],
});
```

![The main menu with an icon before each label: a play triangle for Start, a circular arrow for Load, a gear for Settings and a question mark for Help, then Credits and Gallery without icons|The list above, with icons; Credits and Gallery are still added after it](../assets/components/main-menu-icons.webp)

The **Credits** and **Gallery** buttons are still added at the end when the game starts.

### What a button can do

`data.action` names a listener: a function the engine runs when an element with that `data-action` is clicked. These are the engine's own listeners that make sense on a menu button:

| `action` | Other `data` | What it does |
| --- | --- | --- |
| `start` | | Starts a new game. |
| `open-screen` | `open`: a screen's name | Opens that screen (`load`, `save`, `settings`, `help`, `credits`, `gallery`, or one of your own). |
| `quit` | | In a desktop build, closes the game. On the web it does nothing on the main menu. |

Your own listeners are registered with `monogatari.registerListener('name', { callback () { … } })` in `js/main.js`; a button with `action: 'name'` runs it. [Extending Monogatari](../extending/README.md) has more.

### Open a screen of your own

A new screen is a component of its own. This one adds an **About** screen with a back button, and a menu button that opens it. In `js/main.js`, above `$_ready(…)`:

```js
// js/main.js, above $_ready(…)
class AboutScreen extends Monogatari.ScreenComponent {
  render() {
    return `
      <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span></button>
      <h2>About</h2>
      <p>Made for a game jam.</p>
    `;
  }
}

AboutScreen.tag = 'about-screen';
monogatari.registerComponent(AboutScreen);

monogatari.translation('English', {
  'About': 'About'
});
```

In `index.html`, add the screen inside `<visual-novel>`, next to the others:

```html
<about-screen></about-screen>
```

And in the `init` part of `js/main.js`, add the button:

```js
mainMenu.addButtonAfter('Settings', {
  string: 'About',
  data: {
    action: 'open-screen',
    open: 'about',
  },
});
```

A screen's name is its tag without `-screen`, so `<about-screen>` is `about`. Its back button returns to the main menu (or to the game, when the player opened it while playing).

## Markup

```html
<main-menu data-component="main-menu" class="animated">
  <button data-action="start" string="Start" tabindex="0">
    <span data-string="Start">Start</span>
  </button>
  <button data-action="open-screen" data-open="load" string="Load" tabindex="0">
    <span data-string="Load">Load</span>
  </button>
  …
</main-menu>
```

Each button gets its `data` as `data-*` attributes, its `string` as an attribute, and a `<span>` with its label: the translated text, with `data-string` naming the string so a language change translates it again, or the `string` as written when it isn't the name of an interface string. A button with an `icon` also gets an `icon` attribute and a `<span>` with those classes before the label, which Font Awesome replaces with an inline `<svg>`; the built-in buttons have none. The menu redraws all its buttons whenever the list changes. Markup you write inside `<main-menu>` in `index.html` is kept after the buttons, and a [template](../extending/components/changing-built-ins.md#rewrite-its-markup) you give the menu is used for every redraw.

| Hook | What it is |
| --- | --- |
| `main-menu button` | Every button. |
| `[data-action="…"]` | One button by what it does: `main-menu [data-action="start"]` is **Start**. |
| `[data-open="…"]` | A button that opens a screen, by the screen's name: `main-menu [data-open="settings"]`. |
| `[string="…"]` | One button by its `string`: `main-menu [string="Credits"]`. |
| `[data-string]` | A button's label. |

## Properties and attributes

None you set on the element. The buttons come from the configuration.

## Events

None of its own.

## Style it

The menu is a column at the bottom right of the main screen (`position: absolute; bottom: 0`). Its buttons are the engine's plain buttons: `--main-color` background, light text, `8rem` by `2.5rem` (`10rem` by `3.5rem` on windows at least `48em` wide and `27em` tall). The starter game's `style/main.css` has empty rules for `[data-screen="main"] button`. For example:

```css
/* style/main.css */
main-menu {
  right: 2rem;
  bottom: 2rem;
}

main-menu button {
  margin: 0.25rem 0;
  border-radius: 2rem;
}

main-menu [data-action="start"] {
  font-weight: bold;
}
```

## Replace or extend it

The methods and the configuration cover most changes. To draw the buttons differently, subclass it in `js/main.js` above `$_ready(…)` and override `render()`, which returns the menu's HTML from `this.constructor.buttons()`. Keep the `data-action` attributes, since the engine's listeners look for them. Register it with `monogatari.registerComponent()`. [Components](README.md#change-or-replace-a-component) shows the pattern.

## Related pages

- [Main Screen](main-screen.md): the screen around the menu.
- [Quick Menu](quick-menu.md): the in-game menu, with the same methods.
- [Credits Screen](credits-screen.md) and [Gallery Screen](gallery-screen.md): they add their buttons.
- [Translating your game](../guides/translating-your-game.md): translation strings.
