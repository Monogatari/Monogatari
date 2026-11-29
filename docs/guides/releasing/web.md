---
title: Web
order: 1
description: Put your game online as plain files, prepared by hand and uploaded to itch.io or any web host, and keep offline play and updates working.
style: styles/docs.css
---

# Web

Your game folder is already a website. To release it on the web, you make a copy of it without the parts meant for you, and upload that copy to a **web host**: a service that keeps your files on a server and gives them an address on the internet. Players open the address in any modern browser, on a computer, phone or tablet.

None of this needs a terminal or anything installed. The last part of this page shows a command that does some of the steps for you, if you have a computer with Bun.

[TOC]

## What a web host needs

- **Static files are enough.** A host that sends files as they are works. The game runs in the player's browser and keeps its saves there, so there's no server program or database to set up. The game's security rules (its Content-Security-Policy) are a `<meta>` tag inside `index.html`, so the host needs no special settings either.
- **`index.html` at the top** of what you upload. That's the page the host shows when someone opens your game's address.
- **Relative paths.** The starter game names every file relative to `index.html` (`./engine/core/monogatari.js`, `assets/icons/…`), so the game also works from a sub-folder of a site, which is how itch.io serves games. Write any path you add the same way: `assets/images/map.png`, never `/assets/images/map.png`.
- **File names that match exactly.** Most web hosts treat `Forest.png` and `forest.png` as two different files, even when your computer doesn't. Check that every name in your script matches the file, capital letters included.
- **HTTPS for offline play.** The game plays offline through its **service worker** (`service-worker.js`, a script the browser keeps running in the background that stores a copy of the game's files). Browsers only run it on secure addresses, the ones that start with `https://`. Over plain `http://` the game still plays, but only online.

## Give your game its name and icons

Do this once, in your game folder, so every release has it.

- **`js/options.js`**: `'Name'` is your game's name. The browser keeps the player's saves under it, so don't change it after your first release.
- **`index.html`**: set the `<title>`, the `<meta name="description">` and the `og:` tags near the top. Sites like social networks and chat apps read the `og:` tags to show a preview when someone shares a link to your game. Set `lang` on the `<html>` tag to your game's language.
- **`manifest.json`**: set `name` and `short_name`. Phones and tablets show them when a player installs the game (see [Mobile](mobile.md)).
- **`service-worker.js`**: at the top, set `name` to your game's name, with no spaces or special characters. It names the game's offline copy in the browser. When a new version of the service worker starts, it deletes the copies of older versions: every copy whose name starts with its own `name`. Two games that both keep the starter's `'Monogatari'` on the same site could delete each other's.
- **Icons**: replace the images in `assets/icons/` and `favicon.ico` with your own, at the same sizes and with the same file names. `index.html`, `manifest.json` and `service-worker.js` refer to them by name.

Large images and audio files make the game slow to load, above all on a phone connection. Export images at the size the game shows them and compress audio before you add them. [Asset Preloading](../../configuration-options/asset-preloading.md) explains how the game loads them ahead of time.

## Fix the service worker for sub-folders

The starter's `service-worker.js` lists the files it stores when it installs, and the first entry is `'/'`: the top of the whole website, not of your game's folder. When your game sits in a sub-folder of a site (as on itch.io) and the site's top address doesn't answer with a page, storing it fails, the service worker doesn't install, and the game never plays offline. Open `service-worker.js` and find this near the top:

```js
const files = [

	'/',
```

and add a dot, so it means your game's own folder:

```js
const files = [

	'./',
```

With `'./'`, the game installed its service worker and played offline both from the top of a site and from a sub-folder whose site had nothing at its top address. Make this change once, in your game folder.

## Prepare a release copy

<div class="docs-steps">

1. **Copy your game folder.** Name the copy something like `my-game-release`. You keep working in the original; the copy is what players get.

2. **Remove the debug module from the copy's `index.html`.** Open it in your text editor and delete these two lines:

   ```html
   <!-- Debug Library. Remove this file for release builds -->
   <script src="./engine/debug/debug.js"></script>
   ```

   The debug module checks your game and shows error dialogs. Those help you while you write the game and confuse players.

3. **Turn the console messages off in the copy's `js/main.js`.** Change the debug level to `0`:

   ```js
   monogatari.debug.level(0);
   ```

   The starter's `5` makes the engine write a message to the browser console for every step of the story, even without the debug module. At `0` it writes none. Warnings from the browser and the engine still show in the console.

4. **Delete what players don't need from the copy.** The list is below. A player's browser never asks for these files, so leaving them does no harm, but they make the upload bigger and show your project's internals.

5. **Open the copy's `index.html` in your browser** and start a game, to check it still loads.

</div>

What stays in the copy:

| Keep | What it is |
| :--- | :--- |
| `index.html` | The page that loads the game. |
| `favicon.ico` | The icon in the browser tab. |
| `manifest.json` | The name and icons a phone or tablet uses when it installs the game. |
| `service-worker.js` | Offline play and faster loading. |
| `assets/` | Your images, audio, video and fonts. |
| `js/` | Your script, options, storage and `main.js`. |
| `style/` | Your CSS. |
| `engine/core/` | The engine. |
| `engine/LICENSE` | The engine's license. |

Keep any folder of your own that the game loads, too (a `data/` folder you added, say).

What you can delete: `engine/debug/`, `engine/electron/`, `engine/electrobun/`, `types/`, `package.json`, `bun.lock`, `build-web.ts`, `serve.ts`, `electrobun.config.ts`, `jsconfig.json`, `jsconfig.node.json`, and the `node_modules/` and `build/` folders if your game folder has them. They are the starter's tools for desktop apps, the development server and code editors. Inside `engine/core/`, `monogatari.js.map` (about 5 MB) can go as well: browsers only read it when someone opens their developer tools.

## Upload to itch.io

itch.io hosts browser games and serves them over HTTPS.

<div class="docs-steps">

1. **Make a ZIP of the copy's contents.** Select the files and folders *inside* the release copy, not the folder itself, and compress them into a ZIP, so `index.html` sits at the top of the ZIP. Look for a compress or ZIP option in your file manager; on a phone or tablet, you need a file manager that can make ZIP files.

2. **Create a project on itch.io** and choose HTML as its kind of project.

3. **Upload the ZIP** and choose how players see the game: embedded in the page at a size you give, or behind a button that opens it full screen.

</div>

itch.io serves each game from a sub-folder of its own site, so make the [service worker change](#fix-the-service-worker-for-sub-folders) first. Its [HTML5 guide](https://itch.io/docs/creators/html5) limits what a game's ZIP may hold: at most 1,000 files, 500 MB once unpacked, 200 MB for any one file, and file names up to 240 characters including their folders. Check the guide for the current limits and every embed option.

## Upload to another web host

Any host that serves static files works. Upload the contents of your release copy so that `index.html` is at the top of your game's folder on the host, then open its address in your browser and start a game. Check that the address starts with `https://`, for offline play.

## Update a released game

Make a new release copy the same way and upload it in place of the old files. What returning players get, and when:

- **`index.html`** is new on their next visit.
- **Scripts and styles** (`js/`, `style/`, the engine): the next visit still runs the copy the browser kept, and downloads the new one meanwhile; the visit after that runs the new one.
- **Files under `assets/`** can keep the stored copy. If you replaced an image, sound or video *under the same file name*, open `service-worker.js` and change `version` (for example from `'0.1.1'` to `'0.1.2'`). The new service worker then starts a fresh copy and deletes the old one. New file names don't need it.
- When `service-worker.js` changes, a player who has the game open sees a bar at the top: "There is new content available, reload the page to get the latest version." Clicking it closes it.

![The starter game's title screen with a white bar across the top that says "There is new content available, reload the page to get the latest version."|The notice players see after you upload a new service-worker.js.](../../assets/guides/releasing-new-content.webp)

> [!WARNING]
> If you add a `<script>` or stylesheet to `index.html`, add its path to the `files` list in `service-worker.js` too, so the game can start offline. Every file in that list must exist on the host: if one is missing, the service worker doesn't install and the game never works offline.

If the update changes your script, read [Keep saves working when you update your game](../saving-and-loading.md#keep-saves-working-when-you-update-your-game) first, so players' saves still load.

## Optional: make the release copy with Bun

If you have a computer with [Bun](https://bun.sh) installed (a program that runs JavaScript tools on your computer) and you're comfortable in a **terminal** (the window where you type commands), the starter's `build-web.ts` does steps 1, 2 and 4 for you. In a terminal, in your game folder:

```bash
bun run build:web
```

It writes the release into `build/web/`, starting from an empty folder each time so files you deleted don't linger. It copies `assets/`, `engine/core/`, `engine/LICENSE`, `js/`, `style/`, `favicon.ico`, `manifest.json` and `service-worker.js`, and writes an `index.html` without the debug module's two lines. Your own `index.html` keeps them. It needs nothing besides Bun: no `bun install`.

- It copies `js/` and `service-worker.js` as they are, so set the debug level to `0` in `js/main.js` before you build (and back afterwards), and make the [service worker change](#fix-the-service-worker-for-sub-folders) in your game folder.
- It finds the debug module's lines by their exact text. Keep them as the starter writes them.
- A folder of your own at the top of your game folder (`data/`, say) isn't copied until you add its name to the `include` list in `build-web.ts`.

To try the release on your computer, serve the `build/web` folder with a local server, as described in [Open your game](../../start-here/open-your-game.md), and open the address it gives you.
