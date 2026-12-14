<picture>
  <source srcset="assets/readme-banner.webp" type="image/webp">
  <img src="assets/readme-banner.png" alt="UORJ: JavaScript & TypeScript to LexLean, with the UOR Foundation prism emblem and spectrum.">
</picture>

# UORJ

A JavaScript reviewer needs to distinguish modeled behavior, runtime-dependent semantics, and effects the model refuses.

[Try it](#try-it) · [What it contains](#what-it-contains) · [The route table](#the-route-table) · [The lift](#the-lift) · [Prism template](#prism-template) · [Repository layout](#repository-layout)

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-718096)](LICENSE-MIT) [![Verification scope](https://img.shields.io/badge/evidence-verification-718096)](VERIFICATION.md)

Understand what your JavaScript does, and what has actually been checked.

UORJ is to JavaScript and TypeScript what
[UORust](https://github.com/UOR-Foundation/UORust) is to Rust and
[UOPython](https://github.com/UOR-Foundation/UOPython) is to Python. It reads a
JavaScript project and turns it into a source-linked
[Prism](https://github.com/UOR-Foundation/template) model. Its contract is
**route, admit or refuse**, never guess:

- A fact with a supported, unambiguous route becomes a model record.
- A function the lift can read becomes a LexLean definition, and Lean's kernel
  checks it against the answers Node gave.
- Everything else is recorded, with the construct that stopped it, in
  `frontier.toml`, the work queue.

> **Important limit:** UORJ does not prove JavaScript programs correct. A
> lifted function is held to Node on sampled inputs, boundaries first. That is
> differential evidence that Lean's kernel checks, not a proof for every
> input. The lifter itself is JavaScript and is tested, not proved.

> **Numbers:** a JavaScript number is an IEEE 754 binary64. This version does
> not model one. `JsNum` is an exact integer, and the lift refuses whatever
> leaves the integers: a fraction literal, `/`, most of `Math`. The model and
> JavaScript agree while every input and intermediate value is a safe integer
> (at most 2^53 - 1 in size); each lifted row that computes with numbers says
> so in `frontier.toml`.

## Evaluate the route-only path

From a source checkout (Node 22 or later):

```sh
node --test tests/routes.test.mjs
```

Expected: three passing route parity tests. The earlier governance pilot exposed three product defects, tracked in [#5](https://github.com/UOR-Foundation/UORJ/issues/5). [Repair #6](https://github.com/UOR-Foundation/UORJ/pull/6) subsequently passed 14/14 JavaScript tests, 261/261 kernel theorems, 42/42 acceptance vectors and a planted-defect rejection/restoration test with the pinned SDK. See [the qualification evidence](TEMPLATE-VERIFICATION.md); sampled evidence does not prove arbitrary JavaScript programs correct.

## Try it

```sh
npm ci                                      # Node 22 or later; one dependency, typescript 5.9.3
node src/uorj/cli.mjs lift path/to/src out  # writes out/Lifted.lex.tex and out/frontier.toml
node src/uorj/cli.mjs census path/to/src    # counts what every function holds
printf 'function-body' | node src/uorj/cli.mjs route
npx prism-code@0.11.14 check                # Lean's kernel proves every theorem of app/
npx prism-code@0.11.14 build                # writes app/.prism/build/uorj.holo and replays its vectors
npm test
```

## What it contains

| Part | Path | What it is |
| --- | --- | --- |
| Route table | `model/routes.toml` | 32 kinds of JavaScript fact, each to one Prism record and facet, plus the vectors. The one source both sides read. |
| Route model | `app/src/Routes.lex.tex` | The table as UORJ's own Prism app, written by `uorj model`. Its theorems prove the table total and every pair of routes refused as ambiguous. |
| JavaScript router | `src/uorj/routes.mjs` | The same router in JavaScript. `tests/routes.test.mjs` holds it to the model byte for byte. |
| Lift | `src/uorj/lift.mjs` | TypeScript's syntax tree and checker to LexLean: number, string and boolean values. |
| Runtime models | `app/src/JsNum.lex.tex`, `JsStr.lex.tex` | JavaScript's safe integers (remainder with the dividend's sign, negative zero as zero) and strings as UTF-16 code units (length, order by code unit, `trim` over ECMAScript's white space, the text of a number), each held to Node (`UJ-10`). |
| Register | `frontier.toml` | Every function by the BLAKE3 kappa of its question: lifted, residue, foreign or effect, with ranked constructs. |
| First lift | `model/first.js`, `app/src/Lifted.lex.tex` | 23 functions in the current fixture; 16 lift and seven are refused, each by its own cause (`UJ-09`). |

## The route table

A request is one fact's tags, one per line, at most 385 bytes, a limit derived
from the table. The answer is `route`, `fact`, `record` and `facet` lines, or
one of six registered refusals: `error empty`, `error too-large`,
`error invalid-utf8`, `error blank-fact`, `refused unknown-fact` and
`refused ambiguous`. Each is a row in `model/ids.toml` (`UJ-01` to `UJ-08`),
with a scenario in `features/suites/` and a theorem Lean's kernel proves.

## The lift

Each function is routed to exactly one table:

| Table | Meaning |
| --- | --- |
| lifted | Translated and checked. Each Node answer becomes a theorem Lean's kernel proves by `decide`. |
| residue | Inside the language, but a construct the lift does not read yet (a loop, an array, a class, a float). |
| foreign | Imports a package with no LexLean model (onnxruntime, sharp, ...). |
| effect | Touches the outside world: promises, network, files, caches, clocks, logging, randomness, workers. |

**What it reads.** The reader is the TypeScript compiler. Its parser reads
`.js`, `.mjs`, `.cjs`, `.ts` and `.mts` alike, and its checker gives each
parameter the type its JSDoc or annotation states, so a JavaScript file needs
no rewriting. The lift admits top-level functions, and methods that never
touch `this`, whose parameters are `number`, `string` or `boolean`. It reads
`const` and `let`, assignment to a local, `if`/`else`, `return`, integer
arithmetic, `%` by a non-zero literal, comparisons, `&&`, `||`, `!`,
conditional expressions, templates, `length`, `startsWith`, `endsWith`,
`includes`, `trim`, `String()`, `Math.abs`, `Math.min`, `Math.max`,
`Math.sign`, and calls of other lifted functions of the same module.

**How it is held to the original.** Node runs each original function in a
fresh realm that holds only that function, the lifted functions it calls and
the language's own objects. Twelve inputs are sampled: every parameter equal,
then all-distinct values in every rotation of rising and falling order, then
zero, then small and wide values. A function whose Node answer has another
type than the lift inferred is refused: the checker's type is a hypothesis,
and Node's answer decides.

Measured, not claimed:

- **This repository's `model/first.js`:** 16 of 23 functions lifted, 215 Node
  vectors, each replayed in Node against the lifted definitions and
  kernel-checked in the qualified repair referenced above. The other seven
  are refused as `float`, `loop`, `mutation`, `type`, an `Async effect`, and two
  outer functions that pass a callback as a value.
- **[transformers.js](https://github.com/huggingface/transformers.js) at
  236636f:** 6 of 1,821 functions lifted, 72 Node vectors, all kernel-checked.
  None of the 1,529 functions of `packages/transformers/src` lifts; 6 of the
  292 of `packages/transformers-structured-output/src` do, all byte
  classifiers. [docs/transformers-js.md](docs/transformers-js.md) has the
  ranked causes and what follows from them.

## Prism template

This repository was made with `npx prism-code@latest init` (0.11.14) from the
canonical [template](https://github.com/UOR-Foundation/template).
[AGENTS.md](AGENTS.md) holds the rules R1 to R6. `CONFORMANCE.md` is
generated by `prism-code build`.

| Command | What it does |
| --- | --- |
| `node src/uorj/cli.mjs model` | Writes `app/src/Routes.lex.tex`, `App.lex.tex`, `Lifted.lex.tex`, `frontier.toml` and the theorems of `UJ-09` from `model/routes.toml` and `model/first.js`. |
| `prism-code check` | Checks the model, has Lean's kernel prove every theorem, and enforces R1 to R6 over the registers, the scenarios and `template.lock`. |
| `prism-code build` | Regenerates `CONFORMANCE.md` from `model/`, runs `check`, then writes the app under `app/.prism/build` and replays every acceptance vector. |
| `npm test` | Holds the generated models to their sources, and BLAKE3 to its published answers. |

## Repository layout

| Path | Owner | Purpose |
| --- | --- | --- |
| `app/` | project | The Prism application: its LexLean model, the Foundation library it imports, and its project files. |
| `model/` | project | The route table, the first JavaScript to lift, and the claim, authority and ledger registers (R1). |
| `src/uorj/` | project | The router, the lift, the register writer, BLAKE3 and the TOML reader. |
| `features/suites/` | project | One Gherkin scenario per registered ID (R3). |
| `CONFORMANCE.md` | generated | Written by `prism-code build`, never by hand. |
| `AGENTS.md`, `VERIFICATION.md`, `template-contract.json`, `template.lock` | universal policy | Bound by `template.lock`. Changes arrive only as a template release. |

[TEMPLATE-VERIFICATION.md](TEMPLATE-VERIFICATION.md) records this repository's
planted defects, including one the first sampler did not catch.

Licensed under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE).
