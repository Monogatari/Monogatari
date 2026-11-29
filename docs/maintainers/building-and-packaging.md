---
title: Building and Packaging
order: 9
description: Every step of bun run build in v2, what build.ts writes to dist/ and lib/, the type declarations, why the output is committed, and what the npm package contains.
style: styles/docs.css
---

# Building and Packaging

`bun run build` turns `src/` and `debug/` into the files games and the npm package use, and the repository commits those files. This page goes through the script, each output, and the package that ships them.

[TOC]

## What `bun run build` runs

`package.json` chains four scripts:

```text
build  = bun run clean && bun run lint && bun run check && bun build.ts
clean  = bun run rm -rf dist/engine/core dist/types && rm -rf lib
lint   = bunx eslint ./src
check  = bunx tsc --noEmit
```

1. **`clean`** deletes `dist/engine/core/`, `dist/types/` and `lib/`. It leaves `dist/engine/debug/`, which the build overwrites.
2. **`lint`** runs ESLint on `src/` with `eslint.config.mjs`. `debug/` and the specs aren't linted.
3. **`check`** type-checks `src/` with `tsconfig.json` (strict) without writing anything.
4. **`bun build.ts`** builds the five outputs: the ES module, the browser bundle, the stylesheet and the debug module at the same time, then the type declarations.

Any failing step stops the build, after `clean` has already deleted the outputs: a lint error leaves you without `dist/engine/core/` until you fix it and build again (or `git checkout -- dist lib` to get the committed files back).

## What `build.ts` writes

| Function | Entry | Output | Format |
| --- | --- | --- | --- |
| `buildModule()` | `src/index.ts` | `lib/monogatari.module.js` and `.map` | ES module, minified, for browsers |
| `buildBrowser()` | `src/browser.ts` | `dist/engine/core/monogatari.js` and `.map` | IIFE, minified, for a `<script>` tag |
| `buildCSS()` | `src/index.css` | `dist/engine/core/monogatari.css` | minified CSS (no map file is written) |
| `buildDebug()` | `debug/index.js` | `dist/engine/debug/debug.js` and `.map` | IIFE, minified |
| `buildTypes()` | `src/` | `dist/types/**/*.d.ts` and `.d.ts.map` | `tsc --emitDeclarationOnly --noEmit false --rootDir ./src --declarationDir ./dist/types` |

All five use `Bun.build`, except the declarations, which run `tsc`. Each Bun build bundles its dependencies: Artemis, Pandora (and the Lit it carries), tsParticles, Luxon, Mousetrap, deeply, modern-screenshot and Font Awesome's icon script are inside `monogatari.js`; animate.css, csshake, Font Awesome's styles and Kayros are inside `monogatari.css`. So a game needs only the two files, and the ES module in `lib/` has no runtime dependencies either. At 2.8.1, `monogatari.js` is 2.7 MB, `monogatari.css` 140 KB and `debug.js` 313 KB.

`src/browser.ts` exists for the browser bundle only: it imports everything from `src/index.ts` and sets `window.Monogatari` (the module) and `window.monogatari` (its default export, the engine). The ES module doesn't set any global.

`buildTypes()` checks its own result: if `dist/types/index.d.ts` is missing afterwards, the build fails with `❌ Type declarations build emitted no dist/types/index.d.ts`. That check came with 2.8.1, after `tsc` had silently written nothing for every earlier build (`tsconfig.json` sets `noEmit`, and the old command didn't override it).

### One part at a time

`bun build.ts --module`, `--browser`, `--css`, `--debug` or `--types` builds only that part, with no clean, lint or type check. The browser bundle and the stylesheet rebuild in under a second, which makes them the dev loop ([Setting Up the Repository](setting-up.md#the-dev-loop)). `--watch` is broken in 2.8.1: it writes rebuilds to `dist/engine/core/browser.js`, which nothing loads.

`buildTypes()` spawns `tsc` from your `PATH`. Through `bun run build`, `node_modules/.bin` comes first and that is the project's TypeScript; run `bun build.ts --types` directly and you may get another one. Use `PATH="$PWD/node_modules/.bin:$PATH" bun build.ts --types`.

## Why the output is committed

`dist/engine/core/`, `dist/engine/debug/`, `dist/types/` and `lib/` are in Git, unlike most projects' build output:

- `dist/` is the starter game people download, and it must run as it is.
- The Cypress specs load `dist/index.html` and test whatever `dist/engine/core/` holds.
- The release zip is made from the `dist/` folder at the release tag ([Releasing a 2.8.x Patch](releasing.md)).

So a change to `src/` and its rebuilt files go in together. Run `bun run build` before you commit, and commit what it changed. The build is reproducible: run on a commit whose output is current, it changes nothing, so `git status` after a build tells you whether a branch forgot its rebuilt files. CI doesn't check this ([Testing the Engine](testing.md#what-ci-runs)).

Until December 2025 a workflow did the rebuilding: on every push to `develop` it built the engine and committed `dist/engine/core` as "Update engine core". Commit `5b16c02e` ("Don't commit core") stopped the automatic commit and `555f9151` removed the workflow.

## The npm package

`package.json` describes `@monogatari/core`:

| Field | Value at 2.8.1 | Meaning |
| --- | --- | --- |
| `main`, `module` | `./lib/monogatari.module.js` | the ES module, for tools that don't read `exports` |
| `types` | `./dist/types/index.d.ts` | the declarations |
| `exports["."]` | types `./dist/types/index.d.ts`, import and default `./lib/monogatari.module.js` | `import Monogatari from '@monogatari/core'` |
| `exports["./browser"]` | types `./dist/types/browser.d.ts`, import and default `./dist/engine/core/monogatari.js` | the browser bundle. It's an IIFE with no exports: importing it runs it and sets the globals |
| `exports["./monogatari.css"]`, `exports["./dist/engine/core/monogatari.css"]` | `./dist/engine/core/monogatari.css` | the stylesheet |
| `css` | `dist/engine/core/monogatari.css` | the stylesheet, for tools that read this field |
| `files` | `README.md`, `LICENSE`, `package.json`, `src/*`, `dist/*`, `lib/*` | what the package contains |

The package has no `prepack` script: `npm pack` and `npm publish` don't build. They pack what's on disk, so build and check `git status` first.

`files` takes all of `dist/`, the whole starter game, and npm doesn't apply `.gitignore` to the folders `files` lists. Anything you leave in `dist/` goes into the package: a `dist/node_modules/` from installing the desktop hosts' dependencies, a `dist/build/` from a desktop build, a zip. The 2.8.1 package on npm contains `dist/monogatari-v2.8.0.zip`, the previous release's starter game, 2.8 MB that should not be there. Before publishing, read the file list of `npm pack --dry-run`: at 2.8.1 from a clean checkout it ends with `total files: 539`.

The 2.8.0 package had the opposite problem: no `lib/` folder and no declarations, while `main`, `module` and `exports` pointed at files it didn't contain. 2.8.1 fixed both, in the same commit as the character positioning fix.

## The declarations

`dist/types/` mirrors `src/`: `dist/types/monogatari.d.ts`, `dist/types/actions/Dialog.d.ts`, and so on, each with a `.d.ts.map` (`tsconfig.json` sets `declarationMap`). The maps point into `src/`, which the package also ships, so an editor's "go to definition" in a game's code lands in the TypeScript source. The engine's public shape is the `VisualNovelEngine` interface in `src/lib/types/Monogatari.ts`; games can add to it, and to `StateMap`, `HistoryMap` and `GlobalsMap`, by declaration merging (the comments at the top of `src/lib/types/index.ts` show how).
