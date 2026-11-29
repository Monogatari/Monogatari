---
title: Choices and Endings
order: 8
description: Give the player a choice, send each answer to its own label with jump, place two characters side by side, and finish each path with its own ending.
style: styles/docs.css
---

# Choices and Endings

Yui found the notebook. Now the player decides what to do with it, and each answer leads to its own ending. On this page you add a **choice**, two new **labels**, and the statements that move between them.

## How the story branches

So far the whole story is one label, `'Start'`. A choice ends that label with buttons, and each button sends the story to another label:

```mermaid
flowchart TD
    start["Start<br/>(the classroom)"] --> choice{"What should we<br/>do with it?"}
    choice -->|Read the first page| read["ReadIt<br/>(Mio finds you reading)"]
    choice -->|Find its owner| ret["ReturnIt<br/>(on the rooftop)"]
    read --> end1(["Ending 1: The Drawing"])
    ret --> end2(["Ending 2: The Rooftop"])
```

## Write the choice and the two endings

You'll need the rooftop background first. Add it to the list of backgrounds, under the classroom:

```js
// Define the backgrounds for each scene.
monogatari.assets ('scenes', {
  'classroom': 'classroom.svg',
  'rooftop': 'rooftop.svg',
});
```

Then replace the whole script with this. The beginning is the same as before, without the `'end'`; the rest is new:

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
    {
      'Choice': {
        'Dialog': 'y What should we do with it?',
        'Read': {
          'Text': 'Read the first page',
          'Do': 'jump ReadIt',
        },
        'Return': {
          'Text': 'Find its owner',
          'Do': 'jump ReturnIt',
        },
      },
    },
  ],

  'ReadIt': [
    'show character y happy',
    'y Only the first page. Nobody will know.',
    'The first page is a drawing of this classroom, with two people by the window.',
    'show character y normal at left',
    'show character m surprised at right with fadeIn',
    'm That... is my notebook.',
    'show character y sad at left',
    'y Sorry, Mio. We should have asked first.',
    'show character m happy at right',
    "m It's fine. You two are in the drawing anyway.",
    'centered Ending 1 of 2: The Drawing',
    'end',
  ],

  'ReturnIt': [
    'y It says Mio on the cover. She always goes to the rooftop after class.',
    'show scene rooftop with fadeIn',
    'show character y normal at left with fadeIn',
    'show character m normal at right with fadeIn',
    'y Mio! We found your notebook.',
    'show character m surprised at right',
    'm My notebook! I looked everywhere for it.',
    'show character m happy at right',
    'm Thank you. Do you want to see what I was drawing?',
    'centered Ending 2 of 2: The Rooftop',
    'end',
  ],
});
```

Save, reload and play. After Yui's line, two buttons appear over the classroom, and her question stays in the text box while the game waits for you.

![The classroom with Yui in the middle. Two buttons over her read "Read the first page" and "Find its owner", and the text box shows Yui asking "What should we do with it?"|The choice waits until the player picks an answer.](../assets/start-here/choice.webp)

Pick one and play it to the end, then start again from the main menu and pick the other.

<div class="docs-compare">

![The classroom with Yui on the left, looking sad, and Mio, a girl with long dark hair and a white dress, smiling on the right. Mio says "It's fine. You two are in the drawing anyway."|Ending 1, in the classroom.](../assets/start-here/ending-drawing.webp)

![The school rooftop at sunset, with a fence and the town behind it. Yui stands on the left and Mio on the right. Mio says "Thank you. Do you want to see what I was drawing?"|Ending 2, on the rooftop.](../assets/start-here/ending.webp)

</div>

## The choice, piece by piece

The choice isn't a line between quotes like the other statements. It's an **object**: a group of named parts between `{` and `}`, each part a name, a colon, and a value.

```js
{
  'Choice': {
    'Dialog': 'y What should we do with it?',
    'Read': {
      'Text': 'Read the first page',
      'Do': 'jump ReadIt',
    },
    'Return': {
      'Text': 'Find its owner',
      'Do': 'jump ReturnIt',
    },
  },
},
```

- **`'Choice'`** says what kind of statement this is.
- **`'Dialog'`** is a line of dialog the text box shows while the buttons wait. It's written like any other line: `y`, then what Yui says.
- **`'Read'` and `'Return'`** are the two options. Their names are for you, and the player never sees them; pick any, as long as they're different.
- Each option's **`'Text'`** is what its button says, and its **`'Do'`** is the statement that runs when the player picks it.

Mind the brackets and commas: every `{` has its `}`, and the whole object is followed by a comma like any statement.

## Labels, jump and end

- **`'ReadIt'` and `'ReturnIt'`** are labels, like `'Start'`. They sit next to it inside `monogatari.script ({ … })`, each followed by a comma. Their order doesn't matter.
- **`'jump ReadIt'`** moves the story to the first statement of the label `ReadIt`. Label names must match exactly, capitals included, and they can't have spaces. When a `jump` names a label that doesn't exist, a dialog says so as soon as the player picks that answer.
- **`'end'`** finishes the game and goes back to the main menu. Each ending has its own.

Two more things are new in the endings:

- **`at left` and `at right`** place a character on one side of the screen. `'show character y normal at left'` moves Yui, who was in the middle, to the left.
- **`centered`** in front of a line shows it in the middle of the screen instead of in the text box, which suits an ending's title.

> [!WARNING]
> Repeat the position every time you change a character's sprite: `'show character y sad at left'`, not `'show character y sad'`. In Monogatari v2, a `show character` without `at` puts the character back in the middle, even when she was on one side.
>
> ![The classroom with Yui in the middle, looking sad, and Mio on the right. Yui says "Sorry, Mio. We should have asked first."|Without "at left", Yui walks back to the middle when her expression changes.](../assets/start-here/position-forgotten.webp)

> [!TIP]
> When you test a branch, the **Back** button in the bar under the text box (or the <kbd>←</kbd> key) steps the story back one line at a time, even past the choice. Go back to the choice and pick the other answer, without starting over.

## Next

[Music and sound](music-and-sound.md): a bell, and a song for the afternoon.
