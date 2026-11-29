---
title: The Script and Its Flow
order: 2
description: The methods that move the game forward and back, the checks that can refuse a move, auto-play, skip, distraction-free mode, starting over and random numbers.
---

# The Script and Its Flow

The engine plays a label one statement at a time. It keeps its place in two values of the [state](state-and-storage.md#state): `label`, the name of the label it is in, and `step`, the position of the statement in that label, counting from `0`. Moving forward runs the next statement; going back undoes the previous one. These are the methods that do it.

[TOC]

## Move the game forward

### `proceed()`

Advances the game to the next statement, if nothing holds it. A click on the game screen and the right arrow and space keys call it; your code can too.

```ts
proceed(options?: { userInitiated?: boolean; skip?: boolean; autoPlay?: boolean }): Promise<void>
```

| Option | Type | Default | What it says |
| :--- | :--- | :--- | :--- |
| `userInitiated` | `boolean` | `false` | The player asked for the move (a click, a key). |
| `skip` | `boolean` | `false` | Skip mode asked for it. |
| `autoPlay` | `boolean` | `false` | Auto-play asked for it. |

The options don't change what `proceed()` does; they tell the actions who is asking, and an action may answer differently. A voice line is the example: while one plays, a move with neither `userInitiated` nor `skip` is refused, so auto-play waits for the voice to end. Pass `{ userInitiated: true }` when your code moves the game because the player did something.

First, every action and component is asked whether the game may move ([the checks](#the-checks-that-hold-the-game)). If one refuses, the promise rejects with its reason and nothing moves. Otherwise the engine runs the next statement, and the promise resolves once that statement has run. A statement that goes on by itself (a scene change, a sound) runs the one after it too, until a statement waits for the player.

```js
monogatari.registerListener('next-line', {
  callback: () => {
    monogatari.proceed({ userInitiated: true }).catch((reason) => {
      console.log('The game did not advance:', reason);
    });
  },
});
```

A button with `data-action="next-line"` now advances the dialog. [`registerListener()`](screens-and-interface.md#registerlistener) explains where in the page such a button can go.

While a line of dialog is still typing, `proceed()` finishes the line instead of advancing, and rejects with `TypeWriter effect has not finished.` The next call advances. That's why the first click on a line shows all of it and the second goes on.

Wait for one call to settle before you make the next. Two calls made together both pass the checks and both advance, which can skip a statement.

### Why a move is refused

A refused `proceed()` rejects with one of these reasons. Most are `Error` objects; read the text with `String(reason)` or `reason.message`.

| Reason | What holds the game |
| :--- | :--- |
| `Extra condition check failed.` (a plain string) | One of the engine's own conditions: a dialog with the `modal` class is open (an [alert](screens-and-interface.md#alert), a [message](../script-actions/message.md), an error dialog), [distraction-free mode](#distractionfree) is on, another `proceed()` or `rollback()` is still running, or the deprecated `block` global is set. |
| `Game screen is not visible.` | The game screen is hidden: the main menu or another screen is open. |
| `TypeWriter effect has not finished.` | A line was still typing. The call finished it. |
| `Choice is waiting for input` | A [choice](../script-actions/choices.md) waits for a pick. |
| `Waiting for user input` | An [input](../script-actions/input.md) waits for an answer, or a [notification](../script-actions/notifications.md) holds the game. |
| `Message waiting for dismissal` | A [message](../script-actions/message.md) is open. |
| `Wait period has not ended` | A [`wait`](../script-actions/wait.md) statement is counting down. |
| `Video is still playing`, `Playing video must end before proceeding.` | A [video](../script-actions/show-video.md) shown as `immersive` or `modal` must end first. |
| `Canvas "name" must be removed before proceeding.` | A [canvas](../script-actions/canvas.md) shown as `immersive` or `modal` is on the screen. |
| `Contitional is still running action` | A [conditional](../script-actions/conditionals.md) is still running the statement it chose. (The spelling is the engine's.) |
| `Voice player still playing.` | A voice line plays, and the move came from neither the player nor skip mode (auto-play, or a `proceed()` called without options). |

With the debug level at 4 or 5, the console also prints which action or component refused, in the `shouldProceed Check` group.

### `next()`

Runs the next statement without asking anything.

```ts
next(): Promise<void>
```

It adds one to `step` and runs the statement there. It skips every check `proceed()` makes: called while a choice waits, it runs the statement after the choice anyway, and at the end of a label it runs a statement that doesn't exist (the console reports `The action did not match any of the ones registered.`). The engine calls it after a statement that goes on by itself. Your code should call [`proceed()`](#proceed).

### `run()`

Runs one statement now, wherever the game is.

```ts
run(statement: string | object | function, shouldAdvance?: boolean): Promise<{ advance: boolean }>
```

| Parameter | Type | Default | What it does |
| :--- | :--- | :--- | :--- |
| `statement` | `string`, `object` or `function` | | The statement, written as it would be in the script. |
| `shouldAdvance` | `boolean` | `true` | Whether to go on to the next statement of the label when the statement says it goes on by itself. Pass `false` to run it and stay where you are. |

It resolves with `{ advance }`: whether the statement goes on by itself. It rejects with `Statement was null.` for `null`, and with `The action did not match any of the ones registered.` for an object no action recognizes. A text statement always runs: one no other action recognizes is a line of dialog.

```js
monogatari.run('y I almost forgot.', false);
```

Yui says the line, and the game stays at the statement it was on. `run()` doesn't change `step` (a `jump` does, because that's what it does). The line isn't part of the label, so going back doesn't undo it: [`rollback()`](#rollback) works through the label's own statements.

The engine uses `run()` itself: the **Start** button runs the first statement of the starting label with it, and [`loadFromSlot()`](saving-and-loading.md#loadfromslot) leaves the game ready for it.

## Go back

### `rollback()`

Takes the game back one statement, if nothing holds it. The left arrow key and the quick menu's **Back** button call it.

```ts
rollback(): Promise<void>
```

It does nothing (and resolves) when:

- the `AllowRollback` setting is `false`;
- the game is at the first statement of the starting label, with nothing before it.

Otherwise every action and component is asked whether the game may go back. The promise rejects when one refuses, or with `Extra condition check failed.` when distraction-free mode is on, another `proceed()` or `rollback()` is still running, or the deprecated `block` global is set. Then the engine undoes the previous statement through its action's `revert()`. An action can ask to keep going: undoing a scene change also undoes the statement before it, and so on, until a statement that waits for the player (a line of dialog, a choice) is back on the screen.

Going back across a `jump` returns to the label the game jumped from. A plain function in the script can't be undone, so going back stops at the statement after it; [JavaScript Functions](../script-actions/javascript.md) shows how to write one that can.

### `previous()`

Undoes the previous statement without asking anything.

```ts
previous(): Promise<void>
```

Like [`next()`](#next), it skips the checks, and an action that can't be undone at that moment leaves the game where it was (with an error on the console). Your code should call [`rollback()`](#rollback).

### `revert()`

The step under `rollback()` and `previous()`: undoes one statement and fires `willRevertAction` and `didRevertAction`.

```ts
revert(statement?: any, shouldAdvance?: boolean, shouldStepBack?: boolean): Promise<{ advance: boolean; step: boolean } | void>
```

With no `statement`, it undoes the one before the current step. `shouldAdvance` (default `true`) lets it go on undoing when the action asks for it; `shouldStepBack` (default `true`) lets it move `step` back. The engine calls it; a game calls `rollback()`.

## Auto-play, skip and distraction-free

### `autoPlay()`

Turns auto-play on or off. With it on, the game advances by itself.

```ts
autoPlay(enable: boolean): void
```

With `true`, it calls `proceed({ autoPlay: true })` every few seconds: the player's `AutoPlaySpeed` preference (5 by default). A refused move is tried again at the next tick, so auto-play waits through choices and inputs until the player answers. The quick menu's **Auto** button turns it on and off, and its label changes to **Stop** while it runs. `false` stops it.

Opening any screen with [`showScreen()`](screens-and-interface.md#showscreen) (the save screen, the settings) stops auto-play too.

```js
monogatari.preference('AutoPlaySpeed', 2);
monogatari.autoPlay(true);
```

The game advances every two seconds.

### `skip()`

Turns skip mode on or off. With it on, the game advances fast.

```ts
skip(enable: boolean): void
```

With `true`, it calls `proceed({ skip: true })` every `Skip` milliseconds (the setting) while the game screen shows. With the `Skip` setting at `0` (the starter game's value), skipping is off for the game, and `skip(true)` does nothing. Skipping stops at whatever waits for the player, and opening a screen turns it off. `false` stops it.

```js
monogatari.setting('Skip', 100);
monogatari.skip(true);
```

> [!WARNING]
> In 2.8.1 the quick menu's **Skip** button and the <kbd>S</kbd> key can't turn skipping on: they always turn it off, because the engine reads "skip is off" as "skip is on". Calling `skip(true)` from your code works.

<details class="docs-more">
<summary>Make the Skip button and the S key work in 2.8.1</summary>

Replace the engine's `skip` listener once `init()` has resolved, and bind the key again. In `js/main.js`:

```js
monogatari.init('#monogatari').then(() => {
  const toggleSkip = () => {
    if (monogatari.global('playing')) {
      monogatari.skip(monogatari.globals().skip === null);
    }
  };

  monogatari.registerListener('skip', { callback: toggleSkip }, true);
  monogatari.keyboardShortcut('s', toggleSkip);
});
```

`globals().skip` holds the skip timer while skipping and `null` when it's off. With a `Skip` setting above `0`, the **Skip** button and <kbd>S</kbd> now turn skipping on and off.

</details>

### `distractionFree()`

Hides or shows the text box, so the player can look at the scene.

```ts
distractionFree(): void
```

Each call switches the mode. It works only while the game is being played. While it's on, the text box is hidden, the quick menu gets the `transparent` class, its **Hide** button reads **Show**, and `proceed()` is refused. The <kbd>H</kbd> key and the **Hide** button call it. Read whether it's on with `monogatari.global('distraction_free')`.

## The checks that hold the game

`proceed()` and `rollback()` ask every registered action and component before they move. These are the methods that ask; they are public, so your code can ask too.

| Method | What it does |
| :--- | :--- |
| `shouldProceed(options)` | Checks the engine's own conditions, then calls the static `shouldProceed()` of every action and component. Resolves if all of them agree; rejects with the first refusal (the reasons are in [Why a move is refused](#why-a-move-is-refused)). `options` is the same object `proceed()` takes. |
| `willProceed()` | Calls every action's and component's `willProceed()`, which prepares the move (a dialog clears its centered text, a voice stops). |
| `shouldRollback()` | The same check for going back. |
| `willRollback()` | Calls every action's and component's `willRollback()`. |

All four return `Promise<unknown[]>`. Asking isn't always without effect: while a line is typing, `shouldProceed()` finishes it.

```js
monogatari.shouldProceed({ userInitiated: true }).then(() => {
  console.log('The game can advance');
}).catch((reason) => {
  console.log('Held by:', String(reason));
});
```

[Extending Monogatari](../extending/README.md) shows how your own action takes part in these checks.

## Start over

### `resetGame()`

Puts the game back to how a new game starts. The `end` statement calls it before it shows the main menu.

```ts
resetGame(): Promise<unknown[]>
```

It stops auto-play and skip mode, sets `step` to `0` and `label` to the `Label` setting, empties the [history](state-and-storage.md#history), and runs every action's `reset()` and every component's `onReset()`, which clear the scene, the characters, the music and the rest. It puts the storage variables back to the values they had when the game started (what `js/storage.js` gave them).

It doesn't change which screen shows: call it from the game screen and the game screen stays, empty. The promise resolves when every action and component has reset.

> [!NOTE]
> A variable your game added to the storage while it played, one that `js/storage.js` doesn't declare, keeps its value after a reset. Declare every variable in `js/storage.js` so a new game starts it fresh.

## Random numbers

### `random()`

Returns a random whole number between `min` and `max`, both included.

```ts
random(min: number, max: number): number
```

It uses the browser's cryptographic random source when there is one. A function in the script can use it to roll a die:

```js
monogatari.storage({ roll: 0 });

monogatari.script({
  'Start': [
    function () {
      this.storage({ roll: this.random(1, 6) });
    },
    'y You rolled a {{roll}}.',
    'end',
  ],
});
```

Yui says "You rolled a 4." with a number from 1 to 6.

## Helpers for script functions

### `assertAsync()`

Runs a function and turns what it returns into a promise: the engine's way to run the functions a choice's `Condition`, an input's `Validation` or `Save` and the like give it.

```ts
assertAsync(callable: function, self?: any, args?: any[]): Promise<void>
```

| The function returns | The promise |
| :--- | :--- |
| `true` | resolves |
| `false` | rejects |
| A promise that resolves to `true`, or to anything that isn't a boolean | resolves |
| A promise that resolves to `false`, or rejects | rejects |
| An object that isn't a promise | resolves |
| `undefined`, a string, a number | rejects |

`self` is what `this` is inside the function (`null` by default) and `args` the arguments it gets. While the function runs, the deprecated `block` global is set, so the game can't advance.

### `stopTyping()`

Finishes the line a [type writer](../components/type-writer.md) is typing.

```ts
stopTyping(component: TypeWriterComponent): void
```

With the `InstantText` setting on, the whole line appears at once; off, the rest of the line types at full speed. Either way `didFinishTyping` fires once it's all there. The engine calls it when the player clicks during a line; `proceed()` does it for you.
