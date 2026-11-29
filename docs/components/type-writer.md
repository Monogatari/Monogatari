---
title: Type Writer
order: 8
description: The element that types each line letter by letter, with pauses, speed changes, text effects and your own markers.
style: styles/docs.css
---

# Type Writer

The type writer reveals a line one letter at a time, at the speed the player chose in the settings. Inside the line, markers in curly braces pause the typing, change its speed or give a part of the text an effect: `{shake}really{/shake}` makes that word shake. You never add a type writer yourself: the text box, each NVL line and the centered dialog make one, and you control it from your script's text and from `js/main.js`.

![The text box halfway through typing "This line is still being typed while you read it.", with a blinking cursor after the last letter|A line being typed, with the cursor turned on](../assets/components/type-writer.webp)

| | |
| --- | --- |
| Tag | `<type-writer>` |
| Where it lives | Created inside the [Text Box](text-box.md) (`[data-ui="say"]`), inside each NVL line, and inside the [Centered Dialog](centered-dialog.md) |
| Built on | `Component` |
| Source | [`src/components/type-writer/`](https://github.com/Monogatari/Monogatari/tree/v2.9.0/src/components/type-writer) |

[TOC]

## How fast it types

The delay between two letters is the player's **Text Speed** preference, in milliseconds, plus a random extra of up to half of it so the typing doesn't look mechanical. `js/options.js` starts it at `20`, and the [Settings Screen](settings-screen.md) slider sets it between `1` and `50`: the further right, the shorter the delay. Each line reads the preference when it starts typing, so a change from the slider or from your code applies from the next line.

When the player clicks while a line is still being typed, the line finishes instead of the game moving on. With the `InstantText` setting `true` (the starter game's value) the rest of the line appears at once, with its effects. With `false` (the engine's default) it's typed at full speed, skipping pauses.

These settings turn the animation off, so lines appear whole, with their effects:

| Setting or property | What it turns off |
| --- | --- |
| `TypeAnimation: false` | Typing for every line. It also hides the Text Speed slider. |
| `NarratorTypeAnimation: false` | Typing for the narrator's lines. |
| `NVLTypeAnimation: false` | Typing for NVL lines. |
| `CenteredTypeAnimation: false` | Typing for `centered` lines. |
| `type_animation: false` on a character | Typing for that character's lines. |

## Markers in your text

### Pause and speed

| Marker | What it does |
| --- | --- |
| `{pause:N}` | Stops typing for `N` milliseconds at that point. `{pause N}` works too. |
| `{speed:N}` | From that point, divides the delay between letters by `N`/100: `{speed:200}` types twice as fast, `{speed:50}` half as fast, `{speed:0}` as fast as the screen refreshes. |

```js
'y Well{pause:800}... {speed:50}I guess so.'
```

`{speed:N}` changes the speed the line has at that point, not the player's speed, so changes add up: after `{speed:20}`, a `{speed:100}` changes nothing and `{speed:500}` gets you back. Each line starts again at the player's speed.

### Effects

An effect wraps part of a line: `{name}text{/name}`. Every letter inside it gets a `data-effect-name` attribute, and the engine's stylesheet animates or styles the letters that have it. Effects can be nested: `{bold}{wave}now{/wave}{/bold}` gives each letter both.

```js
'y That was {shake}really{/shake} close. {whisper}Too close.{/whisper}'
```

| Group | Effects | What they look like |
| --- | --- | --- |
| Shaking | `shake`, `shake-hard`, `shake-slow`, `shake-little`, `shake-horizontal`, `shake-vertical` | The letters keep shaking, using the CSShake animations of the same names. |
| Waves | `wave`, `wave-slow`, `wave-fast` | The letters bob up and down one after the other. |
| Glitches | `glitch`, `glitch-hard`, `glitch-slow` | Colored fringes (`--effect-glitch-color-1` and `-2`) and small jumps every few seconds. |
| Style | `bold`, `italic`, `big`, `small`, `robotic` | Bold, italic, 1.3× size, 0.8× size, and a monospaced font. |
| Moods | `angry`, `scared`, `happy`, `sad`, `mysterious`, `excited`, `whisper`, `shout`, `dizzy`, `dreamy`, `static`, `rainbow`, `glow` | Combinations: `angry` is red, bold and shaking hard, `whisper` small, italic and faded, `shout` bigger, bold and shaking, `rainbow` cycles colors, `glow` pulses a glow, `mysterious` is purple with a slow glitch. |
| Entrances | `fade`, `fade-slow`, `blur`, `scale`, `scale-bounce`, `slide-up`, `slide-down`, `impact`, `redacted`, `invisible-ink`, `handwriting`, `strike`, `flicker` | Animations meant to play as each letter appears: fading in, sharpening, popping, sliding, a black bar lifting. See the known problem below. |

![The text box showing "Bold, italic, big, small, robotic, angry, mysterious and whispered." with each word in its effect: bold, italic, larger, smaller, monospaced, red and bold, purple, small faded italic|Style and mood effects; the cursor sits after the last letter](../assets/components/type-character.webp)

A closing marker that doesn't match the last opened effect, or a closing marker with nothing open, is ignored, and the debug module writes "Mismatched closing action" or "Closing action without opening" in the browser's console.

The markers never reach the player as text: the [Dialog Log](dialog-log.md) and lines shown without typing remove them.

## Add a marker of your own

The type writer's class has an `action()` method that adds a marker. Do it in `js/main.js`, above `$_ready(…)`. There are three kinds:

| `type` | Syntax in a line | What it does |
| --- | --- | --- |
| `enclosed` | `{name}text{/name}` | Marks the letters with `data-effect-name`. Style them in your CSS. |
| `number` | `{name:N}` | Runs your `action(number)` when the typing reaches that point. `number` arrives as text, like `'40'`. |
| `instance` | `{name/}` | Runs your `action()` when the typing reaches that point. |

Markers written next to each other (`{pause:500}{flash/}`) run once each, in the order they're written, before the letter that follows them. Before 2.9.0 the second of two side-by-side markers ran twice.

In `action`, `this` is the type writer element. This adds a `{red}` effect and a `{flash/}` marker that brightens the background for a moment:

```js
// js/main.js, above $_ready(…)
const TypeWriter = monogatari.component('type-writer');

TypeWriter.action({
  name: 'red',
  type: 'enclosed',
  action: () => {},
});

TypeWriter.action({
  name: 'flash',
  type: 'instance',
  action: () => {
    const gameScreen = document.querySelector('game-screen');

    gameScreen.classList.add('flash');
    setTimeout(() => gameScreen.classList.remove('flash'), 300);
  },
});
```

```css
/* style/main.css */
type-character[data-effect-red] {
  color: #ff6b6b;
}

game-screen.flash [data-ui="background"] {
  filter: brightness(2);
}
```

```js
'y This word is {red}red{/red}.{flash/} And this is not.'
```

An `enclosed` action needs the `action` key too, even if it does nothing; without `name`, `type` and `action`, `action()` throws an error.

## Show a typing cursor

The type writer can show a blinking cursor after the last typed letter. It's off by default. Turn it on with the `TypingCursor` setting in `js/options.js`:

```js
'TypingCursor': true,
```

The cursor follows the letters as they're typed and stays after the last letter once the line is typed, until the next line. It shows on every typed line: in the text box, on an NVL page (only after the newest line) and on centered lines. A line shown at once, without typing, has no cursor. Its look comes from four CSS variables, which you can set in `style/main.css`:

| Variable | Default | What it styles |
| --- | --- | --- |
| `--cursor-blinker` | `'\|'` | The character drawn as the cursor. |
| `--cursor-speed` | `0.53s` | How long each blink takes. |
| `--cursor-easing` | `cubic-bezier(1, 0, 0, 1)` | How it fades in and out. |
| `--cursor-color` | the text's color | Its color. |

One type writer can also have its own: its `showCursor` property overrides the setting, and `hideCursorOnEnd: true` removes the cursor when the line is typed. For the text box only, in the `init` part of `js/main.js`:

```js
// js/main.js, inside monogatari.init('#monogatari').then(() => { … })
document.querySelector('text-box type-writer').setProps({ showCursor: true });
```

## Markup

```html
<type-writer data-ui="say" data-content="dialog" data-component="type-writer" string="That was {shake}really{/shake} close.">
  <div class="type-writer-container">
    <type-character letter="T" charindex="0" style="--char-index: 0;">T</type-character>
    …
    <type-character letter="r" charindex="7" data-effect-shake="" style="--char-index: 7;">r</type-character>
    …
  </div>
</type-writer>
```

Each letter is a [Type Character](type-character.md); spaces stay plain text. Letters not typed yet have `style="opacity: 0"` and a `data-untyped` attribute, which keeps them hidden whatever their effect animates. `<br>`, `<hr>` and `<img>` tags in a line become type characters too, an element with nothing inside (an icon, an empty `<span>`) or an `<svg>` goes inside one, and other HTML tags keep wrapping their letters. Each of these appears when the typing reaches it.

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `string` | `string` | `false` | The line being typed, markers included. |
| `typeSpeed` | `number` | the Text Speed preference | Milliseconds between letters, for this type writer only. |
| `showCursor` | `boolean` | not set | Shows the cursor (see above). |
| `hideCursorOnEnd` | `boolean` | not set | Removes the cursor when the line is typed. |
| `loop` | `boolean` or `number` | `false` | Types the line again when it ends: forever, or that many times. |
| `delay` | `number` | not set | Milliseconds to wait before typing. |
| `start` | `boolean` | not set | Starts typing as soon as the element is on the page. |

The engine drives it through these methods:

| Method | What it does |
| --- | --- |
| `setContent(text, animate = true)` | Shows `text`, typed or (with `animate` false, or `TypeAnimation` off) all at once. |
| `finish(instant = false)` | Ends the typing: shows the rest at once, or types it at full speed without pauses. |
| `stop()`, `start()` | Pauses and resumes the typing. |
| `destroy()` | Stops it for good. |

The class has `actions()` (every marker), `action(name)` (one marker, or adds one when given an object) and `stripActionMarkers(text)` (the text without markers).

## Events

The type writer triggers two engine events: `didStartTyping` once when a line starts typing, and `didFinishTyping` when it's fully shown. Listen to them with `monogatari.on('didFinishTyping', …)` in `js/main.js`. The engine's `finished_typing` global (`monogatari.global('finished_typing')`) is `true` while no line is being typed.

## Style it

Style the letters through their element, `type-character`, and their effects through `type-character[data-effect-…]`. [Type Character](type-character.md) lists the variables the effects read.

## Replace or extend it

Markers cover most needs. Replacing the type writer changes how every line is shown, and the Dialog action calls `setContent()`, `finish()` and `destroy()` on it and reads its `state.strings`, so a subclass must keep those. Register it with `monogatari.registerComponent()` in `js/main.js` above `$_ready(…)`.

## Related pages

- [Type Character](type-character.md): each letter.
- [Dialogs](../script-actions/dialogs.md): writing lines.
- [Settings Screen](settings-screen.md): the Text Speed slider.
