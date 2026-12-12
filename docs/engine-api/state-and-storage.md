---
title: State and Storage
order: 3
description: Where the engine and your game keep their data, which of it a save holds, and the methods that read and change each store.
---

# State and Storage

The engine keeps data in several stores. Two of them go into every save: the **state**, which describes what's on the screen, and the **storage**, which holds your game's variables. The others live only while the page is open. This page lists each store and the methods that read and change it.

[TOC]

## Which store to use

| Store | What it holds | In a save | Reset by a new game | Use it for |
| :--- | :--- | :--- | :--- | :--- |
| [`storage()`](#storage) | Your game's variables. | Yes | Back to the values `js/storage.js` gives | Everything your story remembers: the player's name, points, flags. |
| [`state()`](#state) | Where the game is and what's on the screen: label, step, scene, characters, music. | Yes | Yes | Reading where the game is. The actions write it. |
| [`history()`](#history) | What each action needs to undo itself. | Yes | Emptied | Nothing, unless you write an action. |
| [`global()`](#global) | Values that last while the page is open: the engine's flags and yours. | No | No | Data that must not be saved. |
| [`temp()`](#temp) | A value read once. | No | No | Handing a value from one piece of code to the next. |

The player's [preferences](setting-up.md#preferences) are apart from all of these: the engine saves them on their own, and they apply to every save.

Nothing here survives the page closing on its own: the storage and the state reach the browser's storage only inside a save. To keep data across every save (an unlocked ending, say), write it yourself with [`monogatari.Storage`](saving-and-loading.md#storage).

## The storage

### `storage()`

Reads your game's variables, or changes them.

```ts
storage(): object
storage(name: string): any
storage(object: object): void
```

| Form | What it does |
| :--- | :--- |
| `storage()` | Returns every variable. |
| `storage('player')` | Returns one variable, or `undefined`. |
| `storage({ … })` | Merges the object into the variables. Returns nothing. |

The starter game declares its variables in `js/storage.js`:

```js
monogatari.storage({
  player: {
    name: '',
  },
  points: 0,
});
```

Read and change them from a function in the script, where `this` is the engine:

```js
monogatari.script({
  'Start': [
    function() {
      this.storage({ points: this.storage('points') + 1 });
    },
    'y You have {{points}} points.',
    'end',
  ],
});
```

Yui says "You have 1 points."

How merging works:

- **Objects merge.** `storage({ player: { age: 20 } })` adds `age` and keeps `player.name`.
- **Arrays are replaced.** After `storage({ items: ['key'] })` and `storage({ items: ['map'] })`, `items` is `['map']`. To add to a list, read it first: `storage({ items: [...this.storage('items'), 'map'] })`.
- **An empty object changes nothing.** `storage({ player: {} })` keeps every key of `player`. Give `null` to clear a variable: `storage({ player: null })`.
- **`storage('name')` reads one top-level variable.** `storage('player.name')` returns `undefined`; read `storage('player').name`.

Keep the values to plain data (text, numbers, `true` and `false`, `null`, arrays and plain objects). A save writes them to the browser's storage, and some storage engines can't hold anything else.

Changing a variable isn't undone when the player goes back, unless the statement that changed it says how: [Variables and Storage](../guides/variables-and-storage.md) explains how to write a function that can be undone.

### `replaceVariables()`

Puts the values of your variables into a text, where it has `{{name}}`.

```ts
replaceVariables(text: string, options?: { escapeValues?: boolean, reportMissing?: boolean }): string
```

```js
monogatari.storage({ player: { name: 'Ana' } });
monogatari.replaceVariables('Hello, {{player.name}}.'); // 'Hello, Ana.'
```

- A dot reaches into an object: `{{player.name}}`.
- It first replaces `_(Key)` with the interface string of the player's language (see [`translate()`](translations.md#translate)).
- It runs again on the result, so a value that holds `{{…}}` is replaced too. A value that keeps adding variables (one that holds its own name, like `{ title: 'The {{title}}' }`) is read again 16 times at most; then the text is returned as it is and, with the debug module, the dialog **A variable's value keeps expanding** opens.
- A variable that doesn't exist stays in the text as written, and opens an error dialog (with the debug module): `replaceVariables('Hello, {{nobody}}.')` returns `'Hello, {{nobody}}.'`.
- `escapeValues: true` inserts each value as text, with `&`, `<`, `>` and quotes escaped, for a text you put into the page as HTML. The text around the variables is left as it is.
- `reportMissing: false` opens no dialog for a missing variable.

```js
monogatari.storage({ player: { name: '<b>Ana</b>' } });
monogatari.replaceVariables('Hi, {{player.name}}.', { escapeValues: true }); // 'Hi, &lt;b&gt;Ana&lt;/b&gt;.'
```

The engine runs every text statement through it before it reads it, which is why `{{…}}` works in dialog, in character names, in the credits, and in any statement: `'show scene {{place}}'` shows the scene the `place` variable names. It matches the statement with the values as they are, then, for a line of dialog, inserts them escaped: see [Dialogs](../script-actions/dialogs.md#variables-in-the-text). Character names, choices, messages, inputs and the dialog log escape the values too.

## The state

### `state()`

Reads where the game is and what it shows, or changes it.

```ts
state(): object
state(key: string): any
state(object: object): object
```

| Form | What it does |
| :--- | :--- |
| `state()` | Returns the whole state. |
| `state('label')` | Returns one value. |
| `state({ … })` | Merges the object into the state, fires `willUpdateState` and `didUpdateState`, and returns the whole state. |

```js
monogatari.state('label'); // 'Start'
monogatari.state('step'); // 2
```

What the state holds:

| Key | Type | What it is |
| :--- | :--- | :--- |
| `label` | `string` | The label the game is in. |
| `step` | `number` | The position of the current statement in that label, from `0`. |
| `scene` | `string` | The `show scene` statement on the screen, or `''`. |
| `background` | `string` | The `show background` statement on the screen, or `''`. |
| `characters` | `string[]` | The `show character` statements on the screen. |
| `characterLayers` | `string[]` | The statements that show character layers. |
| `images` | `string[]` | The `show image` statements on the screen. |
| `videos` | `string[]` | The `show video` statements on the screen. |
| `canvas` | `string[]` | The `show canvas` statements on the screen. |
| `particles` | `string` | The `show particles` statement, or `''`. |
| `music`, `sound`, `voice` | `{ statement, paused }[]` | What's playing: each `play` statement and whether it's paused. |
| `textboxHidden` | `boolean` | Whether a `hide textbox` statement hid the text box. |
| `answeredChoice` | `{ label, step, option }` or `null` | While the line a choice option's `Do` showed is on screen, at the choice's own step: where the choice is and the option picked. Going back from that line shows the menu again, and a save made there loads that line. |

The actions write these keys as they run and undo statements; changing them by hand doesn't change the screen, and a save or a rollback would then rebuild a screen that doesn't match. Keep your own data in the storage.

### `history()`

Reads the lists the actions keep to undo themselves.

```ts
history(): object
history(key: string): array
history(object: object): void
```

`history()` returns every list. `history('jump')` returns one, and creates it (empty) if it doesn't exist. `history({ … })` replaces the lists the object names.

The lists are `label`, `music`, `sound`, `voice`, `scene`, `background`, `sceneElements`, `sceneState`, `character`, `characterLayer`, `image`, `particle`, `video`, `canvas`, `nvl`, `clear`, `choice`, `choiceOutcome`, `jump`, `conditional`, `particleState`, `gallery` and `textbox`. `jump`, for example, holds an entry for each jump, with the label and step it left and the label it went to, so going back can return there. `choice` holds the key of each option the player picked; `choiceOutcome` holds, for every choice the game went through, its label and step and the option picked, or `null` when every option was hidden.

A save holds the history, and a new game empties it. Your game has no reason to change it; an action of your own may keep a list here (see [Extending Monogatari](../extending/README.md)).

### `object()`

Returns what a save holds of the game.

```ts
object(): { history: object; state: object; storage: object }
```

The three values are the engine's own objects, not copies: reading them is fine, changing them changes the game. [What a save holds](saving-and-loading.md#what-a-save-holds) shows where this object goes.

## Values that aren't saved

### `global()`

Reads or sets one value that lasts while the page is open. Saves don't hold it, and a new game doesn't reset it.

```ts
global(key: string): any
global(key: string, value: any): any
```

```js
monogatari.global('visits', 1);
monogatari.global('visits'); // 1
```

Setting a value returns it. A key that doesn't exist reads as `undefined`, and so does a key that holds `null`.

The engine keeps its own flags here. Reading them is safe; changing them changes how the engine behaves.

| Key | What it says |
| :--- | :--- |
| `playing` | `true` while a game is being played (after **Start** or a load, until `end`). |
| `distraction_free` | `true` while [distraction-free mode](script-and-flow.md#distractionfree) is on. |
| `finished_typing` | `true` once the current line has finished typing. |
| `on_splash_screen` | `true` while the splash screen label plays. |
| `_first_run` | `true` when the player had no saved preferences: the first time they open the game. |
| `_restoring_state` | `true` while a save loads. |
| `_didSetup`, `_didBind`, `_didInit` | `true` once each step of [`init()`](setting-up.md#init) has finished. |
| `current_auto_save_slot` | The number of the slot the next autosave writes to. |
| `storageStructure` | The storage variables as they were when the game started, as JSON text. [`resetGame()`](script-and-flow.md#resetgame) restores them from it. |
| `_engine_block` | `true` while a `proceed()` or `rollback()` runs, and while a new game's first statements run. |
| `block`, `_executing_sub_action` | Deprecated. Setting `block` still stops the game from advancing. |

The other keys (`skip`, `_auto_play_timer`, `_auto_save_interval`, `delete_slot`, `overwrite_slot`, `_log`, and the ones that start with `_choice`, `_conditional`, `_dialog`, `_input` and `_scene`) are the bookkeeping of single actions and screens.

### `globals()`

Reads every global value, or changes several.

```ts
globals(): object
globals(object: object): object
```

With an object, it merges it in. It returns every global value either way. Unlike `global()`, it shows `null` values as they are.

### `temp()`

Stores a value for one read.

```ts
temp(key: string, value: any): void
temp(key: string): any
```

With a value, it stores it. Without one, it returns the value and forgets it: a second read returns `undefined`.

```js
monogatari.temp('lastChoice', 'red');
monogatari.temp('lastChoice'); // 'red'
monogatari.temp('lastChoice'); // undefined
```

### `template()`

Stores a value under a name and reads it back.

```ts
template(key: string, value?: any): any
```

It returns the value. No part of the engine reads what you store here; it's a place of your own, like `global()`.

### `fn()`

Stores a pair of functions under a name.

```ts
fn(name: string, functions?: { apply?: function; revert?: function }): { apply: function; revert: function }
```

It returns the pair. A function you leave out of the object becomes one that returns `true`. `fn('name')` with no second argument reads the pair without changing it; when nothing is stored under that name, it returns a pair of functions that return `true` and stores nothing. No part of the engine calls these functions. For a function the script runs and can undo, use a [function statement](../script-actions/javascript.md).

```js
monogatari.fn('greet', {
  apply: () => console.log('Hello'),
});

monogatari.fn('greet').apply(); // logs Hello
```

Before 2.9.0, `fn('name')` alone replaced what was stored with two functions that return `true`.
