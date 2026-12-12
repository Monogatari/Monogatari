---
title: Script Actions
order: 3
description: Every statement you can write in a Monogatari script, how the engine runs it, and a page for each one.
---

# Script Actions

This section is the reference for everything you can write in a script: one page per kind of statement, with its syntax, every word and property it takes, how the game moves on after it, what happens when the player goes back, and what the error dialogs tell you when something is wrong. If you haven't written a script yet, start with [Start Here](../start-here/README.md). For a walk through one task, such as writing dialog or branching the story, see the [Guides](../guides/README.md).

[TOC]

## Statements and labels

Your game's story is its **script**, in `js/script.js`. A script is a set of **labels** (named lists), and each label is a list of **statements**: the steps of the story, one after the other. The game starts at the label named by the `Label` setting (`Start` in the starter game) and runs its statements in order.

```js
monogatari.script({
  'Start': [
    'show scene afternoon with fadeIn',
    'y Good morning.',
    {
      'Choice': {
        'Coffee': { 'Text': 'Get coffee', 'Do': 'jump Cafe' },
        'Class': { 'Text': 'Go to class', 'Do': 'next' },
      },
    },
    'y Let\'s go, then.',
    'end',
  ],

  'Cafe': [
    'y The usual, please.',
    'end',
  ],
});
```

A statement is one of three things:

- **text**, such as `'show scene afternoon with fadeIn'` or `'y Good morning.'`;
- **an object** with one key, such as `{ 'Choice': { … } }`;
- **a function**, which runs your own JavaScript (see [Functions](javascript.md)).

Each kind of statement is run by an **action**: the part of the engine that knows how to show a scene, a line of dialog or a choice. The pages in this section describe the 36 actions that come with Monogatari 2.10.0.

## How a statement finds its action

**Text statements.** The engine first replaces the [variables](#variables-in-statements) in the text, splits it into words at the spaces, then asks the actions, in order, whether they understand those words:

1. the actions your game registered with `monogatari.registerAction()` (see [Extending Monogatari](../extending/README.md));
2. the built-in actions;
3. [Dialog](dialogs.md), last.

The first action that understands the statement runs it. Dialog understands any text, so a statement no other action wants is shown as a line of narration: a typo like `'shw scene afternoon'` shows up on screen as text.

Statements are case-sensitive: `'Show scene afternoon'` is a line of narration too.

The first word of a dialog line is a character's id, and the other actions are asked first. A character whose id is `end`, `jump`, `clear`, `next`, `wait`, `play`, `stop`, `pause`, `gallery`, `preload`, `unload`, `vibrate` or `$` can't speak: its lines run that action instead. A character whose id is `centered`, `nvl` or `narrator` takes that word's place, so it no longer means centered text, NVL or the narrator. Pick other ids.

**Object statements** are matched by their key (`Choice`, `Conditional`, `Input`, `Function`…). An object whose key no action knows, such as `{ 'Choise': … }`, fails: see [When a statement fails](#when-a-statement-fails).

**Function statements** match no action: the engine runs the function itself.

Two statements, [Character Layers](character-layers.md), only exist while the `ExperimentalFeatures` setting is `true`. Without it, `'show character y:face happy'` is shown as narration.

## Variables in statements

Text statements can use the game's variables (kept with `monogatari.storage()`, declared in `js/storage.js`):

- `{{name}}` is replaced by the variable's value, and `{{player.name}}` reaches into an object.
- `_(Key)` is replaced by the translation of `Key` in the player's language (see [Translating your game](../guides/translating-your-game.md)).

They're replaced before the statement is matched, so a variable can name an asset, a label or a character: `'show scene {{place}}'`, `'jump Day{{day}}'`. See [Variables and storage](../guides/variables-and-storage.md) for declaring and changing variables.

A variable that doesn't exist stays in the statement as written, braces included. While you develop, an error dialog opens (*Variable "{{nobody}}" does not exist in your storage*). In a line of dialog the player sees `{{nobody}}`; in another statement, the statement usually fails on it (`'jump {{nobody}}'` looks for a label named `{{nobody}}`).

In a line of dialog, a character's name, a choice, a message or an input, a variable's value is shown as text: HTML tags in it show as written instead of styling the text. The statement's own words keep their HTML.

**What the game state records.** A statement that shows something on screen (a scene, an image, a character, a canvas, particles, a video) is recorded in the game state as you wrote it, with its `{{variables}}` still in it. Loading a save replaces them again with the values the variables have then. So `'show character y {{mood}}'` run while `mood` is `'happy'`, saved after `mood` changed to `'sad'`, comes back from the save with the `sad` sprite.

## How the game moves on

After a statement runs, the game either goes on to the next one by itself, or waits for the player. A scene change goes on by itself; a line of dialog waits for a click. Each page says which under **How it advances**.

The player moves on by clicking or tapping the game screen, or with the right arrow key or the space bar. Some statements also **hold** the game: a choice waiting for a pick, an input dialog, a modal canvas. While a statement holds the game, clicks and the advance keys do nothing.

## Going back

The player goes back with **Back** in the quick menu or the left arrow key. Going back undoes statements one by one, from the last one, each with its own undo code (the action's `revert()` method), until it reaches a statement the player stopped at: a line of dialog, a choice, an input, a message, or a Conditional. Scene changes, characters, images and music in between are undone on the way. Each page says what happens under **Going back**.

Going back doesn't undo changes to your variables. A function that changed one, or the `Save` of an input, can only be undone by your own code: see [Functions](javascript.md#undo-with-revert), the `onRevert` of a [choice option](choices.md#run-code-when-an-option-is-picked) and the `Revert` of an [input](input.md#going-back).

Some statements can't be gone back past. The player stays where they are, and the line they're on is typed again:

- a plain function statement (use a `{ 'Function': … }` statement with a `Revert` instead);
- `end`;
- a choice whose picked option has an `onChosen` but no `onRevert`;
- an input without a `Revert` function.

The `AllowRollback` setting (`true` by default) turns going back on or off; when it's `false`, the **Back** button is removed. See [Configuration](../configuration-options/README.md).

## Error dialogs and the debug module

The starter game's `index.html` loads the **debug module**, `engine/debug/debug.js`, before the engine, and `js/main.js` sets `monogatari.debug.level(5)`. With both, a statement that goes wrong opens an error dialog over the game, with a title that says what happened, the label and step of the statement, and a hint. Each page has a **What the debug module reports** table with the dialogs that statement can open.

The debug module doesn't check your script in advance: it reports a mistake when the game reaches the statement. Without `debug.js` in `index.html`, or with the debug level at `0`, no dialog opens, and the statement fails silently. More details, and what to do about each error, are in [Diagnosing errors](../help/diagnosing-errors.md); the console is covered in [When something goes wrong](../start-here/when-something-goes-wrong.md).

## When a statement fails

A statement fails when the engine can't run it: a jump to a label that doesn't exist, hiding an image that isn't shown, an object statement no action knows. The error dialog says what went wrong and names the statement's label and step. When the statement's action has no message of its own for the problem, the dialog is **A statement failed**, with the action's name and the error's message.

Once the player closes the dialog, the game waits on the failed statement:

- **The next click** goes on with the statement after it.
- **Back** goes back to the line before it, and later, going back from further on steps over the failed statement.

A label that runs out of statements (it has no `end` or `jump` at the end) shows **The label "…" ran out of statements** and stays on its last line. Back still works from there.

Fix the statement either way. Without the debug module there is no dialog: the game skips the statement, and the player never learns what was meant to happen.

> [!NOTE]
> Before 2.9.0, a statement that failed right after a click stopped the game: clicks, the advance keys and **Back** did nothing until the page was reloaded.

## Every action

### Text and dialog

| Statement | What it does | Page |
| --- | --- | --- |
| `'<text>'`, `'y <text>'`, `'nvl <text>'`, `'centered <text>'` | Narration, a character's line, an NVL page, centered text | [Dialog](dialogs.md) |
| `'clear'` | Empty the text box, or start a new NVL page | [Clear](clear.md) |
| `'show textbox'`, `'hide textbox'` | Show or hide the text box | [Show Text Box](show-textbox.md), [Hide Text Box](hide-textbox.md) |
| `'show message <name>'` | A window with longer text that the player closes | [Message](message.md) |
| `'show notification <name>'` | A notification from the operating system | [Notifications](notifications.md) |

### Story flow

| Statement | What it does | Page |
| --- | --- | --- |
| `'jump <label>'` | Continue from another label | [Jump](jump.md) |
| `'end'` | End the game and go back to the main menu | [End](end.md) |
| `{ 'Conditional': … }` | Run one of several statements, depending on a function | [Conditionals](conditionals.md) |
| `function () { … }`, `{ 'Function': … }` | Run your own JavaScript | [Functions](javascript.md) |
| `'$ <name>'` | Run a statement registered once | [Placeholder](placeholder.md) |
| `'next'` | Do nothing and go on | [Next](next.md) |
| `'wait <milliseconds>'`, `'wait'` | Pause for a time, or until a click | [Wait](wait.md) |

### Player decisions and input

| Statement | What it does | Page |
| --- | --- | --- |
| `{ 'Choice': … }` | A menu of options | [Choices](choices.md) |
| `{ 'Input': … }` | Ask the player to type or pick a value | [Input](input.md) |

### Scenes and visuals

| Statement | What it does | Page |
| --- | --- | --- |
| `'show scene <scene>'` | Change the background and clear the stage | [Show Scene](show-scene.md) |
| `'show background <background>'` | Change the background, keep everything else | [Show Background](show-background.md) |
| `'show image <image>'`, `'hide image <image>'` | Pictures on the stage | [Show Image](show-image.md), [Hide Image](hide-image.md) |
| `'show character <id> <sprite>'`, `'hide character <id>'` | Character sprites | [Characters](characters.md), [Hide Character](hide-character.md) |
| `'show character <id>:<layer> <sprite>'`, `'hide character <id>:<layer>'` | One layer of a layered sprite (experimental) | [Character Layers](character-layers.md) |
| `'show canvas <name>'`, `'hide canvas <name>'` | Drawings made with your own code | [Canvas](canvas.md), [Hide Canvas](hide-canvas.md) |
| `'show particles <name>'`, `'hide particles'` | Particle effects such as rain or snow | [Show Particles](particles.md), [Hide Particles](hide-particles.md) |
| `'show video <name>'`, `'hide video <name>'` | Videos | [Show Video](show-video.md), [Hide Video](hide-video.md) |

### Audio

| Statement | What it does | Page |
| --- | --- | --- |
| `'play music <name>'`, `'stop music'` | Background music | [Play Music](play-music.md), [Stop Music](stop-music.md) |
| `'play sound <name>'`, `'stop sound'` | Sound effects | [Play Sound](play-sound.md), [Stop Sound](stop-sound.md) |
| `'play voice <name>'`, `'stop voice'` | Voice lines | [Play Voice](play-voice.md), [Stop Voice](stop-voice.md) |
| `'pause music'` (or `sound`, `voice`) | Pause what's playing | [Pause](pause.md) |

### Rewards, assets and the device

| Statement | What it does | Page |
| --- | --- | --- |
| `'gallery unlock <image>'` | Unlock or lock gallery images | [Gallery](image-gallery.md) |
| `'preload <kind> <name>'` | Load assets ahead of time | [Preload](preload.md) |
| `'unload <kind> <name>'` | Free assets you no longer need | [Unload](unload.md) |
| `'vibrate <milliseconds>'` | Vibrate the player's device | [Vibrate](vibrate.md) |

## Writing your own

Need a statement that isn't here? Actions are classes you can write and register yourself; see [Extending Monogatari](../extending/README.md). Pick a first word that no built-in action uses.
