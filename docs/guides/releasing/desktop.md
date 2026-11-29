---
title: Desktop
order: 2
description: Package your game as a Windows, macOS or Linux app with Electron or Electrobun, on a computer with Bun installed, and what works in each in 2.8.1.
style: styles/docs.css
---

# Desktop

A desktop release is an app players download and open like any other program, with your game inside. The starter game can be packaged two ways: with [Electron](https://www.electronjs.org/) or with [Electrobun](https://electrobun.dev/). In Monogatari 2.8.1, Electron is the complete one; the Electrobun app runs your game but doesn't talk to its window (see [Electrobun](#electrobun)).

> [!IMPORTANT]
> Desktop apps need a computer running Windows, macOS or Linux, with [Bun](https://bun.sh) installed, and a terminal. A desktop app carries a browser engine along with your game, and the tools that put the two together run on your computer. If you only have a phone or tablet, release your game on the [web](web.md) instead: players on computers can play it there too.

[TOC]

## What you need

- **A computer** with Windows, macOS or Linux.
- **Bun**, a program that runs JavaScript tools on your computer. Install it from [bun.sh](https://bun.sh). The starter's `package.json` writes its commands with `yarn` (`yarn electron-builder -l`); `bun run` runs them with Bun itself, so you don't need Yarn. With `npm run` instead, the commands call Yarn, and fail unless it's installed.
- **A terminal**: the window where you type commands. It's called Terminal on macOS and on most Linux desktops, and PowerShell or Terminal on Windows. Each command on this page runs in your game folder: in the terminal, go there first with `cd` followed by the folder's path.
- **An internet connection and about 600 MB of disk space** the first time, for the tools below.
- **The right system for each package.** Linux apps build on Linux. Windows installers build on Windows, or on Linux with [Wine](https://www.winehq.org/) installed. macOS apps build on a Mac (see [macOS](#macos)).

## Set up once

In a terminal, in your game folder:

```bash
bun install
```

This downloads Electron, electron-builder and Electrobun into a `node_modules/` folder in your game folder. Electron downloads its own browser the first time you start it or build with it ("Downloading Electron binary..."), and Electrobun downloads its parts the first time you build with it.

## Before you build a release

The desktop apps pack your `index.html` as it is, including the debug module (`engine/debug/debug.js`), which shows error dialogs meant for you. Before you build a release for players:

<div class="docs-steps">

1. **Delete the debug module's lines from `index.html`:**

   ```html
   <!-- Debug Library. Remove this file for release builds -->
   <script src="./engine/debug/debug.js"></script>
   ```

2. **Set the debug level to `0` in `js/main.js`:**

   ```js
   monogatari.debug.level(0);
   ```

   At `0`, Monogatari writes nothing to the console for each step of the story.

3. **Build** with one of the commands below.

4. **Put both back** when you return to writing your game.

</div>

## Electron

### Try your game in the Electron window

```bash
bun run start
```

This opens your game folder in an Electron window, the same way the packaged app shows it: 960×540 at first, never smaller than 640×360, with no menu bar, and with the `'Name'` setting from `js/options.js` as its title.

### Make the Linux build work

In 2.8.1, `bun run build:linux` stops with "Could not extract a PNG frame from ICNS file": electron-builder makes the Linux icon from the macOS icon file, `assets/icons/icon.icns`, and can't read the starter's. Give Linux its own icon in `package.json`, in the `linux` block of `build`:

```json
"linux": {
  "category": "Game",
  "target": [
    "AppImage"
  ],
  "icon": "assets/icons/512x512.png",
  "synopsis": "A small synopsis of your game",
  "description": "A more detailed description of your game"
},
```

### Build the app

```bash
bun run build:windows   # Windows installer
bun run build:mac       # macOS app, as a ZIP (on a Mac)
bun run build:linux     # Linux AppImage
```

The packages land in `build/electron/`, named after `productName` and `version` in `package.json`. For the starter:

| Command | Package |
| :--- | :--- |
| `build:windows` | `My Game Setup 0.1.0.exe`, an installer. |
| `build:mac` | The app in a ZIP. |
| `build:linux` | `My Game-0.1.0.AppImage`, an app that runs without installing. |

`bun run build` asks for all three in one go. Its macOS part needs a Mac, so on Windows or Linux use the separate commands. For this page, `build:linux` (with the icon change above) and `build:windows` (with Wine) were run on Linux, and the AppImage was started.

### Name, version and icons

In `package.json`:

- `productName` is the app's name, and `version` its version.
- `build.appId` is a unique id for the app, written as a reversed domain (`com.studio.game`).
- `build.linux.synopsis` and `build.linux.description` describe the app on Linux.
- The icons are `assets/icons/icon.ico` (Windows), `assets/icons/icon.icns` (macOS) and `assets/icons/512x512.png` (Linux, with the change above). Replace those files with your own at the same sizes.

### What goes into the package

Every file of your game folder, except `build/` and the tools listed under `devDependencies` in `package.json`. That includes the files players don't need (`types/`, `serve.ts`, the source maps), and Electrobun, which the starter lists under `dependencies`: in the starter, it makes up most of the app's files. To leave Electrobun out, move its line into `devDependencies`:

```json
"devDependencies": {
  "@electron/notarize": "^3.1.1",
  "dotenv": "^16.4.5",
  "electron": "^42.4.0",
  "electron-builder": "^26.15.3",
  "electrobun": "^1.18.1"
},
```

and delete the `dependencies` block that held it. With that change, the game's files in the Linux app went from 77 MB to 15 MB, and Electrobun still built.

### What players see

- **Closing the window** shows the game's own question, "Do you want to quit?", with Quit and Cancel. On the title screen, Quit closes the app. During a game, Quit ends the game and goes back to the title screen; closing the window again from there closes the app.
- **Links to websites**: a link that opens a new window (`<a href="https://…" target="_blank">`) and `window.open('https://…')` open the address in the player's browser, and the game stays as it was. A plain link without `target="_blank"`, like the two in the starter's Help message in `js/script.js`, doesn't leave the game either: clicking it asks "Do you want to quit?". Add `target="_blank"` to the links in your messages.

![The Electron window with the question "Do you want to quit?" and the Quit and Cancel buttons over the dimmed main menu|What players see when they close the Electron window.](../../assets/guides/releasing-electron-quit.webp)

### Window size

What the player can do with the window depends on the `'ForceAspectRatio'` setting in `js/options.js`:

- **`'None'` or `'Visuals'`** (the starter uses `'None'`): the player resizes the window freely. The settings screen shows no window size.
- **`'Global'`**: the player can't drag the window's edges, and the settings screen has a Resolution list with window sizes in the shape of the `'AspectRatio'` setting (16:9 in the starter), from 640×360 up to the size of the screen, plus Full Screen. The player's choice is kept as the `Resolution` preference, which also sets the size the window takes when the game starts. The starter's `Resolution` is `'800x600'`, which isn't 16:9: if you use `'Global'`, set it to one of the sizes in the list, like `'1280x720'`.

### macOS

macOS only opens apps from outside its App Store without a warning when Apple has [notarized](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) them. That takes a Mac, an [Apple Developer](https://developer.apple.com/programs/) membership (a yearly fee) and the signing certificate that comes with it.

When electron-builder builds the macOS app, the starter's `engine/electron/notarize.js` sends it to Apple, with the Apple ID and app-specific password it reads from the `APPLEID` and `APPLEIDPASS` environment variables or from a `.env` file next to `package.json`. Builds for Windows and Linux skip it.

> [!WARNING]
> Not tried on a Mac for this page. The version of `@electron/notarize` the starter installs (3.1.1) also asks for an Apple team id along with an Apple ID, which `notarize.js` doesn't pass, so notarizing is likely to stop with an error about `teamId` until you add one. On Linux, `build:mac` stops with `spawn codesign ENOENT`.

## Electrobun

### Try your game in the Electrobun window

```bash
bun run start:electrobun
```

This builds a development version of the app (`build/electrobun/dev-linux-x64/MyGame-dev/` on Linux) and opens it, with your game in a 960×540 window. Don't give that one to players.

### Build the app

The starter's `bun run build:electrobun` also builds the development version. For the version you give players, run Electrobun's build with its `stable` environment:

```bash
bunx electrobun build --env=stable
```

This builds the app for the system you run it on and puts what you give players in `build/electrobun/artifacts/`. On Linux:

| File | What it is |
| :--- | :--- |
| `stable-linux-x64-MyGame-Setup.tar.gz` | The installer (about 37 MB for the starter). |
| `stable-linux-x64-MyGame.tar.zst` | The app itself, compressed. |
| `stable-linux-x64-update.json` | The version and a fingerprint of the app, for Electrobun's updater. |

The names come from `app.name` in `electrobun.config.ts`, without spaces. The stable package was built on Linux for this page but not installed.

### Name, identifier and version

In `electrobun.config.ts`:

- `app.name` is the name players see.
- `app.identifier` is a unique id for the game, written as a reversed domain (`com.studio.game`).
- `app.version` is the app's version.

### What goes into the package

Only what the `copy` block of `electrobun.config.ts` lists: `index.html`, `engine/core`, `engine/debug`, `assets`, `js` and `style`. If your game loads files from a folder of its own, add a line for it:

```ts
'data': 'views/mainview/data',
```

### What doesn't work in 2.8.1

The Electrobun app shows your game, plays it and keeps its saves. But the game can't talk to the app's window: `index.html` doesn't load the script Electrobun builds to connect the two, so the game behaves as it would in a browser tab. Compared with the Electron app:

- The window has no title from the `'Name'` setting.
- The settings screen never shows the window sizes, even with `'ForceAspectRatio': 'Global'`.
- Closing the window closes the app at once, without the "Do you want to quit?" question.

If these matter to your game, use Electron.

### Linux system libraries

The Electrobun app shows the game with the system's own WebKitGTK, so on Linux it needs these libraries, on your computer and on your players': `libwebkit2gtk-4.1`, `libjavascriptcoregtk-4.1` and `libayatana-appindicator3`. On Arch Linux they come in the `webkit2gtk-4.1` and `libayatana-appindicator` packages; other distributions name their packages differently.

## Where desktop apps keep saves

Both apps keep saves the way a browser does, with the `IndexedDB` setting the starter uses, in the app's own storage on the player's computer. The Electron app's storage is in Electron's folder for the app, named after `productName`: on Linux, `~/.config/My Game/` for the starter. Renaming `productName` after release points the app at a new, empty folder, without the player's saves.

> [!WARNING]
> Keep the `Storage` setting's `'Adapter'` as `'IndexedDB'`. The `FileSystem` adapter listed in [Storage Engine](../../configuration-options/storage-engines.md) needs the desktop app to answer its requests, and neither of the starter's apps does in 2.8.1: with it, the Electron app stays an empty window.
