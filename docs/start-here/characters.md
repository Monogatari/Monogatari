---
title: Characters and Expressions
order: 7
description: Define two characters with a name, a name color and their pictures, make one of them talk, and change her expression.
style: styles/docs.css
---

# Characters and Expressions

The classroom isn't empty after all: Yui, a classmate, is still there. On this page you define two characters, make Yui talk, and change her expression.

## Define the characters

A **character** is someone who speaks in your story. You describe each one once, in `js/script.js`, and from then on the script calls them by a short **id**.

The starter game already has one character, Yui, with the id `y`. Find this part of `js/script.js`, right above the script:

```js
// Define the Characters
monogatari.characters ({
  'y': {
    name: 'Yui',
    color: '#5bcaff'
  }
});
```

Replace it with this, which gives Yui her pictures and adds a second character, Mio:

```js
// Define the Characters
monogatari.characters ({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
    directory: 'yui',
    sprites: {
      normal: 'normal.png',
      happy: 'happy.png',
      surprised: 'surprised.png',
      sad: 'sad.png',
    },
  },
  'm': {
    name: 'Mio',
    color: '#ff8aa8',
    directory: 'mio',
    sprites: {
      normal: 'normal.png',
      happy: 'happy.png',
      surprised: 'surprised.png',
      sad: 'sad.png',
    },
  },
});
```

What each part means, for Yui:

| Part | What it does |
| :--- | :--- |
| `'y'` | Her **id**, the short name the script uses. Keep ids short, since you'll type them on every line she says. |
| `name: 'Yui'` | The name the player sees above her lines. |
| `color: '#c28cf0'` | The color of that name, as a color code like the one for the background. |
| `directory: 'yui'` | The folder her pictures are in, inside `assets/characters/`. |
| `sprites` | Her pictures, each with a name. `normal: 'normal.png'` means: the sprite called `normal` is the file `assets/characters/yui/normal.png`. |

A **sprite** is a picture of a character that stands in front of the background. A visual novel usually has several of the same character, one per expression: here, `normal`, `happy`, `surprised` and `sad`. Mio's are the same, in her own folder, `assets/characters/mio/`.

## Make Yui talk

Change the script, between `'Someone left a notebook…'` and `'end'`:

```js
monogatari.script ({
  'Start': [
    'show scene #2b2340',
    'The last bell of the day rings.',
    'show scene classroom with fadeIn',
    'Everyone hurries out, and soon the classroom is empty.',
    'Someone left a notebook on the desk by the window.',
    'show character y normal with fadeIn',
    "y Oh, you're still here too?",
    'show character y surprised',
    'y Hey, look. Someone forgot their notebook.',
    'end',
  ],
});
```

Save, reload and click through. After the narration, Yui fades in, in the middle of the screen. Her name shows above her lines in purple, and when she notices the notebook, her expression changes.

![The classroom with Yui standing in the middle, looking surprised. The text box shows her name, Yui, in purple, and the line "Hey, look. Someone forgot their notebook."|Yui, with her surprised sprite.](../assets/start-here/characters.webp)

The new statements:

- **`'show character y normal with fadeIn'`** puts the sprite `normal` of the character `y` on screen, with the same fade as the background.
- **`"y Oh, you're still here too?"`** is a line of **dialog**: a character's id, a space, then what they say. Without an id in front, the line would be narration.
- **`'show character y surprised'`** changes her sprite. She's already on screen, so the new picture replaces the old one.

> [!WARNING]
> `"y Oh, you're still here too?"` is between double quotes because the line has an apostrophe in it. Between single quotes, the apostrophe in *you're* would end the statement early, and the game wouldn't start. When a line has an apostrophe, put it between double quotes, or use a curly apostrophe, `’`, which doesn't count as a quote.

## Place characters on the left and right

A character without a position stands in the middle. To place one, add `at left` or `at right`:

```js
'show character m normal at right with fadeIn',
```

You'll use this on the next page, when Mio arrives. To take a character off the screen, use `'hide character y'`. A new background (`show scene`) clears every character from the screen too.

<details class="docs-more">
<summary>Side images: a small picture next to the text</summary>

Besides sprites, a character can have **side images**: small pictures, usually of the face, that the text box shows next to their line. They go in the character's `expressions`, and a line asks for one after a colon: `'y:happy I found it!'`. The tutorial's characters don't use them. [Characters](../guides/characters.md) explains how.

</details>

## Next

[Choices and endings](choices-and-endings.md): let the player decide what to do with the notebook.
