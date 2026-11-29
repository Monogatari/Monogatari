---
title: Music and Sound
order: 9
description: Add a bell and background music to the story, stop the music at each ending, and serve the game to hear them.
style: styles/docs.css
---

# Music and Sound

A bell rings when the story starts, and quiet music plays in the classroom until the ending. On this page you add both.

> [!IMPORTANT]
> In Monogatari v2, music, sounds and voices only play when the game is **served**, at an address that starts with `http://` or `https://`. Opened from its file, the game stays silent, and a `play` statement in the wrong place can stop it. Write this page's changes either way, then hear them served: [Serve your game](open-your-game.md#serve-your-game) lists ways that need no tools.

## Declare the audio files

Like backgrounds, music and sounds are assets: you give each file a name before the script uses it. The tutorial assets you copied earlier put `afternoon.mp3` in `assets/music/` and `bell.mp3` in `assets/sounds/`.

In `js/script.js`, find the lists of music and sounds, above the backgrounds, and fill them in:

```js
// Define the music used in the game.
monogatari.assets ('music', {
  'afternoon': 'afternoon.mp3',
});
```

```js
// Define the sounds used in the game.
monogatari.assets ('sounds', {
  'bell': 'bell.mp3',
});
```

The difference between the two: **music** is meant to play for a while, often over and over, and **sounds** are short effects that play once. Monogatari keeps them apart, and players set the volume of each on the **Settings** screen.

## Play them in the script

Add four statements to the script you have: `'play sound bell'` and `'play music afternoon with loop'` at the start, and `'stop music with fade 3'` before each ending's `centered` line. The whole script, with them:

```js
monogatari.script ({
  'Start': [
    'show scene #2b2340',
    'play sound bell',
    'The last bell of the day rings.',
    'show scene classroom with fadeIn',
    'play music afternoon with loop',
    'Everyone hurries out, and soon the classroom is empty.',
    'Someone left a notebook on the desk by the window.',
    'show character y normal with fadeIn',
    "y Oh, you're still here too?",
    'show character y surprised',
    'y Hey, look. Someone forgot their notebook.',
    {
      'Choice': {
        'Dialog': 'y What should we do with it?',
        'Read': {
          'Text': 'Read the first page',
          'Do': 'jump ReadIt',
        },
        'Return': {
          'Text': 'Find its owner',
          'Do': 'jump ReturnIt',
        },
      },
    },
  ],

  'ReadIt': [
    'show character y happy',
    'y Only the first page. Nobody will know.',
    'The first page is a drawing of this classroom, with two people by the window.',
    'show character y normal at left',
    'show character m surprised at right with fadeIn',
    'm That... is my notebook.',
    'show character y sad at left',
    'y Sorry, Mio. We should have asked first.',
    'show character m happy at right',
    "m It's fine. You two are in the drawing anyway.",
    'stop music with fade 3',
    'centered Ending 1 of 2: The Drawing',
    'end',
  ],

  'ReturnIt': [
    'y It says Mio on the cover. She always goes to the rooftop after class.',
    'show scene rooftop with fadeIn',
    'show character y normal at left with fadeIn',
    'show character m normal at right with fadeIn',
    'y Mio! We found your notebook.',
    'show character m surprised at right',
    'm My notebook! I looked everywhere for it.',
    'show character m happy at right',
    'm Thank you. Do you want to see what I was drawing?',
    'stop music with fade 3',
    'centered Ending 2 of 2: The Rooftop',
    'end',
  ],
});
```

What the new statements do:

- **`'play sound bell'`** plays the sound called `bell` once.
- **`'play music afternoon with loop'`** starts the music called `afternoon`. `with loop` makes it start over each time it ends, so it plays until something stops it.
- **`'stop music with fade 3'`** lowers the music over three seconds until it's silent. The game waits for those three seconds, then shows the ending's title. Without `with fade 3`, the music stops at once.

The two `play` statements don't wait for the player: the game goes straight on to the next statement while the sound plays.

## Hear it

Serve the game, open it, and click **Start**. The bell rings over the dark screen, and the music starts when the classroom appears. At each ending, the music fades out, and the ending's title shows once it's silent.

Opened from its file, you'll hear nothing, and the game needs one extra click at two places: after **Start**, the text box stays empty until you click, and so it does after the classroom appears. That's the browser refusing to let the game read the audio files.

## Where a play statement can go

Each `play` statement in this script comes right after a `show scene`. That placement matters when the game is opened from its file:

| A `play` that comes right after… | Opened from the file |
| :--- | :--- |
| a statement that doesn't wait for a click, such as `show scene` or `show character` | The game waits for one extra click before it goes on. |
| a line of dialog or narration, or another `play` | **The game stops there for good.** No click moves it, and you have to reload the page. |

Served, every placement works. If a `play` has to come right after a line, test that part of your game served.

The same stop happens served when the audio file can't be found: a misspelled name, or a file missing from `assets/music/` or `assets/sounds/`. [When something goes wrong](when-something-goes-wrong.md#the-game-stops-before-a-play-statement) explains how to find it.

<details class="docs-more">
<summary>Music on the main menu</summary>

The `'MainScreenMusic'` setting in `js/options.js` plays a music on the main menu. Give it the name of a music you declared:

```js
  // Music for the Main Menu.
  'MainScreenMusic': 'afternoon',
```

This one plays opened from the file too. Browsers don't let a page play sound before the player has clicked on it, so the first time, the main menu may show *Click here to allow audio playback.* at the top; one click and the music starts.

</details>

## Next

[The player's name](the-players-name.md): Yui asks who you are.
