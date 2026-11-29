---
title: Saving and Loading
order: 3
description: How v2 sets up its storage space, writes a save slot, keeps the player's preferences, autosaves, migrates old saves and rebuilds a game from a slot, with the rules each step keeps.
style: styles/docs.css
---

# Saving and Loading

This page follows a save from the moment the player presses **Save** to the moment a slot brings the game back. It goes one level below [Architecture](../architecture.md): which function runs, in what order, what lands in the browser's storage and under which key, and what each action must do so that what it showed comes back. [State, Storage and Rollback](state-storage-and-rollback.md) describes the three stores a save is made of; read it first.

[TOC]

## What it's for

A save is a copy of the engine's three stores (`state()`, `history()` and `storage()`), plus a name, a date, an image for the thumbnail and, when `Screenshots` is on, the key of a screenshot. It goes into a **storage space**: an Artemis `Space` (or, for desktop builds, a `FileSystemStorage`) that the engine keeps in `monogatari.Storage`. The same space holds the player's preferences under the key `Settings`.

Loading does the opposite, in three moves: it resets the game, writes the saved stores back, and asks every action to draw again what the state says it was showing (its `onLoad()` hook). Then whoever started the load runs the saved statement, and the game goes on from there.

This subsystem sits between the save and load screens ([Components and Screens](components-and-screens.md)) and the stores ([State, Storage and Rollback](state-storage-and-rollback.md)). Every action that shows something takes part in it, through `reset()` and `onLoad()` ([Statements and Actions](statements-and-actions.md)).

## The files

| File | What it does | Cypress specs |
| --- | --- | --- |
| `src/engine/persistence.ts` | `gameObject()`, `saveTo()`, `resetGame()`, `upgrade()`, `setupStorage()`, `loadFromSlot()` (with the v1 save format conversion) | `components/save-screen.spec.js`, `components/load-screen.spec.js`, `components/save-screen-screenshots.spec.js` |
| `src/migrations/index.ts` | `migrate()`: runs every engine migration, in order, on every save that is loaded | none directly; the load tests in the action specs load saves through it |
| `src/migrations/20200310-add-pause-state-to-media-state.ts` | Turns media state entries saved as strings into `{ statement, paused }` | none |
| `src/migrations/20211223-add-previous-statement-to-show-history.ts` | Turns character history entries saved as strings into `{ statement, previous }` | none |
| `src/monogatari.ts` | The `Storage` property, the three screenshot callbacks, `preference()`/`preferences()` (they write `Settings`), `setup()` (reads `Settings`, records `storageStructure`), `init()` (sets up storage when nothing did, starts the autosave timer), `onLoad()` (runs every action's `onLoad()` by `loadingOrder`), and the public wrappers of the functions in `persistence.ts` | `main_menu_after_load.spec.js` |
| `src/engine/ui.ts` | `showScreen()` takes the screenshot when the save screen opens; `captureGameScreenshot()` | `components/save-screen-screenshots.spec.js` |
| `src/engine/assets.ts` | `screenshotSpace()`: the IndexedDB space the default screenshot callbacks use | `components/save-screen-screenshots.spec.js` |
| `src/lib/FileSystemStorage.ts` | A storage space that sends every operation to a desktop host and waits for its answer | none |
| `src/lib/DesktopBridge.ts` | `getDesktopBridge()`: `window.electron`, else `window.electrobun`, else `null` | none |
| `src/components/save-screen/index.ts` | The name field, the `save` listener | `components/save-screen.spec.js` |
| `src/components/load-screen/index.ts` | A slot container for saves, and one for autosaves when `AutoSave` is on | `components/load-screen.spec.js` |
| `src/components/slot-container/index.ts` | Lists the slots of one label; loads a slot, or asks to overwrite it; follows the space's create, update and delete callbacks | `components/save-screen.spec.js`, `components/load-screen.spec.js` |
| `src/components/save-slot/index.ts` | One slot: reads it, shows its thumbnail, name and date; the delete button and the `delete-slot` listener | `components/save-screen.spec.js`, `components/load-screen.spec.js`, `components/save-screen-screenshots.spec.js` |
| `src/actions/Scene.ts`, `ShowBackground.ts`, `ShowImage.ts`, `ShowCharacter.ts`, `ShowCharacterLayer.ts`, `Play.ts`, `Video.ts`, `Canvas.ts`, `Particles.ts`, `HideTextBox.ts` | The actions with an `onLoad()`: each one replays the statements its state key recorded | the "after load" tests in `actions/show_scene.spec.js`, `show_image.spec.js`, `show_character.spec.js`, `play.spec.js`, `pause.spec.js`, `show_video.spec.js`, `show_canvas.spec.js`, `dialog.spec.js`, `conditionals.spec.js` |
| `src/lib/types/index.ts`, `src/lib/types/Monogatari.ts` | `SaveGameData`, `LegacySaveData`, `SaveSlot`, `StorageInterface` | none |
| `cypress/support/commands.js` | `cy.save(slot)` (`saveTo('SaveLabel', slot)`), `cy.load(slot)` (`loadFromSlot('Save_' + slot)`, then run the statement), `cy.clearStorage()` | all of the above |

## How it works

### Setting up the storage space

`monogatari.Storage` starts as `new Space()`: a LocalStorage space with no name. `setupStorage()` in `persistence.ts` replaces it with the one the settings describe. It runs once, from whichever of these comes first:

- `preferences(object)`, when the space has no name yet. The starter's `js/options.js` calls `monogatari.preferences({...})` right after `monogatari.settings({...})`, so in a game made from the starter, storage is set up **inside `options.js`**, before `storage.js`, `script.js` and `main.js` run.
- `init()`, when the space still has no name.

`setupStorage()` reads three settings at that moment and never again: `Name` (made into a slug with Artemis `Text.friendly()`, so `My Visual Novel` becomes `my-visual-novel`), `Version`, and `Storage` (`Adapter`, `Store`, `Endpoint`). Then it:

1. picks the adapter from `Storage.Adapter`;
2. asks the browser to keep the data (`navigator.storage.persist()`), except in desktop apps and Cordova, and logs a warning when the browser says no;
3. builds the space: `new Space(adapter, { name, version, store, endpoint, props })`, unless the adapter was `FileSystem` and a desktop bridge exists;
4. hands every upgrade registered with `monogatari.upgrade()` to the space (see [Migrating saves](#migrating-saves)).

Where the data ends up depends on the adapter. The keys below are the ones the starter game produces with `Name: 'My Visual Novel'`, `Version: '0.1.0'` and `Store: 'GameData'`:

| `Storage.Adapter` | Where | What a key looks like | When `Version` changes |
| --- | --- | --- | --- |
| `LocalStorage` (the engine's default) | `window.localStorage` | `my-visual-novel::GameData::0.1.0_Save_1795891427822` | On the first read, every key of the older version is copied to the new prefix and the old one removed; upgrades run after the copy |
| `SessionStorage` | `window.sessionStorage` | The same as LocalStorage | Nothing is copied; `upgrade()` logs a warning and does nothing |
| `IndexedDB` (what `dist/js/options.js` sets) | A database named `my-visual-novel`, opened at version `100000000` (`0.1.0` as a number), object store `GameData` with `keyPath: 'id'` | A record `{ ...value, id: 'Save_1795891428792' }` | The same database is opened at the higher version; the records stay. Upgrades hang (see [Pitfalls](#pitfalls-and-history)) |
| `RemoteStorage` | An HTTP API at `<Endpoint>/<Store>/` | `POST`/`PUT`/`GET`/`DELETE <Endpoint>/GameData/Save_1` | The client can't upgrade; `upgrade()` rejects |
| `FileSystem` | A desktop host, through `window.electron` or `window.electrobun` | Whatever the host does with `monogatari:storage-set { key, value, requestId }` | Upgrades are stored and never run |
| Anything else | IndexedDB | As IndexedDB, without the `id` key path | As IndexedDB |

The adapters come from Artemis 0.6 (`node_modules/@aegis-framework/artemis`, its `Space` and `SpaceAdapter/*`). The version number is `versionToNumber()` from Artemis: the first three parts of the version times 10¹², 10⁸ and 10⁴. A LocalStorage key prefix is `<name>::<store>::<version>_` when all three are set.

`FileSystem` wraps the bridge in a `FileSystemStorage`. Every operation sends a message on a `monogatari:storage-*` channel (`get`, `set`, `update`, `remove`, `get-all`, `keys`, `contains`, `clear`) with a `requestId`, and waits for a `monogatari:storage-response` carrying the same `requestId` and either `data` or `error`. With no bridge, the engine calls `FancyError.show('engine:storage:filesystem_no_bridge')` and falls back to IndexedDB. In a game made from the starter the player sees no dialog: storage is set up in `options.js`, and the debug level stays at `0` until `main.js` raises it, so `FancyError.show()` does nothing ([Errors and the Debug Module](errors-and-the-debug-module.md)).

### The player's preferences: the `Settings` key

Preferences (language, volumes, text speed, auto-play speed) are not part of any save. They live under their own key, `Settings`, in the same space:

- `setup()` reads `Storage.get('Settings')` before it registers any component, and merges what it finds into the defaults. When the key is missing (the first time the game opens), it sets the global `_first_run` and writes the defaults. A multi-language game with the language selection screen waits instead, and writes `Settings` once the player picks a language (the `didLocalize` listener in `init()`).
- `preference(key, value)` changes one preference and calls `Storage.update('Settings', preferences)` right away. The settings screen changes preferences through it.
- `preferences(object, true)` merges and writes; `preferences(object)` without `true` only merges.

`setup()` also records `storageStructure`: `JSON.stringify(monogatari.storage())` at that moment, which is the storage `js/storage.js` declared. `resetGame()` uses it to start a new game.

### Saving: `saveTo()`

`saveTo(prefix = 'SaveLabel', id = null, name = null)` builds one slot and writes it:

1. It returns `undefined` and writes nothing unless the global `playing` is `true`.
2. It takes the date with Luxon (`DateTime.now().toISO()`, with the time zone offset) and a timestamp in milliseconds.
3. `gameObject()` collects `{ history, state, storage }`: the engine's live objects, which the adapter serializes when it writes.
4. An empty `name` becomes the date.
5. The thumbnail `image` is the third word of `state.background` (`show background forest with fadeIn` gives `forest`), or of `state.scene` when there is no background.
6. The key is `` `${setting(prefix)}_${id || timestamp}` ``. `prefix` is the **name of a setting** (`'SaveLabel'` or `'AutoSaveLabel'`), not the label itself: `saveTo('Save')` throws "Tried to access non existent setting".
7. When `Screenshots` is on, it takes the screenshot `showScreen('save')` captured before it hid the game screen (`_pendingScreenshot`), or captures the game screen now (an autosave, or a call from code while the game screen shows). It passes the JPEG `Blob` to `onSaveScreenshot(slotKey, blob)` and records the key it returns. A failure is a debug warning; the slot is written without a screenshot.
8. It writes the slot with `Storage.set(key, data)` and returns what the space returns, `{ key, value }`.

The default `onSaveScreenshot` stores the blob in a second space: an IndexedDB database named `<name>_Screenshots`, store `screenshots`, under the key `<slot key>__screenshot`. This database exists whatever the main adapter is. `onLoadScreenshot(key)` turns the blob back into a data URL for the slot's thumbnail, and `onDeleteScreenshot(key)` removes it when the slot is deleted.

Four things call `saveTo()`:

| Caller | Call | Key |
| --- | --- | --- |
| The **Save** button (the `save` listener in `save-screen`) | `saveTo('SaveLabel', null, name)`, only when the name field isn't empty | `Save_<timestamp>` |
| Overwriting a slot (the `overwrite-slot` listener in `slot-container`) | `saveTo('SaveLabel', overwrite_slot, name)` | The same `Save_<id>` |
| The autosave timer | `saveTo('AutoSaveLabel', id)` | `AutoSave_1` to `AutoSave_<Slots>` |
| Game code, and `cy.save(n)` in the specs | `saveTo('SaveLabel', n)` | `Save_<n>` |

`saveTo()` calls no hook. `Action.onSave()` and `Component.onSave()` exist in the base classes and their types, but nothing in the engine calls them.

```mermaid
sequenceDiagram
  participant Player
  participant UI as showScreen()
  participant Screen as save-screen
  participant Save as saveTo()
  participant Shot as onSaveScreenshot()
  participant Space as Storage (Space)
  participant List as slot-container
  Player->>UI: Save button in the quick menu
  UI->>UI: captureGameScreenshot() while the game screen shows
  UI->>Screen: open: true
  Player->>Screen: types a name, presses Save
  Screen->>Save: saveTo('SaveLabel', null, name)
  Save->>Save: playing? gameObject(), image, key Save_timestamp
  Save->>Shot: onSaveScreenshot(key, blob)
  Shot-->>Save: 'Save_timestamp__screenshot'
  Save->>Space: set(key, { name, date, image, game, screenshot })
  Space-->>List: onCreate(key, value)
  List->>List: add the key, render a save-slot for it
```

### Autosave

`init()` starts the autosave timer when `AutoSave` is a number other than `0`: a `setInterval` of `AutoSave × 60000` milliseconds, kept in the global `_auto_save_interval`. Each tick saves to `AutoSave_<current_auto_save_slot>` and moves the counter on, from `1` to `Slots` and back to `1`. `Slots` limits only these: manual saves have no limit.

The tick runs from the moment `init()` finishes, on the main menu too. `saveTo()` writes nothing while the game isn't playing, but the counter moves on anyway. The counter starts at `1` on every page load, so the first autosave after a reload overwrites `AutoSave_1`, whichever slot is oldest.

When `AutoSave` is `0`, `init()` hides `[data-screen="load"] [data-ui="autoSaveSlots"]`, and `load-screen` doesn't render the autosave container at all.

### The slot screens

`slot-container` has two props, `label` (`Save` or `AutoSave`, from the settings) and `type` (`save` or `load`):

- `willMount()` goes through every key of the space (`Storage.each()`), keeps the ones that start with `<label>_`, don't contain `__screenshot` and hold an object, and sorts them by the number after the label. Manual slots are numbered by timestamp, so they appear oldest first.
- `didMount()` follows the space: `onCreate` adds a key (through a `Set`, so overwriting a slot doesn't add a second one), `onUpdate` passes the new value to the slot, `onDelete` removes it. Artemis calls `onCreate` for every `set()`, an overwrite included.
- In a `load` container, a click on a slot (outside its delete button) runs `loadFromSlot(slot)` and then `run(label()[state('step')])`. In a `save` container, a click asks to overwrite (the `slot-overwrite` alert, with an editable name).

`save-slot` reads its slot in `willMount()`. It turns a v1 slot's `Name`, `Date` and `Engine.Scene` into the current fields, and asks `onLoadScreenshot()` for the screenshot. Its thumbnail is the screenshot when there is one; otherwise the scene asset named by `image`; otherwise the background or scene statement of the saved state, used as a CSS background (that's how `show scene #335577` gives a colored thumbnail). The delete button stores the key in the global `delete_slot` and asks to confirm; the `delete-slot` listener deletes the screenshot, then the slot.

### Loading: `loadFromSlot()`

`loadFromSlot(slot)` takes the full key (`'Save_1'`, not `1`) and returns a promise that resolves once the game screen shows. It does **not** run the saved statement: its callers do.

```mermaid
flowchart TD
  click(["Click on a slot in the load screen"]) --> start["loadFromSlot('Save_1'): cursor 'wait', playing = true, event willLoadGame"]
  start --> reset["resetGame(): auto-play and skip off, storage merged with storageStructure,<br/>step 0, every history emptied, every action's reset(), every component's onReset()"]
  reset --> hide["hideScreens()"]
  hide --> get["Storage.get('Save_1')"]
  get -- "missing key: rejects" --> broken(["The game is already reset: no screen shows,<br/>the cursor stays 'wait'"])
  get --> format{"data.Engine?"}
  format -- "yes: a v1 save" --> legacy["Convert Engine.* and Show into state and history"]
  format -- "no" --> migrate["migrate(data.game), then state(), history(), storage()"]
  legacy --> clamp
  migrate --> clamp["Step past the end of the label? Use its last statement"]
  clamp --> onload["engine.onLoad(): _restoring_state = true,<br/>actions by loadingOrder, components' onLoad()"]
  onload --> show["showScreen('game'), cursor 'auto', event didLoadGame"]
  show --> runit(["The caller runs label()[state('step')]"])
```

In order:

1. **Reset.** `resetGame()` turns auto-play off (and skip, when `Skip` is above `0`), merges `storageStructure` into the storage, sets `step` to `0` and `label` to the `Label` setting, clears the deprecated `block` global, empties every history array, and calls every action's static `reset()` and every component's `onReset()`. The state keys of actions are not touched here: each action's `reset()` puts its own key back to empty (`ShowImage.reset()` removes the images and sets `images: []`).
2. **Read.** `Storage.get(slot)`.
3. **Convert or migrate.** A save with an `Engine` property comes from v1.4.1 or earlier: its `Engine.Step`, `Label`, `Scene`, `Song`, `Sound`, `Particles`, the `Show` list and the `*History` arrays become the current state and history, with `img/` paths turned into `assets/`. Any other save goes through `migrate(data.game)`, and its `state`, `history` and `storage` are written back with `state()`, `history()` and `storage()`. `state()` and `storage()` merge deeply (arrays are replaced, objects merged); `history()` replaces each history array.
4. **Clamp the step.** When the saved step is past the end of the label (the script got shorter since the save was made), the step becomes the label's last statement.
5. **Redraw.** `engine.onLoad()` sets the global `_restoring_state`, groups the actions by `loadingOrder`, and runs the groups one after another; inside a group, the `onLoad()` hooks run at the same time. The components' `onLoad()` hooks run alongside the action groups. `Scene` has `loadingOrder = -2`, so the scene is drawn before anything is placed on it; `ShowCharacterLayer` has `1`, so the characters exist before their layers are added; the others have `0`.
6. **Show.** `showScreen('game')`, the cursor goes back to `auto`, and `didLoadGame` fires.
7. **Run.** The caller runs the statement at the saved step. In a browser, the events come in this order: `willLoadGame`, `didLoadGame`, then `willRunAction` and `didRunAction` for the saved statement.

The saved step is the statement the game was waiting on when the slot was written, usually a line of dialog or a choice. Running it again shows that line, so the player sees what they saw when they saved.

What an action does in `onLoad()` follows one pattern: read the statements its state key recorded, build each with `prepareAction()`, and run `willApply()`, `apply()` and `didApply({ updateHistory: false, updateState: false })`. The two `false` flags stop the replay from recording the statement a second time.

| Action | State key it replays | `loadingOrder` |
| --- | --- | --- |
| `Scene` | `scene` (and it rebuilds `sceneState` from `sceneElements` when the two histories differ in length) | `-2` |
| `ShowBackground` | `background` | `0` |
| `ShowCharacter` | `characters` | `0` |
| `ShowImage` | `images` | `0` |
| `Play` | `music`, `sound`, `voice` (and pauses the entries saved with `paused: true`) | `0` |
| `Video` | `videos` | `0` |
| `Canvas` | `canvas` | `0` |
| `Particles` | `particles` | `0` |
| `HideTextBox` | `textboxHidden` (hides the text box when it is `true`) | `0` |
| `ShowCharacterLayer` | `characterLayers` | `1` |

### Migrating saves

Two mechanisms change saved data, for two different owners.

**Engine migrations** (`src/migrations/`) fix saves written by older engine versions. `migrate()` passes the `game` object of every loaded save (v2 format) through each function in the `migrations` array, in order, and the load uses what comes out. They run on every load of every save, so each one must leave alone a save that is already in the new shape. The two that exist turn strings into objects and pass objects through.

**Game upgrades** (`monogatari.upgrade(oldVersion, newVersion, { storage, replaceStorage })`) change a game's saved data when the game's `Version` changes. `upgrade()` only records the callbacks in `_upgrade['<old>::<new>']`. `setupStorage()` then registers, for each one, a space upgrade that:

1. reads every key of the space with `getAll()` (the saves and `Settings`),
2. calls `storage(oldData)` and takes the object it returns,
3. with `replaceStorage: true`, removes every key that object doesn't have,
4. writes every key of that object with `set()`.

The space runs it while it opens, when it finds data from the older version. With LocalStorage that is the first read after the `Version` change, after the keys have been copied to the new prefix.

## The data

A save slot, as `saveTo()` writes it (the object has no declared type; `SaveSlotData` in `save-slot` reads the same fields). This one comes from the starter game with LocalStorage, on the second line of a label:

```json
{
  "name": "Probe slot",
  "date": "2026-11-28T12:43:47.822-06:00",
  "image": "#335577",
  "game": {
    "history": { "label": [], "music": [], "scene": ["show scene #335577 with fadeIn"], "background": ["show background #335577 with fadeIn"], "sceneElements": [[]], "sceneState": [{ "characters": [], "images": [], "textBoxMode": "adv" }], "character": [], "jump": [], "…": [] },
    "state": { "step": 1, "label": "Start", "scene": "show scene #335577 with fadeIn", "background": "show background #335577 with fadeIn", "images": [], "music": [], "textboxHidden": false, "…": "…" },
    "storage": { "player": { "name": "" } }
  },
  "screenshot": "Save_1795891427822__screenshot"
}
```

With IndexedDB the record also carries `"id": "Save_1795891427822"`, its key path.

The `game` part, from `src/lib/types/index.ts`:

```ts
export interface SaveGameData {
  state: Record<string, unknown>;
  history: Record<string, unknown[]>;
  storage: Record<string, unknown>;
}
```

A v1.4.1 save, as `loadFromSlot()` reads it (from `LegacySaveData`, the nested part):

```ts
export interface LegacySaveData {
  Engine?: {
    Step: number;
    Label: string;
    Scene: string;
    Song?: string;
    Sound?: string;
    Particles?: string;
    MusicHistory: string[];
    SoundHistory: string[];
    ImageHistory: string[];
    CharacterHistory: string[];
    SceneHistory: string[];
    SceneElementsHistory: string[][];
    ParticlesHistory: string[];
  };
  Show?: string;
  Storage?: Record<string, unknown>;
  game?: SaveGameData;
}
```

What every storage space offers the engine, from `src/lib/types/Monogatari.ts` (Artemis `Space` and `FileSystemStorage` both satisfy it):

```ts
export interface StorageInterface {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<unknown>;
  update(key: string, value: unknown): Promise<unknown>;
  remove(key: string): Promise<void>;
  getAll(): Promise<Record<string, unknown>>;
  each(callback: (key: string, value: unknown) => unknown): Promise<unknown[]>;
  clear(): Promise<void>;
  key(index: number, full?: boolean): Promise<string>;
  keys(full?: boolean): Promise<string[]>;
  contains(key: string): Promise<void>;
  open(): Promise<unknown>;
  configuration(object?: Record<string, unknown> | null): Record<string, unknown> | undefined;
  rename(name: string): Promise<void>;
  upgrade(oldVersion: string, newVersion: string, callback: (...args: unknown[]) => Promise<void>): Promise<unknown>;
  onCreate(callback: (key: string, value: unknown) => void): void;
  onUpdate(callback: (key: string, value: unknown) => void): void;
  onDelete(callback: (key: string, value: unknown) => void): void;
  addTransformation(transformation: { id: string; get?: ((key: string, value: unknown) => unknown) | null; set?: ((key: string, value: unknown) => unknown) | null }): void;
  removeTransformation(id: string): void;
}
```

The settings this subsystem reads, from `GameSettings` in `src/lib/types/GameSettings.ts`:

```ts
Name: string;          // part of every key: changing it after release orphans every save
Version: string;       // part of every key; a change triggers the upgrades
Slots: number;         // autosave slots only
SaveLabel: string;     // 'Save'
AutoSaveLabel: string; // 'AutoSave'
AutoSave: number;      // minutes; 0 turns autosave off
Storage: {
  Adapter: string;     // 'LocalStorage' | 'SessionStorage' | 'IndexedDB' | 'RemoteStorage' | 'FileSystem'
  Store: string;
  Endpoint: string;
};
Screenshots: boolean;
```

The engine's defaults are `LocalStorage` and `Screenshots: false`; the starter's `js/options.js` sets `IndexedDB` and `Screenshots: true`.

The two hooks and the upgrade record, from `src/lib/types/index.ts` and `src/monogatari.ts`:

```ts
export interface SaveSlot {
  key: string;
  value: Record<string, unknown>;
}

static _upgrade: Record<string, { storage?: (oldData: unknown) => unknown; replaceStorage?: boolean }> = {};

static onSaveScreenshot: (slotKey: string, blob: Blob) => Promise<string>;
static onLoadScreenshot: (key: string) => Promise<string>;
static onDeleteScreenshot: (key: string) => Promise<void>;
```

## Rules and why

- **A save holds the stores, never the screen.** `loadFromSlot()` knows only `state`, `history` and `storage`. Anything an action shows must be recorded in its state key, put back to empty in `reset()`, and drawn again in `onLoad()`. An action that skips one of the three either loses what it showed or shows it twice (Exercise 2 shows both).
- **`onLoad()` replays without recording.** The replay passes `{ updateHistory: false, updateState: false }` to `didApply()`; the state was already written back by the load.
- **`loadFromSlot()` doesn't run the saved statement.** Every caller runs `label()[state('step')]` afterwards, as `slot-container` and `cy.load()` do (Exercise 1).
- **Storage is set up once.** `Name`, `Version` and `Storage` must be set, and every `monogatari.upgrade()` called, before the first `preferences()` call (in the starter, between `settings()` and `preferences()` in `js/options.js`). A later change to these settings has no effect, and a later `upgrade()` is recorded but never runs.
- **`Name` and `Version` are part of every key.** Renaming a released game hides every save made under the old name. A `Version` change moves LocalStorage keys automatically; it is the time for upgrades.
- **Engine migrations must be idempotent.** They run on every load, on saves of every age.
- **A slot key is `<label>_<number>`.** `slot-container` parses the part after the label as a number to sort the slots, and treats any key that contains `__screenshot` as something else. A custom screenshot callback should keep that suffix.
- **Preferences are not part of a save.** They belong to the player, not to a game in progress: loading a slot never changes the volume or the language.

## How to make the common changes

### Make a new action come back after a load

Record the statement in its state key from `didApply()`, empty the key in `reset()`, and replay it in `onLoad()`. This is the shape `ShowImage` uses:

```ts
static override async reset(): Promise<void> {
  this.engine.element().find('[data-screen="game"] [data-stamp]').remove();
  this.engine.state({ stamps: [] });
}

static override async onLoad(): Promise<void> {
  for (const statement of this.engine.state('stamps') as string[]) {
    const action = this.engine.prepareAction(statement, { cycle: 'Application' });

    if (action !== null) {
      await action.willApply();
      await action.apply();
      await action.didApply({ updateHistory: false, updateState: false });
    }
  }
}

override async didApply({ updateHistory = true, updateState = true } = {}): Promise<ActionApplyResult> {
  if (updateHistory === true) {
    this.engine.history('stamp').push(this._statement as string);
  }

  if (updateState === true) {
    this.engine.state({ stamps: [...(this.engine.state('stamps') as string[]), this._statement as string] });
  }

  return { advance: true };
}
```

Declare the key in `StateMap` (and the history in `HistoryMap`) in `src/lib/types/index.ts`, and set its initial value in the action's `setup()`. If the action must draw after another one, give it a `loadingOrder` (lower runs first). Its rollback side, `revert()`, is in [State, Storage and Rollback](state-storage-and-rollback.md).

### Change the shape of saved data

Add a migration file to `src/migrations/`, named `<YYYYMMDD>-<what-it-does>.ts`, whose default export takes the `game` object and returns it:

```ts
import type { SaveGameData } from '../lib/types';

const RenameSomething = (save: SaveGameData): SaveGameData => {
  const { state } = save;

  if (typeof state.oldName !== 'undefined') {
    state.newName = state.oldName;
    delete state.oldName;
  }

  return save;
};

export default RenameSomething;
```

Then add it at the end of the `migrations` array in `src/migrations/index.ts`. Write it so that a save already in the new shape goes through unchanged. Exercise 3 does this end to end.

### Migrate a game's saves between versions

This is for game developers, but maintainers get asked about it. In `js/options.js`, after `monogatari.settings({...})` (with the new `Version`) and **before** `monogatari.preferences({...})`:

```js
monogatari.upgrade ('1.0.0', '1.1.0', {
	storage: (data) => {
		const renamed = {};

		for (const [key, value] of Object.entries (data)) {
			if (key.indexOf ('Save_') === 0) {
				renamed[key] = { ...value, name: `${value.name} (from 1.0.0)` };
			} else {
				renamed[key] = value;
			}
		}

		return renamed;
	}
});
```

`data` holds every key of the space: the saves and `Settings`. This was run with the LocalStorage adapter: after the `Version` change, the saved slot's name had the suffix. With the IndexedDB adapter (the starter's), the same call hangs the game before the main menu shows; see the pitfalls.

### Keep screenshots somewhere else

Replace the three callbacks, in `js/main.js` or anywhere before the first save. This keeps them in the game's own storage space, as data URLs:

```js
const blobToDataURL = (blob) => new Promise ((resolve, reject) => {
	const reader = new FileReader ();

	reader.onload = () => resolve (reader.result);
	reader.onerror = () => reject (reader.error);
	reader.readAsDataURL (blob);
});

monogatari.onSaveScreenshot = async (slotKey, blob) => {
	const key = `${slotKey}__screenshot`;

	await monogatari.Storage.set (key, await blobToDataURL (blob));

	return key;
};

monogatari.onLoadScreenshot = async (key) => {
	try {
		return await monogatari.Storage.get (key);
	} catch {
		return '';
	}
};

monogatari.onDeleteScreenshot = async (key) => {
	try {
		await monogatari.Storage.remove (key);
	} catch {
		// Already gone
	}
};
```

With LocalStorage, this writes `…_Save_<id>__screenshot` next to the slot, creates no IndexedDB database, shows the thumbnail, lists one slot (the `__screenshot` key is skipped), and deleting the slot removes both keys. Data URLs are large: LocalStorage gives a site a few megabytes in total.

### Load a slot from code

```js
monogatari.loadFromSlot ('Save_1').then (() => {
	monogatari.run (monogatari.label ()[monogatari.state ('step')]);
});
```

## Pitfalls and history

- **Variables created during a game survive a reset and a load.** `resetGame()` merges `storageStructure` into the storage instead of replacing it (`src/engine/persistence.ts:121-124`). A variable the game created after setup (`monogatari.storage({ metTheCat: true })` without declaring `metTheCat` in `js/storage.js`) stays after `end`, into the next new game, and into any save loaded later, even one made before the variable existed. Declared variables are fine: the reset and the load both overwrite them. The merge goes back to "Reset storage after game ends" (`770c9e16`, 2017). Exercise 4 in [State, Storage and Rollback](state-storage-and-rollback.md) fixes it, and the same change keeps those variables out of a loaded game.
- **Loading a missing slot breaks the game.** `loadFromSlot()` resets the game before it reads the slot (`src/engine/persistence.ts:297-300`), and nothing catches the `KeyNotFoundError`. In a browser: the promise rejects, the step is `0`, the scene is empty, no screen shows, and the cursor stays on `wait`.
- **`monogatari.upgrade()` hangs IndexedDB games.** The upgrade callback that `setupStorage()` registers calls `engine.Storage.getAll()` (`src/engine/persistence.ts:255-256`). IndexedDB runs upgrades while it opens, and `getAll()` waits for that same open to finish, which waits for the upgrade. With the starter's settings and an upgrade registered, `setup()` never gets past `Storage.get('Settings')`: no screen shows and `_didInit` stays `false`. Without the upgrade, the same version change opens normally. LocalStorage isn't affected: it marks itself open before it runs upgrades.
- **The `FileSystem` adapter has no host to talk to.** `FileSystemStorage` sends `monogatari:storage-*` messages, but the Electron preload passes only five channels (`dist/engine/electron/preload.js:4-10`: `window-info-request`, `window-info-reply`, `resize-request`, `resize-reply`, `quit-request`), `dist/engine/electron/index.js` handles no storage channel, and the Electrobun view's `send()` (`dist/engine/electrobun/view.ts`) ignores every other channel. Each request waits forever, so a game set to `FileSystem` stops before the main menu in both desktop hosts. This was reproduced in Chromium with a stand-in `window.electron` that filters channels the way the preload does; with a stand-in that answers the messages, the same game starts. `FileSystemStorage.upgrade()` also stores its callbacks and never runs them (`src/lib/FileSystemStorage.ts:169-172`). Both arrived with "Add screenshots and file system storage" (`78cfbcda`).
- **`onSave()` is never called.** `Action.onSave()` (`src/lib/Action.ts:248`) and `Component.onSave()` (`src/lib/Component.ts:245`) are documented as running when a game is saved; `saveTo()` calls neither. Replacing every registered action's and component's `onSave` and saving through the save screen records no call.
- **Only the first save of a visit to the save screen gets a screenshot.** `saveTo()` consumes `_pendingScreenshot`; a second save (or an overwrite) in the same visit tries to capture the game screen, which is hidden by then, and writes the slot without a screenshot (`src/engine/persistence.ts:72-77`, `captureGameScreenshot()` in `src/engine/ui.ts`). The thumbnail falls back to the scene.

  ![Two save slots side by side: the first shows a small capture of the game screen with the text box, the second only the scene's color|Two saves made in one visit to the save screen: only the first has a screenshot](../../assets/maintainers/saving-two-saves-one-visit.webp)

- **A dead error.** Screenshots were first stored in the main space, and LocalStorage or SessionStorage with `Screenshots` showed `engine:screenshots:storage_incompatible`. "Move screenshots to their own blob storage" (`4b5fff30`, June 2026) moved them to their own IndexedDB database and removed the check, but the error is still registered in `debug/index.js:751`, and `_hasCustomSaveScreenshot` is still set by the `onSaveScreenshot` setter and never read.
- **`loadingOrder` groups are sorted as text.** `engine.onLoad()` sorts the distinct orders with `.sort()` and no comparator (`src/monogatari.ts:682`). `-2`, `0` and `1` come out right; `2` and `10` would run `10` first.
- **The autosave counter.** It starts at `1` on every page load and moves on while the game isn't playing, so which autosave slot gets overwritten next is close to arbitrary. The timer is never cleared.
- **The adapter can't change after setup.** `components/save-screen-screenshots.spec.js` switches `Storage` to IndexedDB after `cy.open()`; that changes the setting, not the space. The tests pass because the starter already uses IndexedDB.
- **A failing spec at v2.8.1.** `components/load-screen.spec.js`, "Gives priority to the last known background", expects the slot's thumbnail to be the background image. Since "Change service worker cache strategy & fix CSP for screenshots" (`f6bf8beb`) turned `Screenshots` on in the starter, the thumbnail is the screenshot, and the expected URL also names an asset host (`datadyne.perfectdark.space`) that `cy.loadTestAssets()` no longer uses (it loads from `datadyne.hyuchia.com`). It fails on a clean checkout. So does "Shows the correct background on when both scene and background are used" in `actions/show_scene.spec.js`, on the same host name, after the load itself has passed its checks.
- **History.** The step clamp is from "Go back to the last statement of a label if the step is out of scope" (`3e3c11cb`, 2020). The persistent-storage request is from `2e66b879` (2020), the RemoteStorage headers from `074681be` (2020), the filter for corrupted slots from "Filter invalid save files" (`dd4625c6`, 2020), the `Set` that keeps an overwrite from adding a slot from `47900193` (2020). `loadingOrder` came with "Allow setting a loading order for actions in case they have dependencies" (`14b32488`, 2021), and the `src/migrations/` folder with "Update how character history is handled to improve rollback" (`441c699e`, 2021). The starter switched to IndexedDB in `8e2e75ba` (December 2025).

## Exercises

Each check is a Cypress spec in `cypress/e2e/exercises/` of a scratch copy of the repository ([How Each Part Works](README.md#doing-the-exercises)), run with:

```bash
bunx cypress run --browser chromium --spec 'cypress/e2e/exercises/<name>.spec.js'
```

The specs use the repository's commands from `cypress/support/commands.js` (`cy.open()`, `cy.start()`, `cy.proceed()`, `cy.save()`, `cy.clearStorage()`). An exercise that changes `src/` needs the browser bundle rebuilt first (`bun build.ts --browser`), because the specs load `dist/index.html`. When you are done, delete the spec and undo the engine changes: `git checkout -- src dist/engine/core`.

### Exercise 1: load a slot from code

**What to do.** Write a spec that saves on the line `Before`, moves on to `After`, then loads the slot with the engine's API (not the load screen) and expects `Before` back in the text box, with the step and the scene as they were.

**Hint.** Read what `slot-container` does when a slot is clicked in a load screen. Call `loadFromSlot('Save_1')` alone first, and look at the text box.

**Check.** The spec passes. With `loadFromSlot()` alone, the step and the scene come back but the text box stays empty, and the last assertion fails.

<details class="docs-more">
<summary>Solution</summary>

`cypress/e2e/exercises/load-from-code.spec.js`:

```js
context ('Load a slot from code', function () {

	beforeEach (() => {
		cy.open ();
		cy.clearStorage ();
	});

	it ('Shows the saved line again and puts the state back', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'show scene #224466',
				'Before',
				'After',
				'end'
			]
		});

		cy.start ();
		cy.get ('text-box').contains ('Before');
		cy.save (1);

		cy.proceed ();
		cy.get ('text-box').contains ('After');
		cy.wrap (this.monogatari).invoke ('state', 'step').should ('equal', 2);

		cy.then (() => {
			const engine = this.monogatari;

			return engine.loadFromSlot ('Save_1').then (() => {
				return engine.run (engine.label ()[engine.state ('step')]);
			});
		});

		cy.wrap (this.monogatari).invoke ('state', 'step').should ('equal', 1);
		cy.wrap (this.monogatari).invoke ('state', 'scene').should ('equal', 'show scene #224466');
		cy.get ('[data-screen="game"]').should ('be.visible');
		cy.get ('text-box [data-ui="say"]').invoke ('text').invoke ('trim').should ('equal', 'Before');
	});
});
```

`loadFromSlot()` resets the game (which empties the text box), writes the stores back and redraws the scene through `Scene.onLoad()`, but nothing in it runs a statement. The saved step points at the line the player was reading, so running it again shows that line.

</details>

### Exercise 2: make a custom action come back after a load

**What to do.** Write a `stamp <word>` action that adds `<p data-stamp="<word>">` to the game screen. Play `stamp gold`, `Before`, `stamp silver`, `After`. Save on `Before`, go on to `After`, and load the slot from the load screen: exactly one stamp, `gold`, must show.

**Hint.** Look at `ShowImage`: where does it record what it showed, what does its `reset()` do, and what does its `onLoad()` replay? An action registered from a spec misses the engine's `setup()`, but `reset()` and `onLoad()` are called on every registered action.

**Check.** The spec passes. Without `onLoad()`, no stamp shows after the load. Without `reset()`, three show (`gold` and `silver` from the game you left, and `gold` again from the replay).

<details class="docs-more">
<summary>Solution</summary>

`cypress/e2e/exercises/stamp-on-load.spec.js`:

```js
// A small action that shows a word on the game screen and records its
// statement in the state, so a save can bring it back.
const defineStamp = (Action) => {
	class Stamp extends Action {
		static id = 'Stamp';

		static matchString ([keyword]) {
			return keyword === 'stamp';
		}

		// A load runs resetGame () first: remove what this action shows and
		// empty its state key, so the game being left doesn't leak into the
		// loaded one.
		static async reset () {
			this.engine.element ().find ('[data-stamp]').remove ();
			this.engine.state ({ stamps: [] });
		}

		// Then onLoad () replays the statements the save recorded, without
		// recording them a second time.
		static async onLoad () {
			for (const statement of this.engine.state ('stamps') || []) {
				const action = this.engine.prepareAction (statement, { cycle: 'Application' });

				await action.willApply ();
				await action.apply ();
				await action.didApply ({ updateState: false });
			}
		}

		constructor ([keyword, word]) {
			super ();
			this.word = word;
		}

		async apply () {
			this.engine.element ().find ('[data-screen="game"]').append (`<p data-stamp="${this.word}">${this.word}</p>`);
		}

		async didApply ({ updateState = true } = {}) {
			if (updateState === true) {
				this.engine.state ({ stamps: [...(this.engine.state ('stamps') || []), this._statement] });
			}

			return { advance: true };
		}
	}

	return Stamp;
};

context ('A custom action after a load', function () {

	beforeEach (() => {
		cy.open ();
		cy.clearStorage ();
	});

	it ('Shows what the save recorded, once', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'stamp gold',
				'Before',
				'stamp silver',
				'After',
				'end'
			]
		});

		cy.window ().then ((win) => {
			this.monogatari.registerAction (defineStamp (win.Monogatari.Action));
		});

		cy.start ();
		cy.get ('text-box').contains ('Before');
		cy.save (1);

		cy.proceed ();
		cy.get ('text-box').contains ('After');
		cy.get ('[data-stamp]').should ('have.length', 2);

		cy.get ('[data-component="quick-menu"] [data-action="open-screen"][data-open="load"]').click ();
		cy.get ('[data-component="load-screen"] [data-component="save-slot"]').first ().click ();

		cy.get ('text-box').contains ('Before');
		cy.wrap (this.monogatari).invoke ('state', 'stamps').should ('deep.equal', ['stamp gold']);
		cy.get ('[data-stamp]').should ('have.length', 1);
		cy.get ('[data-stamp="gold"]').should ('be.visible');
	});
});
```

The class extends the page's own `Monogatari.Action` (from `cy.window()`), so the engine treats it like a built-in. `registerAction()` puts it at the front of the list, ahead of `Dialog`, which would otherwise take `stamp gold` as a line of dialog. The saved state holds `stamps: ['stamp gold']`, and the load writes it back before `onLoad()` runs.

</details>

### Exercise 3: write a save-data migration

**What to do.** Suppose an older build stored the text box's visibility as `state.textBoxHidden` instead of `state.textboxHidden`. Add an engine migration that moves the value to the current key, so that such a save loads with the text box hidden and without the old key.

**Hint.** The migrations receive the `game` part of the save: `{ state, history, storage }`. `HideTextBox.onLoad()` hides the text box when `state.textboxHidden` is `true`. To write an "old" save in the spec, save, change the object `saveTo()` returns, and `Storage.set()` it back.

**Check.** After `bun build.ts --browser`, the spec passes. Without the migration, `textboxHidden` stays `false` after the load and the first assertion fails.

<details class="docs-more">
<summary>Solution</summary>

`src/migrations/20261128-rename-textbox-hidden-state.ts`:

```ts
import type { SaveGameData } from '../lib/types';

/**
 * Saves written before the rename stored whether the text box was hidden as
 * `textBoxHidden`. Move the value to `textboxHidden`, the key HideTextBox
 * reads in its onLoad ().
 */
const RenameTextBoxHiddenState = (save: SaveGameData): SaveGameData => {
	const { state } = save;

	if (typeof state.textBoxHidden === 'boolean') {
		if (typeof state.textboxHidden !== 'boolean') {
			state.textboxHidden = state.textBoxHidden;
		}

		delete state.textBoxHidden;
	}

	return save;
};

export default RenameTextBoxHiddenState;
```

In `src/migrations/index.ts`, import it and add it last:

```ts
import RenameTextBoxHiddenState from './20261128-rename-textbox-hidden-state';

const migrations: Migration[] = [
	AddPauseStateToMediaState as unknown as Migration,
	AddPreviousStatementToShowHistory as unknown as Migration,
	RenameTextBoxHiddenState as unknown as Migration
];
```

`cypress/e2e/exercises/save-migration.spec.js`:

```js
context ('A save-data migration', function () {

	beforeEach (() => {
		cy.open ();
		cy.clearStorage ();
	});

	it ('Reads a save that used the old state key', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'Before',
				'end'
			]
		});

		cy.start ();
		cy.get ('text-box').contains ('Before');

		cy.then (async () => {
			const engine = this.monogatari;
			const { value } = await engine.saveTo ('SaveLabel', 1, 'Old format');

			// Write the slot the way the older build stored it
			delete value.game.state.textboxHidden;
			value.game.state.textBoxHidden = true;

			await engine.Storage.set ('Save_1', value);
			await engine.loadFromSlot ('Save_1');
		});

		cy.wrap (this.monogatari).invoke ('state', 'textboxHidden').should ('equal', true);
		cy.wrap (this.monogatari).invoke ('state').its ('textBoxHidden').should ('be.undefined');
		cy.get ('text-box').should ('not.be.visible');
	});
});
```

`bunx tsc --noEmit` passes with the new file. The migration leaves a save that already uses `textboxHidden` alone, so it can run on every load. Without it, the reset sets `textboxHidden: false`, the load merges a state that doesn't have the key, and the stray `textBoxHidden` is kept.

</details>

## Related pages

- [Saving and Loading](../../guides/saving-and-loading.md) in the guides: the same feature from the player's and the game developer's side.
- [Configuration](../../configuration-options/README.md): `Storage`, `AutoSave`, `Slots`, `SaveLabel`, `Screenshots`, `Name` and `Version`.
- [Save Screen](../../components/save-screen.md), [Load Screen](../../components/load-screen.md) and [Save Slot](../../components/save-slot.md): the components, their markup and how to restyle them.
- [Engine API](../../engine-api/README.md) and [Events](../../engine-api/events.md): `saveTo()`, `loadFromSlot()`, `upgrade()`, `willLoadGame` and `didLoadGame`.
- [State, Storage and Rollback](state-storage-and-rollback.md): the stores a save copies, `resetGame()` and what `reset()` must do.
- [Statements and Actions](statements-and-actions.md): `prepareAction()` and the life cycle `onLoad()` replays.
- [Components and Screens](components-and-screens.md): `showScreen()`, the screens and the alert used to confirm an overwrite or a deletion.
- [The Starter Game and Desktop Hosts](../the-starter-game-and-desktop-hosts.md): the Electron and Electrobun hosts the `FileSystem` adapter would need.
- [Testing](../testing.md): running the Cypress specs.
