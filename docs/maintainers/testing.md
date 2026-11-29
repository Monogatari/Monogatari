---
title: Testing the Engine
order: 7
description: How v2's Cypress specs run against the starter game, every spec and what it covers, the custom commands, writing a spec for a change, the known failures, and what CI runs.
style: styles/docs.css
---

# Testing the Engine

v2's tests are Cypress specs: each one opens the starter game, `dist/index.html`, in a real browser, replaces its script with a few statements, plays them, and checks the page and the engine's state. There is no unit-test suite and no test harness; a spec tests the built engine in `dist/engine/core/`, so rebuild before you run one.

[TOC]

## Run the specs

From the repository's root, after `bun install` ([Setting Up the Repository](setting-up.md)):

```bash
bunx cypress run --browser chromium                                              # every spec
bunx cypress run --browser chromium --spec cypress/e2e/actions/dialog.spec.js    # one spec
bunx cypress run --browser chromium --spec 'cypress/e2e/actions/show_scene.spec.js,cypress/e2e/components/load-screen.spec.js'
bunx cypress open                                                                # the interactive runner, on a machine with a display
```

`--browser` picks an installed browser (`chromium`, `chrome`, `firefox`…; `bunx cypress info` lists what Cypress finds). Without it, Cypress uses the Electron it ships with. `bun run test` only runs `bunx cypress`, which prints Cypress's usage; pass a command after it (`bun run test run --browser chromium --spec …` works) or call `bunx cypress` directly.

A spec takes from 2 seconds (`next.spec.js`) to a minute (`dialog.spec.js`); the whole suite took about seven minutes here. When a test fails, Cypress saves a screenshot of the page in `cypress/screenshots/` (Git ignores the folder) and prints the failing assertion with the spec's line number.

Specs load `dist/index.html`, which loads `dist/engine/core/monogatari.js` and `.css`. After you change `src/`, rebuild what you changed (`bun build.ts --browser`, `bun build.ts --css`) or the specs test the old engine.

## How a spec runs

`cypress.config.js` has no `baseUrl`, so Cypress serves the repository's folder from its own server and `cy.visit('./dist/index.html')` opens the starter game from it, over HTTP. The game boots as it would for a player: its `js/options.js`, `js/storage.js`, `js/script.js` and `js/main.js` run, and so does the debug module. Then the spec replaces what it needs:

```js
context ('Show Image', function () {

	beforeEach (() => {
		cy.open ();
		cy.loadTestAssets ();
	});

	it ('Displays the image correctly', function () {
		this.monogatari.setting ('TypeAnimation', false);
		this.monogatari.script ({
			'Start': [
				'show image polaroid with fadeIn',
				'One'
			]
		});

		cy.start ();
		cy.get ('[data-image="polaroid"]').should ('be.visible');
		cy.wrap (this.monogatari).invoke ('state', 'images').should ('deep.equal', ['show image polaroid with fadeIn']);
		cy.wrap (this.monogatari).invoke ('history', 'image').should ('deep.equal', ['show image polaroid with fadeIn']);
		cy.get ('text-box').contains ('One');
	});
});
```

(The first test of `cypress/e2e/actions/show_image.spec.js`.)

Four things about this environment are worth knowing before you write a spec:

- **The engine knows it's under Cypress.** `init()` checks `window.Cypress` and turns `ExperimentalFeatures` on, so the experimental `show character layer` and `hide character layer` actions work in specs but not in a game that doesn't opt in.
- **Uncaught errors don't fail a test.** `cypress/support/e2e.js` returns `false` from `Cypress.on('uncaught:exception', …)`. An engine exception only shows up as an assertion that times out afterwards, or in the browser's console in `bunx cypress open`.
- **The debug module is loaded and the level is 5**, so the engine's error dialogs appear. A dialog is a `.modal`, and `shouldProceed()` refuses to move the game while a modal is visible: a spec that triggers an error dialog stalls at its next `cy.proceed()`.
- **The art and sound come from the network.** `cy.loadTestAssets()` points `AssetsPath.root` at `https://datadyne.hyuchia.com/monogatari/assets`. Without that host, specs that wait for images or audio time out.

## The custom commands

`cypress/support/commands.js` defines the commands every spec uses. They're written with `function`, not arrow functions, because they read the alias `this.monogatari` that `cy.open()` sets:

| Command | What it does |
| --- | --- |
| `cy.open()` | visits `./dist/index.html`, aliases `window.Monogatari.default` as `monogatari`, and sets the debug level to 5 |
| `cy.loadTestAssets({ nvl })` | sets `AssetsPath` to the test server and `ExperimentalFeatures` to `true`, declares the test videos, images, scenes, music, sounds and voices, two particle presets, three canvas objects, the characters `y` (Yui, with layers), `yd1`, `yd2` and `m` (Mio), and a preload block named `default`. `nvl: true` makes the characters NVL ones |
| `cy.start()` | clicks `[data-action="start"]` and waits 150 ms |
| `cy.proceed()` | calls `monogatari.proceed({ userInitiated: true, skip: false, autoPlay: false })` and waits 150 ms |
| `cy.rollback()` | calls `monogatari.rollback()` and waits 150 ms |
| `cy.clearStorage()` | calls `monogatari.Storage.clear()` and waits 150 ms |
| `cy.save(slot)` | returns `monogatari.saveTo('SaveLabel', slot)` |
| `cy.load(slot)` | loads `Save_<slot>`, then runs the statement at the loaded step, as the load screen does |

`cy.proceed()` calls the engine and skips the click; to test the click itself, click the element (`cy.get('game-screen').click()`).

## Where the tests live

| Spec | Tests on 2.8.1 | What it covers |
| --- | --- | --- |
| `main_menu_after_load.spec.js` | 1 | the main menu shows once the starter game has loaded (it visits the page without `cy.open()`) |
| `actions/choices.spec.js` | 10 | `Choice`: `Clickable`, `Do`, `onChosen`, the `choice` history, timers, nesting, NVL |
| `actions/clear.spec.js` | 4 | `clear` |
| `actions/conditionals.spec.js` | 16 | `Conditional`: branches by boolean, name and number, its error dialogs, the `conditional` history, rollback, nesting |
| `actions/dialog.spec.js` | 56 | `Dialog`: characters, narrator, NVL, centered text, typing markers and every text effect |
| `actions/functions.spec.js` | 7 | plain function statements: advancing, stopping on `false`, no rollback, error dialogs |
| `actions/hide_canvas.spec.js` | 3 | `hide canvas` |
| `actions/hide_character.spec.js` | 6 | `hide character` |
| `actions/hide_image.spec.js` | 6 | `hide image` |
| `actions/hide_particles.spec.js` | 2 | `hide particles` |
| `actions/hide_textbox.spec.js` | 10 | `hide textbox` |
| `actions/hide_video.spec.js` | 8 | `hide video` |
| `actions/input.spec.js` | 12 | `Input` |
| `actions/next.spec.js` | 2 | `next` |
| `actions/pause.spec.js` | 4 | `pause` |
| `actions/play.spec.js` | 12 | `play music`, `play sound`, `play voice`: loop, volume, fade, resume, loading |
| `actions/preload.spec.js` | 14 | `preload` |
| `actions/reversible_functions.spec.js` | 8 | `{ 'Function': { Apply, Revert } }` |
| `actions/show_canvas.spec.js` | 10 | `show canvas` |
| `actions/show_character.spec.js` | 16 | `show character`: sprites, positions, the `move` transition, rollback, loading |
| `actions/show_character_layer.spec.js` | 1 | `show character layer` (experimental) |
| `actions/show_image.spec.js` | 7 | `show image` |
| `actions/show_particles.spec.js` | 3 | `show particles` |
| `actions/show_scene.spec.js` | 3 | `show scene`, its rollback and loading |
| `actions/show_textbox.spec.js` | 9 | `show textbox` |
| `actions/show_video.spec.js` | 20 | `show video` in each mode |
| `actions/stop.spec.js` | 7 | `stop music`, `stop sound`, `stop voice` |
| `actions/unload.spec.js` | 11 | `unload` |
| `actions/wait.spec.js` | 4 | `wait` |
| `components/dialog-log-scroll.spec.js` | 4 | the dialog log's scrolling |
| `components/load-screen.spec.js` | 5 | the load screen and its slots |
| `components/save-screen-screenshots.spec.js` | 4 | save slot screenshots |
| `components/save-screen.spec.js` | 6 | the save screen |
| `components/text-box-scroll.spec.js` | 5 | the text box's scrolling |

34 specs, 296 tests. All paths are under `cypress/e2e/`. No spec covers the `Gallery`, `Message`, `Notification`, `Placeholder` or `Vibrate` actions, or the desktop hosts.

### Known failures

Two tests fail on the `v2.8.1` tag: "Show Scene: Shows the correct background on when both scene and background are used" (`show_scene.spec.js` line 247) and "Load Screen: Gives priority to the last known background" (`load-screen.spec.js` line 107). Both expect the test assets on `datadyne.perfectdark.space`, the host `cypress/support/commands.js` used before commit `4b5fff30`; the load screen test also fails because the starter game turned save screenshots on in commit `f6bf8beb`. [Stage 1 of the learning path](learning-path.md#stage-1-run-everything) walks through both and their fixes, which were run and pass.

## Write a spec for a change

Put the test in the spec of the action or component it's about, in a `context` named after it, or in a new `cypress/e2e/actions/<action>.spec.js` for a new action. Each test:

1. sets `TypeAnimation` to `false`, unless typing is what it tests, so lines appear at once;
2. replaces the script with the fewest statements that show the behavior;
3. plays them with `cy.start()` and `cy.proceed()`, and checks what the player sees (`cy.get(…)`) and what the engine recorded (`cy.wrap(this.monogatari).invoke('state', 'images')`, `invoke('history', 'image')`);
4. for anything shown, goes back with `cy.rollback()` and checks it's undone, and saves and loads with `cy.save(1)` and `cy.load(1)` and checks it's rebuilt.

Before you trust a test, see it fail: run it before your fix, or break the code on purpose. [Stage 4 of the learning path](learning-path.md#stage-4-add-an-action-and-a-component) writes a complete spec this way.

To look at a failing test, run it with `bunx cypress open` and watch the page; put `.only` on the test (`it.only (…)`) to run it alone, and `cy.pause ()` before the step you want to inspect.

## What CI runs

Two GitHub workflows run on pushes and pull requests to `develop`:

| Workflow | Steps | Runs when the change touches |
| --- | --- | --- |
| `.github/workflows/lint.yml` | `bun install`, `bun run lint`, `bun run check` | `.ts`, `.js`, `.json` or `.css` files outside `dist/` and `cypress/` |
| `.github/workflows/test.yml` | `bun install`, `bun run build`, `bunx serve dist -l 8080` in the background, `bunx wait-on http://localhost:8080`, `bunx cypress run --record --browser chrome` | `.ts`, `.js`, `.json` or `.css` files outside `dist/` |

Both install the latest Bun. The test workflow records to Cypress Cloud (the project id in `cypress.config.js`, with the `CYPRESS_RECORD_KEY` secret); the badge at the top of `README.md` shows those runs. The server it starts on port 8080 isn't what the specs use: with no `baseUrl`, Cypress serves the folder itself.

Neither workflow compares the committed bundles with `src/`. CI builds its own, so a branch that forgets to commit the rebuilt `dist/engine/core/`, `dist/types/` or `lib/` passes CI and ships stale files. Check it yourself with `bun run build` and `git status` ([Reviewing a Change](reviewing-changes.md)).
