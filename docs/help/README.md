---
title: Help
order: 9
description: What to do when your Monogatari 2.9.0 game shows an error or doesn't behave, answers to common questions, and how to ask for help.
style: styles/docs.css
---

# Help

Something went wrong, or you have a question. Start with the page that matches what you see.

<div class="docs-paths">

- [Diagnosing Errors](diagnosing-errors.md)
  An error dialog opened, or the console shows an error. What each part of a dialog means, how much the console shows, and every error dialog listed by its title.
- [Troubleshooting](troubleshooting.md)
  Something doesn't work and no dialog says why: the game was opened from its file, it stopped after you edited a file, an image doesn't show, the music won't play, saves are gone.
- [FAQ](faq.md)
  Short answers about the license, the tools you need, making games on a phone, keyboard shortcuts and saves.

</div>

If your game was made with an older version of Monogatari, see [Upgrading](../upgrading/README.md).

## Ask for help

When the docs don't answer it, ask:

- on the [Discord server](https://discord.gg/gWSeDTz);
- in [GitHub issues](https://github.com/Monogatari/Monogatari/issues/), for a bug in the engine itself.

### What to include

People can answer on the first try when your question has:

1. **The Monogatari version.** Type `monogatari.version` in the [console](diagnosing-errors.md#the-browser-console) to see it, like `'2.9.0'`. Without a console, say which zip you downloaded and when.
2. **The browser and the device**, like "Chrome on Windows" or "Safari on an iPhone", and whether the game was opened from its file (the address starts with `file://`) or from a web address.
3. **The error, word for word.** From an error dialog, select its text and copy it: the title, the line under it and the **Details**. From the console, copy the red lines.
4. **The part of your code it's about**, with about five lines before and after. For a script, include the label it's in.
5. **What you expected and what happened instead**, when there's no error at all.

Paste code as text, not as a screenshot, and keep its indentation so people can see where each statement and label starts and ends:

```js
monogatari.script({
  'Start': [
    'show scene #f7f6f6 with fadeIn',
    {
      'Choice': {
        'Dialog': 'y Have you already read some documentation?',
        'Yes': {
          'Text': 'Yes',
          'Do': 'jump Yes',
        },
        'No': {
          'Text': 'No',
          'Do': 'jump No',
        },
      },
    },
  ],
});
```
