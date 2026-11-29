---
title: Show Background
order: 28
description: Change the background, to an image, a color or a gradient, and keep the characters, images and text on screen.
---

# Show Background

`show background` changes the background and leaves everything else where it is: the characters, the images, the line in the text box. Use it for a change in the same place: the lights go out, the sky turns red, a flashback starts. To move to another place and clear the stage, use [`show scene`](show-scene.md).

![Yui standing in front of a plain dark blue background, with her line in the text box|show background #1b1b2f with fadeIn, after the afternoon scene: Yui stays](../assets/script-actions/show-background-color.webp)

## Syntax

```js
'show background <background> [with <animation>] [<classes>…] [duration <time>]'
```

| Part | Type | Default | What it does |
| --- | --- | --- | --- |
| `<background>` | text | (required) | The name of a scene declared with `monogatari.assets('scenes', { … })`, or a CSS color or background value: see [Colors and gradients](#colors-and-gradients). |
| `with <animation>` | word | none | An animation to show the background with, such as `fadeIn`. See [Animations](#animations). |
| `<classes>` | words | none | Other words are added as CSS classes to the background element. |
| `duration <time>` | CSS time | `1s` | How long the animation lasts, with its unit: `duration 3s`, `duration 500ms`. |

Backgrounds use the scenes you declare for `show scene`: declare them with `monogatari.assets('scenes', { … })` and put the files in `assets/scenes/`.

## Turn the lights off

```js
monogatari.assets('scenes', {
  'afternoon': 'afternoon.jpg',
});

monogatari.characters({
  'y': {
    name: 'Yui',
    color: '#c28cf0',
    directory: 'yui',
    sprites: {
      happy: 'happy.png',
    },
  },
});

monogatari.script({
  'Start': [
    'show scene afternoon',
    'show character y happy',
    'y The lights went out...',
    'show background #1b1b2f with fadeIn',
    'y I can still see you, though.',
    'show background afternoon with fadeIn',
    'y And they\'re back.',
    'end',
  ],
});
```

Put `afternoon.jpg` in `assets/scenes/` and `happy.png` in `assets/characters/yui/`. The background fades to a dark blue and back, and Yui stays on the stage the whole time.

## Colors and gradients

A name that isn't a declared scene is used as a CSS value for the background:

| You write | The background becomes | Examples |
| --- | --- | --- |
| A value starting with `#`, `rgb` or `hsl` | a color | `#1b1b2f`, `rgb(20, 20, 40)`, `hsl(240, 40%, 15%)` |
| A single word | a color | `black`, `white`, `teal` |
| Anything else | an image value | `linear-gradient(to bottom, #3a3a6e, #f8cf8f)`, `url(assets/scenes/night-light.jpg)` |

Values with spaces work: everything before `with` is the value.

```js
'show background linear-gradient(to bottom, #3a3a6e, #f8cf8f) with fadeIn',
'show background black with fadeIn'
```

> [!NOTE]
> Before 2.9.0, a color **name** followed by `with` (`'show background black with fadeIn'`) showed no background. Games written for those versions use a code such as `#000000` instead, which works the same in every version.

The starter game opens with `'show scene #f7f6f6 with fadeIn'`, a light gray.

## Animations

Monogatari includes the [animate.css](https://animate.style/) 4 animations. Write the animation's name after `with`, without the `animate__` prefix that site shows: `fadeIn`, `fadeInUp`, `zoomIn`, `slideInLeft`, `flash`, `pulse`…

```js
'show background nightLight with fadeIn duration 3s'
```

The animation plays once, when the background changes. It lasts one second, or what `duration` says. Players whose device asks for reduced motion see the change without the animation.

Every word after `with` is added as a class to the background element (`<div data-ui="background">` in the game screen), so you can style it in `style/main.css`:

```js
'show background afternoon with blurred'
```

```css
[data-ui="background"].blurred {
  filter: blur(4px);
}
```

Each `show background` (and each `show scene`) removes the classes of the background before it. See [Style and Design](../style-and-design/README.md) for more on styling a game.

## How it advances

The background changes, and the game moves on to the next statement at once, without waiting for the animation to end.

A name that isn't declared and isn't a valid CSS value leaves the background blank: no error dialog opens, and the game goes on.

## Going back

`show background` isn't a statement the player stops at. Going back past it brings back the background before it, with its animation.

Going back past the first background of the game (the first `show background` or `show scene`) removes it: the screen looks as it did before that background was shown. A `duration` goes back with the background too, so the background before it keeps its own.

A save remembers the background, and loading it shows it again.

## What the debug module reports

`show background` opens no error dialog.

## Related pages

- [Show Scene](show-scene.md): change the background and clear the stage.
- [Show Image](show-image.md): pictures over the background.
- [Show Video](show-video.md): a video as the background, with `show video <name> background`.
- [Style and Design](../style-and-design/README.md): styling the game.
