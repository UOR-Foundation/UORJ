# UORJ: language lifting architecture

## Purpose and boundary

The existing [README](../../README.md) describes source-linked translation of supported JavaScript and TypeScript facts and functions into Prism/LexLean records. Route, admit or refuse; do not silently infer unsupported behavior. Sampled agreement against Node is differential evidence, not proof of correctness of all source programs or of the translator.

## Source ownership map

| Boundary | Existing source | Responsibility |
| --- | --- | --- |
| CLI | [cli.mjs](../../src/uorj/cli.mjs) | Entry and command routing |
| Fact routing | [route table](../../model/routes.toml), [router](../../src/uorj/routes.mjs) | Declared routes and refusals |
| Translation | [lifter](../../src/uorj/lift.mjs) | Source-to-LexLean translation and supported forms |
| Evidence register | [register](../../src/uorj/register.mjs), [IDs](../../model/ids.toml), [ledger](../../model/ledger.toml) | Recorded dispositions, claims and evidence boundaries |
| Formal model | [app/src](../../app/src/) | JsNum and JsStr; safe-integer and UTF-16 boundaries; model definitions and checked vectors |
| Qualification | [tests](../../tests/), [scenarios](../../features/suites/), [verification](../../VERIFICATION.md) | Product-specific tests and existing Prism checks |

Node 22+; [package.json](../../package.json) and [package-lock.json](../../package-lock.json) declare TypeScript 5.9.3.

## Change control

Preserve the actual product model, generated [CONFORMANCE.md](../../CONFORMANCE.md), exact dependency selection and existing acceptance gate. Keep observed source claims distinct from independently replayed evidence. This source map does not assert successful execution, universal correctness, accepted owner identity or production readiness. Record authenticated architectural decisions and exact-revision evidence through the existing issue/PR process.
