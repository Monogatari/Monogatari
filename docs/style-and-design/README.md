---
title: Style and Design
order: 6
description: How to make a Monogatari 2 game look like your own by editing style/main.css, with nothing but a text editor and a browser.
style: styles/docs.css
---

# Style and Design

Your game is a web page, so its look comes from CSS, the language browsers use to style pages. Monogatari draws its interface (the menus, the text box, the quick menu, the screens) with its own stylesheet, and your game adds a second one, `style/main.css`, that loads after it and wins where the two disagree.

You don't need any tools for this. Everything in this section is done by editing `style/main.css` in a text editor and reloading `index.html` in a browser. That works on a computer, and on a phone or tablet with an editor that can open your game's folder, save a `.css` file and show the game. If you haven't opened your game yet, start with [Start Here](../start-here/README.md).

Monogatari 2 has no built-in themes and no dark mode: the look is the engine's stylesheet plus whatever you write in yours.

## Three ways to change the look

From the least work to the most:

1. **Set a few CSS variables.** The engine reads its main colors and a few sizes from named values. Setting them in `style/main.css` recolors the text box, the buttons, the menus and the quick menu at once. See [CSS Variables](css-variables.md).
2. **Fill in the starter rules.** The starter `style/main.css` has empty rules for the parts people change most often: the main menu, the choice buttons, the text box, the character name. See [Your Game's Stylesheet](stylesheet.md).
3. **Write your own rules.** Anything on screen can be selected and restyled with ordinary CSS, through the classes and `data-` attributes the engine puts on its elements. See [CSS Classes](classes.md) and [HTML Data Attributes](data-attributes.md).

## Try it

<div class="docs-steps">

1. Open `style/main.css` in your text editor. At the very end of the file, below everything else, add these lines and save:

   ```css
   :root {
     --main-color: rgba(92, 38, 28, 0.85);
     --screen-background-color: #f3e7d3;
   }
   ```

2. Reload the game in your browser. The main menu's background is now a warm paper color and its buttons are dark brown instead of grey.

3. Click **Start** and type a name. The text box under Yui's line is dark brown too. On a screen at least 601 pixels wide, so is the quick menu bar at the bottom (on a narrower screen the quick menu is a row of icons at the top, with no background).

</div>

<div class="docs-compare">

![The starter game's main menu: four grey buttons in the bottom right corner of a light grey page|Before](../assets/style-and-design/main-menu-before.webp)

![The same menu with dark brown buttons on a paper colored page|After setting the two variables](../assets/style-and-design/try-it-main-menu.webp)

</div>

![The starter game after Start: Yui says "Hi Sam Welcome to Monogatari!" in a dark brown text box above a dark brown quick menu|The game screen with the same two variables](../assets/style-and-design/try-it-game.webp)

If nothing changes after a reload, check the file was saved, then reload once more. A game served from a web address keeps a copy of its files, and the first reload after an edit can still show the old stylesheet: [Your Game's Stylesheet](stylesheet.md#when-a-change-doesnt-show) explains why and what to do.

## The pages in this section

<div class="docs-paths">

- **[Your Game's Stylesheet](stylesheet.md)**
  Where your CSS goes, why it wins over the engine's, what each starter rule selects, pictures in CSS, and what to check when a rule does nothing.
- **[CSS Variables](css-variables.md)**
  Every variable the engine reads, its default and what it changes, plus the ones for text effects and animations.
- **[CSS Classes](classes.md)**
  The classes the engine adds and removes while the game runs, and the ones your statements add.
- **[HTML Data Attributes](data-attributes.md)**
  The `data-` attributes that mark screens, components, sprites and buttons, and the ones the engine writes as the story moves.
- **[Kayros CSS](kayros-css.md)**
  The base stylesheet bundled with the engine: what it does to every page and the helper classes you can use.
- **[Animations](animations.md)**
  Every animation name you can write after `with`, the modifiers for speed and repetition, and writing your own.
- **[Fonts](fonts.md)**
  The default font, using a font file from your game's folder, and using a font service.
- **[Icons](icons.md)**
  The Font Awesome 7 icons the engine brings, in menus and in your own HTML, and how to color and size them.
- **[Image Menus](image-menus.md)**
  Menus with picture backgrounds and picture buttons that still work on every screen size.
- **[Responsiveness](responsiveness.md)**
  How the interface changes from phones to wide screens, the exact widths, and writing your own rules for each size.

</div>

Each built-in component also has a page in [Components](../components/README.md) with its markup and the variables that style it.
