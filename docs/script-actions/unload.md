---
title: Unload
order: 37
description: Free the memory taken by assets you preloaded and no longer need.
---

# Unload

`unload` frees what [`preload`](preload.md) kept in memory: an asset, a character's sprites, a block, a whole kind of asset or everything. Use it in a long game, after a chapter whose scenes and music won't come back, so that the game doesn't hold on to them on devices with little memory, such as phones.

`unload` doesn't hide or stop anything: a scene on screen stays, music that's playing goes on. It only frees the copy kept for later. The next `show` or `play` of that asset loads it again (from the browser's own cache, if the browser still has the file).

## Syntax

```js
'unload <kind> <name> [permanent]'
'unload <kind> [permanent]'
'unload character <id> [<sprite>]'
'unload block <block> [permanent]'
'unload all [permanent]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<kind>` | `music`, `sound`, `voice`, `scene` or `image` | (required) | The kind of asset, as in `preload`. The plural works too. |
| `<name>` | text | every asset of the kind | The name the asset was declared with. Without it, every preloaded asset of that kind is freed. |
| `character <id> [<sprite>]` | text | every sprite | A character's sprite, or without the sprite's name, all of that character's preloaded sprites. |
| `block <block>` | text | | Every asset of a block registered with `monogatari.action('Preload').blocks()`. |
| `all` | word | | Everything preloaded, of every kind. |
| `permanent` | word | off | For audio: also delete the decoded copy that `preload` stored in the browser's IndexedDB storage for later sessions. See [Permanent](#permanent). |

## Free a chapter

```js
monogatari.assets('scenes', {
  'classroom': 'classroom.svg',
  'rooftop': 'rooftop.svg',
});

monogatari.assets('music', {
  'afternoon': 'afternoon.mp3',
});

monogatari.action('Preload').blocks({
  'chapter_one': {
    scenes: ['classroom'],
    music: ['afternoon'],
  },
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'preload block chapter_one blocking',
    'show scene classroom',
    'play music afternoon with loop',
    'y Chapter one starts here.',
    'stop music afternoon with fade 2',
    'show scene rooftop',
    'unload block chapter_one',
    'y Chapter two. We won\'t be back in that classroom.',
    'end',
  ],
});
```

Put the scenes in `assets/scenes/` and `afternoon.mp3` in `assets/music/`. When chapter two starts, the classroom and the music are freed from memory.

## Permanent

`preload` keeps decoded audio in two places: in memory, for this session, and in the browser's IndexedDB storage, so that preloading it again in a later session doesn't download it. Without `permanent`, `unload` only frees the memory: the stored copy stays for next time. With `permanent`, it deletes the stored copy too, and the next preload downloads the file again.

- `'unload music afternoon permanent'` deletes the stored copy of `afternoon`.
- `'unload block chapter_one permanent'` deletes the stored copies of the block's audio.
- `'unload music permanent'`, without a name, and `'unload all permanent'` delete **every** stored audio copy, of every kind: music, sounds and voices.

`permanent` changes nothing for scenes, images and sprites, which aren't stored that way.

## How it advances

The game moves on to the next statement at once. `unload` never fails the statement: a kind it doesn't know (`'unload video intro'`) or a block that isn't registered is only reported in the browser's console, and the game goes on. Unloading an asset that wasn't preloaded does nothing.

## Going back

`unload` isn't a statement the player stops at, and going back past it doesn't load anything again.

## What the debug module reports

`unload` opens no error dialog: what goes wrong is only reported in the browser's console.

## Related pages

- [Preload](preload.md): load assets ahead of time, and register blocks.
- [Configuration](../configuration-options/README.md): the `Preload` setting.
