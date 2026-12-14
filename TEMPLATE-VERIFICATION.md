# Template repository verification

This repository instantiates the universal verification policy in
`VERIFICATION.md` for the template itself, which is a Prism application: the
starter app in `app/`, which every new app begins as. One command is its whole
gate:

| Command | Enforces | IDs |
| --- | --- | --- |
| `prism-code check` | LexLean checks the model; Lean's kernel proves its theorem within its declared axioms (R4); R1 to R3 and R5 over `model/`, `features/suites/` and `CONFORMANCE.md`; `template.lock` over the universal policy; LexLean's lock check (R6) | `APP-01` |
| `prism-code build` | `CONFORMANCE.md` from the register, then `check`, then the holo, with its acceptance vector replayed | `APP-01` |

The register holds `APP-01`, so every check runs over a real row, scenario and
theorem.

## Planted defects

Each was applied to a copy of this repository and run with `prism-code check`,
which exited 1 and named the code below. Restored, the same command exits 0
with no violation.

| Rule | Planted defect | Refused with |
| --- | --- | --- |
| R1 | a line added to `CONFORMANCE.md` by hand | `contract.conformance` |
| R2 | `APP-01` given the level `built` | `contract.level` |
| R3 | `APP-01` names `App.answers_with_a_request`, which the model does not state | `contract.theorem-unstated` |
| R3 | `APP-01` with no `theorems` | `contract.untested` |
| R3 | `dispatch` answers `0x`, so `answers_with_the_request` is false | `contract.theorem-unproved` |
| R3 | `APP-01`'s scenario tagged `@APP-09`, which is not registered | `contract.unregistered` |
| R5 | `APP-01` given the failure `refused`, with no `@rejects` scenario and no vector refused with it | `contract.rejects-scenario`, `contract.refusal-unreplayed` |
| policy | a line added to `AGENTS.md` | `contract.policy-drift` |
| contract | the register's spec is `template/3` | `contract.spec` |

## UORJ's own planted defects

Each was applied to this repository and run with `npx prism-code@0.11.14 check
--json`. Restored by `node src/uorj/cli.mjs model`, the same command exits 0
with 117 of 117 theorems proved.

| Rule | Planted defect | Refused with |
| --- | --- | --- |
| R3 | the lifted `clamp` (`Lifted.js_first_js_clamp`) answers `value` above `high` and `high` otherwise, its last two results swapped | `proof.rejected` and `contract.theorem-unproved` for `UJ-09` on 3 of its 12 Node vectors (`v_js_first_js_clamp_3`, `_5`, `_6`); 114 of 117 theorems proved |
| | `app/src/Lifted.lex.tex` or `app/src/Routes.lex.tex` edited by hand | `npm test` (`the lifted model and the register are the generation of model/first.js`, `the model is the generation of the register`) |

### A defect the first sampler did not catch

The same swapped `clamp` was planted first against the sampler UORJ inherited
from UOPython: 8 vectors, 4 of them with every parameter equal. `check` exited
0 with 85 of 85 theorems proved. No vector had `value` strictly between `low`
and `high`, or above `high`, so the wrong definition answered all 8 as Node
did. The gate was sound and the sample was thin.

The sampler now gives 12 vectors: one with every parameter equal, then
all-distinct values in every rotation of rising and of falling order, so each
parameter is in turn the least, the middle and the greatest, then zero, then
small and wide values. Against it the defect is refused on 3 vectors. This is
why a lifted function is reported as kernel-checked against Node on N sampled
inputs, and never as proved.

### Surrogate-aware string iteration (UJ-11)

Qualification of commit `84b11785f3c0c757ad8e3b1c9d106300a0a9e8ab`: [native qualification run 49184963617](https://github.com/UOR-Foundation/UORJ/actions/runs/49184963617), job `151306353034`. The pinned SDK 0.11.14 build proved 261/261 theorems and replayed 42/42 acceptance vectors; JavaScript tests passed 14/14. Generated source drift was rejected by an explicit clean-diff gate.

The permanent negative test replaces the unique low-surrogate range predicate `((56320 <=? d) && (d <? 57344))` in a temporary working copy of `app/src/JsValue.lex.tex` with `false`. `npx --yes prism-code@0.11.14 check --json` returned nonzero: 259/261 theorems verified, `proof.rejected` for `a_string_iterates_by_code_point` and `iteration_preserves_isolated_surrogates_and_pairs` (kernel declaration type mismatch). The job requires both diagnostics, restores the original bytes, checks equality, and reruns the pinned SDK check. Restored result: 261/261, clean tracked diff. The JavaScript regression independently exercises the same mutation. This demonstrates rejection of the specific planted defect, not exhaustive Unicode correctness.
