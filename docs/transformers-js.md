# Lifting transformers.js: what was measured, and what to build

Measured 2026-12-11 on [huggingface/transformers.js](https://github.com/huggingface/transformers.js)
at commit 236636f (Apache-2.0), with UORJ 0.1.0. Nothing of its source is in
this repository. To repeat it:

```sh
git clone --depth 1 https://github.com/huggingface/transformers.js
node src/uorj/cli.mjs lift   transformers.js/packages/transformers/src out
node src/uorj/cli.mjs census transformers.js/packages/transformers/src
```

## The answer

UORJ lifts 6 of the monorepo's 1,821 functions today, and none of the 1,529 in
the main package. "Seamless lifting" of transformers.js can honestly mean
this: one command gives every function exactly one row, the plain computation
becomes LexLean models held to Node, and the rest is a declared boundary. It
cannot mean the whole library becomes a model. The transformer itself runs in
ONNX Runtime, which is not JavaScript.

## What transformers.js is

| Package | Files | Lines | Classes | Functions |
| --- | --- | --- | --- | --- |
| `packages/transformers/src` | 461 | 38,811 | 954 | 1,529 |
| `packages/transformers-structured-output/src` (TypeScript) | 10 | 3,714 | 6 | 292 |

Of the main package's 1,529 functions, 630 are methods, 482 arrows, 261
function declarations, 106 constructors, 44 accessors and 6 function
expressions. 1,042 are declared by a module or a top-level class; 487 are
nested callbacks.

By folder: `models/` 686 functions in 373 files, mostly one small class per
model; `utils/` 520 (`tensor.js`, `maths.js`, `audio.js`, `image.js`, the
hub and cache); `pipelines/` 102; `generation/` 78; `backends/` 22; `ops/` 12;
the root files 109.

Two things are not in this repository at all. Tokenizers are the package
`@huggingface/tokenizers` and chat templates are `@huggingface/jinja`;
`tokenization_utils.js` only wraps them. Inference is `onnxruntime-node` and
`onnxruntime-web`, reached through `backends/onnx.js`.

## The register

| Package | Lifted | Residue | Foreign | Effect |
| --- | --- | --- | --- | --- |
| `transformers` | 0 | 1,066 | 4 | 459 |
| `transformers-structured-output` | 6 | 282 | 3 | 1 |

The six lifts are `isDigit`, `isHex`, `isNumberByte`, `isWhitespace` and
`utf8Continuations` of `engine/json.ts` and `isFramingWhitespace` of
`engine/response_protocol.ts`. They are kernel-checked against Node on 72
sampled inputs: 93 of 93 theorems proved in a scratch copy of this repository.

What stops the main package, by the first construct the lift meets:

| Functions | Cause |
| --- | --- |
| 458 | a nested function, callback or object method |
| 440 | an async function, `await` or a Promise |
| 368 | class state: 227 read or write `this`, 103 constructors, 38 accessors |
| 56 | an object or class instance parameter |
| 50 | a parameter with no type from JSDoc |
| 40 | an array |
| 28 | a type the lift does not hold (may be undefined, generic) |
| 24 | a rest, destructured or optional parameter |
| 15 | a typed array parameter |
| 19 | other effects (console, navigator, process, caches, Date) |
| 9 | a call the lift does not read |
| 6 | a float |
| 4 | a foreign package imported directly (`sharp`, `onnxruntime`) |
| 12 | others: a function passed as a value, a regular expression, a throw |

Only 4 rows are foreign because the register counts a direct import. Most
code reaches ONNX Runtime through `await`, so it is counted as an effect.

The first cause hides the others. The census counts every family a function
holds in its own body:

| Functions | Family |
| --- | --- |
| 734 | `this` or `super` |
| 615 | arrays |
| 454 | object literals or destructuring |
| 438 | async or await |
| 246 | loops |
| 237 | closures or callbacks |
| 229 | throw or try |
| 181 | floats |
| 97 | `Tensor` |
| 89 | typed arrays |
| 59 | effect globals |
| 30 | regular expressions |
| 26 | Map or Set |
| 22 | bigint |
| 19 | transcendental `Math` (exp, log, tanh, pow) |
| 18 | bitwise operators |
| 2 | generators |
| 252 | none of these |

## What can become a model, and what stays a boundary

**Can become LexLean models**, in the order the counts suggest:

1. Class state as records. A class's fields become a record and a method that
   writes `this` a transition, as UOPython does. This is the largest family.
2. Arrays, loops and callbacks together. `map`, `filter`, `reduce` and
   `for-of` are one structural recursion over a list; a callback passed to
   them is inlined, not a value.
3. Numbers as binary64. Shape arithmetic, strides, padding, windowing,
   `linspace`, `round` and `bankers_round` need exact doubles.
4. Typed arrays and `Tensor`: a list of bit patterns with a shape. A
   `Float32Array` store rounds to binary32, which needs its own rounding.
5. Objects, `Map` and `Set`, undefined and null: one dynamic value model, as
   UOPython's PyValue.
6. Throw as a result. A path that throws becomes an explicit refusal value.
7. Regular expressions: 30 functions here, but most of a tokenizer.

**Stay declared boundaries:**

- ONNX Runtime sessions, WebGPU and WebAssembly: the model weights and the
  inference itself.
- `fetch`, the hub, the file system and the browser caches.
- Async scheduling. An async function splits into a pure core, which lifts,
  and a shell that awaits. The order promises settle in is not modelled.
- `sharp`, canvas and audio decoding.
- The last digit of `Math.exp`, `log`, `tanh` and `pow`. ECMAScript does not
  fix it, so two engines may differ. Softmax and log-softmax are in this set.
  They lift only against one stated algorithm, which is an owner decision.

## The design

**Read with the TypeScript compiler, not an ESTree parser.** transformers.js
is JavaScript whose types are JSDoc, and it already builds its `.d.ts` files
with typescript 5.9.3, the version pinned here. The checker resolves those
types, typedef imports included, so a function needs no rewriting: only 50 of
1,042 declared functions stopped for an untyped parameter. One reader covers
`.js` and `.ts`. An ESTree parser such as acorn, which
[UOThree](https://github.com/UOR-Foundation/UOThree) uses for its rules
dialect, gives no types; every parameter would have to be inferred from use
or annotated by hand.

**Take binary64 from UOThree, not a second copy.** UOThree's `Float.lex.tex`
is IEEE 754 arithmetic over bit patterns in whole numbers: `+ - * /`, `sqrt`,
`floor`, `abs`, `min`, `max` and the comparisons, tested against the machine
on about 520,000 cases. UORJ 0.1.0 stops short of it on purpose: `JsNum` is an
exact integer and the lift refuses the rest. The next version should make
that Float model the one number model of both repositories.

**Run the original in Node.** Each lifted function is evaluated in a fresh
`node:vm` realm that holds it, the lifted functions it calls and nothing of
the host. Only functions the lift already read as free of effects are run.

**Trade-offs.**

- typescript is a 23 MB dependency and its tree is not ESTree. UOThree's
  rules lifter and UORJ therefore share models, not parser code.
- JSDoc types are not checked by anything at run time. UORJ treats them as a
  hypothesis: a function whose Node answer has another type is refused.
- An integer `JsNum` is wrong above 2^53 - 1, where JavaScript rounds. That
  is declared on each row, and goes away with binary64.
- Twelve sampled inputs are evidence, not proof. The first planted defect
  here passed the 8-input sampler inherited from UOPython; see
  `TEMPLATE-VERIFICATION.md`.

## What this would not solve

Lifting every pure function of transformers.js would still leave the
transformer unmodelled: weights, attention and sampling over logits run in
ONNX Runtime. What a lift does give is the code around it, checked: shapes,
padding, windowing, pre- and post-processing, decoding rules, structured
output parsing. The tokenizer and template packages were measured next; see below.

## The packages it depends on

Measured 2026-12-11 with the same commands, on
[huggingface/tokenizers.js](https://github.com/huggingface/tokenizers.js) at
f17e6f1 (Apache-2.0) and `packages/jinja` of
[huggingface/huggingface.js](https://github.com/huggingface/huggingface.js) at
fcbdc98 (MIT).

| Package | Files | Lines | Functions | Lifted | Residue | Foreign | Effect |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `@huggingface/tokenizers` | 73 | 5,228 | 226 | 2 | 222 | 0 | 2 |
| `@huggingface/jinja` | 7 | 4,573 | 258 | 4 | 252 | 0 | 2 |

The six lifts are `is_ascii_letter` and `is_chinese_char` of the tokenizer,
and `isInteger`, `isWhitespace`, `isWord` and `isSpecialMacroArgument` of the
template engine, kernel-checked against Node on 72 sampled inputs (24 and 48).

UORJ lifts no more of them today than of the main package. What differs is
what stands in the way. In the main package 463 of 1,529 functions are effect
or foreign rows, which stay boundaries. Here 4 of 484 are. Nearly everything
is residue: inside the language, and stopped by a construct the lift does not
read yet.

| Tokenizer | Templates | First cause |
| --- | --- | --- |
| 122 | 87 | class state: `this`, constructors, accessors |
| 50 | 126 | a nested function or callback |
| 9 | 26 | an object or class instance parameter |
| 9 | 5 | an array |
| 8 | 2 | a regular expression |

Neither package awaits anything, and neither holds a float beyond two
functions of the tokenizer. So the build order for them is class state as
records first, then arrays, loops and callbacks, then regular expressions.
Binary64 can wait.

This measurement also found a defect in UORJ: an import through a `tsconfig`
path alias (`@utils/core`) was counted as a foreign package, 63 functions of
the tokenizer. A bare import is now foreign only when the nearest
`package.json` declares it.

## Values of no one type, and nested functions

Two layers were added after the measurement above. A value the checker gives
no one type (an `unknown`, a union, an array, a plain object, `null` or
`undefined`) is now a `JsValue::Value`: an inductive with JavaScript's own
truthiness, `typeof`, key order, `join`, `+`, `<` and `<=`. A nested function or
callback is lifted on its own, with the outer names it reads as leading
parameters; one that writes an outer name, or calls a function of its
enclosing scope, is still refused.

Every lift is now replayed in Node against its own vectors before the kernel
sees it (`src/uorj/replay.mjs`). A function whose definition answers otherwise
than the original is residue with reason `replay`. Replay found three defects
of mine while this was built: an unbalanced parenthesis in `JsValue.textF`, a
doubly parenthesized term, and `a >= b` written as `a <= b` for values of no
one type.

| Tree | Functions | Lifted before | Lifted now | Vectors |
| --- | ---: | ---: | ---: | ---: |
| `transformers/src` | 1,529 | 0 | 136 | 1,768 |
| `transformers-structured-output/src` | 292 | 6 | 32 | 451 |
| `@huggingface/tokenizers` | 226 | 2 | 14 | 155 |
| `@huggingface/jinja` | 258 | 4 | 6 | 72 |

These are replayed against Node, not kernel-checked: free memory stayed under
the 6 GB floor this machine sets for Lean's kernel. Output past 500 KB is cut
into `Lifted2`, `Lifted3` and so on, between source files.

What stops the rest, summed over these four trees and three of holohub's:
1,534 functions are callbacks whose outer function passes them as a value
(`map`, `filter`, `some`), 620 read or build class state, 184 call a name the
lift does not read, and 116 take an instance or an object with methods. The
next layer is therefore the array methods that take a callback, then class
state as records.
