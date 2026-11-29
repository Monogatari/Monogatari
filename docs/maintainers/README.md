---
title: Working on Monogatari
order: 11
description: For people who clone the v2 engine's repository to fix it or release a 2.8.x version, a learning path from the first build to reviews and releases, and the reference for every part of the engine.
style: styles/docs.css
---

# Working on Monogatari

> [!IMPORTANT]
> This section is the one part of the docs that assumes a computer with the repository's toolchain: Git, Bun and Node, a browser Cypress can drive, and a terminal to run them in. Making a game never needs any of it. A game is a folder of files you edit and open in a browser, on a phone or tablet if that's what you have: start with [Start Here](../start-here/README.md) for that.

These pages are for maintainers of Monogatari v2: you cloned the repository to fix a bug in the engine, add an action or a component, or get a 2.8.x release out. They assume you know JavaScript or TypeScript and the web platform, and nothing about this engine. They explain how the repository is put together, how the engine works in code, why it's built the way it is, and how to check a change before it goes in. Everything on them was checked against, and run on, the `v2.8.1` tag.

If you write your own actions or components for a game, without changing the engine, [Extending Monogatari](../extending/README.md) is the section for you.

## Start with the learning path

[Becoming a Maintainer](learning-path.md) takes you through this section in seven stages, from a fresh clone to the work a maintainer does. Each stage says what to read, gives you something to do, and ends with a check you can run:

<div class="docs-steps">

1. **Run everything:** build the engine, run the Cypress specs, play the starter game, and find out why two specs fail on the tag.
2. **Trace one click** from the game screen to the line it shows, through the engine's events and a breakpoint.
3. **Reproduce a real bug, then fix it:** check out the commit before the 2.8.1 fix, watch its spec fail, and fix it.
4. **Add an action and a component** as built-ins, with a spec that rolls back and loads.
5. **Learn rollback and saving deeply:** what `revert()` undoes, what it can't, and what a save holds.
6. **Review changes,** break a rule on purpose, and find the ones nothing checks.
7. **Build, release and check the docs:** the package, the zip, and the docs lint.

</div>

After the path, you can fix a bug in any part of v2 without breaking it, add an action or a component with a Cypress spec and docs, review someone else's change, and cut a 2.8.x release.

## Where to start

<div class="docs-paths">

- **[Becoming a Maintainer](learning-path.md)**
  The path above, one stage at a time.
- **[Setting Up the Repository](setting-up.md)**
  The tools, the first build, the specs, and a dev loop that works.
- **[Architecture](architecture.md)**
  Diagrams of booting, a statement, a click, a rollback, a save and a load.
- **[How Each Part Works](subsystems/README.md)**
  Each part of the engine walked through in code, with exercises.
- **[Debugging the Engine](debugging-the-engine.md)**
  The console, debug levels, error dialogs, breakpoints and bisecting.
- **[Releasing a 2.8.x Patch](releasing.md)**
  From the version number to the zip on storage.monogatari.io.

</div>

## The engine's parts

The map below is the v2 engine as it sits in the repository. Select a part to see what it holds and which files to open. [Repository Layout](repository-layout.md) covers the folders, [Architecture](architecture.md) shows how the parts work together, and [How Each Part Works](subsystems/README.md) walks through each one in code.

```orbit height=700 theme=material
---
title: The Monogatari v2 engine
---
# Monogatari v2
The engine core, published as @monogatari/core 2.9.0. Its source is in src/, its starter game in dist/. Start with the learning path: Becoming a Maintainer.

## Engine object
src/monogatari.ts: one class with static members only, which games call monogatari. It holds the registries, the stores and the public API, and hands most work to the modules in src/engine/.
- Entry points
  src/index.ts registers every action, component and translation. src/browser.ts sets window.Monogatari and window.monogatari.
- Booting
  init() runs setupStorage(), setup(), bind() and every init(), then shows the first screen.
- Settings
  settings(), preferences() and configuration(), with their defaults in src/monogatari.ts.

## Running the script
src/engine/lifecycle.ts. Explained in Architecture.
- Matching
  prepareAction() asks each action's matchString() or matchObject(), in order. Dialog takes any string, so it comes last.
- Running
  run() calls willApply(), apply() and didApply(), then next() when the action says to advance.
- Proceeding
  proceed() asks every action and component shouldProceed(), then willProceed(), then next().

## Rollback
Statements are reverted one by one; nothing is snapshotted.
- Reverting
  revert() calls the previous action's willRevert(), revert() and didRevert(), and continues while it says to.
- State and history
  state() is what shows now, history() what each action needs to go back. Both are saved.
- Globals
  global(): runtime flags such as _engine_block and playing. Never saved.

## Saves
src/engine/persistence.ts. Explained in Architecture.
- Saving
  saveTo() writes history, state and storage to a slot.
- Loading
  loadFromSlot() resets, migrates, restores, and calls every onLoad().
- Migrations
  src/migrations/: old save shapes updated on load.
- Adapters
  setupStorage(): LocalStorage, IndexedDB, RemoteStorage, FileSystem.

## Actions
src/actions/: 36 classes on the base class in src/lib/Action.ts, one per kind of statement.
- Text
  Dialog.ts and the type-writer component: lines, NVL, markers, effects.
- Media
  Play.ts and src/lib/AudioPlayer.ts play through Web Audio.

## Components
src/components/: 27 custom elements on Pandora 0.5, each a folder with index.ts and index.css.
- Screens
  ScreenComponent: main, game, save, load, settings, help…
- Menus
  MenuComponent: main-menu and quick-menu, built from configuration().
- From actions
  choice-container, text-input, message-modal and others, created by actions.

## Look and text
- Styles
  src/style/: variables.css, monogatari.css, Kayros and csshake. src/index.css imports them.
- Translations
  src/translations/: the interface in 18 languages, and src/engine/i18n.ts.

## Errors
- FancyError
  src/lib/FancyError.ts shows a dialog by id.
- Debug module
  debug/index.js holds the dialogs' text and turns them on.

## Around the engine
- Starter game
  dist/: the downloadable game, with the built engine and the desktop hosts.
- Build
  build.ts writes dist/engine/core, dist/engine/debug, dist/types and lib/.
- Specs
  cypress/e2e/: 34 Cypress specs that drive dist/index.html.
- Libraries
  Artemis 0.6 (DOM, storage, debug) and Pandora 0.5 (components).
```

The map names pages without linking them (a map can't link to a page of these docs); every one of them is in the list below.

## The pages in this section

1. [Becoming a Maintainer](learning-path.md): the learning path, from a fresh clone to reviews and releases.
2. [Setting Up the Repository](setting-up.md): the tools, installing, the first build, the specs, the dev loop.
3. [Repository Layout](repository-layout.md): every top-level folder and file, `src/`, `dist/` and the committed build output.
4. [Reading the Code](reading-the-code.md): where to start, the engine object's regions, the two sides of an action, naming, search recipes.
5. [Architecture](architecture.md): booting, the statement pipeline, a click, rollback, saving and loading, components.
6. [How Each Part Works](subsystems/README.md): one page per part of the engine, walked through in code, with exercises:
   - [Statements and Actions](subsystems/statements-and-actions.md)
   - [State, Storage and Rollback](subsystems/state-storage-and-rollback.md)
   - [Saving and Loading](subsystems/saving-and-loading.md)
   - [Text and the Type-Writer](subsystems/text-and-the-type-writer.md)
   - [Components and Screens](subsystems/components-and-screens.md)
   - [Media and Assets](subsystems/media-and-assets.md)
   - [Translations and Strings](subsystems/translations-and-strings.md)
   - [Errors and the Debug Module](subsystems/errors-and-the-debug-module.md)
7. [Testing the Engine](testing.md): the Cypress specs, the custom commands, writing a spec, the known failures, CI.
8. [Debugging the Engine](debugging-the-engine.md): reproducing, the console, debug levels, error dialogs, breakpoints, bisecting.
9. [Building and Packaging](building-and-packaging.md): every step of `bun run build`, the outputs, the npm package.
10. [The Starter Game and Desktop Hosts](the-starter-game-and-desktop-hosts.md): `dist/`, serving it, the web release, Electron and Electrobun.
11. [Writing and Publishing the Docs](writing-docs.md): the rules these docs follow, and how they're checked and published.
12. [Contributing Translations](translations.md): translating the engine's interface into another language.
13. [How a Change Gets In](contributing-changes.md): triage, the `develop` and `master` branches, commits, the pull request.
14. [Reviewing a Change](reviewing-changes.md): the review checklist, with what checks each item.
15. [Releasing a 2.8.x Patch](releasing.md): version, build, tag, npm, the zip, the GitHub release, the docs.
16. [Design Decisions and Why](decisions.md): the decisions that shape the code, their recorded reasons and their costs.
17. [Glossary](glossary.md): every engine term, with the page that explains it.
