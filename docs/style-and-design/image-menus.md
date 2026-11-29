---
title: Image Menus
order: 9
description: Why a Monogatari 2 game's menus work better as HTML buttons with pictures than as one big picture with clickable areas, and how to give the main menu, its buttons and the text box pictures of your own.
style: styles/docs.css
---

# Image Menus

Many visual novels draw their interface as one large picture with clickable areas on it, the way an [HTML image map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/map) works. For a Monogatari game's menus, avoid it:

- **The screen changes shape.** Your game is played on phones held upright or sideways, tablets and wide monitors. The engine stretches a screen's background picture to cover the whole screen and cuts off what doesn't fit, so a different part of the picture is cut on each shape, and a spot drawn on the picture doesn't stay at the same place on the screen. The two screenshots below show the same menu on a wide and a narrow window.
- **Text inside a picture is stuck.** The engine's buttons [translate](../guides/translating-your-game.md) their labels when the player picks another language, screen readers can read them, and they [grow with the screen](responsiveness.md). Words painted into a picture do none of that.

You can keep almost any look and still use real buttons: buttons, screens and the text box can all have pictures as backgrounds.

[TOC]

## A main menu with pictures

This example gives the main menu a background picture and turns its four buttons into framed labels, centered near the bottom.

<div class="docs-steps">

1. Put your pictures in the game's `assets/ui/` folder (the starter game already has it). Here they're `assets/ui/title.jpg`, the background (the Palacio de Bellas Artes at night, from the [tutorial's pictures](../start-here/README.md)), and `assets/ui/button.svg`, an empty frame for the buttons. `.png`, `.jpg`, `.webp` and `.svg` pictures all work.

2. Add these rules at the end of `style/main.css`:

   ```css
   [data-screen="main"] {
     background-image: url('../assets/ui/title.jpg');
   }

   [data-screen="main"] main-menu {
     left: 50%;
     bottom: 10%;
     transform: translateX(-50%);
     align-items: center;
   }

   [data-screen="main"] button {
     width: 12rem;
     height: 3.5rem;
     background-color: transparent;
     background-image: url('../assets/ui/button.svg');
     color: #5c261c;
     font-weight: bold;
   }

   [data-screen="main"] button:hover,
   [data-screen="main"] button:focus {
     color: #a0462f;
   }
   ```

3. Save and reload. The main menu shows your picture behind four framed buttons.

</div>

![The starter main menu: four grey buttons in the bottom right corner of a light grey page|Before](../assets/style-and-design/main-menu-before.webp)

<div class="docs-compare">

![The Palacio de Bellas Artes at night, its lamps lit, behind four framed buttons, Start, Load, Settings and Help, centered near the bottom|After, on a wide window](../assets/style-and-design/image-menu-wide.webp)

![The same menu on a narrow, tall window: the picture is cut at the sides, the buttons are still centered|After, on a narrow window](../assets/style-and-design/image-menu-narrow.webp)

</div>

What each rule does:

- **`[data-screen="main"]`** is the main menu screen. The engine already sizes a screen's background picture to cover the screen, centered and without repeating, so the picture is all it needs.
- **`[data-screen="main"] main-menu`** moves the column of buttons. The engine places it in the bottom right corner (`position: absolute; bottom: 0`) with the buttons lined up on the right; these lines center it and line the buttons up in the middle.
- **`[data-screen="main"] button`** gives the buttons their frame. The engine already makes a button's background picture fit inside the button, centered and without repeating, so the frame keeps its proportions. The background color has to be cleared, or the engine's `--main-color` shows around the picture.
- **`:hover` and `:focus`** change the text color of the button under the pointer, or the one the keyboard has reached. A focused button also gets the engine's dark frame (`border: 4px solid #222`). If it doesn't suit your picture, give `[data-screen="main"] button:focus` a `border` or `outline` of your own, but keep one: it's how keyboard players see where they are.

The buttons keep their text, so they're still translated, and the player can still use the keyboard to reach them.

### A different picture for each button

Select a button by what it does:

```css
[data-screen="main"] [data-action="start"] {
  background-image: url('../assets/ui/button-start.svg');
}

[data-screen="main"] [data-open="load"] {
  background-image: url('../assets/ui/button-load.svg');
}
```

The settings and help buttons are `[data-open="settings"]` and `[data-open="help"]`. [HTML Data Attributes](data-attributes.md#buttons-that-do-something-data-action) lists the others.

## A picture behind the text box

The same idea works for the text box. Here a frame picture is stretched to the box's size, and the text and names get colors that read on it:

```css
[data-component="text-box"] {
  background-color: transparent;
  background-image: url('../assets/ui/text-frame.svg');
  background-size: 100% 100%;
  color: #3b2530;
}

:root {
  --character-name-color: #a0462f;
}
```

![Mio's line in a cream colored frame with a dark red border, her name in dark red|A frame picture behind the text box](../assets/style-and-design/text-box-frame.webp)

`background-size: 100% 100%` stretches the picture to the box, which changes shape with the screen. A frame drawn to stretch well (plain edges, no circles) looks right at every size; an SVG picture with `preserveAspectRatio="none"` stretches without blurring. The engine's default for components (`contain`) would keep the picture's proportions instead and leave gaps at the sides.

The name's color comes from the [`--character-name-color`](css-variables.md#character-name-color) variable, or from the character's own `color`.

## Other screens

Every screen takes a background picture the same way: `[data-screen="settings"]`, `[data-screen="load"]`, `[data-screen="save"]`, `[data-screen="help"]`, `[data-screen="credits"]`. A picture for every menu screen at once goes on `[data-screen]:not([data-screen="game"])`, which leaves the game screen to your scenes.

> [!TIP]
> When the game is served from a web address, a picture you replace with a file of the same name can keep showing the old one. Give the new picture a new name and change the `url()`. See [Your Game's Stylesheet](stylesheet.md#when-a-change-doesnt-show).

## Related pages

- [Your Game's Stylesheet](stylesheet.md#pictures-in-css): paths to pictures.
- [Responsiveness](responsiveness.md): checking your menu at other screen sizes.
- [Main Menu](../components/main-menu.md): adding and removing main menu buttons.
