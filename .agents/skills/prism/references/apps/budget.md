# Reference app: budget

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

A month's budget with expenses in four categories. It is the design system's reference for a dashboard or form app. The model decides every figure and every refusal. The page sends a command with the state the model last answered, then draws what comes back.

```bash
node examples/design/build.mjs budget <out-dir>   # init, lay these files over it, lock, check, build, verify
```

This folder holds only the files that differ from a fresh `prism-code init`:

- the model, `app/src/App.lex.tex`;
- the page, `app/view/`;
- its look: `app/design/theme.json`, the `evergreen` preset, explained in `app/DESIGN.md`;
- the ledgers, `model/ids.toml` and `features/suites/app.feature`;
- the `CONFORMANCE.md` the build generates from them;
- `prism.toml`.

## app/DESIGN.md

```markdown
# Tally's look

Tally uses the design system's `evergreen` preset (`design/theme.json`), with no roles changed.

- **Colour:** warm paper, with one deep green as the accent.
- **Type:** a serif display face, which every system has, for the wordmark and the page title; a sans for everything else, figures included.
- **Light and dark:** both, from the preset.

The page follows the patterns of a calm money app:

- a named product with a wordmark;
- a page header: the month as an eyebrow, then the title in the display face;
- three figures with small-caps labels and tabular numbers;
- the categories as cards, not a menu;
- one icon per meaning (wallet, receipt, piggy bank, the four categories, add, remove), never decoration;
- generous space between the sections.
```

## app/src/Contract.lex.tex

```latex
\begin{lexlean}{Contract}
\useglossary{lexlean.std.bool@1.2.0}
\useglossary{lexlean.std.nat@1.2.0}
\useglossary{prism.arch@1.0.0}
\importmodule{Foundation.Bytes}
\importmodule{Foundation.View.Text.V1.Model}
\title{Text application model}
\begin{semanticmodule}
definition{name: verdictOk, parameters: [], result: Nat, body: 0}

definition{name: refusedAmount, parameters: [], result: Nat, body: 1}

definition{name: refusedCategory, parameters: [], result: Nat, body: 2}

definition{name: refusedNumber, parameters: [], result: Nat, body: 3}

definition{name: refusedLarge, parameters: [], result: Nat, body: 4}

definition{name: refusedLong, parameters: [], result: Nat, body: 5}

definition{name: refusedFull, parameters: [], result: Nat, body: 6}

definition{name: refusedMissing, parameters: [], result: Nat, body: 7}

definition{name: refusedBudget, parameters: [], result: Nat, body: 8}

definition{name: refusedInvalid, parameters: [], result: Nat, body: 9}

definition{name: kindNumber, parameters: [], result: Nat, body: 0}

definition{name: kindNegative, parameters: [], result: Nat, body: 1}

definition{name: kindNotNumber, parameters: [], result: Nat, body: 2}

definition{name: kindTooLarge, parameters: [], result: Nat, body: 3}

definition{name: maxExpenses, parameters: [], result: Nat, body: 24}

definition{name: maxDescription, parameters: [], result: Nat, body: 40}

definition{name: maxWholeDigits, parameters: [], result: Nat, body: 6}

definition{name: maxRequest, parameters: [], result: Nat, body: 2048}

definition{name: startBudget, parameters: [], result: Nat, body: 200000}

structure{
  name: Ledger,
  type_parameters: [],
  parameters: [],
  fields: [
    {name: valid, type: Nat},
    {name: budget, type: Nat},
    {name: count, type: Nat},
    {name: food, type: Nat},
    {name: home, type: Nat},
    {name: travel, type: Nat},
    {name: fun, type: Nat}
  ]
}

structure{
  name: Summary,
  type_parameters: [],
  parameters: [],
  fields: [
    {name: limit, type: Nat},
    {name: spent, type: Nat},
    {name: left, type: Nat},
    {name: overBy, type: Nat},
    {name: over, type: Nat},
    {name: foodTotal, type: Nat},
    {name: homeTotal, type: Nat},
    {name: travelTotal, type: Nat},
    {name: funTotal, type: Nat}
  ]
}

structure{
  name: Money,
  type_parameters: [],
  parameters: [],
  fields: [{name: kind, type: Nat}, {name: cents, type: Nat}]
}

structure{
  name: Scan,
  type_parameters: [],
  parameters: [],
  fields: [
    {name: whole, type: Nat},
    {name: fraction, type: Nat},
    {name: wholeDigits, type: Nat},
    {name: fractionDigits, type: Nat},
    {name: phase, type: Nat},
    {name: bad, type: Nat}
  ]
}

structure{
  name: Line,
  type_parameters: [],
  parameters: [],
  fields: [{name: lineValid, type: Nat}, {name: lineCents, type: Nat}, {name: lineCategory, type: Nat}]
}

definition{
  name: spentOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger food) + ((project ledger home) + ((project ledger travel) + (project ledger fun))))
}

definition{
  name: categoryTotal,
  parameters: [ledger : Ledger, category : Nat],
  result: Nat,
  body: (if (category =? 0) then (project ledger food) else (if (category =? 1) then (project ledger home) else (if (category =? 2) then (project ledger travel) else (if (category =? 3) then (project ledger fun) else 0))))
}

definition{
  name: addTo,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), budget := (project ledger budget), count := ((project ledger count) + 1), food := (if (category =? 0) then ((project ledger food) + cents) else (project ledger food)), home := (if (category =? 1) then ((project ledger home) + cents) else (project ledger home)), travel := (if (category =? 2) then ((project ledger travel) + cents) else (project ledger travel)), fun := (if (category =? 3) then ((project ledger fun) + cents) else (project ledger fun))})
}

definition{
  name: takeFrom,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), budget := (project ledger budget), count := (prim subtract (project ledger count) 1 : Nat), food := (if (category =? 0) then (prim subtract (project ledger food) cents : Nat) else (project ledger food)), home := (if (category =? 1) then (prim subtract (project ledger home) cents : Nat) else (project ledger home)), travel := (if (category =? 2) then (prim subtract (project ledger travel) cents : Nat) else (project ledger travel)), fun := (if (category =? 3) then (prim subtract (project ledger fun) cents : Nat) else (project ledger fun))})
}

definition{
  name: withBudget,
  parameters: [ledger : Ledger, cents : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), budget := cents, count := (project ledger count), food := (project ledger food), home := (project ledger home), travel := (project ledger travel), fun := (project ledger fun)})
}

definition{
  name: invalidated,
  parameters: [ledger : Ledger],
  result: Ledger,
  body: (record Ledger {valid := 0, budget := (project ledger budget), count := (project ledger count), food := (project ledger food), home := (project ledger home), travel := (project ledger travel), fun := (project ledger fun)})
}

definition{
  name: summarize,
  parameters: [ledger : Ledger],
  result: Summary,
  body: (record Summary {limit := (project ledger budget), spent := (spentOf ledger), left := (if ((spentOf ledger) <=? (project ledger budget)) then (prim subtract (project ledger budget) (spentOf ledger) : Nat) else 0), overBy := (if ((project ledger budget) <? (spentOf ledger)) then (prim subtract (spentOf ledger) (project ledger budget) : Nat) else 0), over := (if ((project ledger budget) <? (spentOf ledger)) then 1 else 0), foodTotal := (project ledger food), homeTotal := (project ledger home), travelTotal := (project ledger travel), funTotal := (project ledger fun)})
}

definition{
  name: moneyKind,
  parameters: [bad : Nat, negative : Nat, wholeDigits : Nat, fractionDigits : Nat, phase : Nat],
  result: Nat,
  body: (if ((not (bad =? 0)) || ((wholeDigits =? 0) || (((phase =? 1) && (fractionDigits =? 0)) || (2 <? fractionDigits)))) then (kindNotNumber) else (if ((maxWholeDigits) <? wholeDigits) then (kindTooLarge) else (if (negative =? 1) then (kindNegative) else (kindNumber))))
}

definition{
  name: judgeAmount,
  parameters: [kind : Nat, cents : Nat, refusal : Nat],
  result: Nat,
  body: (if (kind =? (kindNumber)) then (if (cents =? 0) then refusal else (verdictOk)) else (if (kind =? (kindNegative)) then refusal else (if (kind =? (kindTooLarge)) then (refusedLarge) else (refusedNumber))))
}

definition{
  name: judgeAdd,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Nat,
  body: (if (not ((judgeAmount kind cents (refusedAmount)) =? (verdictOk))) then (judgeAmount kind cents (refusedAmount)) else (if (3 <? category) then (refusedCategory) else (if ((maxDescription) <? descriptionLength) then (refusedLong) else (if ((maxExpenses) <=? count) then (refusedFull) else (verdictOk)))))
}

definition{
  name: judgeBudget,
  parameters: [kind : Nat, cents : Nat],
  result: Nat,
  body: (judgeAmount kind cents (refusedBudget))
}

definition{
  name: judgeRemove,
  parameters: [index : Nat, count : Nat],
  result: Nat,
  body: (if ((1 <=? index) && (index <=? count)) then (verdictOk) else (refusedMissing))
}

definition{
  name: pick,
  parameters: [verdict : Nat, next : Ledger, ledger : Ledger],
  result: Ledger,
  body: (record Ledger {valid := (if (verdict =? (verdictOk)) then (project next valid) else (project ledger valid)), budget := (if (verdict =? (verdictOk)) then (project next budget) else (project ledger budget)), count := (if (verdict =? (verdictOk)) then (project next count) else (project ledger count)), food := (if (verdict =? (verdictOk)) then (project next food) else (project ledger food)), home := (if (verdict =? (verdictOk)) then (project next home) else (project ledger home)), travel := (if (verdict =? (verdictOk)) then (project next travel) else (project ledger travel)), fun := (if (verdict =? (verdictOk)) then (project next fun) else (project ledger fun))})
}

definition{
  name: applyAdd,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  result: Ledger,
  body: (pick verdict (addTo ledger category cents) ledger)
}

definition{
  name: applyRemove,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  result: Ledger,
  body: (pick verdict (takeFrom ledger category cents) ledger)
}

definition{
  name: applyBudget,
  parameters: [ledger : Ledger, verdict : Nat, cents : Nat],
  result: Ledger,
  body: (pick verdict (withBudget ledger cents) ledger)
}

definition{
  name: accepts,
  parameters: [length : Nat],
  result: Bool,
  body: (length <=? (maxRequest))
}

definition{
  name: byteOr,
  parameters: [value : Bytes, offset : Nat],
  result: Nat,
  body: (match (Foundation.Bytes::byteAt value offset)
    | Option.none => 256
    | Option.some byte => (prim to_nat byte : Nat)),
  axioms: [Quot.sound, propext]
}

definition{
  name: sliceOf,
  parameters: [value : Bytes, start : Nat, count : Nat],
  result: Bytes,
  body: (match (prim slice value start count : (Option Bytes))
    | Option.none => 0x
    | Option.some part => part)
}

definition{
  name: between,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Bytes,
  body: (sliceOf value start (prim subtract stop start : Nat))
}

definition{
  name: findIn,
  parameters: [value : Bytes, start : Nat, stop : Nat, target : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => stop
    | Nat.succ rest => (if (stop <=? start) then stop else (if ((byteOr value start) =? target) then start else (findIn value (start + 1) stop target rest)))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: findNext,
  parameters: [value : Bytes, start : Nat, target : Nat],
  result: Nat,
  body: (findIn value start (Foundation.Bytes::byteLength value) target (Foundation.Bytes::byteLength value)),
  axioms: [Quot.sound, propext]
}

definition{
  name: nthNewline,
  parameters: [value : Bytes, start : Nat, index : Nat],
  result: Nat,
  body: (match index
    | Nat.zero => start
    | Nat.succ rest => (if (rest =? 0) then (findNext value start 10) else (nthNewline value ((findNext value start 10) + 1) rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: index
}

definition{
  name: emptyScan,
  parameters: [],
  result: Scan,
  body: (record Scan {whole := 0, fraction := 0, wholeDigits := 0, fractionDigits := 0, phase := 0, bad := 0})
}

definition{
  name: wholeStep,
  parameters: [scan : Scan, digit : Nat],
  result: Scan,
  body: (record Scan {whole := (if ((project scan wholeDigits) <? 10) then ((prim multiply (project scan whole) 10 : Nat) + digit) else (project scan whole)), fraction := (project scan fraction), wholeDigits := ((project scan wholeDigits) + 1), fractionDigits := (project scan fractionDigits), phase := (project scan phase), bad := (project scan bad)})
}

definition{
  name: fractionStep,
  parameters: [scan : Scan, digit : Nat],
  result: Scan,
  body: (record Scan {whole := (project scan whole), fraction := (if ((project scan fractionDigits) <? 3) then ((prim multiply (project scan fraction) 10 : Nat) + digit) else (project scan fraction)), wholeDigits := (project scan wholeDigits), fractionDigits := ((project scan fractionDigits) + 1), phase := (project scan phase), bad := (project scan bad)})
}

definition{
  name: pointStep,
  parameters: [scan : Scan],
  result: Scan,
  body: (record Scan {whole := (project scan whole), fraction := (project scan fraction), wholeDigits := (project scan wholeDigits), fractionDigits := (project scan fractionDigits), phase := 1, bad := (project scan bad)})
}

definition{
  name: badStep,
  parameters: [scan : Scan],
  result: Scan,
  body: (record Scan {whole := (project scan whole), fraction := (project scan fraction), wholeDigits := (project scan wholeDigits), fractionDigits := (project scan fractionDigits), phase := (project scan phase), bad := 1})
}

definition{
  name: scanStep,
  parameters: [scan : Scan, byte : Nat],
  result: Scan,
  body: (if ((48 <=? byte) && (byte <=? 57)) then (if ((project scan phase) =? 0) then (wholeStep scan (prim subtract byte 48 : Nat)) else (fractionStep scan (prim subtract byte 48 : Nat))) else (if ((byte =? 46) && ((project scan phase) =? 0)) then (pointStep scan) else (badStep scan)))
}

definition{
  name: scanFrom,
  parameters: [value : Bytes, start : Nat, stop : Nat, scan : Scan, fuel : Nat],
  result: Scan,
  body: (match fuel
    | Nat.zero => scan
    | Nat.succ rest => (if (stop <=? start) then scan else (scanFrom value (start + 1) stop (scanStep scan (byteOr value start)) rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: scanBetween,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Scan,
  body: (scanFrom value start stop (emptyScan) (prim subtract stop start : Nat)),
  axioms: [Quot.sound, propext]
}

definition{
  name: centsOf,
  parameters: [scan : Scan],
  result: Nat,
  body: ((prim multiply (project scan whole) 100 : Nat) + (if ((project scan fractionDigits) =? 1) then (prim multiply (project scan fraction) 10 : Nat) else (project scan fraction)))
}

definition{
  name: moneyFrom,
  parameters: [scan : Scan, negative : Nat],
  result: Money,
  body: (record Money {kind := (moneyKind (project scan bad) negative (project scan wholeDigits) (project scan fractionDigits) (project scan phase)), cents := (centsOf scan)})
}

definition{
  name: moneyAt,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Money,
  body: (if ((start <? stop) && ((byteOr value start) =? 45)) then (moneyFrom (scanBetween value (start + 1) stop) 1) else (moneyFrom (scanBetween value start stop) 0)),
  axioms: [Quot.sound, propext]
}

definition{
  name: plainValid,
  parameters: [scan : Scan],
  result: Bool,
  body: (((project scan bad) =? 0) && (((project scan phase) =? 0) && ((1 <=? (project scan wholeDigits)) && ((project scan wholeDigits) <=? 9))))
}

definition{
  name: categoryOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "food" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "home" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "travel" : Bytes) : Bool) then 2 else (if (prim equal word (prim utf8_encode "fun" : Bytes) : Bool) then 3 else 4))))
}

definition{
  name: categoryWord,
  parameters: [category : Nat],
  result: Bytes,
  body: (if (category =? 0) then (prim utf8_encode "food" : Bytes) else (if (category =? 1) then (prim utf8_encode "home" : Bytes) else (if (category =? 2) then (prim utf8_encode "travel" : Bytes) else (prim utf8_encode "fun" : Bytes))))
}

definition{
  name: lineFrom,
  parameters: [value : Bytes, start : Nat, stop : Nat, amountEnd : Nat, categoryEnd : Nat],
  result: Line,
  body: (record Line {lineValid := (if ((plainValid (scanBetween value start amountEnd)) && ((amountEnd <? stop) && (((categoryOf (between value (amountEnd + 1) categoryEnd)) <=? 3) && ((categoryEnd =? stop) || ((1 <=? (prim subtract stop (categoryEnd + 1) : Nat)) && ((prim subtract stop (categoryEnd + 1) : Nat) <=? (maxDescription))))))) then (if (1 <=? (project (scanBetween value start amountEnd) whole)) then 1 else 0) else 0), lineCents := (project (scanBetween value start amountEnd) whole), lineCategory := (categoryOf (between value (amountEnd + 1) categoryEnd))}),
  axioms: [Quot.sound, propext]
}

definition{
  name: lineAt,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Line,
  body: (lineFrom value start stop (findIn value start stop 32 (prim subtract stop start : Nat)) (findIn value ((findIn value start stop 32 (prim subtract stop start : Nat)) + 1) stop 32 (prim subtract stop start : Nat))),
  axioms: [Quot.sound, propext]
}

definition{
  name: foldLine,
  parameters: [ledger : Ledger, line : Line],
  result: Ledger,
  body: (if ((project line lineValid) =? 1) then (addTo ledger (project line lineCategory) (project line lineCents)) else (invalidated ledger))
}

definition{
  name: foldLines,
  parameters: [value : Bytes, start : Nat, ledger : Ledger, fuel : Nat],
  result: Ledger,
  body: (match fuel
    | Nat.zero => (invalidated ledger)
    | Nat.succ rest => (if ((findNext value start 10) =? (Foundation.Bytes::byteLength value)) then (foldLine ledger (lineAt value start (Foundation.Bytes::byteLength value))) else (foldLines value ((findNext value start 10) + 1) (foldLine ledger (lineAt value start (findNext value start 10))) rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: openLedger,
  parameters: [scan : Scan],
  result: Ledger,
  body: (record Ledger {valid := (if ((plainValid scan) && (1 <=? (project scan whole))) then 1 else 0), budget := (project scan whole), count := 0, food := 0, home := 0, travel := 0, fun := 0})
}

definition{
  name: ledgerOf,
  parameters: [state : Bytes],
  result: Ledger,
  body: (if ((findNext state 0 10) =? (Foundation.Bytes::byteLength state)) then (openLedger (scanBetween state 0 (Foundation.Bytes::byteLength state))) else (foldLines state ((findNext state 0 10) + 1) (openLedger (scanBetween state 0 (findNext state 0 10))) (Foundation.Bytes::byteLength state))),
  axioms: [Quot.sound, propext]
}

definition{
  name: usable,
  parameters: [ledger : Ledger],
  result: Bool,
  body: (((project ledger valid) =? 1) && ((project ledger count) <=? (maxExpenses)))
}

definition{
  name: digitByte,
  parameters: [digit : Nat],
  result: Bytes,
  body: (if (digit =? 0) then 0x30 else (if (digit =? 1) then 0x31 else (if (digit =? 2) then 0x32 else (if (digit =? 3) then 0x33 else (if (digit =? 4) then 0x34 else (if (digit =? 5) then 0x35 else (if (digit =? 6) then 0x36 else (if (digit =? 7) then 0x37 else (if (digit =? 8) then 0x38 else 0x39)))))))))
}

definition{
  name: decimalOf,
  parameters: [value : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (if (value <? 10) then (digitByte value) else (prim append (decimalOf (prim quotient value 10 0 : Nat) rest) (digitByte (prim remainder value 10 0 : Nat)) : Bytes))),
  recursive_argument: fuel
}

definition{
  name: decimal,
  parameters: [value : Nat],
  result: Bytes,
  body: (decimalOf value 20)
}

definition{
  name: field,
  parameters: [name : Bytes, value : Nat],
  result: Bytes,
  body: (prim append (prim append (prim utf8_encode " " : Bytes) name : Bytes) (prim append (prim utf8_encode "=" : Bytes) (decimal value) : Bytes) : Bytes)
}

definition{
  name: summaryText,
  parameters: [summary : Summary],
  result: Bytes,
  body: (prim append (if ((project summary over) =? 1) then (prim utf8_encode "ok over" : Bytes) else (prim utf8_encode "ok within" : Bytes)) (prim append (field (prim utf8_encode "budget" : Bytes) (project summary limit)) (prim append (field (prim utf8_encode "spent" : Bytes) (project summary spent)) (prim append (field (prim utf8_encode "left" : Bytes) (project summary left)) (prim append (field (prim utf8_encode "over" : Bytes) (project summary overBy)) (prim append (field (prim utf8_encode "food" : Bytes) (project summary foodTotal)) (prim append (field (prim utf8_encode "home" : Bytes) (project summary homeTotal)) (prim append (field (prim utf8_encode "travel" : Bytes) (project summary travelTotal)) (field (prim utf8_encode "fun" : Bytes) (project summary funTotal)) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: refusalText,
  parameters: [verdict : Nat],
  result: Bytes,
  body: (if (verdict =? (refusedAmount)) then (prim utf8_encode "An expense is more than zero." : Bytes) else (if (verdict =? (refusedCategory)) then (prim utf8_encode "Unknown category: choose food, home, travel or fun." : Bytes) else (if (verdict =? (refusedNumber)) then (prim utf8_encode "Write it in euros, like 12.50." : Bytes) else (if (verdict =? (refusedLarge)) then (prim utf8_encode "Keep it under a million euros." : Bytes) else (if (verdict =? (refusedLong)) then (prim utf8_encode "The description is too long." : Bytes) else (if (verdict =? (refusedFull)) then (prim utf8_encode "The month is full: remove an expense first." : Bytes) else (if (verdict =? (refusedMissing)) then (prim utf8_encode "No such expense." : Bytes) else (if (verdict =? (refusedBudget)) then (prim utf8_encode "A budget is more than zero." : Bytes) else (prim utf8_encode "invalid request" : Bytes)))))))))
}

definition{
  name: answer,
  parameters: [verdict : Nat, ledger : Ledger, state : Bytes],
  result: Bytes,
  body: (if (verdict =? (verdictOk)) then (prim append (summaryText (summarize ledger)) (prim append 0x0a state : Bytes) : Bytes) else (refusalText verdict))
}

definition{
  name: expenseLine,
  parameters: [cents : Nat, category : Nat, description : Bytes],
  result: Bytes,
  body: (prim append (prim append 0x0a (decimal cents) : Bytes) (prim append (prim append 0x20 (categoryWord category) : Bytes) (if ((Foundation.Bytes::byteLength description) =? 0) then 0x else (prim append 0x20 description : Bytes)) : Bytes) : Bytes),
  axioms: [Quot.sound, propext]
}

definition{
  name: addWith,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger, money : Money, categoryEnd : Nat],
  result: Bytes,
  body: (answer (judgeAdd (project money kind) (project money cents) (categoryOf (between request ((findIn request 4 stop 32 stop) + 1) categoryEnd)) (if (categoryEnd <? stop) then (prim subtract stop (categoryEnd + 1) : Nat) else 0) (project ledger count)) (applyAdd ledger (judgeAdd (project money kind) (project money cents) (categoryOf (between request ((findIn request 4 stop 32 stop) + 1) categoryEnd)) (if (categoryEnd <? stop) then (prim subtract stop (categoryEnd + 1) : Nat) else 0) (project ledger count)) (categoryOf (between request ((findIn request 4 stop 32 stop) + 1) categoryEnd)) (project money cents)) (prim append state (expenseLine (project money cents) (categoryOf (between request ((findIn request 4 stop 32 stop) + 1) categoryEnd)) (if (categoryEnd <? stop) then (between request (categoryEnd + 1) stop) else 0x)) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: addRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if ((findIn request 4 stop 32 stop) =? stop) then (refusalText (refusedInvalid)) else (addWith request stop state ledger (moneyAt request 4 (findIn request 4 stop 32 stop)) (findIn request ((findIn request 4 stop 32 stop) + 1) stop 32 stop))),
  axioms: [Quot.sound, propext]
}

definition{
  name: removeWith,
  parameters: [state : Bytes, ledger : Ledger, verdict : Nat, start : Nat, stop : Nat],
  result: Bytes,
  body: (answer verdict (applyRemove ledger verdict (project (lineAt state (start + 1) stop) lineCategory) (project (lineAt state (start + 1) stop) lineCents)) (prim append (sliceOf state 0 start) (between state stop (Foundation.Bytes::byteLength state)) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: removeRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if (plainValid (scanBetween request 7 stop)) then (if ((judgeRemove (project (scanBetween request 7 stop) whole) (project ledger count)) =? (verdictOk)) then (removeWith state ledger (verdictOk) (nthNewline state 0 (project (scanBetween request 7 stop) whole)) (findNext state ((nthNewline state 0 (project (scanBetween request 7 stop) whole)) + 1) 10)) else (refusalText (judgeRemove (project (scanBetween request 7 stop) whole) (project ledger count)))) else (refusalText (refusedInvalid))),
  axioms: [Quot.sound, propext]
}

definition{
  name: budgetRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (answer (judgeBudget (project (moneyAt request 7 stop) kind) (project (moneyAt request 7 stop) cents)) (applyBudget ledger (judgeBudget (project (moneyAt request 7 stop) kind) (project (moneyAt request 7 stop) cents)) (project (moneyAt request 7 stop) cents)) (prim append (decimal (project (moneyAt request 7 stop) cents)) (between state (findNext state 0 10) (Foundation.Bytes::byteLength state)) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: command,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if (not (usable ledger)) then (refusalText (refusedInvalid)) else (if (prim equal (sliceOf request 0 stop) (prim utf8_encode "show" : Bytes) : Bool) then (answer (verdictOk) ledger state) else (if (prim equal (sliceOf request 0 4) (prim utf8_encode "add " : Bytes) : Bool) then (addRequest request stop state ledger) else (if (prim equal (sliceOf request 0 7) (prim utf8_encode "remove " : Bytes) : Bool) then (removeRequest request stop state ledger) else (if (prim equal (sliceOf request 0 7) (prim utf8_encode "budget " : Bytes) : Bool) then (budgetRequest request stop state ledger) else (refusalText (refusedInvalid))))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: stateOf,
  parameters: [request : Bytes, stop : Nat],
  result: Bytes,
  body: (if (stop =? (Foundation.Bytes::byteLength request)) then (decimal (startBudget)) else (between request (stop + 1) (Foundation.Bytes::byteLength request))),
  axioms: [Quot.sound, propext]
}

definition{
  name: dispatch,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (accepts (Foundation.Bytes::byteLength value)) then (command value (findNext value 0 10) (stateOf value (findNext value 0 10)) (ledgerOf (stateOf value (findNext value 0 10)))) else (refusalText (refusedInvalid))),
  axioms: [Quot.sound, propext]
}

definition{
  name: sameLedger,
  parameters: [left : Ledger, right : Ledger],
  result: Bool,
  body: (((project left valid) =? (project right valid)) && (((project left budget) =? (project right budget)) && (((project left count) =? (project right count)) && (((project left food) =? (project right food)) && (((project left home) =? (project right home)) && (((project left travel) =? (project right travel)) && ((project left fun) =? (project right fun))))))))
}

definition{
  name: breaksSpentSum,
  parameters: [ledger : Ledger],
  result: Bool,
  body: (not ((project (summarize ledger) spent) =? ((project (summarize ledger) foodTotal) + ((project (summarize ledger) homeTotal) + ((project (summarize ledger) travelTotal) + (project (summarize ledger) funTotal))))))
}

theorem{
  name: spent_is_sum_of_categories,
  parameters: [ledger : Ledger],
  statement: ((breaksSpentSum ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksSpentSum, spentOf, summarize]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLeft,
  parameters: [ledger : Ledger],
  result: Bool,
  body: (((spentOf ledger) <=? (project ledger budget)) && (not ((((project (summarize ledger) left) + (project (summarize ledger) spent)) =? (project (summarize ledger) limit)) && (((project (summarize ledger) overBy) =? 0) && ((project (summarize ledger) over) =? 0)))))
}

theorem{
  name: left_is_budget_minus_spent,
  parameters: [ledger : Ledger],
  statement: ((breaksLeft ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksLeft, spentOf, summarize]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOverBy,
  parameters: [ledger : Ledger],
  result: Bool,
  body: (((project ledger budget) <? (spentOf ledger)) && (not ((((project (summarize ledger) overBy) + (project (summarize ledger) limit)) =? (project (summarize ledger) spent)) && (((project (summarize ledger) left) =? 0) && ((project (summarize ledger) over) =? 1)))))
}

theorem{
  name: over_by_is_spent_minus_budget,
  parameters: [ledger : Ledger],
  statement: ((breaksOverBy ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksOverBy, spentOf, summarize]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOverFlag,
  parameters: [ledger : Ledger],
  result: Bool,
  body: ((((project (summarize ledger) over) =? 1) && (not ((project (summarize ledger) limit) <? (project (summarize ledger) spent)))) || ((not ((project (summarize ledger) over) =? 1)) && ((project (summarize ledger) limit) <? (project (summarize ledger) spent))))
}

theorem{
  name: over_exactly_when_spent_exceeds_budget,
  parameters: [ledger : Ledger],
  statement: ((breaksOverFlag ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksOverFlag, spentOf, summarize]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAdd,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  result: Bool,
  body: ((category <=? 3) && (not (((spentOf (addTo ledger category cents)) =? ((spentOf ledger) + cents)) && (((categoryTotal (addTo ledger category cents) category) =? ((categoryTotal ledger category) + cents)) && (((project (addTo ledger category cents) count) =? ((project ledger count) + 1)) && ((project (addTo ledger category cents) budget) =? (project ledger budget)))))))
}

theorem{
  name: add_adds_exactly_its_amount,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  statement: ((breaksAdd ledger category cents) = false),
  proof: linear_arithmetic{
    definitions: [addTo, breaksAdd, categoryTotal, spentOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRemove,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  result: Bool,
  body: (((category <=? 3) && ((cents <=? (categoryTotal ledger category)) && (1 <=? (project ledger count)))) && (not ((((spentOf (takeFrom ledger category cents)) + cents) =? (spentOf ledger)) && ((((project (takeFrom ledger category cents) count) + 1) =? (project ledger count)) && ((project (takeFrom ledger category cents) budget) =? (project ledger budget))))))
}

theorem{
  name: remove_takes_exactly_its_amount,
  parameters: [ledger : Ledger, category : Nat, cents : Nat],
  statement: ((breaksRemove ledger category cents) = false),
  proof: linear_arithmetic{
    definitions: [breaksRemove, categoryTotal, spentOf, takeFrom]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedAdd,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (applyAdd ledger verdict category cents) ledger)))
}

theorem{
  name: refused_add_leaves_ledger,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  statement: ((breaksRefusedAdd ledger verdict category cents) = false),
  proof: linear_arithmetic{
    definitions: [addTo, applyAdd, breaksRefusedAdd, pick, sameLedger, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedRemove,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (applyRemove ledger verdict category cents) ledger)))
}

theorem{
  name: refused_remove_leaves_ledger,
  parameters: [ledger : Ledger, verdict : Nat, category : Nat, cents : Nat],
  statement: ((breaksRefusedRemove ledger verdict category cents) = false),
  proof: linear_arithmetic{
    definitions: [applyRemove, breaksRefusedRemove, pick, sameLedger, takeFrom, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedBudget,
  parameters: [ledger : Ledger, verdict : Nat, cents : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (applyBudget ledger verdict cents) ledger)))
}

theorem{
  name: refused_budget_leaves_ledger,
  parameters: [ledger : Ledger, verdict : Nat, cents : Nat],
  statement: ((breaksRefusedBudget ledger verdict cents) = false),
  proof: linear_arithmetic{
    definitions: [applyBudget, breaksRefusedBudget, pick, sameLedger, verdictOk, withBudget]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAccepted,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: (((judgeAdd kind cents category descriptionLength count) =? (verdictOk)) && (not ((kind =? (kindNumber)) && ((1 <=? cents) && ((category <=? 3) && ((descriptionLength <=? (maxDescription)) && (count <? (maxExpenses))))))))
}

theorem{
  name: accepted_expense_is_well_formed,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksAccepted kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksAccepted, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksEuros,
  parameters: [bad : Nat, negative : Nat, wholeDigits : Nat, fractionDigits : Nat, phase : Nat],
  result: Bool,
  body: (((moneyKind bad negative wholeDigits fractionDigits phase) =? (kindNumber)) && (not ((bad =? 0) && ((not (negative =? 1)) && ((1 <=? wholeDigits) && ((wholeDigits <=? (maxWholeDigits)) && (fractionDigits <=? 2)))))))
}

theorem{
  name: amount_reads_as_euros,
  parameters: [bad : Nat, negative : Nat, wholeDigits : Nat, fractionDigits : Nat, phase : Nat],
  statement: ((breaksEuros bad negative wholeDigits fractionDigits phase) = false),
  proof: linear_arithmetic{
    definitions: [breaksEuros, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxWholeDigits, moneyKind]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNonPositive,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: (((kind =? (kindNegative)) || ((kind =? (kindNumber)) && (cents =? 0))) && (not ((judgeAdd kind cents category descriptionLength count) =? (refusedAmount))))
}

theorem{
  name: non_positive_amount_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksNonPositive kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksNonPositive, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCategory,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: ((((kind =? (kindNumber)) && (1 <=? cents)) && (3 <? category)) && (not ((judgeAdd kind cents category descriptionLength count) =? (refusedCategory))))
}

theorem{
  name: unknown_category_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksCategory kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksCategory, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNotNumber,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: ((kind =? (kindNotNumber)) && (not (((judgeAdd kind cents category descriptionLength count) =? (refusedNumber)) && ((judgeBudget kind cents) =? (refusedNumber)))))
}

theorem{
  name: not_a_number_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksNotNumber kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksNotNumber, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTooLarge,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: ((kind =? (kindTooLarge)) && (not (((judgeAdd kind cents category descriptionLength count) =? (refusedLarge)) && ((judgeBudget kind cents) =? (refusedLarge)))))
}

theorem{
  name: too_large_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksTooLarge kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksTooLarge, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLong,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: ((((kind =? (kindNumber)) && (1 <=? cents)) && ((category <=? 3) && ((maxDescription) <? descriptionLength))) && (not ((judgeAdd kind cents category descriptionLength count) =? (refusedLong))))
}

theorem{
  name: long_description_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksLong kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksLong, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFull,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  result: Bool,
  body: ((((kind =? (kindNumber)) && (1 <=? cents)) && ((category <=? 3) && ((descriptionLength <=? (maxDescription)) && ((maxExpenses) <=? count)))) && (not ((judgeAdd kind cents category descriptionLength count) =? (refusedFull))))
}

theorem{
  name: full_month_refused,
  parameters: [kind : Nat, cents : Nat, category : Nat, descriptionLength : Nat, count : Nat],
  statement: ((breaksFull kind cents category descriptionLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksFull, judgeAdd, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRemoveIndex,
  parameters: [index : Nat, count : Nat],
  result: Bool,
  body: ((((judgeRemove index count) =? (verdictOk)) && (not ((1 <=? index) && (index <=? count)))) || ((not ((judgeRemove index count) =? (verdictOk))) && (((1 <=? index) && (index <=? count)) || (not ((judgeRemove index count) =? (refusedMissing))))))
}

theorem{
  name: remove_only_existing,
  parameters: [index : Nat, count : Nat],
  statement: ((breaksRemoveIndex index count) = false),
  proof: linear_arithmetic{
    definitions: [breaksRemoveIndex, judgeRemove, refusedMissing, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksBudget,
  parameters: [kind : Nat, cents : Nat],
  result: Bool,
  body: ((((kind =? (kindNegative)) || ((kind =? (kindNumber)) && (cents =? 0))) && (not ((judgeBudget kind cents) =? (refusedBudget)))) || (((judgeBudget kind cents) =? (verdictOk)) && (not ((kind =? (kindNumber)) && (1 <=? cents)))))
}

theorem{
  name: non_positive_budget_refused,
  parameters: [kind : Nat, cents : Nat],
  statement: ((breaksBudget kind cents) = false),
  proof: linear_arithmetic{
    definitions: [breaksBudget, judgeAmount, judgeBudget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDescription, maxExpenses, refusedAmount, refusedBudget, refusedCategory, refusedFull, refusedLarge, refusedLong, refusedNumber, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksSize,
  parameters: [length : Nat],
  result: Bool,
  body: (((maxRequest) <? length) && (accepts length))
}

theorem{
  name: oversized_request_refused,
  parameters: [length : Nat],
  statement: ((breaksSize length) = false),
  proof: linear_arithmetic{
    definitions: [accepts, breaksSize, maxRequest]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: application,
  parameters: [],
  result: Foundation.View.Text.V1.Model::TextApplication,
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Budget", cargoName := "prism-budget", cargoVersion := "0.1.0", cargoDescription := "Keeps a month's budget and expenses in four categories, and answers the totals, what is left and whether the month is over.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "show" : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=0 left=200000 over=0 food=0 home=0 travel=0 fun=0" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "150000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100000 travel Flights to Lisbon" : Bytes) (prim append 0x0a (prim utf8_encode "50000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=150000 spent=150000 left=0 over=0 food=0 home=50000 travel=100000 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "150000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100000 travel Flights to Lisbon" : Bytes) (prim append 0x0a (prim utf8_encode "50000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12.50 food Groceries" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=1250 left=198750 over=0 food=1250 home=0 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 1200 home Rent" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=121250 left=78750 over=0 food=1250 home=120000 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 9.5 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=122200 left=77800 over=0 food=1250 home=120000 travel=0 fun=950" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120000 home Rent" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append 0x61646420342e32302074726176656c20436166c3a9206372c3a86d65 (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=420 left=199580 over=0 food=0 home=0 travel=420 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a 0x3432302074726176656c20436166c3a9206372c3a86d65 : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 0.05 food  two spaces" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=5 left=199995 over=0 food=5 home=0 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "5 food  two spaces" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 1" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120000 home Rent" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=120950 left=79050 over=0 food=0 home=120000 travel=0 fun=950" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120000 home Rent" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 3" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120000 home Rent" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=121250 left=78750 over=0 food=1250 home=120000 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 2" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120000 home Rent" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=2200 left=197800 over=0 food=1250 home=0 travel=0 fun=950" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1250 food Groceries" : Bytes) (prim append 0x0a (prim utf8_encode "950 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget 1000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok over budget=100000 spent=120000 left=0 over=20000 food=0 home=120000 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100000" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget 2500.00" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100000" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=250000 spent=120000 left=130000 over=0 food=0 home=120000 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "250000" : Bytes) (prim append 0x0a (prim utf8_encode "120000 home Rent" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 999999.99 travel" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok over budget=200000 spent=99999999 left=0 over=99799999 food=0 home=0 travel=99999999 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "99999999 travel" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 1 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "101 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "102 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "103 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "104 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "105 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "106 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "107 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "108 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "109 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "110 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "111 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "112 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "113 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "114 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "115 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "116 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "117 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "118 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "119 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "121 home" : Bytes) (prim append 0x0a (prim utf8_encode "122 travel" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=2653 left=197347 over=0 food=660 home=666 travel=672 fun=655" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "101 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "102 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "103 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "104 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "105 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "106 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "107 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "108 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "109 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "110 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "111 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "112 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "113 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "114 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "115 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "116 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "117 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "118 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "119 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "121 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "122 travel" : Bytes) (prim append 0x0a (prim utf8_encode "100 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a3230303030300a31303020666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303120686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130322074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130332066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303420666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303520686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130362074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130372066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303820666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303920686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131302074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131312066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313220666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313320686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131342074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131352066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313620666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313720686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131382074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131392066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31323020666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31323120686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3132322074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3132332066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b, response := 0x6f6b2077697468696e206275646765743d323030303030207370656e743d32363736206c6566743d313937333234206f7665723d3020666f6f643d36363020686f6d653d3636362074726176656c3d3637322066756e3d3637380a3230303030300a31303020666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303120686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130322074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130332066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303420666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303520686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130362074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3130372066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303820666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31303920686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131302074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131312066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313220666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313320686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131342074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131352066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313620666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31313720686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131382074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3131392066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31323020666f6f64205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a31323120686f6d65205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3132322074726176656c205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b0a3132332066756e205765656b6c792067726f6365726965732061742074686520636f726e6572206d61726b6574206f6b}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 0 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "An expense is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add -5 food Refund" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "An expense is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 0.00 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "An expense is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add -0.5 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "An expense is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12.50 gifts Party" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Unknown category: choose food, home, travel or fun." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12.50 Food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Unknown category: choose food, home, travel or fun." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add twelve food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12.505 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12. food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add .5 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 1,50 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 1000000 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Keep it under a million euros." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12 food Weekly groceries at the corner market okx" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "The description is too long." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 1 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "101 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "102 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "103 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "104 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "105 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "106 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "107 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "108 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "109 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "110 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "111 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "112 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "113 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "114 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "115 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "116 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "117 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "118 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "119 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "121 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "122 travel" : Bytes) (prim append 0x0a (prim utf8_encode "123 fun" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "The month is full: remove an expense first." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 3" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such expense." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such expense." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove 1" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such expense." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget 0" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "A budget is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget -10" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "A budget is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget abc" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Write it in euros, like 12.50." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "budget 1000000" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Keep it under a million euros." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "add 12 food" : Bytes), response := (prim append (prim utf8_encode "ok within budget=200000 spent=1200 left=198800 over=0 food=1200 home=0 travel=0 fun=0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1200 food" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "spend 10 food" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "add 12" : Bytes) (prim append 0x0a (prim utf8_encode "200000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "remove x" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 food Groceries" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim utf8_encode "abc" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim utf8_encode "0" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250 gifts Party" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "0 food Nothing" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim utf8_encode "1250" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "show" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "200000" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "100 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "101 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "102 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "103 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "104 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "105 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "106 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "107 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "108 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "109 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "110 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "111 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "112 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "113 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "114 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "115 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "116 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "117 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "118 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "119 fun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "120 food" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "121 home" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "122 travel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "123 fun" : Bytes) (prim append 0x0a (prim utf8_encode "124 food" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f772078787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878, response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector)))))))))))))))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (2048 : UInt32), responseMaximum := (2048 : UInt32), guestAllocationMaximum := (16384 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Budget", heading := "Budget", inputLabel := "A command, a newline, then the state the model last answered", submitLabel := "Send", outputLabel := "Totals, then the next state", inputError := "invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{"schema":"prism/theme/1","preset":"evergreen"}
```

## app/view/app.js

```js
// The budget page. The model decides every figure and every refusal; this file sends it a command and the state it
// last answered, and shows what comes back. No rule lives here (R1).
//
// The protocol, one request and one answer, both plain text:
//   request  <command>\n<state>     command: show | add <euros> <category> [<description>] | remove <n> | budget <euros>
//   answer   ok <within|over> budget=<c> spent=<c> left=<c> over=<c> food=<c> home=<c> travel=<c> fun=<c>\n<state>
//            or one refusal sentence, and then the state is unchanged.
//   state    <budget cents>, then one line per expense: <cents> <category>[ <description>]
// A request with no state starts from the model's own first month.
const { invoke } = globalThis.prism;
const { ui } = globalThis;
const { h } = ui;

const $ = (id) => document.getElementById(id);
const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const money = (cents) => euros.format(cents / 100);
const NAMES = { food: 'Food', home: 'Home', travel: 'Travel', fun: 'Fun' };
const ICONS = { food: 'utensils', home: 'house', travel: 'plane', fun: 'sparkles' };
const KEY = 'prism-budget-state';

// Which control a refusal belongs to: the model's registered refusal sentences, matched exactly.
const FIELD_OF = {
  'An expense is more than zero.': 'amount',
  'Write it in euros, like 12.50.': 'amount',
  'Keep it under a million euros.': 'amount',
  'Unknown category: choose food, home, travel or fun.': 'category',
  'The description is too long.': 'description',
};

let state = null; // the model's last state, sent back with every request
let pending = 0; // the expense the remove dialog asks about

const remember = (text) => { try { localStorage.setItem(KEY, text); } catch { /* storage is optional */ } };
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

// Ask the model. An `ok` answer moves the page to its state and redraws; a refusal comes back as { refusal }.
async function ask(command) {
  const answer = await invoke(state === null ? command : `${command}\n${state}`);
  if (!answer.startsWith('ok ')) return { refusal: answer };
  const cut = answer.indexOf('\n');
  state = answer.slice(cut + 1);
  remember(state);
  draw(answer.slice(0, cut));
  return { ok: true };
}

function draw(summary) {
  const words = summary.split(' ');
  const over = words[1] === 'over';
  const f = Object.fromEntries(words.slice(2).map((w) => { const [k, v] = w.split('='); return [k, Number(v)]; }));
  $('stat-budget').textContent = money(f.budget);
  $('stat-spent').textContent = money(f.spent);
  $('stat-left').textContent = money(over ? f.over : f.left);
  $('stat-left-label').textContent = over ? 'Over by' : 'Left';
  $('stat-left-note').textContent = over ? 'More than the budget allows' : 'Until the budget is spent';
  $('stat-left').classList.toggle('text-destructive', over);
  $('over-badge').hidden = !over;
  $('within-badge').hidden = over;
  const used = $('used');
  used.max = Math.max(f.budget, 1);
  used.value = Math.min(f.spent, f.budget);
  used.setAttribute('aria-valuetext', `${money(f.spent)} of ${money(f.budget)}`);

  const cats = ['food', 'home', 'travel', 'fun'];
  const chart = $('chart');
  chart.dataset.values = cats.map((c) => `${NAMES[c]}:${f[c] / 100}`).join(',');
  chart.setAttribute('aria-label', `Spending by category: ${cats.map((c) => `${NAMES[c]} ${money(f[c])}`).join(', ')}`);
  chart.hidden = f.spent === 0;
  $('chart-empty').hidden = f.spent !== 0;

  const lines = state.split('\n').slice(1);
  const rows = lines.map((line, i) => {
    const [cents, category, ...rest] = line.split(' ');
    const description = rest.join(' ');
    const label = description || NAMES[category];
    const remove = h('button', {
      slot: 'button', variant: 'ghost', size: 'icon', type: 'button', 'data-open': 'remove-dialog',
      'aria-label': `Remove ${label}, ${money(Number(cents))}`, 'data-tooltip': 'Remove',
      onclick: () => { pending = i + 1; $('remove-text').textContent = `${label}, ${money(Number(cents))} in ${NAMES[category].toLowerCase()}. The totals change at once.`; },
    });
    remove.append(h('span', { slot: 'icon', 'data-icon': 'trash-2', 'aria-hidden': 'true' }));
    // One shadcn item per expense: the category's icon, what it was and its category, then the amount and Remove.
    return h('div', { slot: 'item', role: 'listitem', 'data-size': 'sm' },
      h('div', { slot: 'item-media', 'data-variant': 'icon' }, h('span', { slot: 'icon', 'data-icon': ICONS[category], 'aria-hidden': 'true' })),
      h('div', { slot: 'item-content' },
        h('div', { slot: 'item-title', class: description ? '' : 'text-muted-foreground' }, description || 'No description'),
        h('p', { slot: 'item-description' }, NAMES[category])),
      h('div', { slot: 'item-actions' }, h('span', { class: 'font-medium tabular-nums' }, money(Number(cents))), remove));
  });
  $('rows').replaceChildren(...rows);
  $('rows').hidden = rows.length === 0;
  $('list-empty').hidden = rows.length !== 0;
  $('count-badge').textContent = rows.length === 1 ? '1 expense' : `${rows.length} expenses`;
  $('list-description').textContent = rows.length === 0 ? 'This month, oldest first' : `${rows.length} this month, oldest first`;
  $('main').removeAttribute('aria-busy');
}

// Field errors: show the model's own words under the control they concern, and clear them on the next try.
function showError(name, words) {
  const field = $(`${name}-field`);
  const control = $(name);
  const error = $(`${name}-error`);
  field.toggleAttribute('data-invalid', true);
  // A choice group is a fieldset: it names its error, and its radios stay as they are.
  if (control.tagName !== 'FIELDSET') control.setAttribute('aria-invalid', 'true');
  control.setAttribute('aria-describedby', `${name}-error`);
  error.textContent = words;
  error.setAttribute('role', 'alert');
  error.hidden = false;
}
function clearError(name) {
  const field = $(`${name}-field`);
  if (!field.hasAttribute('data-invalid')) return;
  field.removeAttribute('data-invalid');
  $(name).removeAttribute('aria-invalid');
  const hint = $(`${name}-hint`);
  if (hint) $(name).setAttribute('aria-describedby', `${name}-hint`); else $(name).removeAttribute('aria-describedby');
  $(`${name}-error`).hidden = true;
}
for (const name of ['amount', 'category', 'description', 'budget']) $(name).addEventListener('input', () => clearError(name));

function failed(error) {
  $('failure-text').textContent = error && error.message ? error.message : String(error);
  $('failure').hidden = false;
}

async function busy(button, work) {
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try { return await work(); } catch (error) { failed(error); return null; } finally { button.disabled = false; button.removeAttribute('aria-busy'); }
}

// Add an expense.
$('add-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('add-button');
  if (button.disabled) return;
  for (const name of ['amount', 'category', 'description']) clearError(name);
  $('add-alert').hidden = true;
  const amount = $('amount').value.trim();
  const category = document.querySelector('input[name=category]:checked').value;
  const description = $('description').value.trim();
  const result = await busy(button, () => ask(`add ${amount} ${category}${description ? ` ${description}` : ''}`));
  if (!result) return;
  if (result.refusal) {
    const field = FIELD_OF[result.refusal];
    if (field) showError(field, result.refusal);
    else { $('add-alert-text').textContent = result.refusal; $('add-alert').hidden = false; }
    return;
  }
  ui.toast(`Added ${description || NAMES[category]}`, { variant: 'success' });
  $('amount').value = '';
  $('description').value = '';
  $('amount').focus();
});

// The eyebrow names the month the person is in; the model keeps no calendar.
$('month').textContent = new Intl.DateTimeFormat('en-IE', { month: 'long', year: 'numeric' }).format(new Date());

$('start').addEventListener('click', () => $('amount').focus());

// Remove an expense, after the dialog confirms it.
$('remove-confirm').addEventListener('click', async () => {
  const button = $('remove-confirm');
  const result = await busy(button, () => ask(`remove ${pending}`));
  $('remove-dialog').close();
  if (!result) return;
  if (result.refusal) ui.toast(result.refusal, { variant: 'destructive' });
  else ui.toast('Expense removed');
});

// Set the budget.
$('open-budget').addEventListener('click', () => {
  clearError('budget');
  const cents = Number(state ? state.split('\n')[0] : 0);
  $('budget').value = cents ? String(cents / 100) : '';
});
$('budget-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('budget-save');
  clearError('budget');
  const result = await busy(button, () => ask(`budget ${$('budget').value.trim()}`));
  if (!result) return;
  if (result.refusal) { showError('budget', result.refusal); return; }
  $('budget-dialog').close();
  ui.toast(`Budget set to ${$('stat-budget').textContent}`, { variant: 'success' });
});

// The first answer: the month this browser kept, if the model accepts it, or the model's own first month.
(async () => {
  try {
    const kept = recall();
    if (kept) {
      state = kept;
      const result = await ask('show');
      if (result.ok) return;
    }
    state = null;
    await ask('show');
  } catch (error) {
    failed(error);
  }
})();
```

## app/view/index.html

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Tally</title>
  <!--
    Tally, the budget reference app, built from the Prism design system with the evergreen preset (app/DESIGN.md).
    The model (app/src/App.lex.tex) decides every figure and every refusal; this page sends a command and the
    state the model last answered, and shows the answer.
  -->
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="prism.css">
  <script src="prism-ui.js"></script>
  <script type="module" src="prism.js"></script>
  <script type="module" src="app.js"></script>
</head>
<body>
  <div data-slot="app">
    <header data-slot="toolbar">
      <div data-slot="brand">
        <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="wallet"></span></span>
        <span data-slot="brand-name">Tally</span>
      </div>
      <span data-slot="badge" data-variant="outline" class="hidden sm:inline-flex gap-1" data-tooltip="Every figure is computed by the app's model, whose rules Lean's kernel proved" tabindex="0"><span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span>Proved model</span>
    </header>

    <main id="main" class="flex-1 w-full max-w-6xl mx-auto px-4 pb-12 sm:px-8 flex flex-col gap-6" aria-busy="true">
      <div class="flex flex-wrap items-end justify-between gap-x-6">
        <header data-slot="page-header">
          <p data-slot="eyebrow" id="month">This month</p>
          <h1>Where the money goes</h1>
          <p>Your budget and what you spend, in four categories. Every figure comes from a proved model.</p>
        </header>
        <div class="flex items-center gap-3 pb-6">
          <button data-slot="button" data-variant="outline" type="button" id="open-budget" data-open="budget-dialog"><span data-slot="icon" data-icon="pencil" aria-hidden="true"></span>Set budget</button>
        </div>
      </div>

      <div data-slot="alert" data-variant="destructive" role="alert" id="failure" hidden>
        <p data-slot="alert-title">The model could not answer</p>
        <p data-slot="alert-description" id="failure-text"></p>
      </div>

      <section class="grid gap-4 sm:grid-cols-3" aria-label="This month">
        <div data-slot="card">
          <div data-slot="card-header">
            <p data-slot="card-description" class="flex items-center gap-2"><span data-slot="icon" data-icon="wallet" aria-hidden="true"></span>Budget</p>
            <div data-slot="card-title" id="stat-budget" class="text-3xl font-semibold tabular-nums"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
            <div data-slot="card-action"><span data-slot="badge" data-variant="outline">Monthly</span></div>
          </div>
          <div data-slot="card-footer" class="flex-col items-start gap-2 text-sm"><span class="font-medium">For this month</span><span class="text-muted-foreground">Change it with Set budget.</span></div>
        </div>
        <div data-slot="card">
          <div data-slot="card-header">
            <p data-slot="card-description" class="flex items-center gap-2"><span data-slot="icon" data-icon="receipt" aria-hidden="true"></span>Spent</p>
            <div data-slot="card-title" id="stat-spent" class="text-3xl font-semibold tabular-nums"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
            <div data-slot="card-action"><span data-slot="badge" data-variant="outline" id="count-badge">0 expenses</span></div>
          </div>
          <div data-slot="card-footer" class="flex-col items-start gap-2 text-sm"><progress data-slot="progress" id="used" class="w-full" value="0" max="1" aria-label="Share of the budget spent"></progress><span class="text-muted-foreground">Of the budget, so far</span></div>
        </div>
        <div data-slot="card">
          <div data-slot="card-header">
            <p data-slot="card-description" class="flex items-center gap-2"><span data-slot="icon" data-icon="piggy-bank" aria-hidden="true"></span><span id="stat-left-label">Left</span></p>
            <div data-slot="card-title" id="stat-left" class="text-3xl font-semibold tabular-nums"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
            <div data-slot="card-action"><span data-slot="badge" data-variant="success" id="within-badge">Within budget</span><span data-slot="badge" data-variant="destructive" id="over-badge" hidden><span data-slot="icon" data-icon="triangle-alert" aria-hidden="true"></span>Over budget</span></div>
          </div>
          <div data-slot="card-footer" class="flex-col items-start gap-2 text-sm"><span class="font-medium" id="stat-left-note">Until the budget is spent</span><span class="text-muted-foreground">Decided by the model, never the page.</span></div>
        </div>
      </section>

      <div class="grid gap-6 lg:grid-cols-5 items-start">
        <form data-slot="card" id="add-form" class="lg:col-span-2" aria-labelledby="add-title" novalidate autocomplete="off">
          <div data-slot="card-header">
            <h2 data-slot="card-title" id="add-title">Add an expense</h2>
            <p data-slot="card-description">The model checks it and keeps the totals.</p>
          </div>
          <div data-slot="card-content">
            <div data-slot="field-group">
            <div data-slot="field" id="amount-field">
              <label data-slot="field-label" for="amount">Amount</label>
              <div data-slot="input-group">
                <div data-slot="input-group-addon"><span aria-hidden="true">&euro;</span></div>
                <input data-slot="input-group-control" id="amount" class="md:text-sm" inputmode="decimal" placeholder="12.50">
              </div>
              <p data-slot="field-error" id="amount-error" hidden></p>
            </div>
            <div data-slot="field" id="category-field">
              <fieldset data-slot="choice-group" id="category" class="grid grid-cols-2 gap-3">
                <legend data-slot="field-legend">Category</legend>
                <label data-slot="choice"><input type="radio" name="category" value="food" checked><span data-slot="icon" data-icon="utensils" data-size="md" class="text-muted-foreground" aria-hidden="true"></span><span class="font-medium">Food</span><span class="text-xs text-muted-foreground">Groceries, meals</span></label>
                <label data-slot="choice"><input type="radio" name="category" value="home"><span data-slot="icon" data-icon="house" data-size="md" class="text-muted-foreground" aria-hidden="true"></span><span class="font-medium">Home</span><span class="text-xs text-muted-foreground">Rent, bills</span></label>
                <label data-slot="choice"><input type="radio" name="category" value="travel"><span data-slot="icon" data-icon="plane" data-size="md" class="text-muted-foreground" aria-hidden="true"></span><span class="font-medium">Travel</span><span class="text-xs text-muted-foreground">Trips, transport</span></label>
                <label data-slot="choice"><input type="radio" name="category" value="fun"><span data-slot="icon" data-icon="sparkles" data-size="md" class="text-muted-foreground" aria-hidden="true"></span><span class="font-medium">Fun</span><span class="text-xs text-muted-foreground">Outings, hobbies</span></label>
              </fieldset>
              <p data-slot="field-error" id="category-error" hidden></p>
            </div>
            <div data-slot="field" id="description-field">
              <label data-slot="field-label" for="description">Description</label>
              <input data-slot="input" id="description" class="md:text-sm" placeholder="Groceries" aria-describedby="description-hint">
              <p data-slot="field-description" id="description-hint">Optional.</p>
              <p data-slot="field-error" id="description-error" hidden></p>
            </div>
            </div>
            <div data-slot="alert" data-variant="destructive" id="add-alert" class="mt-4" hidden>
              <p data-slot="alert-title">Not added</p>
              <p data-slot="alert-description" id="add-alert-text"></p>
            </div>
          </div>
          <div data-slot="card-footer">
            <button data-slot="button" type="submit" id="add-button" class="w-full"><span data-slot="icon" data-icon="plus" aria-hidden="true"></span>Add expense</button>
          </div>
        </form>

        <div class="grid gap-6 lg:col-span-3">
        <section data-slot="card" aria-labelledby="chart-title">
          <div data-slot="card-header">
            <h2 data-slot="card-title" id="chart-title">By category</h2>
            <p data-slot="card-description">Spent this month</p>
          </div>
          <div data-slot="card-content">
            <figure data-slot="chart" data-type="bar" data-currency="EUR" id="chart" data-values="" aria-label="Spending by category" hidden></figure>
            <div data-slot="empty" id="chart-empty">
              <span data-slot="icon" data-icon="chart-column" data-size="xl" class="text-muted-foreground" aria-hidden="true"></span>
              <h3>Nothing spent yet</h3>
              <p>Each category's total appears here as the model adds it up.</p>
            </div>
          </div>
        </section>

      <section data-slot="card" aria-labelledby="list-title">
        <div data-slot="card-header">
          <h2 data-slot="card-title" id="list-title">Expenses</h2>
          <p data-slot="card-description" id="list-description">This month, oldest first</p>
        </div>
        <div data-slot="card-content">
          <div data-slot="item-group" id="rows" role="list" aria-label="Expenses this month" hidden></div>
          <div data-slot="empty" id="list-empty">
            <span data-slot="icon" data-icon="receipt" data-size="xl" class="text-muted-foreground" aria-hidden="true"></span>
            <h3>No expenses yet</h3>
            <p>Add the first one and the model keeps the totals.</p>
            <button data-slot="button" data-variant="outline" type="button" id="start"><span data-slot="icon" data-icon="plus" aria-hidden="true"></span>Add an expense</button>
          </div>
        </div>
      </section>
        </div>
      </div>

      <p class="text-center text-xs text-muted-foreground">The model's rules are proved. This page is authored, not proved: it only shows what the model answers.</p>
    </main>
  </div>

  <dialog data-slot="dialog" id="remove-dialog" aria-labelledby="remove-title" aria-describedby="remove-text">
    <div data-slot="dialog-header">
      <h2 data-slot="dialog-title" id="remove-title">Remove this expense?</h2>
      <p data-slot="dialog-description" id="remove-text"></p>
    </div>
    <div data-slot="dialog-footer">
      <button data-slot="button" data-variant="outline" type="button" data-close>Cancel</button>
      <button data-slot="button" data-variant="destructive" type="button" id="remove-confirm"><span data-slot="icon" data-icon="trash-2" aria-hidden="true"></span>Remove</button>
    </div>
  </dialog>

  <dialog data-slot="dialog" id="budget-dialog" aria-labelledby="budget-title">
    <form id="budget-form" class="grid gap-4" novalidate autocomplete="off">
      <div data-slot="dialog-header">
        <h2 data-slot="dialog-title" id="budget-title">Monthly budget</h2>
        <p data-slot="dialog-description">What you plan to spend this month.</p>
      </div>
      <div data-slot="field" id="budget-field">
        <label data-slot="field-label" for="budget">Budget</label>
        <input data-slot="input" id="budget" class="md:text-sm" inputmode="decimal" placeholder="2000" aria-describedby="budget-hint">
        <p data-slot="field-description" id="budget-hint">In euros.</p>
        <p data-slot="field-error" id="budget-error" hidden></p>
      </div>
      <div data-slot="dialog-footer">
        <button data-slot="button" data-variant="outline" type="button" data-close>Cancel</button>
        <button data-slot="button" type="submit" id="budget-save">Save budget</button>
      </div>
    </form>
  </dialog>
</body>
</html>
```
