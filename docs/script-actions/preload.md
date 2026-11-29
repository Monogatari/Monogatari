---
title: Preload
order: 27
description: Download scenes, images, sprites and audio before the story needs them, so they show and play without a wait.
---

# Preload

`preload` downloads an asset before the story needs it, so that when the scene shows or the music starts, it does so at once instead of waiting for the download. It matters most for a game played over the internet: big music files and scene images can take a few seconds on a slow connection.

You can preload one asset, a character's sprite, or a **block**: a list of assets you name once and preload together, such as everything a chapter uses.

## Syntax

```js
'preload <kind> <name> [blocking]'
'preload character <id> <sprite> [blocking]'
'preload block <block> [blocking]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<kind>` | `music`, `sound`, `voice`, `scene` or `image` | (required) | The kind of asset. The plural works too: `sounds`, `voices`, `scenes`, `images`. |
| `<name>` | text | (required) | The name the asset was declared with, in `monogatari.assets()`. Unlike `play` and `show`, `preload` only takes declared names, not file names. |
| `character <id> <sprite>` | text | | A character's sprite: the character's id and the sprite's name in its `sprites`. |
| `block <block>` | text | | A block you registered (see [Preload a whole chapter](#preload-a-whole-chapter)). |
| `blocking` | word | off | Wait until the download is done before going on. Without it, the game goes on at once and the download continues behind it. |

## What preloading does

- **Music, sounds and voices** are downloaded and decoded, and kept in memory: the next `play` of that name starts without downloading anything. The decoded audio is also stored in the browser's IndexedDB storage, in a database named after your game (`my-visual-novel_AudioCache` for the starter game's `Name`), so in a later session, preloading it again reads it from there instead of downloading it.
- **Scenes, images and sprites** are downloaded and kept: the next `show scene`, `show image` or `show character` of that name shows the picture without downloading it again.

Other kinds, such as videos, can't be preloaded: the console says *No loader registered for category "video"*, and the game goes on.

## Preload the next scene

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
  'nightLight': 'night-light.jpg',
});

monogatari.assets('music', {
  'theme': 'theme.mp3',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'preload scene nightLight',
    'preload music theme',
    'y It\'s getting late.',
    'y Let\'s stay until the lamps come on.',
    'show scene nightLight',
    'play music theme with loop',
    'y Here we are.',
    'end',
  ],
});
```

Put the scenes in `assets/scenes/` and `theme.mp3` in `assets/music/`. The two `preload` statements start the downloads while the player reads Yui's first lines, so the night scene and the music are ready when the story gets there.

## Wait for an asset with `blocking`

```js
'preload music theme blocking'
```

With `blocking`, the next statement runs only once the asset is downloaded and decoded, and the player's clicks do nothing meanwhile. Use it right before an asset that must not be late, such as music that starts with a scene; without `blocking`, `preload` never holds the game up.

## Preload a whole chapter

A block names a list of assets. Register your blocks in `js/script.js`:

```js
monogatari.action('Preload').blocks({
  'chapter_one': {
    scenes: ['afternoon', 'nightLight'],
    music: ['theme'],
    sounds: ['bell'],
    images: ['letter'],
    characters: {
      'y': ['happy', 'smiling'],
    },
  },
});
```

Then preload it with one statement:

```js
'preload block chapter_one blocking'
```

| Key in a block | Holds |
| --- | --- |
| `music` | names declared with `monogatari.assets('music', …)` |
| `sounds` | names declared with `monogatari.assets('sounds', …)` |
| `voices` | names declared with `monogatari.assets('voices', …)` |
| `scenes` | names declared with `monogatari.assets('scenes', …)` |
| `images` | names declared with `monogatari.assets('images', …)` |
| `characters` | an object: each character's id, with a list of its sprite names |

Use these keys exactly as written: in a block, `sound` or `scene` (singular) isn't recognized, and those assets are skipped (the console says *No loader registered for category "sound" in block …*).

Registering blocks again adds to the ones you have; a block with the same name replaces the old one.

### The `default` block loads with the game

A block named `default` is preloaded when the game starts, while the loading screen shows, if the `Preload` setting in `js/options.js` is `true` (it is in the starter game) and the game is served. Put in it what the first minutes of the story need:

```js
monogatari.action('Preload').blocks({
  'default': {
    scenes: ['afternoon'],
    music: ['theme'],
  },
});
```

Without a `default` block, the loading screen instead downloads every asset you declared, so the browser has them in its cache. See [Configuration](../configuration-options/README.md) for the `Preload` setting.

## Opened from a file

Images, scenes and sprites preload with the game opened from its file. Audio is skipped: the browser won't let the game read the track's data, so there is nothing to keep ready, and the track plays when its `play` statement runs, through a plain audio player. The `default` block isn't loaded at startup either. See [What works opened from a file](../start-here/open-your-game.md#what-works-opened-from-a-file).

Before 2.9.0, preloading audio opened from a file logged an error for each track (*Preload: Failed to preload music asset "theme"*).

## How it advances

Without `blocking`, the game moves on to the next statement at once. With `blocking`, it moves on when the asset, or every asset of the block, has loaded.

`preload` never fails the statement. An asset it can't load is reported in the browser's console, and the game goes on:

- *Preload: Asset "&lt;name&gt;" not found in category "&lt;kind&gt;"*: the name isn't declared.
- *Preload: Character "&lt;id&gt;" not found*: no character has that id.
- *Preload: Sprite "&lt;sprite&gt;" not found for character "&lt;id&gt;"*: the character has no sprite of that name in its `sprites` (expressions can't be preloaded).
- *Preload: Block "&lt;block&gt;" not found*: no block of that name is registered.
- *Preload: Failed to preload …*: the file couldn't be downloaded or decoded.

A name that isn't declared also opens an error dialog while you develop (see below).

## Going back

`preload` isn't a statement the player stops at, and going back past it changes nothing: what was loaded stays loaded. To free memory, use [`unload`](unload.md).

## What the debug module reports

A name the game never declared, the most common mistake, opens a dialog once the statement's files have finished:

| Title | When |
| :--- | :--- |
| There is no file to preload for "…" | A `preload music`, `preload scene`, `preload character` (and so on) statement names something that isn't declared. The title shows the kind and the name, like `music: afternon`. |
| The preload block "…" names files your game never declared | A block, the `default` one included, lists names that aren't declared. **Names Not Declared** lists them all, each with its kind (`scenes: hal`, `characters: y happy`). The rest of the block is preloaded. |

The other problems in [How it advances](#how-it-advances), such as a file that can't be downloaded, are only reported in the browser's console. A file of the `default` block that fails to load also opens the dialog [Some of your game's files could not be preloaded](../help/diagnosing-errors.md#files-music-and-saving).

## Related pages

- [Unload](unload.md): free what you preloaded.
- [Play Music](play-music.md), [Show Scene](show-scene.md), [Show Image](show-image.md), [Characters](characters.md): the statements that use preloaded assets.
- [Configuration](../configuration-options/README.md): the `Preload` setting and the loading screen.
- [Extending Monogatari](../extending/README.md): the Preload action's `registerLoader()`, `registerCategory()` and `registerAlias()`, for kinds of assets of your own.
