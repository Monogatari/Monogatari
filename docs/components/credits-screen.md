---
title: Credits Screen
order: 27
description: The screen that lists who made the game, built from the credits in your script, and the main menu button that opens it.
---

# Credits Screen

The credits screen lists the people who made your game and the ones you want to thank, in sections with headings. You write the credits in `js/script.js`; the screen draws them, and the main menu gets a **Credits** button as soon as there's something to show.

![The credits screen: the title Credits, a Story section with Writing Yui and Art Mio, Yui, and a Thanks section with Testers Alex, Sam, Robin and a line of thanks; each role runs into its names with no space|The credits screen as Monogatari 2.8.1 draws it](../assets/components/credits-screen.webp)

| | |
| --- | --- |
| Tag | `<credits-screen>` |
| Where it lives | In `index.html`, inside `<visual-novel>` (the starter game has it) |
| Built on | `ScreenComponent` |
| Screen name | `credits` |
| Source | [`src/components/credits-screen/`](https://github.com/Monogatari/Monogatari/tree/v2.8.1/src/components/credits-screen) |

## Write your credits

The starter game's `js/script.js` has an empty credits block. Fill it with sections; each section has roles and the people in them:

```js
// js/script.js
monogatari.configuration('credits', {
  'Story': {
    'Writing': 'Yui',
    'Art': ['Mio', 'Yui']
  },
  'Thanks': {
    'Testers': ['Alex', 'Sam', 'Robin'],
    '_note': 'And everyone who played the first draft.'
  }
});
```

That's the screenshot above:

- Each section's name becomes a heading.
- A role with one name shows the name; a role with a list shows the names separated by commas.
- A role whose name starts with `_` shows its text alone, without the role. Use it for a line of thanks or a note.
- Names, roles and headings can use variables like `{{player.name}}`, and HTML: `'Music': '<a href="https://example.com">Mio</a>'` makes a link.

When the credits aren't empty, the engine adds **Credits** to the [Main Menu](main-menu.md) as the game starts. With empty credits there's no button, but the screen stays in the page.

> [!WARNING]
> A section whose value is text instead of roles (`'Music': 'All music by Mio'`) shows only that text: its heading is dropped, and variables in it aren't replaced. Write it as a role starting with `_` instead: `'Music': { '_all': 'All music by Mio' }`.

Calling `monogatari.configuration('credits', { … })` again adds to the credits: sections and roles with new names are added, and the ones with the same names are replaced.

## Markup

```html
<credits-screen data-screen="credits" class="animated active">
  <button class="top left" data-action="back"><span class="fas fa-arrow-left"></span></button>
  <h2 data-string="Credits" data-content="title">Credits</h2>
  <div data-content="credits" data-ui="credits">
    <h3>Story</h3>
    <div>
      <p><b>Writing</b><span>Yui</span></p>
      <p><b>Art</b><span>Mio, Yui</span></p>
    </div>
    <h3>Thanks</h3>
    <div>
      <p><b>Testers</b><span>Alex, Sam, Robin</span></p>
      <p><span>And everyone who played the first draft.</span></p>
    </div>
  </div>
</credits-screen>
```

| Hook | What it is |
| --- | --- |
| `[data-content="title"]` | The screen's title. |
| `[data-content="credits"]` | Every section. |
| `[data-content="credits"] h3` | A section's heading; the `<div>` after it holds its rows. |
| `[data-content="credits"] p` | One role. Its `<b>` is the role, its `<span>` the names. |

## Properties and attributes

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `credits` | `object` | the credits configuration | The credits it draws, read when the page loads. |
| `open` (state) | `boolean` | `false` | Whether the screen is shown. |

## Events

None of its own.

## Style it

> [!NOTE]
> The credits screen's own stylesheet isn't included in Monogatari 2.8.1's `monogatari.css`, which is why each role runs into its names ("WritingYui") in the screenshot. The rule below puts the space back.

In your game's `style/main.css`:

```css
credits-screen [data-content="credits"] p {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

credits-screen [data-content="credits"] b {
  font-weight: normal;
  opacity: 0.7;
}
```

![The same credits with a space between each role, in lighter text, and its names|The credits with the rules above](../assets/components/credits-screen-styled.webp)

## Replace or extend it

Everything comes from your credits configuration, so most games need no code. The `Credits` title is a translation string. A subclass or a template (see [Components](README.md#change-or-replace-a-component)) can draw the credits differently from `this.props.credits`; keep the back button (`data-action="back"`).

## Related pages

- [Main Menu](main-menu.md): the **Credits** button.
- [Configuration](../configuration-options/README.md): `monogatari.configuration()`.
- [Variables and storage](../guides/variables-and-storage.md): the variables you can use in the credits.
