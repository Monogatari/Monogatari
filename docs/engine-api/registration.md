---
title: Registering Actions and Components
order: 11
description: The methods that add actions and components to the engine, take them out again, and look up what is registered.
---

# Registering Actions and Components

Everything a script can say is an **action**: `show scene`, `jump`, a line of dialog. Every element of the interface is a **component**: the text box, the main menu, the save screen. The engine comes with 36 actions and 27 components, and a game can add its own or replace the built-in ones. This page lists the methods that do it. [Extending Monogatari](../extending/README.md) shows how to write an action or a component.

[TOC]

## Actions

### `registerAction()`

Adds an action to the engine.

```ts
registerAction(action: typeof Action, naturalPosition?: boolean): void
```

| Parameter | Type | Default | What it does |
| :--- | :--- | :--- | :--- |
| `action` | `class` | | The action: a class that extends `Monogatari.Action`, with a unique `id`. |
| `naturalPosition` | `boolean` | `false` | Where the action goes in the list. `false` puts it first; `true` puts it last. |

For each statement, the engine asks the actions in order whether they recognize it, and runs the first one that does. An action registered with `false` (the default) is asked before every other, so it can even take over a statement a built-in action knows. An action registered with `true` goes after `Dialog`, which recognizes any text: it never gets a text statement, only objects.

Register actions before `init()`, at the top of `js/main.js`, so the engine runs their `setup()`, `bind()` and `init()` with the others. An action registered later still runs statements, but those three never run for it.

```js
const { Action } = Monogatari;

class Stamp extends Action {
  static id = 'Stamp';

  static matchString([word]) {
    return word === 'stamp';
  }

  async apply() {
    this.engine.storage({ stamps: (this.engine.storage('stamps') || 0) + 1 });
  }

  async didApply() {
    return { advance: true };
  }
}

monogatari.registerAction(Stamp);
```

The statement `stamp` now adds one to the `stamps` variable and goes on to the next statement.

### `unregisterAction()`

Removes an action.

```ts
unregisterAction(id: string): void
```

The `id` is matched without regard to case. Remove an action before `init()`: its statements then mean nothing to the engine (a text statement becomes a line of dialog).

### `action()`

Returns an action's class.

```ts
action(id: string): typeof Action | undefined
```

The `id` is matched without regard to case. Some actions keep their own configuration in methods of their class, which is how the starter game's `js/script.js` defines its messages and notifications:

```js
monogatari.action('message').messages({
  'Help': {
    title: 'Help',
    subtitle: 'Some useful Links',
    body: '<p>…</p>',
  },
});
```

The pages of [Script Actions](../script-actions/README.md) describe each one: `messages()` for [messages](../script-actions/message.md), `notifications()` for [notifications](../script-actions/notifications.md), `particles()` for [particles](../script-actions/particles.md), `objects()` for [canvas](../script-actions/canvas.md), `blocks()` for [preload](../script-actions/preload.md).

### `actions()`

Returns the registered actions, in the order the engine asks them.

```ts
actions(): (typeof Action)[]
```

Experimental actions are left out unless the `ExperimentalFeatures` setting is on. In 2.10.0 two of the 36 are experimental, `Show::Character::Layer` and `Hide::Character::Layer`, so the list has 34.

### `prepareAction()`

Finds the action that recognizes a statement and creates it, without running it.

```ts
prepareAction(statement: string | object, options: { cycle: 'Application' | 'Revert'; extras?: object }): Action | null
```

A text statement has its [variables](state-and-storage.md#replacevariables) replaced and is split into words first. It returns `null` when no action recognizes the statement (and for a function). `cycle` tells the action whether it will be applied or reverted. The engine calls it inside [`run()`](script-and-flow.md#run) and [`revert()`](script-and-flow.md#revert); a placeholder calls it too.

## Components

### `registerComponent()`

Adds a component to the engine, or replaces a built-in one.

```ts
registerComponent(component: typeof Component): void
```

The component is a class that extends `Monogatari.Component` (or `ShadowComponent`, `ScreenComponent`, `MenuComponent`), with its tag in its static `tag`.

- **Before `init()`**: the engine defines it with the others while `init()` runs. A component with the tag of one already registered replaces it, which is how a game replaces a built-in component with its own.
- **After `init()`**: a new tag is defined at once. A tag that's already defined can't be replaced any more: the engine opens an error dialog titled `Unable to register component "…"`.

```js
const { ScreenComponent } = Monogatari;

class HelpScreen extends ScreenComponent {
  render() {
    return `
      <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span></button>
      <h2>How to play</h2>
      <p>Click or press the right arrow to go on.</p>
    `;
  }
}

HelpScreen.tag = 'help-screen';

monogatari.registerComponent(HelpScreen);
```

The main menu's **Help** button now opens this screen instead of the built-in one.

### `unregisterComponent()`

Removes a component.

```ts
unregisterComponent(tag: string): void
```

It works only before `init()`. Afterwards the engine opens an error dialog titled `Unable to unregister component "…"` and keeps the component. Remove its element from `index.html` too: an element whose component isn't registered stays empty.

### `component()`

Returns a component's class.

```ts
component(tag: string): typeof Component | undefined
```

The tag is matched without regard to case.

### `components()`

Returns the registered components.

```ts
components(): (typeof Component)[]
```

Experimental components are left out unless the `ExperimentalFeatures` setting is on. None of the 27 built-in components is experimental in 2.10.0.
