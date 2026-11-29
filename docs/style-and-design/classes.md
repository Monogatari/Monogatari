---
title: CSS Classes
order: 3
description: The classes Monogatari 2 adds and removes while a game runs, the classes your statements put on sprites, the text box and choices, and how to style each of them in style/main.css.
style: styles/docs.css
---

# CSS Classes

A class is a name in an element's `class` attribute, such as `class="animated left focus"`. CSS selects it with a dot: `.focus`. Monogatari adds and removes classes as the game runs, to show a screen, to mark who is speaking, or to play an animation, and your script statements can add classes of their own. Each one is something you can style in `style/main.css`.

[TOC]

## Classes the engine adds while the game runs

These come and go on their own. Style them to change how a state looks.

| Class | On | When |
| :--- | :--- | :--- |
| `active` | a screen (`[data-screen]`) | While that screen is shown. The engine hides every screen without it. |
| `focus` | a character sprite (`[data-character]`) | While that character is speaking. Every sprite loses it at the next line, and narrator and `centered` lines leave all sprites without it. The engine gives it no style of its own. |
| `animated` | every component, and every sprite, image and scene background | Always. The [animation](animations.md) classes only play on elements that have it. |
| `modal` | the dialog log, messages, alerts and the name prompt (`[data-component="text-input"]`) | Always. It makes them a box over a dimmed screen. |
| `modal--active` | the same elements, and the gallery's picture viewer | While the box is open. A `modal` without it is hidden. |
| `transparent` | the quick menu | While the player has hidden the text box with **Hide**. |
| `splash-screen` | the game screen and the quick menu | While the splash screen label plays (the label named in the `SplashScreenLabel` setting). The quick menu is hidden meanwhile. |
| `unread` | the text box | In NVL mode, while there's more text below the part you can see. The engine shades the bottom edge of the box. |
| `named`, `unnamed` | each line in an NVL text box, and each entry of the dialog log (`[data-spoke]`) | `named` for a character's line, `unnamed` for the narrator. |
| `nvl-dialog-footer` | a line in an NVL text box | On the last line a speaker said before someone else spoke. |
| `cursor` | the letter where the typing cursor is | Only when the cursor is turned on with the `TypingCursor` setting or a type writer's `showCursor` (see [CSS Variables](css-variables.md#the-typing-cursor)). |
| `forceAspectRatio` | the scene area (`[data-content="visuals"]`) or the whole game | When the `ForceAspectRatio` setting is `'Visuals'` or `'Global'` (see [Responsiveness](responsiveness.md#keep-the-scene-in-proportion)). |
| `immersive` | a video | In `fullscreen` mode, when the browser can't show the video full screen: the class makes it fill the game screen instead. |

### Dim the characters who aren't speaking

The `focus` class is a ready-made hook for a common effect. This rule darkens every sprite except the one speaking:

```css
[data-screen="game"] [data-character]:not(.focus) {
  filter: brightness(0.6);
}
```

On a narrator line no sprite has `focus`, so all of them are dimmed.

![Mio, on the left, darkened while Yui speaks; Yui's line is in italics and her small portrait shows next to it|Mio is dimmed because Yui is speaking, and Yui's line uses the whisper class from the next section.](../assets/style-and-design/focus-and-dialog-class.webp)

## Classes your statements add

### On the text box: dialog classes

A line of dialog can give the text box classes for that line only. Write them after the character and the expression, separated from them by colons, and from each other by `|`:

```js
'y:happy:whisper Can you keep a secret?',
'y::whisper|shaken I said, can you keep a secret?',
'narrator::whisper The room is quiet.',
'centered::whisper Three days later.'
```

The first part is the character, the second the expression shown next to the text (leave it empty, as in `y::whisper`, to show none), and the third the classes. On a `centered` line the classes go on the centered text (`[data-component="centered-dialog"]`) instead. The next line removes them, unless it has its own.

Then style the class in `style/main.css`:

```css
text-box.whisper [data-content="text"] {
  font-style: italic;
  opacity: 0.8;
}
```

[Dialogs](../script-actions/dialogs.md) describes the rest of the line's syntax.

### On sprites and images: positions and animations

`show character` and `show image` turn the words after `at` and `with` into classes:

```js
'show character y happy at left with fadeIn'
```

gives Yui's sprite the classes `animated left fadeIn` and the attribute `data-position="left"`. Without `at`, a sprite or an image gets `center`.

- **Positions.** The engine's stylesheet places sprites for `left`, `center` and `right`, and images for `left`, `right`, `top` and `bottom` as well. Any other word after `at` still becomes a class, so you can define your own positions:

  ```css
  [data-screen="game"] [data-sprite].quarter {
    left: 25%;
  }
  ```

  Now `'show character y happy at quarter'` puts Yui a quarter of the way across the screen, measured to the middle of the sprite.
- **Animations.** Words after `with` become classes too. Most are animation names, listed in [Animations](animations.md), but any class works: `'show character y happy with blurred'` and a `.blurred { filter: blur(3px); }` rule in your stylesheet blur Yui.

The same works with `show scene` and `show background`, whose words after `with` go on the background element (`[data-ui="background"]`), and with `show video` and `show canvas`.

### On choices

A choice can name classes for the whole set of buttons and for each button:

```js
{
  'Choice': {
    'Class': 'big-choices',
    'Dialog': 'y Want to walk home together?',
    'Yes': {
      'Text': 'Sure',
      'Class': 'choice-yes',
      'Do': 'jump Yes'
    },
    'No': {
      'Text': 'Not today',
      'Do': 'jump No'
    }
  }
}
```

`big-choices` goes on the `choice-container` element and `choice-yes` on the **Sure** button. A choice whose `Clickable` function returns `false` gets the `disabled` attribute instead, so `[data-component="choice-container"] button[disabled]` styles the choices the player can't pick yet. See [Choices](../script-actions/choices.md).

An `Input` statement takes a `Class` the same way, for the name prompt and other text fields: it goes on the `text-input` element. See [Input](../script-actions/input.md).

## Your own classes in dialog and messages

Dialog and messages are HTML, so you can wrap words in an element with a class:

```js
'm I <span class="highlight">really</span> can.'
```

```css
.highlight {
  color: #f6c879;
}
```

The text box keeps the `span` and its class while the line types. It keeps any element with text inside; an empty element, such as an icon, is dropped while the line types (see [Icons](icons.md#icons-in-dialog)). The same works in the `body` of a [message](../script-actions/message.md), which also accepts the [Kayros](kayros-css.md) helper classes.

## Helper classes

The engine's stylesheet includes Kayros CSS, which brings helper classes for layout and spacing: `horizontal`, `vertical`, `middle`, `text--center`, `padded` and others. They're listed on the [Kayros CSS](kayros-css.md) page. The engine adds a few of its own:

| Class | What it does |
| :--- | :--- |
| `block` | `display: block` |
| `wait` | The busy mouse pointer, on the element and everything inside it. |
| `background-image` | Makes a background picture cover the element, centered and not repeated. |
| `modal`, `modal--active` | A box over a dimmed screen, and showing it (see the table above). |
| `modal--transparent` | Removes the dimmed layer of a `modal`. |
| `visually-hidden` | Hides text from the screen but not from screen readers. The engine uses it for the names of the round back buttons; use it for a button of yours that only shows an icon: `<button data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden">Back</span></button>`. |

## Classes with styles the engine never adds

The engine's stylesheet has rules for three classes on the text box that nothing in the engine adds: `rtl`, `side-image--non-independent` and `side-image--unconstrained`. Add them yourself with a [dialog class](#on-the-text-box-dialog-classes), as in `'y:happy:rtl Over here.'`. [Text Box](../components/text-box.md#classes-from-your-script) shows what each one does. In a game in a language written from right to left, the text box already puts the side image, the name and the line on the right, so `rtl` changes nothing there.

The `top` class on the round back buttons of the menu screens, and `row__column--12` on the help screen, have no rule at all.

## Related pages

- [HTML Data Attributes](data-attributes.md): the attributes that sit next to these classes.
- [Animations](animations.md): every animation class.
- [Kayros CSS](kayros-css.md): the helper classes.
