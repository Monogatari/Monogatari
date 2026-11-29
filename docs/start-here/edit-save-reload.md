---
title: Edit, Save, Reload
order: 5
description: The loop you'll use for every change to your game, tried on a first change, the game's title, and where Monogatari tells you about mistakes.
style: styles/docs.css
---

# Edit, Save, Reload

Every change to your game takes the same three steps: **edit** a file in your text editor, **save** it, and **reload** the game in your browser. This page walks through them once, with a small change: your game's title.

## Give the game a title

The starter game's main menu has no title, only its four buttons. You'll add one, and change the name the browser shows on its tab.

<div class="docs-steps">

1. **Open `index.html` in your text editor**, not in the browser. In your file manager, right-click it, choose **Open with**, and pick your editor. In a code editor, open the whole game folder (in Visual Studio Code: **File** › **Open Folder…**) and click `index.html` in the sidebar.

2. **Find the main menu.** It's on lines 105 and 106, inside `<body>`:

   ```html
   <main-screen>
     <main-menu></main-menu>
   ```

   Most editors can search the file: press <kbd>Ctrl</kbd>+<kbd>F</kbd> (<kbd>Cmd</kbd>+<kbd>F</kbd> on a Mac) and type `<main-screen>`.

3. **Add a line with your title between them.** The tutorial's story is called *After the Bell*:

   ```html
   <main-screen>
     <h1>After the Bell</h1>
     <main-menu></main-menu>
   ```

   `<h1>` and `</h1>` mark a title on a web page. Whatever you write between them shows on the main menu.

4. **Change the name on the browser's tab.** On line 7, replace the words between `<title>` and `</title>`:

   ```html
   <title>After the Bell</title>
   ```

   Leave the comment after it, the part between `<!--` and `-->`, as it is: the browser ignores it.

5. **Save the file**: <kbd>Ctrl</kbd>+<kbd>S</kbd>, or <kbd>Cmd</kbd>+<kbd>S</kbd> on a Mac.

6. **Reload the game in your browser**: click the reload button next to the address bar, or press <kbd>F5</kbd> (<kbd>Cmd</kbd>+<kbd>R</kbd> on a Mac). On a tablet or a phone, reload the preview the way your editor does it.

</div>

The main menu now shows your title, and the browser's tab shows the same name.

![The main menu with the title "After the Bell" at the top center and the buttons Start, Load, Settings and Help at the bottom right|The main menu after the change.](../assets/start-here/edited-title.webp)

If it still looks the same, check that you saved the file, and that the folder in the browser's address bar is the one you're editing.

```mermaid
flowchart LR
    edit["Edit a file"] --> save["Save it"]
    save --> reload["Reload the game"]
    reload --> look["Look at the result"]
    look --> edit
```

> [!TIP]
> On a computer, put the editor and the browser side by side, so you can change a line and see the result without switching windows.

## Served games keep a copy of your files

Opened from its file, a reload always shows your latest change. When the game is served at `http://localhost`, at `http://127.0.0.1` or at an `https://` address, the game keeps a copy of its own files, so it can load fast and play offline (the file `service-worker.js` does this). It checks that copy each time the game loads:

- **After you change a file in `js/` or `style/`,** a reload shows your change: the game asks the server for those files every time, and uses its copy only when the server doesn't answer.
- **After you replace a picture or a sound with a new file of the same name,** the first reload still shows the old one and fetches the new one meanwhile. Reload a second time and the new file is there.

If a reload shows an old file anyway, reload while holding <kbd>Shift</kbd>, which skips every copy the browser kept (checked in Chromium). Firefox can also keep a stylesheet it loaded before the game's copy was set up, the first time you opened the game: close Firefox and open the game again, and from then on a reload shows your changes.

[Your game's stylesheet](../style-and-design/stylesheet.md#when-a-change-doesnt-show) explains the same for styles.

## Each reload starts the game over

A reload brings back the main menu, and the story starts from the beginning when you press **Start**. To try a change near the end of your story without playing it all again, save the game there, reload, and load your save from the main menu's **Load** button. [Saving and loading](saving.md) shows how.

## Where Monogatari tells you about mistakes

Monogatari doesn't read through your whole script when the game starts. It finds a mistake when it reaches it:

- **A typo that breaks a file**, such as a missing comma in `js/script.js`, shows a dialog as soon as the page opens, and the main menu never appears.
- **A name the game can't find**, such as a character or a label that doesn't exist, shows a dialog when the story reaches that line.
- **Some mistakes show nothing**: a misspelled background shows a black screen, and a misspelled instruction shows up as text.

The dialogs come from the debug module, `engine/debug/debug.js`, which `index.html` loads while you make your game. Players never see them once you [share your game](share-your-game.md). [When something goes wrong](when-something-goes-wrong.md) explains each kind of message, and the mistakes that don't show one.

## Next

[Your first scene](your-first-scene.md): replace the sample story with your own.
