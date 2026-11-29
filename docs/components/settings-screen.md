---
title: Settings Screen
order: 24
description: The screen where players set the volume, the text speed, the auto-play speed and the language, which the game remembers between visits.
style: styles/docs.css
---

# Settings Screen

The settings screen is where players adjust the game to their liking: the volume of music, sounds, voices and videos, how fast the text is typed, how long auto-play waits, and in a game written in several languages, the language. Every change applies at once and is remembered the next time they open the game in the same browser.

![The settings screen: on the left, Audio with four volume sliders (Music, Sound, Voice and Video); on the right, the Text Speed and Autoplay Speed sliders|The settings screen of the starter game](../assets/components/settings-screen.webp)

| | |
| --- | --- |
| Tag | `<settings-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `settings` |
| Source | [`src/components/settings-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.9.0/src/components/settings-screen) |

## When it opens

The main menu's and the quick menu's **Settings** buttons, `monogatari.showScreen('settings')`, and the <kbd>Esc</kbd> key while playing. <kbd>Esc</kbd> again goes back to the game.

## The settings

| Section | Control | Preference | What it does |
| --- | --- | --- | --- |
| Audio | Four sliders, `0` to `1` | `Volume` (`Music`, `Sound`, `Voice`, `Video`) | The volume of each kind of sound. The music slider also sets the main menu music. |
| Text Speed | A slider, `1` to `50` | `TextSpeed` | How fast lines type: further right is **faster**. The slider's right end sets the delay between two letters to `1` millisecond, its left end to `50`. |
| Autoplay Speed | A slider, `0` to `60` | `AutoPlaySpeed` | How many seconds auto-play waits before the next line. |
| Language | A list of your script's languages | `Language` | The language of the story and the interface. Only when the `MultiLanguage` setting is `true`. |
| Resolution | A list of window sizes and Full Screen | `Resolution` | The window's size. Only in a desktop build. |

The preferences are saved in the game's storage as soon as they change, and their starting values come from `monogatari.preferences({ … })` in `js/options.js` (`TextSpeed: 20`, `AutoPlaySpeed: 5`, every volume `1` in the starter game). Some sections leave by themselves:

- **Text Speed** is hidden when the `TypeAnimation` setting is `false`, since nothing is typed.
- **Language** is removed when `MultiLanguage` is `false`, as in the starter game.
- **Resolution** is removed everywhere except in a desktop build (Electron or Electrobun). There, it's hidden unless the `ForceAspectRatio` setting is `'Global'`, and then lists window sizes that keep the `AspectRatio` setting's proportions and fit the screen (see [Window size in desktop builds](../configuration-options/player-preferences.md#window-size-in-desktop-builds); checked in both apps on Linux).
- **Audio** is replaced by "Audio settings are not supported on iOS" when the browser says it runs on iOS, where the system controls the volume.

![The settings screen in Spanish, with a Lenguaje section and a list showing English|A game in several languages adds the Language section](../assets/components/settings-screen-language.webp)

Each time the screen opens, its sliders and its language list show the player's preferences as they are then, so a preference your game changes from its code (`monogatari.preference('TextSpeed', 10)`) shows there too, and so does a language picked on the [Language Selection Screen](language-selection-screen.md). Before 2.9.0, the screen read the preferences once, when the game started.

## Markup

```html
<settings-screen data-screen="settings" class="animated active">
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span><span class="visually-hidden" data-string="Back">Back</span></button>
  <h2 data-string="Settings">Settings</h2>
  <div class="settings">
    <div class="settings-group">
      <div data-settings="audio" data-content="audio-settings" class="vertical vertical--center text--center">
        <h3 data-string="Audio">Audio</h3>
        <span data-string="Music" id="settings-music-volume-label">Music Volume</span>
        <input type="range" min="0.0" max="1.0" step="0.1" data-action="set-volume" data-target="music" aria-labelledby="settings-music-volume-label">
        …sound, voice and video…
      </div>
    </div>
    <div class="settings-group">
      <div data-settings="text-speed">
        <h3 data-string="TextSpeed" id="settings-text-speed-label">Text Speed</h3>
        <input type="range" min="1" max="50" step="1" data-action="set-text-speed" aria-labelledby="settings-text-speed-label">
      </div>
      <div data-settings="auto-play-speed">
        <h3 data-string="AutoPlaySpeed" id="settings-auto-play-speed-label">Autoplay Speed</h3>
        <input type="range" min="0" max="60" step="1" data-action="set-auto-play-speed" data-content="auto-play-speed-controller" aria-labelledby="settings-auto-play-speed-label">
      </div>
      <div data-settings="language" data-content="language-settings">
        <h3 data-string="Language" id="settings-language-label">Language</h3>
        <div class="horizontal horizontal--center" data-content="wrapper">
          <select data-action="set-language" data-content="language-selector" aria-labelledby="settings-language-label">…</select>
          <span class="fas fa-sort" data-select="set-language"></span>
        </div>
      </div>
    </div>
  </div>
</settings-screen>
```

| Hook | What it is |
| --- | --- |
| `.settings` | The two columns (one above the other below `992px`). |
| `.settings-group` | One column. |
| `[data-settings="…"]` | One section: `audio`, `text-speed`, `auto-play-speed`, `language`, `resolution`. |
| `[data-action="set-volume"][data-target="…"]` | One volume slider: `music`, `sound`, `voice`, `video`. |
| `[data-action="set-text-speed"]`, `[data-action="set-auto-play-speed"]` | The speed sliders. |
| `[data-action="set-language"]` | The language list. A click on the arrows next to it (`[data-select]`) moves the keyboard focus to the list. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |

## Events

None of its own. The volume sliders run the `set-volume` listener, and the Dialog action listens to the text speed slider.

## Style it

The screen has two columns from `992px` up and one column below. Its sliders and lists have `2rem` of space around them and a transparent background. In your game's `style/main.css`:

```css
settings-screen input[type="range"]::-webkit-slider-runnable-track {
  background: #5bcaff;
}

settings-screen input[type="range"]::-moz-range-track {
  background: #5bcaff;
}

settings-screen h3 {
  font-size: 1.5rem;
}
```

The sliders' grey track comes from the engine's base stylesheet, which draws it with a pseudo-element for Chrome and the browsers built like it and another for Firefox, so the color change needs both rules.

## Replace or extend it

To remove a section, hide it with CSS: `settings-screen [data-settings="auto-play-speed"] { display: none; }`. To add your own control, subclass the screen in `js/main.js` above `$_ready(…)` and add to `super.render()`; keep the built-in controls' `data-action` and `data-target` attributes, which the engine's listeners look for. Register it with `monogatari.registerComponent()` ([Components](README.md#change-or-replace-a-component) shows the pattern).

## Related pages

- [Configuration](../configuration-options/README.md): the preferences' starting values and the `TypeAnimation` and `MultiLanguage` settings.
- [Type Writer](type-writer.md): how the text speed is used.
- [Translating your game](../guides/translating-your-game.md): games in several languages.
- [Releasing for desktop](../guides/releasing/desktop.md): the desktop builds and their window.
