---
title: Dialog
order: 7
description: Show the text players read, as narration, a character's line, an NVL page or centered text, with side images, classes, variables and text effects.
---

# Dialog

Dialog is the text your players read. Any text statement that no other action understands is shown as a line of dialog: narration, a line spoken by a character, a line on an NVL page, or centered text. Each line waits for the player to click before the story goes on.

[TOC]

![The Palacio de Bellas Artes in the afternoon with Yui standing in the middle, and her name and line at the bottom left|A character's line](../assets/script-actions/dialogs-character.webp)

## Syntax

```js
'<text>'
'<who>[:<expression>[:<classes>]] <text>'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<who>` | text | narration | The first word: a character's id, or `narrator`, `nvl` or `centered`. Any other first word is part of the text, and the line is narration. |
| `:<expression>` | text | the character's `default_expression` | Which of the character's `expressions` to show as a side image next to the text. |
| `:<classes>` | text | none | CSS classes for this line, separated by `|`, such as `y:happy:big|loud`. Leave the expression empty to give classes alone: `y::thought`. |
| `<text>` | text | (required) | What's shown. It can hold HTML, [variables](#variables-in-the-text) and [text effects](#text-effects). |

The first word is checked against your characters before anything else, so a character whose id is `narrator`, `nvl` or `centered` takes that word's place.

## Narration

A line whose first word isn't a character's id is narration: it shows without a name.

```js
'The bell rang, and nobody moved.',
```

`narrator` makes the narrator explicit, and is left out of the text. Use it when the line starts with a word that is also a character's id or a statement:

```js
'narrator y is the twenty-fifth letter of the alphabet.',
```

To give the narration a name, a color, an NVL page or side images, declare a character with the id `_narrator`. Narration then uses its properties:

```js
monogatari.characters({
  '_narrator': { name: 'Narrator', color: '#cccccc' },
});
```

## A character speaks

Start the line with the character's id. Their `name` shows above the text in their `color`:

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
    directory: 'yui',
    sprites: {
      'happy': 'happy.png',
    },
    expressions: {
      'smiling': 'smiling.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'show character y happy',
    'y Hi! My name is Yui.',
    'y:smiling It\'s nice to meet you!',
    'end',
  ],
});
```

Put `afternoon.jpg` in `assets/scenes/` and Yui's `happy.png` and `smiling.png` in `assets/characters/yui/`. The first line shows *Yui* in purple above the text. The second also shows `smiling.png` as a side image next to the text box.

What a character's declaration does for their lines:

| Property | What it does |
| --- | --- |
| `name` | The name shown above the text. It can hold variables: `'{{player.name}}'`. Without it, no name shows. |
| `color` | The name's color. Without it, the `--character-name-color` CSS variable (white). |
| `expressions` | Side images, by name: `{ 'happy': 'happy.png' }`. Files go in `assets/characters/`, inside the character's `directory` if it has one. |
| `default_expression` | The name of an expression to show when a line doesn't name one. |
| `nvl` | `true` shows every line of this character on an [NVL page](#nvl-a-page-of-text). |
| `type_animation` | `false` shows this character's lines at once instead of typing them. |

See [Characters](../guides/characters.md) for declaring characters, and [Characters](characters.md) for their sprites.

While a character speaks, their sprite on screen (if it's showing) gets the `focus` class, and the text box gets a `data-speaking` attribute with their id (and `data-expression` with the expression shown), so you can style either from `style/main.css`.

## Classes for one line

Classes after the second colon are added to the text box for that line only, and taken off at the next line:

```js
'y:happy:big|loud I passed the exam!',
'y::thought I hope nobody saw that...',
'centered::chapter-title Chapter 2',
```

Style them in `style/main.css`:

```css
text-box.thought {
  font-style: italic;
}
```

For a centered line, the classes go on the `centered-dialog` element instead.

## NVL: a page of text

`nvl` lines pile up on a page that covers the screen, instead of replacing each other. A character declared with `nvl: true` always speaks this way, with their name before their first line in a row:

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0', nvl: true },
  'm': { name: 'Mio', color: '#ff8aa8', nvl: true },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'nvl The rain had not stopped for three days.',
    'nvl Every afternoon the same grey light fell on the palace.',
    'y I keep thinking it has to stop at some point.',
    'm Maybe it never will.',
    'end',
  ],
});
```

![The palace in the afternoon behind a dark page with two lines of narration, then "Yui:" and her line, then "Mio:" and hers|NVL lines piling up on one page](../assets/script-actions/dialogs-nvl.webp)

The page keeps filling until something empties it: [Clear](clear.md) starts a new page and stays in NVL, while a line that isn't NVL, or [Show Scene](show-scene.md), goes back to the normal text box. Side images aren't shown on an NVL page.

## Centered text

`centered` shows the line in the middle of the screen, without the text box: for time skips, chapter titles and endings.

```js
'centered Three hours later.',
```

The text box hides while the line shows. The next click takes the line away, and the next line brings the text box back.

The `centered-dialog` element has the text box's colors, white text on a box of the main color, so the line reads over light and dark scenes. To change its look, give it a style of your own in `style/main.css`:

```css
centered-dialog {
  background: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  padding: 1em 2em;
}
```

![The palace at night with its lamps lit, and the words "Three hours later." in white on a dark translucent box in the middle of the screen, and no text box|A centered line, styled with the CSS above](../assets/script-actions/dialogs-centered.webp)

## Variables in the text

`{{name}}` shows a variable; `{{player.name}}` reaches into an object:

```js
'y Hi, {{player.name}}!',
```

The value is shown as text: HTML in a variable shows as written, so a name the player typed can't change the page, while HTML you write around it works (`'y Hi, <b>{{player.name}}</b>!'`). A variable that doesn't exist opens an error dialog while you develop, and the line shows it as written, `{{nobody}}`. See [Variables in statements](README.md#variables-in-statements).

A game that keeps HTML in its own variables on purpose (an icon, a colored word) can show it as HTML again, with this setting in `js/options.js`:

```js
'AllowHTMLInVariables': true,
```

It covers every place a variable shows: dialog, names, choices, messages, inputs and the credits. Don't turn it on if any variable holds what a player typed, like their name. A `_(Key)` [translation string](../guides/translating-your-game.md) is another place for a piece of HTML you reuse: translation strings keep their HTML.

## Text effects

The text is typed letter by letter. Markers in the text change the pace and the style while it's typed.

### Pacing

| Marker | What it does |
| --- | --- |
| `{pause:1000}` | Stop typing for that many milliseconds. |
| `{speed:50}` | Change the typing speed by a percentage of the speed at that point: `50` types at half speed, `200` at double speed, `0` as fast as it can. |

```js
'y Hello...{pause:1000} Are you there?',
'y {speed:50}I am... so... tired.',
```

### Styles

Wrap text in an effect with `{effect}text{/effect}`:

| Group | Effects |
| --- | --- |
| Shake | `shake`, `shake-hard`, `shake-slow`, `shake-little`, `shake-horizontal`, `shake-vertical` |
| Wave | `wave`, `wave-slow`, `wave-fast` |
| Reveal | `fade`, `fade-slow`, `blur`, `scale`, `scale-bounce`, `slide-up`, `slide-down` |
| Glitch | `glitch`, `glitch-hard`, `glitch-slow` |
| Emphasis | `bold`, `italic`, `big`, `small`, `impact` |
| Reveal style | `redacted`, `invisible-ink`, `handwriting`, `strike`, `flicker` |
| Emotion | `angry`, `scared`, `happy`, `sad`, `mysterious`, `excited`, `whisper`, `shout`, `dizzy`, `dreamy`, `robotic`, `static` |
| Color | `rainbow`, `glow` |

```js
'y I\'m {angry}so frustrated{/angry}.{pause:500} {whisper}But I\'ll be okay{/whisper}...',
```

Each letter inside an effect gets a `data-effect-<name>` attribute that the engine's CSS animates. A marker that isn't in these tables, like `{color:red}`, shows as written.

Effects show on a typed line and on a line that shows at once (the type animation is off for it, or the player clicks while it's typing and `InstantText` is `true`, as in the starter game). `{pause}`, `{speed}` and other markers that act while the line types only run when the typing reaches them: a line shown at once skips them, and with `InstantText: false` a click types the rest of the line very fast and runs them.

### HTML

The text can hold HTML:

```js
'y The <span class="highlight">important</span> thing is...',
```

## Typing settings

These settings go in `js/options.js`:

| Setting | Engine default | Starter game | What it does |
| --- | --- | --- | --- |
| `TypeAnimation` | `true` | `true` | Type text letter by letter. With `false`, every line shows at once, and the Text Speed slider is hidden from the settings screen. |
| `NarratorTypeAnimation` | `true` | `true` | Type narration. |
| `CenteredTypeAnimation` | `true` | `true` | Type centered lines. |
| `NVLTypeAnimation` | `true` | `true` | Type NVL lines. |
| `InstantText` | `false` | `true` | What a click during typing does: `true` shows the whole line at once, `false` types the rest very fast. |
| `TypingCursor` | `false` | `false` | Show a blinking cursor after the last typed letter (see [Type Writer](../components/type-writer.md#show-a-typing-cursor)). |

A character's `type_animation: false` turns typing off for their lines. The typing speed is the player's `TextSpeed` preference: about that many milliseconds per letter, `20` by default, changed with the Text Speed slider (1 to 50) on the settings screen. See [Configuration](../configuration-options/README.md).

## The dialog log

Every line shown is added to the dialog log, which players open with **Log** in the quick menu to read past lines. Going back takes lines out of it. See the [dialog log component](../components/dialog-log.md).

## How it advances

A line waits for the player. A click (or the right arrow key or space bar) while the line is still typing finishes it; the next click goes on.

## Going back

Going back lands on the line before, typed again. On an NVL page, the last line is taken off the page, and going back past a `clear` or a scene change brings the previous page back.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `A dialog is being shown while the textbox is hidden` | A line runs while the text box is hidden with [Hide Text Box](hide-textbox.md). The line goes into the hidden text box, so the player doesn't see it. | Run `'show textbox'` before the line. |

A typo in a statement, a character id or a misspelled keyword isn't reported: the line is shown as narration, starting with the misspelled word. If a line shows up with an id or a statement in front of it, check its first word.

## Related pages

- [Clear](clear.md): empty the text box or start a new NVL page.
- [Choices](choices.md): show options with a line of dialog.
- [Characters](characters.md): show a character's sprite.
- [Hide Text Box](hide-textbox.md): hide the text box.
- [Text box component](../components/text-box.md), [centered dialog component](../components/centered-dialog.md) and [type writer component](../components/type-writer.md): the elements that show the lines.
