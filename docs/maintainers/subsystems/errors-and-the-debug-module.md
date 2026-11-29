---
title: Errors and the Debug Module
order: 8
description: How v2 reports problems to the game's developer, from FancyError's catalog and dialog to the debug module the starter game loads first and the engine's console logging, with what reaches the developer and what doesn't.
style: styles/docs.css
---

# Errors and the Debug Module

This page follows a problem from the moment the engine notices it to the dialog the game's developer reads, or to the silence when nothing notices it. It covers `FancyError`, the debug module that the starter game loads before the engine, and `monogatari.debug`, the console logger. Read [Architecture](../architecture.md) first; [Debugging the Engine](../debugging-the-engine.md) is the companion page on finding bugs in the engine itself.

[TOC]

## What it's for

Monogatari's errors are written for the person making the game, not for the player. When a script names a label that doesn't exist, the engine shows a dialog with what went wrong, where (the label and the step), what the script may have meant, and how to fix it. A player of a published game should never see one.

Three pieces share the work:

- **`FancyError`** (`src/lib/FancyError.ts`) is part of the engine. It keeps a catalog of error templates by id, fills one in with the details a caller passes, and shows it as a dialog. Every subsystem reports through `FancyError.show(id, context)`.
- **The debug module** (`debug/index.js`, built to `dist/engine/debug/debug.js`) is a separate script. Loading it is what turns the dialogs on: it sets the global `MonogatariDebug`, fills the catalog with 43 templates, brings the Prism syntax highlighter for the code samples in the dialogs, and shows a dialog for script errors that happen while the page loads. The starter game loads it first; removing that line turns every dialog off.
- **`monogatari.debug`** is Artemis's `Debug` class: the console methods (`log`, `debug`, `warn`, `error`, `groupCollapsed`, `trace`…), each printing only at or above a level. The engine uses it to narrate the life cycle of every statement.

## The files

| File | What it does | Cypress specs |
| --- | --- | --- |
| `src/lib/FancyError.ts` | The `FancyError` class: `register()`, `show()`, the queue and `pop()`, `render()` of the details, the dialog's markup | `actions/functions.spec.js`, `actions/conditionals.spec.js`, `actions/reversible_functions.spec.js`, `actions/hide_character.spec.js`, `actions/show_canvas.spec.js`, `actions/show_video.spec.js`, `actions/hide_textbox.spec.js` (all check that `.fancy-error` appears; `hide_textbox.spec.js` also checks that nothing shows at level 0) |
| `debug/index.js` | The debug module's source: sets `window.MonogatariDebug`, `registerErrors()` with every template, the `error` listener for load-time errors | the same specs, since `cy.open()` loads `dist/index.html` with the module |
| `debug/vendor/prism.js` | PrismJS 1.15.0, imported by `debug/index.js`; highlights the code samples inside the dialogs | none |
| `build.ts` | `buildDebug()` bundles `debug/index.js` into `dist/engine/debug/debug.js` (IIFE, minified, linked source map) | none |
| `dist/engine/debug/debug.js` | The committed debug bundle the starter game loads | all specs |
| `dist/index.html` | Loads `engine/debug/debug.js` before `engine/core/monogatari.js` | all specs |
| `dist/js/main.js` | Calls `monogatari.debug.level(5)` before `monogatari.init()` | all specs |
| `src/monogatari.ts` | The `debug` getter (a `Proxy` over Artemis `Debug`), `_setupRegistry()` (Pandora's `Registry.onError` → `engine:component:lifecycle_error`), and the engine's own `FancyError.show()` calls | `actions/functions.spec.js` |
| `src/engine/lifecycle.ts` | Where a statement's failures go: `run()` reports a throwing function statement as `engine:run:function_error`, and lets an action's failure propagate without a dialog | `actions/functions.spec.js` |
| `src/lib/types/index.ts` | `FancyErrorProps`, `ErrorTemplate`, `ErrorContext`, `QueuedError` | none |
| `src/style/monogatari.css` | `.fancy-error` list and summary styles; the dialog itself uses the `.modal` styles | none |
| `cypress/support/commands.js` | `cy.open()` sets the level to 5 again after the page loads | all specs |

## How it works

### Loading: two scripts, one catalog

`dist/index.html` loads its scripts in the `<head>`, in this order: `engine/debug/debug.js`, `engine/core/monogatari.js`, `js/options.js`, `js/storage.js`, `js/script.js`, `js/main.js`. The order matters.

```mermaid
sequenceDiagram
  participant Page as dist/index.html
  participant Debug as debug.js
  participant Engine as monogatari.js
  participant Main as js/main.js
  Page->>Debug: load (document still loading)
  Debug->>Debug: Prism, window.MonogatariDebug
  Debug->>Page: listen for DOMContentLoaded and for error
  Page->>Engine: load: window.Monogatari, FancyError with an empty catalog
  Page->>Main: load: monogatari.debug.level(5), $_ready(init)
  Page-->>Debug: DOMContentLoaded (first listener)
  Debug->>Engine: registerErrors(window.Monogatari.FancyError): 43 templates
  Page-->>Main: DOMContentLoaded (second listener)
  Main->>Engine: monogatari.init('#monogatari')
  Engine->>Engine: _setupRegistry(): Registry.debug, Registry.onError
```

1. The debug bundle runs first. Prism defines `window.Prism`. Then `window.MonogatariDebug = { enabled: true, version: '1.0.0' }`: this object is the switch every check in the engine looks for.
2. Since the document is still loading, `waitForMonogatari()` waits for `DOMContentLoaded`. By then the engine has loaded, so it calls `registerErrors(window.Monogatari.FancyError)` at once (it would poll with `requestAnimationFrame` otherwise). The templates go into the engine's own `FancyError`, the one `src/index.ts` exports, so the engine and the module share one catalog.
3. `js/main.js` sets the level to 5 when it loads and starts `init()` from `$_ready()`, a `DOMContentLoaded` listener added after the debug module's. Listeners run in the order they were added, so the catalog is full before `init()` starts.
4. `init()` calls `_setupRegistry()`. With `MonogatariDebug` present, `Registry.debug = true` makes Pandora log every registration (`[Pandora] Registered: <alert-modal>`…). `Registry.onError()` turns any error Pandora catches in a component into `engine:component:lifecycle_error`, and logs it with `console.error`.

The debug module never runs a check on the script itself: it has no script check. Every error comes from the engine at the moment a statement runs, or from the browser.

### Showing an error: `FancyError.show()`

```mermaid
flowchart TD
  call["FancyError.show(id, context)"] --> gate{"MonogatariDebug is an object<br/>and Debug.currentLevel > 0?"}
  gate -- no --> nothing(["Nothing happens"])
  gate -- yes --> known{"id in the catalog<br/>and context not a string?"}
  known -- yes --> fill["Fill {{key}} in title, message, props<br/>add context keys that start in capitals<br/>or contain a space to the props"]
  known -- no --> legacy["Legacy call: the id is the title,<br/>the second argument the message,<br/>the third the props"]
  fill --> open{"A [data-error] dialog<br/>already visible?"}
  legacy --> open
  open -- yes --> queue["queue.unshift(error)"]
  open -- no --> modal["Prepend the dialog to body,<br/>attach the Ok handler, Prism.highlightAll()"]
  modal --> ok["Ok: remove the dialog, pop()"]
  ok --> devhost{"file://, localhost or 127.0.0.1,<br/>and Prism defined?"}
  devhost -- yes --> next["queue.pop(): show the next one"]
  devhost -- no --> stays(["The queue keeps it"])
```

In order:

1. **The gate.** `show()` does nothing unless `MonogatariDebug` is an object and `Debug.currentLevel` is above 0. Both are needed: the module alone shows nothing at level 0, which is what `hide_textbox.spec.js` checks. Artemis starts at level 0, so a game whose `main.js` doesn't call `monogatari.debug.level()` sees no dialogs even with the module loaded.
2. **The template.** `register(id, { title, message, props })` stores a template in `FancyError.registry`, a `Map`. `show()` looks the id up. When it's there and the second argument is an object, `interpolate()` replaces every `{{key}}` in the title and message with `context[key]`, and `interpolateProps()` does the same through the props, nested objects and arrays included. A placeholder whose key the context lacks stays as written. An array value becomes its `String()`, so `['Start', 'Yes']` shows as `Start,Yes`.
3. **Extra details.** Any context key that starts with a capital letter or contains a space is added to the props as it is: `run()` passes `'Error Message'`, `'File Name'` and `'Line Number'` this way when a function statement throws.
4. **The legacy call.** An id that isn't in the catalog takes the old three-argument path: `show(title, message, props)`. A catalog-style call with an unknown id therefore shows the id as the title and `[object Object]` as the message. The debug module's own `error` listener uses this path on purpose.
5. **One at a time.** If a dialog with `data-error` is visible, the new error goes to the front of `FancyError.queue`. Otherwise the dialog is prepended to `<body>` and its Ok button gets a handler that removes it and calls `pop()`, which takes the oldest queued error from the end of the queue.
6. **`pop()` is stricter than `show()`.** It only shows the next error when the page is opened from a file, `localhost` or `127.0.0.1` (`isDevEnvironment()`) and Prism is loaded. On any other host, every error after the first stays in the queue. Exercise 2 fixes this.

### The dialog

`generateModalHtml()` builds the markup: a `div.fancy-error.modal.modal--active` with a `data-error` attribute holding a random id (`Util.uuid()`), the title in an `<h2>`, the message in a `<p>`, a "Details" section from `render(props)`, a "Need More Help?" section with fixed links, and an Ok button. The title and message are escaped (`escapeHtml()`); the props are not, because templates put markup in them on purpose (`<pre><code class='language-javascript'>…</code></pre>` samples).

`render(props)` lays the props out in two passes:

| Value | First pass ("Details") | Second pass |
| --- | --- | --- |
| a string or a number | `<p><b>Key</b>: value</p>` | |
| an array | an open `<details>` with a list | |
| a `NodeList` | each element's escaped `outerHTML` in `<pre><code class='language-markup'>` | |
| an object | | a rule, an `<h3>` with the key capitalized (`Help`), then each property: a key starting with `_` prints its value as a paragraph, any other key as in the first pass |

![The dialog for a jump to a label that doesn't exist: the title and message from the template, the details filled in from the context, and the Help section from a nested object|action:jump:label_not_found, shown by the Jump action's willApply()](../../assets/maintainers/errors-label-not-found.webp)

While the dialog is open, the game can't move forward: `shouldProceed()` in `src/engine/lifecycle.ts` refuses while any `.modal` is visible ("Extra condition check failed."), and the dialog has the `modal` class. The player has to press Ok first.

### What reaches the developer

Not every failure turns into a dialog. These are the cases checked in the starter game, served, with the module loaded and the level at 5:

| What went wrong | What the developer sees | After it |
| --- | --- | --- |
| A syntax error in `js/script.js` (a missing comma) | "An Unknown Error Occurred", with the browser's message, the file and the line | None of `js/script.js` ran; after Ok, `engine:script:label_not_found` for `Start` follows |
| A function statement throws | `engine:run:function_error`, with the error's message | The game is stuck |
| `jump` to a label that doesn't exist | `action:jump:label_not_found` | The game is stuck |
| `{{name}}` that isn't in the storage | `engine:storage:variable_not_found` | The whole line shows empty |
| A component throws in `willMount()`, `render()` or `didMount()` | `engine:component:lifecycle_error`, lifecycle `connectedCallback` | The element stays without its content |
| An object statement no action takes (`{ 'Choise': { … } }`) | Nothing | The game is stuck |
| An action's `apply()` throws | Nothing on screen; `Apply Failed` with `console.debug` | The game is stuck |
| A music file that can't be fetched | Nothing on screen ([Media and Assets](media-and-assets.md), Exercise 4) | The music doesn't play |
| An error thrown after the page loaded (a timer, a click handler) | Nothing; the browser's console only | Depends on the code |
| A rejected promise nobody catches | Nothing; the console only | Depends on the code |
| A second error while a dialog is open | Queued; shown after Ok on `file://`, `localhost` or `127.0.0.1` only | |

"Stuck" means every later click is refused. `proceed()` sets the global `_engine_block` before it calls `next()`, and only `next()`'s success path clears it; when the statement's run rejects, the flag stays on and `shouldProceed()` refuses every proceed after it. A throwing function statement gets there another way: `run()` sets the deprecated `block` global while the function runs and clears it only when the function returns, so after a throw `block` stays on. [Statements and Actions](statements-and-actions.md) covers that flow. This page's concern is that two of those cases are silent: Exercise 3 makes the unknown statement visible.

`run()` treats the two kinds of failing code differently. A function statement runs inside a `try` that shows `engine:run:function_error` and returns `{ advance: false }`, so the run resolves (with `block` left on, as above). An action's `willApply()`, `apply()` and `didApply()` run inside blocks that log at the debug level and rethrow, and `next()` swallows the rejection. Throwing from `willApply()` is how an action cancels its statement (Jump does it after showing its own error), which is why `run()` itself shows nothing.

### The debug module's error listener

`debug/index.js` adds a `window` `error` listener. On each error it adds a `DOMContentLoaded` listener that shows "An Unknown Error Occurred" with the message, the file and the line, plus a fixed help text. A `DOMContentLoaded` listener added after the event has fired never runs, so only errors thrown while the page loads, such as a syntax error in `js/script.js`, become a dialog. An error during play goes to the console alone. Exercise 4 changes that.

The listener only hears `error` events. A rejected promise fires `unhandledrejection` instead, and most of the engine is `async`, so a throw inside an `async` method never reaches it.

![The dialog for a missing comma in js/script.js, shown by the debug module's error listener while the page loads|An Unknown Error Occurred: the legacy three-argument call](../../assets/maintainers/errors-unknown-error.webp)

### Console logging: `monogatari.debug`

`monogatari.debug` returns `new Proxy(Debug, { apply () { … } })`, where `Debug` is Artemis's class. An `apply` trap only catches calls to the proxy itself (`monogatari.debug()`, which throws a `TypeError` because `Debug` is a class); method calls such as `monogatari.debug.log()` go straight to `Debug`. So the check on `MonogatariDebug` inside the trap gates nothing, and the logs print with or without the debug module. The comment on the type in `src/lib/types/Monogatari.ts` ("Only active when debug mode is enabled") describes what the code meant to do.

Each method prints at or above a level of Artemis's `DebugLevel`:

| Level | Name | What prints |
| --- | --- | --- |
| 0 | `NONE` | nothing, and no dialogs |
| 1 | `ERROR` | `error()`, `assert()` |
| 2 | `WARNING` | and `warn()`, `warning()` |
| 3 | `INFO` | and `info()` |
| 4 | `DEBUG` | and `log()`, `debug()`, `table()`, `group()`, `groupCollapsed()`, `groupEnd()`, `trace()`, `time()`… |
| 5 | `ALL` | the same as 4: no method needs 5 |

The engine's calls are mostly `debug()`, `groupCollapsed()` and `groupEnd()`: every statement opens a "Run Cycle [Dialog]" group with "Action Will Apply", "Action Applying", "Action Did Apply" inside, every rollback a "Revert Cycle" group, and each `proceed()` a "shouldProceed Check" group listing `OK Dialog` or `FAIL Choice` per action and component. Chrome files `console.debug()` under the Verbose level, which its console hides by default.

Besides `monogatari.debug`, the engine writes with `console.warn()` and `console.error()` directly in about 70 places, so these print at any level: the persistent-storage permission, the first run without saved settings, the service worker on a file page, IndexedDB being unavailable, Preload and Unload problems, the audio player's worklets, and the component errors from `Registry.onError`.

### Without the debug module

Removing `<script src="./engine/debug/debug.js"></script>` from `index.html`:

- no dialog ever shows, since `MonogatariDebug` is undefined;
- the catalog stays empty and Pandora's `Registry.debug` stays off;
- the console logs still print at the level `js/main.js` sets, since `monogatari.debug` doesn't check for the module (with the starter's level 5, a short session prints over a hundred `debug` messages);
- the window `error` listener is gone, so a syntax error in `js/script.js` leaves the page without a dialog.

That is how a game ships without dialogs. To silence the console as well, lower the level in `js/main.js` (`monogatari.debug.level(0)`).

## The data

From `src/lib/types/index.ts`:

```ts
/**
 * Error properties for FancyError display
 */
export interface FancyErrorProps {
  [key: string]: unknown;
}

/**
 * Error template for registered errors
 */
export interface ErrorTemplate {
  title: string;
  message: string;
  props: FancyErrorProps;
}

/**
 * Context object for error template interpolation
 */
export interface ErrorContext {
  [key: string]: unknown;
}

/**
 * Queued error object
 */
export interface QueuedError {
  id: string;
  title: string;
  message: string;
  props: FancyErrorProps;
}
```

`QueuedError.id` is the dialog's random `data-error` value, not the catalog id. The catalog id is never shown in the dialog.

The global the debug module sets, from `debug/index.js`:

```js
window.MonogatariDebug = {
  enabled: true,
  version: '1.0.0'
};
```

Only its type matters (`typeof MonogatariDebug === 'object'`); nothing reads `enabled` or `version`.

### The catalog

Ids follow `type:identifier:error_id`, the convention in the comment on `FancyError.register()`. `debug/index.js` registers 43; the engine shows 41 of them. `action:wait:invalid_time` and `engine:screenshots:storage_incompatible` are registered and never shown.

| Id | Shown by |
| --- | --- |
| `action:canvas:invalid_mode`, `action:canvas:object_not_found` | `src/actions/Canvas.ts` |
| `action:conditional:branch_not_found`, `action:conditional:negative_value`, `action:conditional:non_integer_value` | `src/actions/Conditional.ts` |
| `action:dialog:textbox_hidden` | `src/actions/Dialog.ts` |
| `action:function:apply_error`, `action:function:revert_error` | `src/actions/Function.ts` |
| `action:hide_canvas:not_shown` | `src/actions/HideCanvas.ts` |
| `action:hide_character:character_not_found`, `action:hide_character:not_shown` | `src/actions/HideCharacter.ts` |
| `action:hide_character_layer:character_not_found`, `action:hide_character_layer:layer_not_shown` | `src/actions/HideCharacterLayer.ts` |
| `action:hide_image:not_shown` | `src/actions/HideImage.ts` |
| `action:jump:label_not_found` | `src/actions/Jump.ts` |
| `action:message:not_found` | `src/actions/Message.ts` |
| `action:notification:invalid_time`, `action:notification:not_found` | `src/actions/Notify.ts` |
| `action:show_character:character_not_found`, `action:show_character:sprite_not_found` | `src/actions/ShowCharacter.ts` |
| `action:show_character_layer:character_not_found`, `action:show_character_layer:sprite_not_found` | `src/actions/ShowCharacterLayer.ts` |
| `action:vibrate:invalid_time` | `src/actions/Vibrate.ts` |
| `action:video:invalid_mode` | `src/actions/Video.ts` |
| `action:wait:invalid_time` | nothing (see Exercise 1) |
| `component:language_selection_screen:metadata_not_found` | `src/components/language-selection-screen/index.ts` |
| `engine:component:already_registered`, `engine:component:unregister_after_setup`, `engine:component:lifecycle_error` | `src/monogatari.ts` |
| `engine:element:not_ready`, `engine:script:language_not_found` | `src/monogatari.ts` |
| `engine:lifecycle:should_proceed_error`, `engine:lifecycle:will_proceed_error`, `engine:lifecycle:should_rollback_error`, `engine:lifecycle:will_rollback_error` | `src/engine/lifecycle.ts` |
| `engine:run:function_error` | `src/engine/lifecycle.ts` |
| `engine:music:not_defined`, `engine:script:label_not_found` | `src/engine/ui.ts` |
| `engine:storage:variable_not_found`, `engine:translation:key_not_found`, `engine:translation:language_not_found` | `src/engine/i18n.ts` |
| `engine:storage:filesystem_no_bridge` | `src/engine/persistence.ts` |
| `engine:screenshots:storage_incompatible` | nothing |

[Diagnosing Errors](../../help/diagnosing-errors.md) explains each one for game developers.

## Rules and why

- **Report the developer's mistakes with `FancyError.show()`, not `throw`.** A throw inside an action ends up swallowed by `next()`; a dialog tells the developer what to fix. Throw after showing only when the statement must not go on (Jump does both).
- **Every id the engine shows has a template in `debug/index.js`.** Without one, the dialog shows the raw id and `[object Object]`. Add the template in the same change as the `show()` call, and rebuild both bundles.
- **Pass the label and the step.** Every template has `'Label': '{{label}}'` and `'Step': '{{step}}'`; they are how the developer finds the statement. Pass the statement too, wrapped in `<code class='language-javascript'>`.
- **Report from `willApply()` or `apply()`, never from a constructor.** `revert()` builds the previous statement's action with `prepareAction()` to undo it, so a constructor runs again when the player goes back. `HideCharacter`, `HideCharacterLayer`, `Notify` and `Vibrate` report from their constructors, and a rollback over `vibrate 5s` shows its dialog a second time.
- **Escape anything the player typed.** Props are inserted as HTML. Templates rely on that for code samples, so the caller escapes text that came from the player or the storage.
- **Keep the dialog for developers.** The dialogs need the debug module; a release removes its script tag. Don't make game behavior depend on whether a dialog showed.
- **The debug module is built, not edited in `dist/`.** Change `debug/index.js` and run `bun build.ts --debug`; the bundle in `dist/engine/debug/` is committed ([Building and Packaging](../building-and-packaging.md)).

## How to make the common changes

### Add an error to the catalog

1. Add the template to `registerErrors()` in `debug/index.js`, next to its subsystem's:

   ```js
   FancyError.register('action:shake:invalid_intensity', {
     title: 'The shake intensity "{{intensity}}" is not a number',
     message: 'Monogatari attempted to shake the screen but couldn\'t read the intensity given.',
     props: {
       'Intensity': '{{intensity}}',
       'Statement': '{{statement}}',
       'Label': '{{label}}',
       'Step': '{{step}}',
       'Help': {
         '_': 'Give the intensity as a whole number, for example:',
         '_1': `<pre><code class='language-javascript'>"shake 3"</code></pre>`
       }
     }
   });
   ```

2. Show it where the problem is noticed, with every placeholder in the context:

   ```ts
   import { FancyError } from './../lib/FancyError';

   override async willApply (): Promise<void> {
     if (Number.isNaN (this.intensity)) {
       FancyError.show ('action:shake:invalid_intensity', {
         intensity: this.writtenIntensity,
         statement: `<code class='language-javascript'>"${this._statement}"</code>`,
         label: this.engine.state ('label'),
         step: this.engine.state ('step')
       });
     }
   }
   ```

3. Rebuild both bundles: `bun build.ts --browser` and `bun build.ts --debug` (or `bun run build` for everything, with lint and the type check).
4. Add a Cypress test that checks `.fancy-error` appears, as `actions/conditionals.spec.js` does.
5. Add the error to [Diagnosing Errors](../../help/diagnosing-errors.md).

### Show extra details from the caller

Keys of the context that start with a capital letter or contain a space go into the details without a placeholder:

```ts
FancyError.show ('engine:run:function_error', {
  label: engine.state ('label'),
  step: engine.state ('step'),
  'Error Message': error.message
});
```

### Log something only maintainers need

Use `this.engine.debug`, at the level that fits: `debug()` for the narration of what happens, `warn()` for a recoverable problem the developer should know about. Group a multi-step operation with `groupCollapsed()` and close it with `groupEnd()` on every path, error paths included, or every later message nests inside it.

## Pitfalls and history

- **The queue only empties on a developer's machine.** `pop()` has checked for a local page since the JavaScript version of `FancyError`; in 52fcadfe it became `isDevEnvironment()` (`file:`, `localhost` or `127.0.0.1`). `show()` never had that check, so on a real host the first error shows and the rest wait in `FancyError.queue` forever (`src/lib/FancyError.ts`, `pop()`). Exercise 2.
- **The level became a gate in 88425293.** Until then, the module alone turned the dialogs on. A game whose `main.js` doesn't set a level shows nothing since.
- **Late errors are silent.** The `error` listener was added in 4fc1a5ce (2019), when the point was script typos while the page loads. It waits for `DOMContentLoaded` even when the event has passed (`debug/index.js`, the last block). Exercise 4.
- **An unknown object statement is silent and blocks the game.** `run()` throws "The action did not match any of the ones registered." without a dialog (`src/engine/lifecycle.ts`, `run()`). A misspelled `Choice` key is enough. Exercise 3.
- **A failing action is silent and blocks the game.** `run()` logs "Apply Failed" with `debug()` and rethrows; `next()` catches it and leaves `_engine_block` on (`src/engine/lifecycle.ts`, `next()`).
- **A missing variable empties the line.** `replaceVariables()` returns `''` for the whole statement after showing `engine:storage:variable_not_found` (`src/engine/i18n.ts`, with a TODO asking whether that's right).
- **Two templates say the wrong thing.** `action:function:apply_error`'s title reads "An error occurred while trying to revert a Reversible Function." although it reports `Apply` (`debug/index.js`, `registerErrors()`). And 16 statements in `src/` are wrapped in `<code class='language=javascript'>` with `=` instead of `-`, so Prism doesn't highlight them.
- **The dialog links a service that's gone.** The "Need More Help?" section in `generateModalHtml()` still lists the project's old community forum. It's in the engine's markup, so removing it means a release.
- **Errors from the mount and unmount only.** Pandora 0.5 calls `Registry.onError()` from a component's `connectedCallback()` (willMount, render, didMount) and `disconnectedCallback()`. A later render that throws, after a `setState()`, isn't caught there: it reaches the browser as an uncaught error, and no dialog shows.
- **The title and message used to be raw HTML.** 52fcadfe added `escapeHtml()` for them; the props stay raw by design.
- **"Lit is in dev mode" in the console.** Pandora 0.5 bundles Lit's development build, so every v2 game prints that warning. It isn't the engine's error and the debug module has nothing to do with it.

## Exercises

Do these in a scratch copy of the repository, not your working branch. The checks follow [How Each Part Works](README.md#doing-the-exercises): a Cypress spec in `cypress/e2e/exercises/`, or a Playwright script when Cypress can't reproduce the situation. Each change to `src/` needs `bun build.ts --browser` before the check, and each change to `debug/` needs `bun build.ts --debug`.

### Exercise 1: make Wait report a time it can't read

**What to do.** `wait 5s` waits for a click, because the `Wait` constructor turns a time that isn't a number into `null`. The catalog already has `action:wait:invalid_time`, and nothing shows it. Make `wait 5s` show it, while `wait` and `wait 500` keep working without a dialog.

**Hint.** Keep the time as written in a field and report from `willApply()`, not from the constructor: read the rule about rollback above. `Vibrate` shows the same kind of error.

**Check.** The spec below fails before your change (no `.fancy-error`) and passes after it. `cypress/e2e/actions/wait.spec.js` still passes.

<details class="docs-more">
<summary>Solution</summary>

`src/actions/Wait.ts`:

```diff
 import Action from './../lib/Action';
+import { FancyError } from './../lib/FancyError';
 import { ActionApplyResult, ActionRevertResult } from '../lib/types';

@@
   // When null, we wait for the click instead of a specific amount of time
   time: number | null = null;

+  // The time as written, kept to report it when it isn't a number
+  writtenTime: string | undefined;
+
   constructor([action, time]: string[]) {
     super();

+    this.writtenTime = time;
     this.time = !isNaN(Number(time)) ? parseInt(time) : null;
   }

+  override async willApply(): Promise<void> {
+    if (typeof this.writtenTime === 'string' && this.time === null) {
+      FancyError.show('action:wait:invalid_time', {
+        time: this.writtenTime,
+        statement: `<code class='language=javascript'>"${this._statement}"</code>`,
+        label: this.engine.state('label'),
+        step: this.engine.state('step')
+      });
+    }
+  }
+
   override async apply(): Promise<void> {
```

`cypress/e2e/exercises/wait-invalid-time.spec.js`:

```js
context ('Wait reports a time it cannot read', function () {

	beforeEach (() => {
		cy.open ();
	});

	it ('Shows action:wait:invalid_time for "wait 5s"', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'Before',
				'wait 5s',
				'After'
			]
		});

		cy.start ();
		cy.get ('text-box').contains ('Before');
		cy.proceed ();
		cy.get ('.fancy-error h2').should ('contain', 'The specified time was not an integer');
		cy.get ('.fancy-error').should ('contain', '5s');
	});

	it ('Shows nothing for "wait" and "wait 500"', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'Before',
				'wait 500',
				'Middle',
				'wait',
				'After'
			]
		});

		cy.start ();
		cy.proceed ();
		cy.wait (600);
		cy.get ('text-box').contains ('Middle');
		cy.proceed ();
		cy.get ('.fancy-error').should ('not.exist');
		cy.proceed ();
		cy.get ('text-box').contains ('After');
	});
});
```

```bash
bun build.ts --browser
bunx cypress run --browser chromium --spec 'cypress/e2e/exercises/wait-invalid-time.spec.js,cypress/e2e/actions/wait.spec.js'
```

The statement in the context keeps the `language=javascript` spelling the other actions use; fixing all 16 is a change of its own.

</details>

### Exercise 2: show queued errors on a real host

**What to do.** Show two errors at once on a page whose host isn't `localhost` or `127.0.0.1`, press Ok on the first, and see that the second never appears. Change `FancyError` so it does, without changing when errors show at all.

**Hint.** Compare the condition in `show()` with the one in `pop()`. An error only gets into the queue after passing `show()`'s check.

**Check.** Cypress always serves the game from `localhost`, so this check is a Playwright script that maps a made-up host name to your machine. Serve `dist/` (`cd dist && python3 -m http.server 8080 --bind 127.0.0.1`), then run `node check-error-queue.mjs 8080`: it prints `FAIL` before the change and `PASS` after it.

<details class="docs-more">
<summary>Solution</summary>

`src/lib/FancyError.ts`:

```diff
 	static pop (): void {
-		if (FancyError.isDevEnvironment() && typeof Prism !== 'undefined') {
-			if (FancyError.queue.length > 0) {
-				const error = FancyError.queue.pop()!;
-				$_('body').prepend(FancyError.generateModalHtml(error));
-				FancyError.attachDismissHandler(error.id);
-			}
+		// show () already decided these errors should be seen: it only queues
+		// them when the debug module is loaded and the level is above 0.
+		if (FancyError.queue.length > 0) {
+			const error = FancyError.queue.pop()!;
+			$_('body').prepend(FancyError.generateModalHtml(error));
+			FancyError.attachDismissHandler(error.id);
 		}
 	}
```

`isDevEnvironment()` has no other caller after this; remove it too, or keep it for a later use. `bunx tsc --noEmit` and `bunx eslint src/lib/FancyError.ts` pass either way.

`check-error-queue.mjs`, anywhere outside the repository (it needs `playwright-core` and a Chromium; adjust both paths to your machine):

```js
// Usage: node check-error-queue.mjs <port>
// Opens the game under a host name that isn't localhost or 127.0.0.1, the way
// players reach a published game, and checks that a queued error is shown once
// the first one is dismissed.
import { chromium } from 'playwright-core';

const PORT = process.argv[2] || '8080';
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--host-resolver-rules=MAP game.test 127.0.0.1'],
});
const page = await browser.newPage();

await page.goto(`http://game.test:${PORT}/`);
await page.waitForFunction(() => window.Monogatari && window.Monogatari.default.global('_didInit') === true);

await page.evaluate(() => {
  const { FancyError } = window.Monogatari;

  FancyError.show('engine:script:label_not_found', { startLabel: 'First', availableLabels: [] });
  FancyError.show('engine:script:label_not_found', { startLabel: 'Second', availableLabels: [] });
});

await page.click('.fancy-error button');

const titles = await page.evaluate(() => [...document.querySelectorAll('.fancy-error h2')].map((title) => title.textContent));
await browser.close();

if (titles.length === 1 && titles[0].includes('Second')) {
  console.log('PASS: the second error is shown after the first is dismissed');
  process.exit(0);
}

console.log(`FAIL: dialogs on screen after dismissing the first: ${JSON.stringify(titles)}`);
process.exit(1);
```

`--host-resolver-rules` makes Chromium send `game.test` to `127.0.0.1` while the page's `location.hostname` stays `game.test`, which is what `isDevEnvironment()` reads.

</details>

### Exercise 3: report a statement no action takes

**What to do.** Put `{ 'Choise': { 'Yes': { 'Text': 'Yes', 'Do': 'next' } } }` in a script and play up to it: nothing happens, and every click after it is refused. Make the engine show a new error, `engine:run:no_action`, naming the statement and the registered actions. Reaching the end of a label (no statement at all) must not show it.

**Hint.** Find where `run()` gives up when `prepareAction()` returns `null`. Which kinds of statement can get there, given that `Dialog` takes every string? The template goes in `debug/index.js`.

**Check.** The spec fails before the change and passes after it; `actions/choices.spec.js`, `conditionals.spec.js`, `functions.spec.js` and `reversible_functions.spec.js` still pass.

<details class="docs-more">
<summary>Solution</summary>

`src/engine/lifecycle.ts`, in `run()`:

```diff
 	if (action === null) {
+		// A string always matches (Dialog takes any), so only an object can get
+		// here with a statement. Past the end of a label, the statement is undefined.
+		if (typeof statement === 'object') {
+			FancyError.show ('engine:run:no_action', {
+				statement: `<code class='language-javascript'>${JSON.stringify (statement)}</code>`,
+				availableActions: engine.actions ().map ((registered) => registered.id).join (', '),
+				label: engine.state ('label'),
+				step: engine.state ('step')
+			});
+		}
+
 		throw new Error ('The action did not match any of the ones registered.');
 	}
```

`debug/index.js`, in `registerErrors()`, before `engine:run:function_error`:

```js
  FancyError.register('engine:run:no_action', {
    title: 'No action can run this statement',
    message: 'Monogatari reached an object statement that none of the registered actions matched, so the game stopped there.',
    props: {
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the statement for typos. An object statement starts with the name of its action, like Choice, Conditional or Notify.',
        '_1': 'Registered actions: {{availableActions}}'
      }
    }
  });
```

`cypress/e2e/exercises/unknown-statement.spec.js`:

```js
context ('A statement no action takes', function () {

	beforeEach (() => {
		cy.open ();
	});

	it ('Shows engine:run:no_action for a misspelled object statement', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'One',
				{ 'Choise': { 'Yes': { 'Text': 'Yes', 'Do': 'next' } } },
				'end'
			]
		});

		cy.start ();
		cy.get ('text-box').contains ('One');
		cy.proceed ();
		cy.get ('.fancy-error h2').should ('contain', 'No action can run this statement');
		cy.get ('.fancy-error').should ('contain', 'Choise');
	});

	it ('Shows nothing for a statement an action takes', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'One',
				{ 'Choice': { 'Yes': { 'Text': 'Yes', 'Do': 'next' } } },
				'end'
			]
		});

		cy.start ();
		cy.proceed ();
		cy.get ('choice-container').should ('exist');
		cy.get ('.fancy-error').should ('not.exist');
	});

	it ('Shows nothing past the end of a label', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'One'
			]
		});

		cy.start ();
		cy.proceed ();
		cy.get ('.fancy-error').should ('not.exist');
	});
});
```

```bash
bun build.ts --browser && bun build.ts --debug
bunx cypress run --browser chromium --spec 'cypress/e2e/exercises/unknown-statement.spec.js'
```

The game is still stuck after the dialog: the error is now visible, and the flag that blocks it is [Statements and Actions](statements-and-actions.md)' business.

</details>

### Exercise 4: show errors thrown during play

**What to do.** Throw an error from a timer after the game started: the console shows it, the screen doesn't. Change the debug module so an error thrown after the page loaded shows "An Unknown Error Occurred" as a load-time one does. A syntax error in `js/script.js` must still show its dialog.

**Hint.** Read the last block of `debug/index.js`. What does `addEventListener('DOMContentLoaded', …)` do once the event has fired? `document.readyState` tells you which case you're in.

**Check.** The spec fails before the change and passes after it. Cypress fails a test on any uncaught error, so the spec turns that off with `cy.on('uncaught:exception', () => false)`, and it builds the failing function with the game window's `Function`, so the error is thrown in the game's window and not in the spec's.

<details class="docs-more">
<summary>Solution</summary>

`debug/index.js`, the `error` listener:

```diff
   window.addEventListener('error', (event) => {
     const { message, lineno, filename } = event;

-    // Once the DOM is ready, a Fancy Error will be shown providing more information
-    window.addEventListener('DOMContentLoaded', () => {
+    const report = () => {
       // Use Monogatari's FancyError if available
       const FancyError = window.Monogatari?.FancyError;
       if (FancyError) {
         FancyError.show (
           …
         );
       }
-    });
+    };
+
+    // An error while the page loads waits for the DOM so the dialog has a
+    // body to go in. Once the page has loaded, show it right away.
+    if (document.readyState === 'loading') {
+      window.addEventListener('DOMContentLoaded', report);
+    } else {
+      report();
+    }
   });
```

`cypress/e2e/exercises/late-errors.spec.js`:

```js
context ('Errors after the page loaded', function () {

	beforeEach (() => {
		cy.open ();
	});

	it ('Shows a dialog for an error thrown while playing', function () {
		// The error is the point of this test: don't let it fail the spec.
		cy.on ('uncaught:exception', () => false);

		cy.window ().then ((win) => {
			// Built in the game's window, so the error is thrown there and
			// not in the spec's own window.
			const failLater = new win.Function (`
				setTimeout (() => {
					throw new Error ('Late failure');
				}, 0);

				return true;
			`);

			this.monogatari.setting ('TypeAnimation', false);
			this.monogatari.script ({
				'Start': [
					'One',
					failLater,
					'Two',
					'end'
				]
			});
		});

		cy.start ();
		cy.proceed ();
		cy.get ('text-box').contains ('Two');
		cy.get ('.fancy-error h2').should ('contain', 'An Unknown Error Occurred');
		cy.get ('.fancy-error').should ('contain', 'Late failure');
	});
});
```

```bash
bun build.ts --debug
bunx cypress run --browser chromium --spec 'cypress/e2e/exercises/late-errors.spec.js'
```

To check the load-time case still works, break `dist/js/script.js` with a missing comma, serve `dist/` and open it: "An Unknown Error Occurred" names the file and the line. Rejected promises still don't show: that needs an `unhandledrejection` listener, a bigger change, because some engine code leaves a refused `proceed()` unhandled (`src/actions/InputModal.ts`, `Message.ts` and `Video.ts` call it without a `catch`), and those would show as errors.

</details>

## Related pages

- [Diagnosing Errors](../../help/diagnosing-errors.md): every error as a game developer meets it, by title and id.
- [When Something Goes Wrong](../../start-here/when-something-goes-wrong.md): the error dialogs and the browser console for someone new.
- [Troubleshooting](../../help/troubleshooting.md): the problems people hit most.
- [Debugging the Engine](../debugging-the-engine.md): finding a bug in the engine, with the logs this page describes.
- [Building and Packaging](../building-and-packaging.md): how `build.ts` builds `dist/engine/debug/debug.js`.
- [Statements and Actions](statements-and-actions.md): `run()`, `next()` and the flag that leaves the game stuck.
- [Components and Screens](components-and-screens.md): Pandora's life cycle, where `engine:component:lifecycle_error` comes from.
- [Testing](../testing.md): running the Cypress specs these exercises use.
