---
title: Diagnosing Errors
order: 1
description: How Monogatari 2.8.1 tells you what went wrong, through error dialogs and the browser console, with every error dialog listed by its title.
style: styles/docs.css
---

# Diagnosing Errors

Monogatari tells you about a problem in two places. While you make your game, it opens an **error dialog** over the game. The **browser console** keeps a log with more detail, if your browser has one. The last part of this page lists every error dialog Monogatari 2.8.1 can open, so you can look one up by the words in its title.

If you're new to all of this, [When something goes wrong](../start-here/when-something-goes-wrong.md) walks you through a first error in a small game. For problems that open no dialog at all, see [Troubleshooting](troubleshooting.md).

[TOC]

## Where each kind of report shows up

| Report | When you see it | What it needs |
| :--- | :--- | :--- |
| [Error dialog](#error-dialogs) | Monogatari can't run a statement, or one of your `.js` files has a typo. | The debug file and a debug level above `0`. The starter game has both. |
| [Browser console](#the-browser-console) | Always, as a log you open yourself. | A browser with developer tools. Browsers on a computer have them; most phone and tablet browsers don't. |

On a phone or a tablet, the error dialogs are usually all you have. They are part of the page, so they open there too.

## Error dialogs

An error dialog opens over your game when Monogatari runs into something it can't do: a `jump` to a label that doesn't exist, a character nobody declared, a function in your script that failed. Here is the one a `'jump Rooftop'` statement opens when the script has no label called `Rooftop`:

![An error dialog titled "The label "Rooftop" does not exist", with the missing label, the labels the script has, the statement, its label and step, and a help section|The dialog for a jump to a label that doesn't exist](../assets/help/error-dialog.webp)

Each dialog has the same parts:

- **The title and the line under it** say what went wrong. The [list of error dialogs](#every-error-dialog) below is sorted by topic and gives each title.
- **Details** shows what Monogatari was doing. Most dialogs about a statement name the **Statement**, the **Label** it's in and its **Step**: the position of the statement in that label, counting from `0`. Step `3` is the fourth statement of the label.
- **You may have meant one of these** lists every name of that kind your game has (every label, every character), so you can spot the one you meant. It isn't a list of close matches.
- **Help** says how to fix it, often with an example.
- **Need More Help?** lists places to ask. [Help](README.md#ask-for-help) says where to ask today and what to include.
- **Ok**, at the bottom, closes the dialog. Scroll down to reach it when the dialog is taller than the screen.

The dialog has no copy button. To paste an error into a question, select its text with the mouse (or a long press on a phone) and copy it.

### What happens to the game after an error

Most errors about a statement stop that statement: it doesn't run, and the game stays on the line before it. After that, the game often stops answering: clicks, the space bar and **Back** do nothing. Fix the statement, save the file and reload the page. To look around the game without reloading, **Quit** in the quick menu (or <kbd>Shift</kbd> + <kbd>Q</kbd>) still takes you back to the main menu.

Some errors only warn you, and the game goes on. The [list below](#every-error-dialog) says what each one does.

### When several errors happen at once

The dialogs open one after another: closing one shows the next. That only happens while the game runs on your own computer, opened from its file or from a local server (an address that starts with `file://`, `http://localhost` or `http://127.0.0.1`). Anywhere else, only the first dialog opens, and the rest are lost.

### When the dialogs show

The dialogs need two things, and the starter game has both:

1. **The debug file.** `index.html` loads `engine/debug/debug.js` before the engine, with this line:

   ```html
   <script src="./engine/debug/debug.js"></script>
   ```

2. **A debug level above `0`.** `js/main.js` sets it with this line, near the top of the file:

   ```js
   monogatari.debug.level(5);
   ```

Without the debug file, or with the level at `0`, the same problems open no dialog. The statement still fails in the same way, and only the console's step-by-step trace, at level `4` or `5`, mentions it (as `Will Apply Failed.` and the reason). Keep both while you make your game.

### A typo in one of your files

When a `.js` file of your game has a mistake the browser can't read past, like a missing comma, this dialog opens as the page loads:

![An error dialog titled "An Unknown Error Occurred", with the message "Uncaught SyntaxError: Unexpected string", the file js/script.js and line 88, and a help section|A missing comma in js/script.js, with the game served from a local server in Chrome](../assets/help/unknown-error.webp)

- **The line under the title** is the browser's own message. Browsers word it differently: for the same missing comma, Chrome says `Uncaught SyntaxError: Unexpected string` and Firefox says `SyntaxError: missing ] after element list`. Neither says "comma", so read it as "something is wrong around here".
- **File** is the file with the mistake.
- **Line** is the line where the browser noticed it. For a missing comma, that's the line **after** the one that needs the comma. In the example, line 87 of the starter game's `js/script.js` lost its comma, and the dialog says line 88.

> [!WARNING]
> In Chrome, with the game opened from its file (the address starts with `file://`), this dialog can't tell where the mistake is: the message is only `Script error.`, **File** is empty and **Line** is `0`. Open the [console](#the-browser-console), which names the file and the line. Firefox's dialog names the file, but its line is `0` too.

What comes after the dialog depends on the file:

| File with the typo | What you see |
| :--- | :--- |
| `js/script.js` | A second dialog, *"Start" Label was not found*, with no labels listed, and then an empty screen: the browser stopped reading the file, so the game has no script. |
| `js/options.js` | The game starts, but with the engine's default settings instead of yours. |
| `js/storage.js` | The game starts, without the variables you declared there. |
| `js/main.js` | An empty screen and no dialog at all: `js/main.js` sets the debug level and starts the game, and neither happened. Only the console shows the error. |

[Troubleshooting](troubleshooting.md#the-game-doesnt-start-after-i-edited-a-file) lists the usual typos and how to find them.

This dialog only opens for errors while the page loads. Once the game runs, an error in your own code opens a dialog only when it comes from a function statement in your script (see [Functions in your script](#functions-in-your-script)). An error anywhere else, in a timer or a listener of yours, goes to the console only.

### Before you release your game

Turn the dialogs off before you publish your game, so players never see them: delete the `debug.js` line from `index.html`, and change the level in `js/main.js` to `0`. See [Releasing on the web](../guides/releasing/web.md).

## The browser console

The **console** is a panel of your browser's developer tools where pages write messages. Monogatari writes what it does and what goes wrong there, and the browser adds its own errors: a mistake in a `.js` file, with the file name and line number, or a file it couldn't load.

To open it on a computer:

| Browser | Windows and Linux | macOS |
| :--- | :--- | :--- |
| Chrome, Edge | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> | <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>J</kbd> |
| Firefox | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd> | <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>K</kbd> |
| Safari | | Turn on the developer features in Safari's settings (the **Advanced** tab) once, then <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>C</kbd>. |

In Chrome, Edge and Firefox you can also right-click the page, choose **Inspect**, and pick the **Console** tab.

Errors are red. Click the file name at the end of an error (like `script.js:88`) to see the line it points at.

### How much Monogatari prints

`monogatari.debug.level()` in `js/main.js` sets how much Monogatari writes to the console. Each level includes everything from the levels below it:

| Level | What Monogatari prints | Error dialogs |
| :--- | :--- | :--- |
| `0` | Nothing of its own debug log. | No |
| `1` | Errors. | Yes |
| `2` | Errors and warnings. | Yes |
| `3` | The same as `2`: Monogatari 2.8.1 prints nothing at this level. | Yes |
| `4` | The above, plus a step-by-step trace of every statement, click and check. | Yes |
| `5` | The same as `4`. The starter game uses this level. | Yes |

The level works with or without the debug file: without it, the console still shows the trace at level `4` or `5`, only the dialogs are gone.

Some messages print whatever the level: the browser's own errors, a few warnings Monogatari writes directly to the console (listed in [Troubleshooting](troubleshooting.md#the-console-shows-warnings-but-the-game-works)), and, with the debug file loaded, lines that start with `[Pandora]` and list each part of the interface as it's added to the page.

### Find out why the game won't move

At level `4` or `5`, every click or key press that doesn't move the game forward writes its reason to the console:

```text
Proceed Prevented
Reason: Error: Choice is waiting for input
```

A click on the game itself writes `Click Proceed Prevented` instead. The usual reasons, after `Reason:` (most start with `Error:`):

| Reason | What's holding the game |
| :--- | :--- |
| `Choice is waiting for input` | A choice is on screen. Pick an option. |
| `Waiting for user input` | A text input is waiting for an answer. |
| `Message waiting for dismissal` | A message is open. Close it. |
| `Wait period has not ended` | A `wait` with a time is still counting. |
| `Video is still playing` | A video is playing in a mode that waits for its end. |
| `Extra condition check failed.` | Something else blocks the game: an error dialog is open, an earlier error stopped the game, the text box is hidden, or a function in your script is still running. The line above it lists what's blocking (`Engine Block: true` after an error, `Distraction Free: true` when the text box is hidden, `Block: true` while a function runs). |

[Troubleshooting](troubleshooting.md#the-game-stops-and-clicks-do-nothing) goes through each case.

## Every error dialog

Titles are written as the dialog shows them, spelling included. `…` stands for a name from your game. Under each title is the error's **id**: the dialog doesn't show it, but it's how the engine and the debug file (`engine/debug/debug.js`) name the error, so it helps when you search the engine's code or report a bug.

### The script and its labels

| Title | What it means and what to do |
| :--- | :--- |
| "…" Label was not found<br>`engine:script:label_not_found` | Opens right after the loading screen: the label the game starts at (the `Label` setting in `js/options.js`, `Start` in the starter game) isn't in the script. The screen stays empty. When **Labels Available** is empty, `js/script.js` didn't load: look for a typo in it ([An Unknown Error Occurred](#a-typo-in-one-of-your-files) opens first). Otherwise, make the setting and the label's name match exactly, capitals included. |
| The label "…" does not exist<br>`action:jump:label_not_found` | A `jump` names a label the script doesn't have. Fix the name in the statement or in the script. A line of narration that starts with the word `jump` is a `jump` too: start it with `narrator` (`'narrator jump for joy'`). The game stops on this statement. |
| Script Language "…" Was Not Found<br>`engine:script:language_not_found` | The `MultiLanguage` setting is `true`, and the script has no labels under the player's language. Either set `'MultiLanguage': false` in `js/options.js`, or group the labels under each language's name (`'English': { 'Start': [ … ] }`). See [Translating your game](../guides/translating-your-game.md). |
| Conditional condition returned a negative number "…".<br>`action:conditional:negative_value` | A `Conditional`'s `Condition` function returned a number below `0`. A number names the branch to run (`0` runs the branch called `'0'`). The game runs the `False` branch instead, or stops if there is none. |
| Conditional condition returned a non-integer value "…".<br>`action:conditional:non_integer_value` | The same for a number that isn't whole, like `1.5`. Round it, or return a branch name. |
| Conditional attempted to execute a non existent branch "…"<br>`action:conditional:branch_not_found` | The `Condition` function returned text that isn't the name of one of its branches. Return `true` (runs `True`), `false` (runs `False`) or the exact name of a branch. The game runs the `False` branch instead, or stops if there is none. |

A `Condition` function that throws an error opens no dialog: the `False` branch runs. See [Conditionals](../script-actions/conditionals.md).

### Characters and sprites

| Title | What it means and what to do |
| :--- | :--- |
| The character "…" does not exist<br>`action:show_character:character_not_found` | `show character` names an id that isn't declared with `monogatari.characters()`. Fix the id (capitals count), or declare the character. The game stops on this statement. |
| The sprite "…" for character "…" does not exist<br>`action:show_character:sprite_not_found` | The character has no sprite with that name in its `sprites`. **Available Sprites** lists the ones it has. The game stops on this statement. |
| The character "…" does not exist<br>`action:hide_character:character_not_found` | `hide character` names an id that isn't declared. **Statement** reads `"undefined"` in this dialog: use **Label** and **Step** to find it. The game stops on this statement. |
| The character "…" can't hide because it's not being shown<br>`action:hide_character:not_shown` | Nothing showed that character before this `hide character`. Add a `show character` before it, or remove the `hide`. The game stops on this statement. |
| The character "…" does not exist<br>`action:show_character_layer:character_not_found` | `show character` with a layer (`'show character y:face smile'`) names an id that isn't declared. The game stops on this statement. |
| The sprite "…" for layer "…" of character "…" does not exist<br>`action:show_character_layer:sprite_not_found` | The character's `layer_assets` has no asset with that name for that layer. **Available Sprites** lists the ones it has. The game stops on this statement. |
| The character "…" does not exist<br>`action:hide_character_layer:character_not_found` | `hide character` with a layer names an id that isn't declared. **Statement** reads `"undefined"`. The game stops on this statement. |
| The character layer "…" can't hide because it's not being shown<br>`action:hide_character_layer:layer_not_shown` | Nothing showed that layer before. Show it first, or remove the `hide`. The game stops on this statement. |

Character layers are an experimental feature: with `'ExperimentalFeatures': false`, the starter game's value, a statement with a layer isn't recognized and shows as a line of text instead of opening these dialogs. See [Character Layers](../script-actions/character-layers.md).

### Images, canvas and video

| Title | What it means and what to do |
| :--- | :--- |
| The image "…" can't hide because it's not being shown<br>`action:hide_image:not_shown` | Nothing showed that image before this `hide image`. The game stops on this statement. |
| The canvas mode provided ("…") is not valid.<br>`action:canvas:invalid_mode` | Use one of `modal`, `displayable`, `immersive`, `background` or `character`. The game stops on this statement. |
| The canvas object "…" was not found or is invalid<br>`action:canvas:object_not_found` | Declare the object with `monogatari.action('canvas').objects({ … })` in `js/script.js`, under the name you use in `show canvas`. The game stops on this statement. |
| The canvas "…" can't hide because it's not being shown<br>`action:hide_canvas:not_shown` | Nothing showed that canvas before this `hide canvas`. The game stops on this statement. |
| The video mode provided ("…") is not valid.<br>`action:video:invalid_mode` | Use one of `modal`, `displayable`, `immersive`, `fullscreen` or `background`. The game stops on this statement. |

### Messages, notifications, vibration and the text box

| Title | What it means and what to do |
| :--- | :--- |
| The message "…" was not found<br>`action:message:not_found` | Declare the message with `monogatari.action('message').messages({ … })`, under the name you use in `show message`. (The example in the dialog's help misspells `messages` as `mesages`; copy the name from here.) The game stops on this statement. |
| The notification "…" was not found<br>`action:notification:not_found` | Declare the notification with `monogatari.action('notification').notifications({ … })`, under the name you use in `show notification`. The game skips the statement and goes on. |
| The specified time was not an integer<br>`action:notification:invalid_time` | The time after a notification's name is in milliseconds, digits only: `'show notification Welcome 5000'`. The notification still shows, but doesn't close by itself. **Statement** reads `"undefined"`. |
| The specified time was not an integer<br>`action:vibrate:invalid_time` | `vibrate` takes milliseconds, digits only: `'vibrate 500'`, or a pattern like `'vibrate 500 100 500'`. Only opens in browsers that can vibrate. The game goes on. **Statement** reads `"undefined"`. |
| A dialog is being shown while the textbox is hidden<br>`action:dialog:textbox_hidden` | A line of dialog ran after `hide textbox`, so it went into the hidden text box and nobody can read it. Add `'show textbox'` before the line. The game goes on. |

### Functions in your script

These come from JavaScript you wrote in the script. The details include **Error Message**, the error your code threw; the console has the full error, with the file and line.

| Title | What it means and what to do |
| :--- | :--- |
| An error occurred while trying to run a Function.<br>`engine:run:function_error` | A function written as a statement of its own (`function () { … }` in a label) threw an error. The game stops there: clicks and **Back** do nothing until you reload. Fix the function. |
| An error occurred while trying to revert a Reversible Function.<br>`action:function:apply_error` | The `Apply` function of a `{ 'Function': … }` statement threw an error. The title says "revert" by mistake; the line under it says `Apply`. The game goes on to the next statement. |
| An error occurred while trying to revert a Reversible Function.<br>`action:function:revert_error` | The `Revert` function of a `{ 'Function': … }` statement threw an error when the player went back. The game still goes back. |

See [JavaScript](../script-actions/javascript.md) for functions in a script.

### Variables, languages and translations

| Title | What it means and what to do |
| :--- | :--- |
| Variable "{{…}}" does not exists in your storage<br>`engine:storage:variable_not_found` | A `{{name}}` in a line names a variable your storage doesn't have (the title shows it with its braces). **Part Not Found** is the first part of the name that's missing. The whole line then shows empty. Give the variable a starting value in `js/storage.js`. See [Variables and storage](../guides/variables-and-storage.md). |
| Translation for string "…" could not be found<br>`engine:translation:key_not_found` | An element of the interface has a `data-string` the player's language has no text for. Add the text with `monogatari.translation('English', { … })`, using that language's name, or fix the `data-string` if it's a typo. |
| Language could not be found<br>`engine:translation:language_not_found` | The player's language (the `Language` preference in `js/options.js`, or the one picked in the settings) has no interface texts at all. Every text of the interface opens this dialog again, so expect many. Use a language name the engine has (**You may have meant one of these** lists them, like `English` or `Español`), or add yours with `monogatari.translation()`. |
| Metadata for language "…" could not be found.<br>`component:language_selection_screen:metadata_not_found` | With `MultiLanguage` and `LanguageSelectionScreen` both `true`, the language selection screen shows a button for each language in the script, and one has no code and icon. Add them with `monogatari.languageMetadata('…', { code: '…', icon: '…' })`. When these dialogs name your labels (`Start`, `Yes`, `No`), the script isn't grouped by language: see *Script Language "…" Was Not Found* above. |

See [Translating your game](../guides/translating-your-game.md).

### Music and saving

| Title | What it means and what to do |
| :--- | :--- |
| The music "…" is not defined.<br>`engine:music:not_defined` | The `MainScreenMusic` setting in `js/options.js` names music that isn't declared with `monogatari.assets('music', { … })`. Declare it, fix the name, or set the setting to `''`. The main menu opens without music. |
| Error in component &lt;slot-container&gt; during connectedCallback | The **Error Message** says `Failed to open IndexedDB "…": The requested version (…) is less than the existing version (…)`. The `Version` setting in `js/options.js` is lower than it was when the browser last saved your game, and the browser refuses to open the saves: the save and load screens show none. Set `Version` back to the highest value it had, or higher. This is a [component error](#your-own-actions-and-components). See [Troubleshooting](troubleshooting.md#saves-disappeared-or-dont-load). |
| FileSystem storage requires a desktop environment<br>`engine:storage:filesystem_no_bridge` | The `Storage` setting's `Adapter` is `FileSystem`, which only works in the desktop builds, and the game runs in a browser. In the starter game this dialog never opens: the storage is set up while `js/options.js` loads, before `js/main.js` sets the debug level. Either way, the game quietly uses `IndexedDB` instead. Use `IndexedDB` for the web. |

### Your own actions and components

These come from code that extends the engine: an action, a component or a listener of your own. See [Extending Monogatari](../extending/README.md).

| Title | What it means and what to do |
| :--- | :--- |
| Unable to register component "…"<br>`engine:component:already_registered` | `monogatari.registerComponent()` ran after `monogatari.init()` for a tag that's already in use. Register your component before `init()`, outside the `$_ready` function in `js/main.js`. **Component / Tag** shows your component's code instead of its tag. |
| Unable to unregister component "…"<br>`engine:component:unregister_after_setup` | `monogatari.unregisterComponent()` ran after `monogatari.init()`. Components can only be removed before it. |
| Error in component &lt;…&gt; during …<br>`engine:component:lifecycle_error` | A component's code threw an error while it was added to the page or drawn (`connectedCallback`, `render` and the other life-cycle steps). **Error Message** and **Stack Trace** say where. The engine's own components open it too, when something they rely on fails, like the save list above. |
| An error ocurred while trying to execute a shouldProceed function.<br>`engine:lifecycle:should_proceed_error` | An action's or component's `shouldProceed()` threw before returning a promise, or didn't return one. A method written without `async` that returns nothing gives **Error Message** `Cannot read properties of undefined (reading 'then')`. Make it `async`. The game moves on anyway. |
| An error ocurred while trying to execute a willProceed function.<br>`engine:lifecycle:will_proceed_error` | The same for `willProceed()`. The game moves on anyway. |
| An error ocurred while trying to execute a shouldRollback function.<br>`engine:lifecycle:should_rollback_error` | The same for `shouldRollback()`, when the player goes back. The game goes back anyway. |
| An error ocurred while trying to execute a willRollback function.<br>`engine:lifecycle:will_rollback_error` | The same for `willRollback()`. The game goes back anyway. |
| engine:element:not_ready | Code used the game's element before the page created it: in `js/main.js`, a call like `monogatari.on()` outside the `$_ready` function. The dialog's title is the id and its message reads `[object Object]`, because it opens before the debug file has loaded its texts. Move the code inside `$_ready`, or inside the function `monogatari.init()` runs when it's done. |

### Errors that never open

The debug file also has these two, but Monogatari 2.8.1 never opens them:

| Title | Instead |
| :--- | :--- |
| The specified time was not an integer<br>`action:wait:invalid_time` | A `wait` with a time that isn't a number, like `'wait 5s'`, waits for a click, as `'wait'` with no time does. |
| Screenshot saving requires IndexedDB or custom storage<br>`engine:screenshots:storage_incompatible` | Nothing: no check uses it. |
