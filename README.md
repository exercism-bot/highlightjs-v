# highlightjs-v &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-v/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-v.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-v)

This repository contains a [Highlight.js](https://highlightjs.org/) plugin for the [V language](https://vlang.io/).
It registers under the name `vlang`.
Highlight.js already uses `v` as an alias for Verilog, so this plugin leaves `v` alone.
The grammar uses no regex lookbehind, so it is safe to load in browsers without lookbehind support.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-v
```

Then register the language:

```js
import hljs from "highlight.js";
import hljsDefineV from "@exercism/highlightjs-v";

hljs.registerLanguage("vlang", hljsDefineV);
```

## Tests

To run the tests, run:

```shell
bun test
```

The files in `test/markup/` are V sources, each with the HTML it should highlight to in a matching `.expected` file.
Most of them are example solutions from the [Exercism V track](https://github.com/exercism/vlang).
After a deliberate change to the grammar, regenerate the `.expected` files and check the differences by hand.

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) with a page of highlighted V code.

## Credits

The grammar was originally forked from the [Go grammar in Highlight.js](https://github.com/highlightjs/highlight.js/blob/main/src/languages/go.js), by Stephan Kountso and Evgeny Stepanischev.
Highlight.js is released under the BSD 3-Clause licence, and its copyright notice is kept in [`LICENSE-highlight.js`](LICENSE-highlight.js).

The V keywords, types, literals and string forms come from the [tree-sitter grammar in vlang/v-analyzer](https://github.com/vlang/v-analyzer/tree/main/tree_sitter_v) (`queries/highlights.scm` and `grammar.js`), by the V Open Source Community Association.
It is released under the MIT licence, and its copyright notice is kept in [`LICENSE-v-analyzer`](LICENSE-v-analyzer).
