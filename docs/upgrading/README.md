---
title: Upgrading
order: 10
description: How to bring a game made with Monogatari v1 to Monogatari 2.8.1.
style: styles/docs.css
---

# Upgrading

This section is for a game made with an older version of Monogatari that you want to run on 2.8.1. A game you start today from the 2.8.1 starter game needs none of it: begin with [Start Here](../start-here/README.md) instead.

Find the version your game was made with first:

- **A v1 game** has no `engine/` folder. Its engine is `js/monogatari.js`, and its `js/` folder also has `strings.js`, `jquery.min.js` and `artemis.min.js`.
- **A v2 game** has the engine in `engine/core/monogatari.js`. Open the game in your browser, open the [console](../help/diagnosing-errors.md#the-browser-console), type `monogatari.version` and press <kbd>Enter</kbd>: the console answers with the version, like `'2.8.1'`.

<div class="docs-paths">

- [Upgrading from v1.4.1](from-v1.4.1.md)
  For a game made with v1: where each file and declaration goes in 2.8.1, the statements that changed, and how to keep your players' saves. Written for v1.4.1, the last v1 release.

</div>

These pages don't cover moving a game between 2.x releases.
