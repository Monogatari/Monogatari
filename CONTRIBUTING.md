# Contributing Guidelines

Hey there! The very fact that you are reading this is awesome! It means you are
a bit interested in contributing to Monogatari. If you want to contribute, please
keep in mind the following guidelines! Please note these guidelines are just for
contributing to the project, not for creating your game. If you need instructions
on programming your own Visual Novel, you'll find useful resources in the [documentation](https://monogatari.io/v2).

## Development Culture
A very important part is to get into Monogatari's development culture, and it's
quite a simple one, just act according to these rules.
* Help anyone who needs help
* Monogatari is all about sharing, not about competing with other engines


## Development Prerequirements
So, what do you need to begin contributing to Monogatari?

Required Software:

- [Git](https://git-scm.com/)
- [Node](https://nodejs.org/)
- [Bun](https://bun.sh/)

Recommended Software:

You are free to choose your development environment regarding text editors or
additional tools, however I recommend using [Visual Studio Code](https://code.visualstudio.com/).

## Getting Ready

Ok, so you've installed everything you need to start contributing to Monogatari,
as you know GitHub is used to store the code so you'll have to use GitHub along
the way to contribute. So let's start!

1. [Fork the Project](https://help.github.com/articles/fork-a-repo/), this will
   create a copy of the code in your GitHub account with which you'll be able to
   work with.

2. Get the source from your fork. Notice you should replace `<YourUser>` with your
   actual GitHub username.

   ```bash
   git clone https://github.com/<YourUser>/Monogatari.git
   ```

3. Go into the project's directory

   ```bash
   cd Monogatari
   ```

4. Change to the `develop` branch. Monogatari uses the [Git WorkFlow](https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows) so there are
   two main branches, `master` where all the stable code is hosted
   and `develop` where all the work in progress code is hosted. Following
   this distinction, `master` usually hosts the code of the latest stable
   release while develop hosts the code for the upcoming releases. All
   your contributions should always use `develop` as its base.

   ```bash
   git checkout develop
   ```

5. Install all dependencies using [Bun](https://bun.sh/)

   ```bash
   bun install
   ```

6. Make all the changes you want. Please follow the coding guidelines
   described at the end of this document while making changes to the code.
   During development you can keep the engine, its styles and the debug
   module rebuilding into `dist/engine/` automatically as you edit:

   ```bash
   bun run watch
   ```

   Then serve `dist/` (the starter game) to try your changes in a browser:
   in another terminal, `cd dist && bun run serve` starts a server at
   `http://localhost:5100` that reloads the page when a file changes.

   When you're ready, produce the final build (this also runs the linter
   and the TypeScript type checker):

   ```bash
   bun run build
   ```

7. Test your changes and make sure everything works correctly. Before
   committing, make sure the code lints, type-checks and passes the test
   suite:

   ```bash
   bun run lint     # ESLint
   bun run check    # TypeScript type check (tsc --noEmit)
   bun run test     # Cypress end-to-end tests
   ```

   `bun run test` runs every spec in Google Chrome, or in Chromium when
   Chrome isn't installed. Add `--browser firefox` (or set the
   `MONOGATARI_CYPRESS_BROWSER` environment variable) to use another
   browser, and `--spec cypress/e2e/actions/dialog.spec.js` to run one
   spec. `bun run test:open` opens Cypress's window, where you pick specs
   and watch them play.

   Once everything passes, commit your changes.

   ```bash
   git commit <List of files to commit> -m "A message describing what you did in present tense, should start with a capital letter."
   ```

8. Push the modified code to your Fork

   ```bash
   git push origin develop
   ```

9. You can repeat this process for all the changes you want to add but if
   you are done then its time to [make a Pull Request](https://help.github.com/articles/creating-a-pull-request/)

10. Once you've made the pull request, then all that's left is wait until
   someone reviews your code and approves it for being merged into the
   official source code. Once merged, you've officially became a
   contributor!


That's it! You ready to build and contribute. See **Code Styling**.

## Code Styling

### TypeScript

The engine is written in TypeScript. New code should be typed as well — prefer
explicit types over `any`, and keep the public types under `src/lib/types/` up to
date when you change an action's, component's or the engine's API. Run
`bun run check` to type-check the project without emitting any files.

### Single Quoted Strings

Strings should use single `'` quotes but attributes inside an HTML element should
use double `"` quotes instead. String literals should be used when interpolating
variables.

```javascript
'single'
<span class="double">
`${someVariable}`
```

### Indentation and Whitespace

Indent with 2 spaces, never tabs.

### Semicolons

All statements should have their respective ending semicolon.

### Comparisons

Comparisons should use strict operators (`===` and `!==`) whenever possible.

### Avoid code abbreviation (when the abbreviation is not really necessary)

While it's tempting to sometimes do something like this:

```javascript
if (something !== true) return false;
```

You should always prefer making code more readable:

```javascript
if (something !== true) {
  return false;
}
```

### Use the Linter
Monogatari's code follows one style, `@aegis-framework/eslint-config`, which
the other Aegis Framework projects use too: two spaces, no space before
parentheses, single quotes, semicolons, braces on every block, a blank line
around blocks, arrow functions, constants at the top of their file. `bun run
lint` checks it on every script, and `bun run build` runs it, so a change
that builds is formatted. `bunx eslint . --fix` applies almost all of it for
you.

There's also an `.editorconfig` file shipped so if your editor
supports it, it should take care of some of the formatting.