# Documentation format

These docs are GitHub-flavored Markdown with a few extensions, published to monogatari.io as the `v2` docs with the `restless-dreams` command-line tool. This file has no `title`, so it is never published.

The rules every page follows (who the docs are for, never assuming tools, checking every claim against v2's code, how pages read, the site's features and the shared components, and how to lint and publish) are in **[Writing and Publishing the Docs](maintainers/writing-docs.md)**. Read it before you write a page. This file keeps the short reference of the format.

## A page

Every page is a `.md` file that starts with frontmatter:

```markdown
---
title: Characters
order: 2
description: One plain sentence, used for search and as the page's meta description.
---

# Characters

Body content…
```

- **`title`** (required): the sidebar label and the page's heading. Title Case. A file with no `title` is skipped on publish, like this one.
- **`order`**: the position among the page's siblings. A section's `README.md` takes the section's number; the pages inside a section are 1, 2, 3… in reading order.
- **`description`**: one plain sentence.

The first `#` heading is kept for people reading the file on GitHub; the site shows the frontmatter `title` instead.

## Structure and URLs

The folder layout is the navigation, and a file's path is its address:

```text
README.md                        → /v2/welcome     (the welcome page)
start-here/README.md             → /v2/start-here
guides/characters.md             → /v2/guides/characters
maintainers/learning-path.md     → /v2/maintainers/learning-path
```

A folder is a section and its `README.md` is the section's landing page. The publisher adds the `/v2/` prefix: files never contain it.

## Links, images, callouts

- **Links between pages** are relative links to the `.md` file, such as `[Characters](../guides/characters.md)`. The publisher rewrites them to site addresses; on GitHub they work as they are. Never write `/v2/…` or `https://monogatari.io/…` for a docs page.
- **Images** go in `assets/<section>/` as WebP, and are linked relatively with a caption after a `|`: `![Alt text|Caption](../assets/start-here/main-menu.webp)`. Publishing uploads them to the CDN, where they're public.
- **Callouts** are GitHub-style alerts: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!DANGER]`.
- **Components** (steps, cards, columns, sections to open, tabs, file trees) are the site's built-in `:::` blocks, with no stylesheet: [the shared components](maintainers/writing-docs.md#the-shared-components) lists them.
- **Fenced code** is never rewritten, so `.md` links and `assets/…` paths inside a code block stay as written.

## Moving a page

Published addresses are linked from other sites. When you move, rename, merge or delete a page, record its old and new path so the old address can redirect, and update the links to it ([Writing and Publishing the Docs](maintainers/writing-docs.md#moving-a-page)).

## Check and publish

```bash
restless-dreams docs lint docs
restless-dreams docs publish docs --feed v2 --version-group monogatari-docs --dry-run
restless-dreams docs publish docs --feed v2 --version-group monogatari-docs
```

`docs lint` exits with 1 when a page has a broken link, a missing image, a duplicate slug or bad frontmatter. Publishing updates pages by their slug, records uploaded images in `assets-manifest.json` (commit it afterwards), and with `--prune` deletes published pages whose files are gone. The details are in [Writing and Publishing the Docs](maintainers/writing-docs.md#check-and-publish).
