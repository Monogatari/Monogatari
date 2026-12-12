---
title: Responsiveness
order: 10
description: How Monogatari 2's interface changes from phones to wide screens, the exact widths and heights where it changes, the Orientation and ForceAspectRatio settings, and how to write your own rules for each screen size in style/main.css.
---

# Responsiveness

People play on phones, tablets, laptops and wide monitors, held upright or sideways. Monogatari's interface rearranges itself for each instead of shrinking one fixed layout: on a narrow screen the quick menu is a row of icons at the top, on a wider one it's a bar of labelled buttons at the bottom, and the text and buttons grow on large screens.

:::columns

![The palace on a narrow, tall screen: a row of small grey icons at the top, Mio and Yui, and the text box at the bottom|360 × 640 pixels](../assets/style-and-design/responsive-phone-upright.webp)

![The same moment on a wide, short screen: smaller text and the quick menu bar with labels at the bottom|844 × 390 pixels, a phone held sideways](../assets/style-and-design/responsive-phone-sideways.webp)

:::

![The same moment on a 1280 × 720 screen, with larger text|1280 × 720 pixels](../assets/style-and-design/responsive-desktop.webp)

[TOC]

## How the interface adapts

The engine's stylesheet is written for narrow screens first. Rules inside `@media` blocks then change it as the screen gets wider, and a few only when the screen is also tall enough. These are all the places it changes:

| From | Media query | What changes |
| :--- | :--- | :--- |
| any size | none (the base rules) | The quick menu is a row of buttons at the top, each on a light pill, with icons only and no bar. The text box takes the bottom quarter of the screen. Choices, and the boxes of messages, alerts and the name prompt, are 90% of the screen wide. Text is `1rem` (16 pixels). |
| 350 pixels tall | `min-height: 21.87em` | The language selection screen's icons get bigger. |
| 601 pixels wide | `min-width: 37.5625em` | The quick menu becomes a bar at the bottom with the `--main-color` background and a label next to each icon (scrolling sideways when they don't fit), and the text box moves up to sit on top of it. Message, alert and name prompt boxes are 70% wide. Gallery thumbnails get taller, the loading bar wider, and the name prompt's text and buttons bigger. |
| 768 pixels wide | `min-width: 48em` | Choices are 70% wide; message, alert and name prompt boxes 60%. The dialog column of the text box takes at least 80% of its width. The help screen puts its sections side by side. |
| 768 × 432 pixels | `min-width: 48em` and `min-height: 27em` | Text is `1.2rem`. Buttons are `10rem` by `3.5rem`. |
| 992 pixels wide | `min-width: 62em` (and `min-width: 992px`) | Choices and the message, alert and name prompt boxes are 50% wide. The settings screen puts its groups side by side. |
| 992 × 558 pixels | `min-width: 62em` and `min-height: 34.875em` | Text is `1.35rem`; screen titles are `3.5rem`. |
| 1200 pixels wide | `min-width: 75em` | Choices and the message, alert and name prompt boxes are 40% wide. |
| 1200 × 675 pixels | `min-width: 75em` and `min-height: 42.187em` | Text is `1.5rem` (24 pixels). |
| 1920 pixels wide | `min-width: 120em` | Choices and the message, alert and name prompt boxes are 30% wide. |

Up to 2.9.0 the quick menu's icons on screens narrower than 601 pixels were see-through grey, without pills.

The breakpoints are written in `em`. In a media query, `1em` is the browser's starting font size, 16 pixels unless the player changed it in the browser's settings, so `48em` is 768 pixels.

Some things stay the same at every size: the text box always takes a quarter of the screen's height (all of it in NVL mode), and character sprites are at most 80% of the screen's height, standing on its bottom edge.

Error dialogs stay 90% wide and the dialog log 95% (at most `1000px`) at every size.

> [!NOTE]
> Before 2.9.0, a more specific rule kept the boxes of messages, alerts and the name prompt 90% wide at every size. The engine's empty blocks for 320, 480, 2560, 3840 and 5120 pixels, which older versions of this page listed, contain no rules.

## Phones held sideways

A phone held sideways is wide but short: 844 × 390 pixels in the screenshot above. It gets the wide layout (the quick menu bar at the bottom, the wider choices), but not the larger text and buttons, which wait for a screen that is also at least 432 pixels tall.

## Phones held upright: the Orientation setting

The starter game's `js/options.js` sets:

```js
'Orientation': 'landscape',
```

On a phone or tablet held upright, the game then shows a message over the menu asking the player to rotate the device, with an **OK** button that closes it. The engine goes by what the browser says the device is (an Android device, an iPhone or an iPad, among others), so a narrow window on a computer doesn't show it.

![A phone screen, upright, with a white box reading "Please rotate your device to play" and an OK button over the main menu|The orientation message on a phone held upright](../assets/style-and-design/orientation-warning.webp)

Set it to `'any'` (the engine's own default) to let players hold the device either way, or to `'portrait'` for a game made for upright phones. [Configuration](../configuration-options/README.md) describes the setting.

## Keep the scene in proportion

By default the scene fills whatever shape the screen has, and the scene picture is cut to fit. Two settings in `js/options.js` keep a fixed shape instead:

```js
'AspectRatio': '16:9',
'ForceAspectRatio': 'Visuals',
```

| `ForceAspectRatio` | What keeps the `AspectRatio` shape |
| :--- | :--- |
| `'None'` (the default) | Nothing: the game fills the screen. |
| `'Visuals'` | The scene area: the background, the sprites and the images, centered with black bars above and below, or at the sides. The text box and the quick menu still span the whole screen. |
| `'Global'` | The whole game, menus included, centered on the page with the page's background color around it. |

The engine resizes the area each time the window changes size. It also adds the `forceAspectRatio` class to the area, for your own rules.

![The afternoon scene with Mio and Yui in a 16:9 band in the middle of a 4:3 window, with black bars above and below; the text box and quick menu span the full width|ForceAspectRatio set to 'Visuals' in a 1024 × 768 window](../assets/style-and-design/aspect-ratio-visuals.webp)

## Write your own responsive CSS

Write the rules for narrow screens first, outside any `@media` block, then add a block for each width where something should change. This makes the text box taller on narrow screens, where lines wrap more, and puts it back to the engine's size from 601 pixels:

```css
/* Phones: a taller text box, since lines wrap more */
[data-component="text-box"] {
  min-height: 35%;
  max-height: 35%;
}

/* From 601px: back to the engine's size */
@media screen and (min-width: 37.56255em) {
  [data-component="text-box"] {
    min-height: 25%;
    max-height: 25%;
  }
}
```

The starter `style/main.css` already has empty `@media` blocks at its end, from `min-width: 37.56255em` (601 pixels) up to `min-width: 500em` (8000 pixels). Fill in the ones you need. Using the engine's widths from the table keeps your changes in step with its layout.

> [!WARNING]
> A rule outside any `@media` block applies at every size, and so does its value at sizes where the engine changes the same property. For example, a `body { font-size: 18px; }` rule keeps the text at 18 pixels on every screen, because your file comes after the engine's. Use `em` sizes, or put the rule inside the right `@media` block, to keep the growth (see [Fonts](fonts.md#text-size)).

## Check other screen sizes

- **On a computer**, make the browser window narrower and wider: the layout changes as you cross each width in the table. The developer tools of Chromium-based browsers and of Firefox also have a mode that shows the page at a phone's size.
- **On a phone or tablet**, turn the device: you see the layout held upright and held sideways (with the starter game's `Orientation` setting, upright shows the rotate message).

## Related pages

- [Fonts](fonts.md#text-size): text sizes in detail.
- [Image Menus](image-menus.md): pictures that stay right on every screen.
- [Your Game's Stylesheet](stylesheet.md): where these rules go.
