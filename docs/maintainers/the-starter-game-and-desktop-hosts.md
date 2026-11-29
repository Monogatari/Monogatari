---
title: The Starter Game and Desktop Hosts
order: 10
description: What v2's dist/ folder holds, which parts the build writes and which you edit, how the starter game is served and released for the web, and how its Electron and Electrobun hosts are run and packaged, with what is known not to work.
style: styles/docs.css
---

# The Starter Game and Desktop Hosts

In v2 the starter game, the folder people download and turn into their own game, is the repository's `dist/` folder. This page is about maintaining it: what's in it, how to run it, and the two desktop hosts it carries. Everything here was run at the `v2.8.1` tag on Linux, in copies of `dist/` (never in `dist/` itself, for the reason in [Keep `dist/` clean](#keep-dist-clean)).

[TOC]

## What is in it, and what you edit

| Path | Who writes it |
| --- | --- |
| `index.html`, `js/options.js`, `js/storage.js`, `js/script.js`, `js/main.js`, `style/main.css` | you: the sample game and its settings, which every game developer edits |
| `assets/` | you: the media folders (each kept with an empty `.gitignore`) and the app icons in `assets/icons/` |
| `service-worker.js`, `manifest.json`, `favicon.ico` | you: the offline cache and the web app manifest |
| `engine/core/`, `engine/debug/`, `types/` | the build. Never edit them; rebuild ([Building and Packaging](building-and-packaging.md)) |
| `engine/electron/`, `engine/electrobun/`, `electrobun.config.ts`, `package.json`, `bun.lock` | you: the desktop hosts and their dependencies |
| `serve.ts`, `build-web.ts`, `jsconfig.json`, `jsconfig.node.json` | you: development tools for game developers who have Bun |

A change here reaches every new game, and game developers are told they need no tools ([Writing and Publishing the Docs](writing-docs.md#never-assume-tools)): `index.html` and `js/` must keep working opened in a browser with nothing installed. The Cypress specs load `dist/index.html` and its `js/` files, so a change to `js/options.js` changes what every spec runs with (turning on `Screenshots` there broke a spec, see [Testing the Engine](testing.md#known-failures)).

`dist/index.html` loads, in order: `engine/core/monogatari.css`, `style/main.css`, `engine/debug/debug.js`, `engine/core/monogatari.js`, then `js/options.js`, `js/storage.js`, `js/script.js` and `js/main.js`. Its markup is the `<visual-novel>` element with every screen inside `<div id="monogatari">`. It sets a Content Security Policy in a `<meta>` tag (`script-src 'self' 'unsafe-eval' blob:`, `img-src 'self' data: https:`…), which forbids inline scripts.

`js/main.js` sets `monogatari.debug.level(5)` and calls `monogatari.init('#monogatari')` when the page is ready. `js/options.js` sets every setting explicitly; it differs from the engine's defaults in `src/monogatari.ts` in a few places: `InstantText: true`, `Orientation: 'landscape'`, `Storage.Adapter: 'IndexedDB'`, `Screenshots: true`.

## Run the game

Any static server works, and serving is how players get it:

```bash
cd dist && python3 -m http.server 8080      # or: bunx serve dist -l 8080, as CI does
```

Opening `dist/index.html` from the disk works too, with limits (no service worker, and audio needs a served page): see [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

### The development server

`serve.ts` is a small Bun server for game developers: `bun run serve` in `dist/` runs `bun --hot serve.ts` on port 5100 (or `PORT`). It serves the folder, and it means to reload the page when a file changes, but that part doesn't work in 2.8.1, for two reasons:

- It injects an inline `<script>` into `index.html` to open a WebSocket, and the page's Content Security Policy blocks inline scripts. Chromium logs `Executing inline script violates the following Content Security Policy directive 'script-src-elem blob: 'self' 'unsafe-eval''`.
- Its WebSocket endpoint, `/__reload`, returns `undefined` from `fetch()` (line 62) without calling `server.upgrade()`, so a connection fails (`Expected 101 status code: 200`) and Bun logs `Expected a Response object, but received 'undefined'`.

## The web release

`bun run build:web` (in `dist/`, with Bun) runs `build-web.ts`, which copies `assets/`, `engine/core/`, `engine/LICENSE`, `js/`, `style/`, `favicon.ico`, `manifest.json` and `service-worker.js` into `build/web/` and writes `index.html` without the debug module's `<script>` tag. Without the debug module no error dialog can appear; `js/main.js` still sets the debug level, which only changes what goes to the console. The copy includes `engine/core/monogatari.js.map` (5.4 MB), which browsers only fetch with the developer tools open.

### The service worker

When the `ServiceWorkers` setting is on and the game is served (not from a file, not in Electron or Cordova), `setup()` registers `./service-worker.js`. The worker precaches the files in its `files` list on install, under the cache name `` `${name}-v${version}` `` (`Monogatari-v0.1.1` in the starter game), and on each `GET` uses cache-first for same-origin files under `/assets/`, stale-while-revalidate for same-origin `.js` and `.css` files, and network-first for everything else, pages included. When a new worker installs while an old one controls the page, the engine shows a "new content" notice. Its `activate` step deletes only older caches with the same name prefix.

## The desktop hosts

The starter game carries two hosts: Electron (`engine/electron/`, the main process in `index.js` and a preload script) and Electrobun (`engine/electrobun/index.ts` for the Bun process, `view.ts` for the webview). Both expose the same small bridge to the page, `window.electron` or `window.electrobun`, with `send(channel, data)` and `on(channel, callback)`, which `src/lib/DesktopBridge.ts` finds. The engine uses three channels:

| Channel | Sent by | For |
| --- | --- | --- |
| `window-info-request`, answered by `window-info-reply` | the settings screen | the window title and, when the window isn't resizable, the sizes for the resolution selector |
| `resize-request`, answered by `resize-reply` | the settings screen | changing the resolution or full screen |
| `quit-request` | the `quit` listener the `End` action registers, when no game is being played | closing the app |

### Install their dependencies

Work in a copy of `dist/`:

```bash
cp -r dist /tmp/game-desktop
cd /tmp/game-desktop
bun install
```

That installs Electron 42, electron-builder 26, `@electron/notarize`, dotenv and Electrobun 1.18. If `node_modules/electron/path.txt` is missing afterwards, Electron's binary wasn't downloaded: run `node node_modules/electron/install.js`.

### Commands

| Command (in the copy) | What it does | Run here |
| --- | --- | --- |
| `bun run start` | `yarn electron . --enable-logging`; Bun runs it as `bun run electron . --enable-logging`, so Yarn isn't needed | yes, under `xvfb-run -a` on a machine without a display. The game boots and its console prints to the terminal |
| `bun run build:linux` | electron-builder, AppImage in `build/electron/` | fails as shipped, see below |
| `bun run build:windows`, `build:mac`, `build` | NSIS installer, macOS zip, all three | not run: Windows needs Wine on Linux, macOS needs a Mac |
| `bun run start:electrobun` | `bunx electrobun build && bunx electrobun dev` | yes, under Xvfb. The first run downloads Electrobun's core binaries (54 MB) into `node_modules/electrobun/`; it builds `build/electrobun/dev-linux-x64/` and opens the window. The webview's console isn't printed |
| `bun run build:electrobun` | `bunx electrobun build` | built as part of the above |

What is known not to work in 2.8.1:

- **`bun run build:linux` fails** with `Could not extract a PNG frame from ICNS file`: electron-builder reads `assets/icons/icon.icns`, which holds only an old `is32` frame. Adding `"icon": "assets/icons/512x512.png"` to the `build.linux` object in `package.json` makes it build `build/electron/My Game-0.1.0.AppImage` (235 MB here).
- **The `FileSystem` storage adapter hangs both hosts.** `FileSystemStorage` sends `monogatari:storage-get` and the other `monogatari:storage-*` channels and waits for `monogatari:storage-response`, with no timeout. The Electron preload only forwards the five channels above, and neither host's main process answers storage requests. With `Storage.Adapter: 'FileSystem'` in `js/options.js`, Electron opened the window and the engine never got past reading the saved preferences: no component was ever defined. Keep `IndexedDB` (the starter game's choice) for desktop builds.
- **macOS notarization** (`engine/electron/notarize.js`, run after signing) reads `APPLEID` and `APPLEIDPASS` from the environment or a `.env` file. Not run.

### Keep `dist/` clean

Installing or building in `dist/` itself leaves `dist/node_modules/` and `dist/build/` behind. Git ignores them, but the npm package doesn't: its `files` list includes all of `dist/`, so they'd be published ([Building and Packaging](building-and-packaging.md#the-npm-package)). Work in a copy, or delete them before you pack.
