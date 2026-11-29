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
    body: 'You found the rooftop, {{player.name}}.',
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

Every other property is passed to the browser as it is, as an option of the notification. For example, `tag: 'rooftop'` makes a new notification with the same tag replace the old one instead of piling up. The [MDN page on notification options](https://developer.mozilla.org/en-US/docs/Web/API/Notification/Notification#options) lists them; which ones have an effect depends on the browser and the operating system.

## Show an achievement

```js
monogatari.action('Notification').notifications({
  'Achievement': {
    title: 'Achievement unlocked',
    body: 'You found the rooftop.',
    icon: 'assets/icons/icon_128x128.png',
  },
});

monogatari.assets('scenes', {
  'rooftop': 'rooftop.svg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#5bcaff',
  },
});

monogatari.script({
  'Start': [
    'y Let\'s go upstairs.',
    'show scene rooftop',
    'show notification Achievement 5000',
    'y What a view.',
    'end',
  ],
});
```

Put `rooftop.svg` in `assets/scenes/`. After the first line, the next click shows the rooftop, and Yui's next line shows right away. The notification appears outside the game and closes after five seconds.

## The player has to allow notifications

A page can only show notifications after the player allows them. The first time the game reaches a `show notification`, the browser asks the player, in its own small window, whether to allow notifications from the game.

- **While the browser asks**, the game waits: clicks don't move it on.
- **If the player allows them**, the notification shows, and so do all the later ones, without asking again.
- **If the player blocks them, or closes the question**, no notification shows, now or later, and the game goes on. The browser's console says *User denied notifications permission, none will be shown.*

Browsers only offer notifications to a secure page: a game served over `https://`, or from your own computer (an address that starts with `http://localhost` or `http://127.0.0.1`). On a plain `http://` web address, Chrome blocks them without asking, and the game goes on.

Players can change their answer later in the browser's settings for the site. While you test, check that your browser and your operating system aren't set to hide notifications (a "do not disturb" mode, for example).

## Browsers without notifications

In a browser that has no notifications at all, `show notification` fails, as described in [When a statement fails](README.md#when-a-statement-fails), and no error dialog explains it. If your game may run in such a browser, check first with a [Conditional](conditionals.md):

```js
monogatari.script({
  'Start': [
    'y Let\'s go upstairs.',
    {
      'Conditional': {
        'Condition': function () {
          return 'Notification' in window;
        },
        'True': 'show notification Achievement 5000',
        'False': 'next',
      },
    },
    'y What a view.',
    'end',
  ],
});
```

Where notifications are missing, the Conditional runs [`next`](next.md) instead, and the story carries on.

## How it advances

The game shows the notification and moves on to the next statement at once, unless the browser is asking the player for permission (see above). It doesn't wait for the player to read or close the notification.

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
