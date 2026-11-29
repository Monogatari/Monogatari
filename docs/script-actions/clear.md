---
title: Clear
order: 5
description: Empty the text box, or start a new page of NVL text.
---

# Clear

`clear` empties the text box: the text, the speaker's name and the side image. On an [NVL page](dialogs.md#nvl-a-page-of-text) it starts a new, empty page and stays in NVL.

## Syntax

```js
'clear'
```

It takes no other words.

## Pause on an empty text box

`clear` moves on by itself, so the next line would replace the text at once. Follow it with a [`wait`](wait.md) to leave the text box empty for a moment:

```js
monogatari.characters({
  'y': { name: 'Yui', color: '#c28cf0' },
});

monogatari.script({
  'Start': [
    'y I need a moment to think...',
    'clear',
    'wait 2000',
    'y Okay, I\'ve decided!',
    'end',
  ],
});
```

After Yui's first line, the next click empties the text box. Two seconds later her second line starts.

## Start a new NVL page

On an NVL page, lines pile up until something empties the page. `clear` does that and keeps the NVL page, so the next `nvl` line starts at the top:

```js
monogatari.script({
  'Start': [
    'nvl The rain had not stopped for three days.',
    'nvl Every afternoon the same grey light came through the windows.',
    'clear',
    'nvl The next morning, the sky was clear.',
    'end',
  ],
});
```

The third line shows alone, at the top of a fresh page.

## When you don't need it

Each normal line already replaces the one before it, and a line that isn't NVL leaves the NVL page by itself. Use `clear` for an empty text box or a new NVL page, not between ordinary lines.

## How it advances

The game moves on to the next statement at once, without waiting for a click.

## Going back

`clear` isn't a statement the player stops at. Going back over it shows the line before it again, and on an NVL page it brings back the page `clear` emptied.

## What the debug module reports

`clear` has no error dialogs of its own.

## Related pages

- [Dialog](dialogs.md): lines of text and NVL pages.
- [Hide Text Box](hide-textbox.md): hide the text box altogether.
- [Wait](wait.md): pause before the next statement.
