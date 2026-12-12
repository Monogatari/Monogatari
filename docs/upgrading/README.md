---
title: Upgrading
order: 10
description: How to bring a game made with an older Monogatari, 2.9, 2.8 or v1, to the current release.
---

# Upgrading

This section is for a game made with an older version of Monogatari that you want to run on 2.10.0. A game you start today from the 2.10.0 starter game needs none of it: begin with [Start Here](../start-here/README.md) instead.

Find the version your game was made with first:

- **A v1 game** has no `engine/` folder. Its engine is `js/monogatari.js`, and its `js/` folder also has `strings.js`, `jquery.min.js` and `artemis.min.js`.
- **A v2 game** has the engine in `engine/core/monogatari.js`. Open the game in your browser, open the [console](../help/diagnosing-errors.md#the-browser-console), type `monogatari.version` and press <kbd>Enter</kbd>: the console answers with the version, like `'2.10.0'`.

:::cards

- [Upgrading from 2.9](from-v2.9.md)
  For a game made with 2.9.0: the folder to replace, and every change in 2.10.0 your game could notice.
- [Upgrading from 2.8](from-v2.8.md)
  For a game made with 2.8.0 or 2.8.1: the folders to replace, and every change in 2.9.0 your game could notice. Then follow the 2.9 page.
- [Upgrading from v1.4.1](from-v1.4.1.md)
  For a game made with v1: where each file and declaration goes in 2.10.0, the statements that changed, and how to keep your players' saves. Written for v1.4.1, the last v1 release.

:::

A game made with a 2.x release older than 2.8 can follow the 2.8 page and then the 2.9 one, but the changes between those releases and 2.8 aren't listed.
