---
title: Notifications
order: 21
description: Show a notification from the operating system, outside the game, such as an achievement or a reminder.
---

# Notifications

`show notification` asks the browser to show one of the player's system notifications: the small boxes their computer or phone shows in a corner of the screen or in its notification list, outside the game's window. Use it for things the player may notice even with another tab open: an achievement, a reminder, a message from a character. You register each notification once, under a name, and show it from the script by that name.

The game doesn't wait for the notification: it shows it and goes on.

## Syntax

```js
'show notification <name> [<milliseconds>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<name>` | text | (required) | The name the notification was registered with. Names are case-sensitive. |
| `<milliseconds>` | number | none | Close the notification after this long (1000 is one second). Without it, the operating system decides when it goes away. Only whole milliseconds count: `1500.9` is read as `1500`. |

## Register a notification

Register your notifications in `js/script.js`. The starter game registers one, called `Welcome`, near the top of that file, and its `Start` label shows it right after the first scene:

```js
monogatari.action('Notification').notifications({
  'Achievement': {
    title: 'Achievement unlocked',
    body: 'You saw the lamps come on, {{player.name}}.',
    icon: 'assets/icons/icon_128x128.png',
  },
});
```

Each call adds to the notifications already registered.

| Property | Type | What it does |
| --- | --- | --- |
| `title` | text | The notification's title. Required: the browser has nothing else to show as the title. |
| `body` | text | The text under the title. |
| `icon` | text | The address of an image shown next to the text, relative to `index.html`. The starter game's icons are in `assets/icons/`. |

`{{variables}}` work in every text property (see [Variables in statements](README.md#variables-in-statements)).

Every other property is passed to the browser as it is, as an option of the notification. For example, `tag: 'lamps'` makes a new notification with the same tag replace the old one instead of piling up. The [MDN page on notification options](https://developer.mozilla.org/en-US/docs/Web/API/Notification/Notification#options) lists them; which ones have an effect depends on the browser and the operating system.

## Show an achievement

```js
monogatari.action('Notification').notifications({
  'Achievement': {
    title: 'Achievement unlocked',
    body: 'You saw the lamps come on.',
    icon: 'assets/icons/icon_128x128.png',
  },
});

monogatari.assets('scenes', {
  'nightLight': 'night-light.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
  },
});

monogatari.script({
  'Start': [
    'y Let\'s wait for the night.',
    'show scene nightLight',
    'show notification Achievement 5000',
    'y Look, the lamps.',
    'end',
  ],
});
```

Put `night-light.jpg` in `assets/scenes/`. After the first line, the next click shows the palace at night with its lamps lit, and Yui's next line shows right away. The notification appears outside the game and closes after five seconds.

## The player has to allow notifications

A page can only show notifications after the player allows them. The first time the game reaches a `show notification`, the browser asks the player, in its own small window, whether to allow notifications from the game.

- **The game doesn't wait for the answer.** It goes on at once, so a question the player doesn't see, or answers later, never holds the story.
- **If the player allows them**, the notification shows as soon as they do, and so do all the later ones, without asking again.
- **If the player blocks them, or closes the question**, no notification shows, now or later. The browser's console says *User denied notifications permission, none will be shown.*

Before 2.9.0, the game waited while the browser asked, and clicks didn't move it on.

Browsers only offer notifications to a secure page: a game served over `https://`, or from your own computer (an address that starts with `http://localhost` or `http://127.0.0.1`). On a plain `http://` web address, Chrome blocks them without asking, and the game goes on.

Players can change their answer later in the browser's settings for the site. While you test, check that your browser and your operating system aren't set to hide notifications (a "do not disturb" mode, for example).

## Browsers without notifications

In a browser that has no notifications at all, `show notification` shows nothing and the game goes on. The console says *Notifications are not supported in this platform.* A browser that has them but refuses to create one from the page is treated the same way, and the console says *The notification could not be shown in this platform.*

Before 2.9.0, the statement failed in those browsers, as described in [When a statement fails](README.md#when-a-statement-fails).

## How it advances

The game shows the notification and moves on to the next statement at once. It doesn't wait for the player to allow notifications, or to read or close the notification.

## Going back

`show notification` isn't a statement the player stops at. Going back passes over it and leaves the notification where it is: it isn't closed or shown again.

## What the debug module reports

| Dialog title | When | What to do |
| --- | --- | --- |
| `The notification "<name>" was not found` | No notification is registered under that name. The dialog lists the registered ones under *You may have meant*. No notification shows, and the game goes on. | Fix the name (it's case-sensitive), or register the notification. |
| `The specified time was not an integer` | The word after the name isn't a number: `'show notification Achievement soon'`. The notification still shows, without closing on its own. | Write the time as a number of milliseconds: `5000`. |

## Related pages

- [Message](message.md): a window inside the game that the player closes to go on.
- [Conditionals](conditionals.md): run one statement or another depending on a function.
- [Vibrate](vibrate.md): another statement that depends on what the device can do.
