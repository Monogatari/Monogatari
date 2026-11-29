---
title: Asset Preloading
order: 8
description: How the Preload setting loads a game's images and audio behind the loading screen, and how the service worker lets a web game load faster and play offline.
---

# Asset Preloading

[TOC]

A game on the web downloads its images and sounds as it needs them, which can make a scene appear late or a sound start after its line on a slow connection. Monogatari has two ways to have them ready: preloading, which downloads them behind a loading screen before the main menu, and the service worker, which keeps a copy of the game's files in the player's browser for the next visits.

Both are for a game served from a website or a local server. A game opened from its `index.html` file (`file://`) uses neither: see [what works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

## The settings

| Setting | Type | Default | Starter game | What it does |
| :--- | :--- | :--- | :--- | :--- |
| `Preload` | `true` or `false` | `true` | same | Load assets behind the loading screen before the first screen. |
| `ServiceWorkers` | `true` or `false` | `true` | same | Register the starter game's `service-worker.js`, which keeps the game's files for later visits and offline play. |

Both are read once, while the game loads. Set them in `js/options.js` and reload.

## When preloading runs

Preloading runs once, after the game has set itself up and before its first screen (the splash screen or the main menu). It's skipped, with no loading screen, when:

- `Preload` is `false`;
- the game was opened from a file;
- the game runs as a desktop app (Electron or Electrobun) or a Cordova app, where the files are already on the device.

![A light gray screen with the title Loading, an empty bar and the text "Wait while the assets are loaded"|The loading screen while the game preloads.](../assets/configuration/loading-screen.webp)

The loading screen shows **Loading**, a bar and **Wait while the assets are loaded**. In 2.8.1 the bar stays empty while the files load. The screen closes when every file has loaded.

If a file can't be loaded, because it's missing or misspelled, preloading stops there: the game moves on to its first screen at once and the browser's console shows the error. The game still plays, and a missing file shows up again when the story uses it.

## Choose what to preload

### Without a `default` block: every asset

By default, the game preloads every file it knows about: each asset of every kind you registered with `monogatari.assets()` (music, voices, sounds, videos, images, scenes, gallery) and each sprite and expression of every character. Images are downloaded and decoded; other files are downloaded so the browser has them in its cache.

This is the right choice for a small game. For a large one, the loading screen may take long, and every video is downloaded before the main menu.

### With a `default` block: the assets the game needs first

A `default` block, set up with the [`preload` action](../script-actions/preload.md)'s `blocks()`, lists the assets to load before the main menu instead. The rest load when your script asks for them with `preload` statements, or when the story first uses them:

```js
monogatari.action('Preload').blocks({
	'default': {
		'scenes': ['classroom'],
		'music': ['afternoon'],
		'sounds': ['bell'],
		'characters': {
			'y': ['normal', 'happy']
		}
	}
});
```

Put it in `js/script.js`, next to your assets. The block's lists hold the names you gave the assets in `monogatari.assets()`, and for characters, the names of their sprites.

| Key | Holds |
| :--- | :--- |
| `scenes`, `images` | Scene and image names. They're downloaded, decoded and kept ready to show. |
| `music`, `sounds`, `voices` | Audio names. They're downloaded, decoded and kept ready to play. They're also stored, decoded, in a browser database named after your game (`my-visual-novel_AudioCache`), so the next visit doesn't download them again. |
| `characters` | An object of character identifiers, each with a list of sprite names. |

Use these keys exactly. A singular key such as `'sound'` is skipped, with **Preload: No loader registered for category "sound" in default block** in the console. Videos and the gallery can't be in a `default` block.

### Turn preloading off

```js
monogatari.settings({
	'Preload': false
});
```

The game goes straight to its first screen, and each file downloads when the story first uses it.

## The service worker

The starter game comes with `service-worker.js`, a script the browser runs next to the game to answer its requests for files. Once registered, it keeps a copy of the game's files in the browser, so later visits load faster and the game can be played offline after a first visit.

The game registers it when `ServiceWorkers` is `true` and the game is served over https, or from your own computer as `localhost` or `127.0.0.1`. Otherwise it plays without it and the console says why:

| Where the game runs | Console message |
| :--- | :--- |
| Opened from a file | **Service Workers are not available when opening the index.html file directly in your browser.** … |
| Served over plain `http://` from another address (a computer on your network, for example) | **Service Workers are not available in this browser or have been disabled in the engine configuration.** … |
| Desktop or Cordova app | Nothing: the app doesn't use it. |

### What it does with each file

| Files | What the service worker does |
| :--- | :--- |
| The files in its `files` list | Stores them when it installs, on the first visit: `index.html`, the engine, your `js` and `style` files, the manifest and the icons. |
| Pages (`index.html`) | Asks the network first, and uses its copy when the player is offline. |
| Files under `/assets/`, when the game is at the front of its website (`https://example.com/assets/…`) | Uses its copy when it has one, and only asks the network for files it doesn't have yet. |
| Other `.js` and `.css` files | Answers with its copy and refreshes the copy in the background, for the next visit. |
| Everything else | Asks the network first, and uses its copy when offline. |

Because those files come from its copy, a player who has visited once keeps seeing an image or a sound you replaced under the same file name. To make every player download everything again, change the `version` near the top of `service-worker.js`:

```js
// The name of your game, no spaces or special characters.
const name = 'Monogatari';

// The cache version.
const version = '0.1.1';
```

The next time a player opens the game, the new service worker installs, deletes the old copies and the game shows **There is new content available, reload the page to get the latest version.** at the top of the screen.

Change `name` too, to your game's name without spaces. Each service worker deletes the copies that have its name and another version, so two games on the same website that both keep `'Monogatari'` share one copy, and delete each other's as soon as their versions differ.

### A game in a folder of a website

The `files` list starts with `'/'`, the front page of the whole website. When your game lives in a folder (`https://example.com/my-game/`) and the website's front page doesn't exist, the service worker fails to install, and the game doesn't play offline (it still plays online). Change that first entry to `'./'`, the game's own folder. (In a folder, the files under `assets/` are also asked from the network first, like everything else.)

```js
const files = [

	'./',

	// General Files
	'manifest.json',
```

A test with a server whose front page answers "not found" confirmed both: with `'/'` nothing was stored, and with `'./'` the game installed, stored its files and reopened offline.

### Turn it off

```js
monogatari.settings({
	'ServiceWorkers': false
});
```

This stops the game from registering it. It doesn't remove a service worker a player's browser already has from an earlier visit: that one keeps answering until the player clears the site's data.

### Try it on your own computer

The service worker needs the game served. Putting it online is the way that needs no tools (see [Share your game](../start-here/share-your-game.md)); [Open your game](../start-here/open-your-game.md) lists other ways to serve it while you work. Preloading and the service worker then behave as they will for your players.

## Assets on another site

`AssetsPath` can point at another website, such as a storage service for your files:

```js
monogatari.settings({
	'AssetsPath': {
		'root': 'https://cdn.example.com/my-game'
	}
});
```

That site must:

- use `https://`. The `Content-Security-Policy` line at the top of the starter game's `index.html` only allows the game's own address and `https://` addresses; anything else is blocked, and the console says the content security policy refused it;
- send an `Access-Control-Allow-Origin` header that allows your game's address, for music, sounds and voices, which the game downloads to decode them. Without it, `play music` fails. Images show without it, but [save slot pictures](saving.md#save-slot-pictures) are black where they are.

The service worker doesn't keep files from another address for offline play.

## Related pages

- [Preload](../script-actions/preload.md): loading assets during the story, and the blocks.
- [Loading Screen](../components/loading-screen.md): the screen itself.
- [Web](../guides/releasing/web.md): publishing a web game.
