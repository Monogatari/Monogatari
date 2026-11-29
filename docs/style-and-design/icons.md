---
title: Icons
order: 8
description: The Font Awesome Free 7.1.0 icons included in Monogatari 2, how to write one, the icons the engine's menus use, adding icons to menu buttons and your own HTML, and coloring and sizing them.
style: styles/docs.css
---

# Icons

Monogatari 2 includes **Font Awesome Free 7.1.0**, a large set of icons, so the quick menu, the back buttons and your own HTML can use them without loading anything. The engine includes the script version of Font Awesome: it finds every element that names an icon in its `class` and replaces it with a small drawing, an `<svg>` element, and it keeps watching the page so icons added later are drawn too.

The free set has three styles: **Solid** (1,984 icons), **Regular** (273, outlines) and **Brands** (549 logos). Font Awesome's other styles, such as Light, Thin, Duotone or Sharp, are part of its paid Pro set and don't show.

[TOC]

## Write an icon

An icon is an empty element with two classes, the style and the icon's name:

```html
<i class="fa-solid fa-heart"></i>
<i class="fa-regular fa-heart"></i>
<i class="fa-brands fa-github"></i>
```

| Style | Class | Short class |
| :--- | :--- | :--- |
| Solid | `fa-solid` | `fas` (or `fa`) |
| Regular | `fa-regular` | `far` |
| Brands | `fa-brands` | `fab` |

Browse the icons and their names on [fontawesome.com/icons](https://fontawesome.com/icons). Names from older versions of Font Awesome still work: `fa-save` draws the floppy disk that's now called `fa-floppy-disk`, and `fa-cog` draws `fa-gear`. The engine's own buttons use these older names.

When the name is wrong, or the icon isn't in the free set in that style, Font Awesome draws a pulsing question mark instead. Many icons exist only in Solid: `fa-regular fa-gear`, for example, shows the question mark, while `fa-solid fa-gear` draws the gear.

Font Awesome's extra classes work too, for example `fa-2x` (twice the size) and `fa-spin` (turning). Spinning and the other moving classes stop for players who ask their device to [reduce motion](animations.md#players-who-ask-for-less-motion).

## The engine's icons

| Where | Icon classes |
| :--- | :--- |
| Quick menu: Back, Hide, Log, Auto, Skip | `fas fa-arrow-left`, `fas fa-eye` (`fas fa-eye-slash` while the text box is hidden), `far fa-comments`, `fas fa-play-circle`, `fas fa-fast-forward` |
| Quick menu: Save, Load, Settings, Quit | `fas fa-save`, `fas fa-undo`, `fas fa-cog`, `fas fa-times-circle` |
| The round back button on the menu screens | `fas fa-arrow-left` |
| The delete button of a save slot | `fas fa-times` |

The Skip button only appears when the `Skip` setting is above 0. The main menu's buttons have no icons.

## Add an icon to a menu button

Menu buttons are made from a list of button definitions, each with an `icon`. To add a button with an icon to the quick menu, add this to `js/main.js`, inside the `init` function:

```js
monogatari.init('#monogatari').then(() => {
  // 3. Inside the init function:
  monogatari.component('quick-menu').addButtonAfter('Settings', {
    string: 'Help',
    icon: 'fa-solid fa-circle-question',
    data: {
      action: 'open-screen',
      open: 'help',
    },
  });
});
```

The quick menu now has a **Help** button with a question mark icon after **Settings**. `main-menu` works the same way, and a main menu button with an `icon` shows it next to its text. The [Quick Menu](../components/quick-menu.md) and [Main Menu](../components/main-menu.md) pages explain the rest of the options.

> [!NOTE]
> These calls also work outside the `init` function, anywhere in your game's `.js` files: the menu screenshots on this page were taken with them in `js/script.js`. Before 2.9.0, a call made before `init` had finished stopped the game from loading.

![A main menu with Start, Load, Settings, Help and a fifth button, Credits, with a star icon|A main menu button added with icon: 'fa-solid fa-star'](../assets/style-and-design/main-menu-icon-button.webp)

## Icons in your own HTML

Anywhere you write HTML that ends up on the page, an icon is drawn: in the body of a [message](../script-actions/message.md), in a component you write, or in a menu you build.

```js
monogatari.action('message').messages({
  'Mail': {
    title: 'New mail',
    body: '<p><i class="fa-solid fa-envelope"></i> One unread letter.</p>',
  },
});
```

### Icons in dialog

A line of dialog can hold an icon like any other HTML:

```js
'y Press <i class="fa-solid fa-heart"></i> to continue.'
```

The line types one letter at a time, and the icon appears when the typing reaches it, after "Press". Inside an effect (`{wave}<i class="fa-solid fa-heart"></i>{/wave}`), the icon moves with the letters around it. Before 2.9.0, an icon in a typed line was dropped and showed only when the line appeared at once.

## Color and size

An icon is drawn in the color of its text and is as tall as its font size, so `color` and `font-size` style it. Select the `svg` element:

```css
[data-component="quick-menu"] svg {
  font-size: 1.25rem;
  color: #f6c879;
}
```

<div class="docs-compare">

![The quick menu with white icons|Before](../assets/style-and-design/quick-menu-icons-before.webp)

![The quick menu with smaller gold icons and a Help button|After the rule, with the Help button from above](../assets/style-and-design/quick-menu-icons-after.webp)

</div>

The quick menu's icons are `1.5rem` tall at every screen size, and a rule like the one above changes them. On screens under 601 pixels wide the quick menu shows only its icons, at the top of the screen, in the `--quick-menu-text-color` [variable](css-variables.md#the-engines-variables). Before 2.9.0, the engine's rule for their size didn't match the drawing, so they were as tall as the text (`1rem`).

To style one icon, select it by its name: `svg.fa-floppy-disk` is the Save icon. Font Awesome replaces the name you wrote with the icon's current name, so select `fa-floppy-disk`, not `fa-save`. The developer tools show the name on the `svg` element.

## Related pages

- [CSS Classes](classes.md): other classes you can use in your HTML.
- [Quick Menu](../components/quick-menu.md) and [Main Menu](../components/main-menu.md): adding and removing buttons.
- [Animations](animations.md): animating icons and anything else.
