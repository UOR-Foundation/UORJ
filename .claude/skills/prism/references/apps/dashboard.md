# Reference app: dashboard

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

Aster, a sales pipeline dashboard. It is the design system's reference for a dashboard: a sidebar, section cards, a chart, tables and forms, on a model that keeps state. The model decides every figure, every move and every refusal. The page sends a command with the state the model last answered, then draws what comes back.

```bash
node examples/design/build.mjs dashboard <out-dir>   # init, lay these files over it, lock, check, build, verify
```

This folder holds only the files that differ from a fresh `prism-code init`: the model (`app/src/App.lex.tex`), the page (`app/view/`), the look (`app/design/theme.json`, `app/DESIGN.md`), the ledgers (`model/ids.toml`, `features/suites/app.feature`), the `CONFORMANCE.md` the build generates from them, and `prism.toml`.

## app/DESIGN.md

```markdown
# Aster's look

Aster uses the design system's `noir` preset (`design/theme.json`), with no roles changed.

- **Colour:** near-black ground, cream ink, and one gold accent. The gold is kept for the charts, the proposal dot and the tip's icon.
- **Type:** the brand's display face for the wordmark and the page titles; tabular figures for money.
- **Light and dark:** the preset is dark in both, and in immersive the ground lets the frame show through.

The layout is shadcn/ui's dashboard block, in the catalogue's shadcn components:

- a sidebar with the wordmark, the one filled button (Add deal) and a menu of three sections;
- a page header: an eyebrow, the title in the display face, and one line;
- four section cards, each a label, a large figure, a badge saying how the last request moved it, a sparkline and two lines of footer;
- a chart card whose toggle group chooses the series;
- tables in a container with a muted head, and a dot beside each stage, never a coloured pill;
- one icon per meaning (the wordmark, the three sections, the trend in a badge, search, add, restore, proved), never decoration.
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

definition{name: refusedValue, parameters: [], result: Nat, body: 1}

definition{name: refusedNumber, parameters: [], result: Nat, body: 2}

definition{name: refusedLarge, parameters: [], result: Nat, body: 3}

definition{name: refusedOwner, parameters: [], result: Nat, body: 4}

definition{name: refusedName, parameters: [], result: Nat, body: 5}

definition{name: refusedLong, parameters: [], result: Nat, body: 6}

definition{name: refusedFull, parameters: [], result: Nat, body: 7}

definition{name: refusedMissing, parameters: [], result: Nat, body: 8}

definition{name: refusedStage, parameters: [], result: Nat, body: 9}

definition{name: refusedWon, parameters: [], result: Nat, body: 10}

definition{name: refusedLost, parameters: [], result: Nat, body: 11}

definition{name: refusedSame, parameters: [], result: Nat, body: 12}

definition{name: refusedBack, parameters: [], result: Nat, body: 13}

definition{name: refusedSkip, parameters: [], result: Nat, body: 14}

definition{name: refusedTarget, parameters: [], result: Nat, body: 15}

definition{name: refusedInvalid, parameters: [], result: Nat, body: 16}

definition{name: kindNumber, parameters: [], result: Nat, body: 0}

definition{name: kindNegative, parameters: [], result: Nat, body: 1}

definition{name: kindNotNumber, parameters: [], result: Nat, body: 2}

definition{name: kindTooLarge, parameters: [], result: Nat, body: 3}

definition{name: stageLead, parameters: [], result: Nat, body: 0}

definition{name: stageQualified, parameters: [], result: Nat, body: 1}

definition{name: stageProposal, parameters: [], result: Nat, body: 2}

definition{name: stageWon, parameters: [], result: Nat, body: 3}

definition{name: stageLost, parameters: [], result: Nat, body: 4}

definition{name: anyStage, parameters: [], result: Nat, body: 5}

definition{name: anyOwner, parameters: [], result: Nat, body: 4}

definition{name: trendFlat, parameters: [], result: Nat, body: 0}

definition{name: trendUp, parameters: [], result: Nat, body: 1}

definition{name: trendDown, parameters: [], result: Nat, body: 2}

definition{name: maxDeals, parameters: [], result: Nat, body: 24}

definition{name: maxName, parameters: [], result: Nat, body: 24}

definition{name: maxDigits, parameters: [], result: Nat, body: 9}

definition{name: maxRequest, parameters: [], result: Nat, body: 2048}

definition{name: startTarget, parameters: [], result: Nat, body: 100000}

structure{
  name: Ledger,
  type_parameters: [],
  parameters: [],
  fields: [{name: valid, type: Nat}, {name: target, type: Nat}, {name: count, type: Nat}, {name: leads, type: Nat}, {name: qualifieds, type: Nat}, {name: proposals, type: Nat}, {name: wins, type: Nat}, {name: losses, type: Nat}, {name: leadValue, type: Nat}, {name: qualifiedValue, type: Nat}, {name: proposalValue, type: Nat}, {name: wonValue, type: Nat}, {name: lostValue, type: Nat}]
}

structure{
  name: Summary,
  type_parameters: [],
  parameters: [],
  fields: [{name: quota, type: Nat}, {name: pipeline, type: Nat}, {name: revenue, type: Nat}, {name: rate, type: Nat}, {name: gap, type: Nat}, {name: met, type: Nat}, {name: pipelineBy, type: Nat}, {name: pipelineTrend, type: Nat}, {name: revenueBy, type: Nat}, {name: revenueTrend, type: Nat}, {name: rateBy, type: Nat}, {name: rateTrend, type: Nat}, {name: gapBy, type: Nat}, {name: gapTrend, type: Nat}]
}

structure{
  name: Reading,
  type_parameters: [],
  parameters: [],
  fields: [{name: kind, type: Nat}, {name: amount, type: Nat}]
}

structure{
  name: Scan,
  type_parameters: [],
  parameters: [],
  fields: [{name: whole, type: Nat}, {name: digits, type: Nat}, {name: bad, type: Nat}]
}

structure{
  name: Line,
  type_parameters: [],
  parameters: [],
  fields: [{name: lineValid, type: Nat}, {name: lineStage, type: Nat}, {name: lineOwner, type: Nat}, {name: lineValue, type: Nat}]
}

structure{
  name: Tally,
  type_parameters: [],
  parameters: [],
  fields: [{name: matched, type: Nat}, {name: matchedValue, type: Nat}]
}

definition{
  name: pipelineOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger leadValue) + ((project ledger qualifiedValue) + (project ledger proposalValue)))
}

definition{
  name: dealsOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger leads) + ((project ledger qualifieds) + ((project ledger proposals) + ((project ledger wins) + (project ledger losses)))))
}

definition{
  name: worthOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger leadValue) + ((project ledger qualifiedValue) + ((project ledger proposalValue) + ((project ledger wonValue) + (project ledger lostValue)))))
}

definition{
  name: openOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger leads) + ((project ledger qualifieds) + (project ledger proposals)))
}

definition{
  name: closedOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: ((project ledger wins) + (project ledger losses))
}

definition{
  name: countAt,
  parameters: [ledger : Ledger, stage : Nat],
  result: Nat,
  body: (if (stage =? 0) then (project ledger leads) else (if (stage =? 1) then (project ledger qualifieds) else (if (stage =? 2) then (project ledger proposals) else (if (stage =? 3) then (project ledger wins) else (if (stage =? 4) then (project ledger losses) else 0)))))
}

definition{
  name: valueAt,
  parameters: [ledger : Ledger, stage : Nat],
  result: Nat,
  body: (if (stage =? 0) then (project ledger leadValue) else (if (stage =? 1) then (project ledger qualifiedValue) else (if (stage =? 2) then (project ledger proposalValue) else (if (stage =? 3) then (project ledger wonValue) else (if (stage =? 4) then (project ledger lostValue) else 0)))))
}

definition{
  name: capped,
  parameters: [percent : Nat],
  result: Nat,
  body: (if (100 <? percent) then 100 else percent)
}

definition{
  name: winRate,
  parameters: [won : Nat, lost : Nat],
  result: Nat,
  body: (if ((won + lost) =? 0) then 0 else (if (lost =? 0) then 100 else (if (won =? 0) then 0 else (capped (prim quotient (prim multiply won 100 : Nat) (won + lost) 0 : Nat)))))
}

definition{
  name: rateOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: (winRate (project ledger wins) (project ledger losses))
}

definition{
  name: gapOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: (if ((project ledger target) <=? (project ledger wonValue)) then 0 else (prim subtract (project ledger target) (project ledger wonValue) : Nat))
}

definition{
  name: metOf,
  parameters: [ledger : Ledger],
  result: Nat,
  body: (if ((project ledger target) <=? (project ledger wonValue)) then 1 else 0)
}

definition{
  name: trendOf,
  parameters: [earlier : Nat, later : Nat],
  result: Nat,
  body: (if (earlier <? later) then (trendUp) else (if (later <? earlier) then (trendDown) else (trendFlat)))
}

definition{
  name: byOf,
  parameters: [earlier : Nat, later : Nat],
  result: Nat,
  body: (if (earlier <=? later) then (prim subtract later earlier : Nat) else (prim subtract earlier later : Nat))
}

definition{
  name: summarize,
  parameters: [before : Ledger, after : Ledger],
  result: Summary,
  body: (record Summary {quota := (project after target), pipeline := (pipelineOf after), revenue := (project after wonValue), rate := (rateOf after), gap := (gapOf after), met := (metOf after), pipelineBy := (byOf (pipelineOf before) (pipelineOf after)), pipelineTrend := (trendOf (pipelineOf before) (pipelineOf after)), revenueBy := (byOf (project before wonValue) (project after wonValue)), revenueTrend := (trendOf (project before wonValue) (project after wonValue)), rateBy := (byOf (rateOf before) (rateOf after)), rateTrend := (trendOf (rateOf before) (rateOf after)), gapBy := (byOf (gapOf before) (gapOf after)), gapTrend := (trendOf (gapOf before) (gapOf after))})
}

definition{
  name: addAt,
  parameters: [ledger : Ledger, stage : Nat, amount : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), target := (project ledger target), count := ((project ledger count) + 1), leads := (if (stage =? 0) then ((project ledger leads) + 1) else (project ledger leads)), qualifieds := (if (stage =? 1) then ((project ledger qualifieds) + 1) else (project ledger qualifieds)), proposals := (if (stage =? 2) then ((project ledger proposals) + 1) else (project ledger proposals)), wins := (if (stage =? 3) then ((project ledger wins) + 1) else (project ledger wins)), losses := (if (stage =? 4) then ((project ledger losses) + 1) else (project ledger losses)), leadValue := (if (stage =? 0) then ((project ledger leadValue) + amount) else (project ledger leadValue)), qualifiedValue := (if (stage =? 1) then ((project ledger qualifiedValue) + amount) else (project ledger qualifiedValue)), proposalValue := (if (stage =? 2) then ((project ledger proposalValue) + amount) else (project ledger proposalValue)), wonValue := (if (stage =? 3) then ((project ledger wonValue) + amount) else (project ledger wonValue)), lostValue := (if (stage =? 4) then ((project ledger lostValue) + amount) else (project ledger lostValue))})
}

definition{
  name: moveIn,
  parameters: [ledger : Ledger, origin : Nat, goal : Nat, amount : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), target := (project ledger target), count := (project ledger count), leads := (if (goal =? 0) then ((if (origin =? 0) then (prim subtract (project ledger leads) 1 : Nat) else (project ledger leads)) + 1) else (if (origin =? 0) then (prim subtract (project ledger leads) 1 : Nat) else (project ledger leads))), qualifieds := (if (goal =? 1) then ((if (origin =? 1) then (prim subtract (project ledger qualifieds) 1 : Nat) else (project ledger qualifieds)) + 1) else (if (origin =? 1) then (prim subtract (project ledger qualifieds) 1 : Nat) else (project ledger qualifieds))), proposals := (if (goal =? 2) then ((if (origin =? 2) then (prim subtract (project ledger proposals) 1 : Nat) else (project ledger proposals)) + 1) else (if (origin =? 2) then (prim subtract (project ledger proposals) 1 : Nat) else (project ledger proposals))), wins := (if (goal =? 3) then ((if (origin =? 3) then (prim subtract (project ledger wins) 1 : Nat) else (project ledger wins)) + 1) else (if (origin =? 3) then (prim subtract (project ledger wins) 1 : Nat) else (project ledger wins))), losses := (if (goal =? 4) then ((if (origin =? 4) then (prim subtract (project ledger losses) 1 : Nat) else (project ledger losses)) + 1) else (if (origin =? 4) then (prim subtract (project ledger losses) 1 : Nat) else (project ledger losses))), leadValue := (if (goal =? 0) then ((if (origin =? 0) then (prim subtract (project ledger leadValue) amount : Nat) else (project ledger leadValue)) + amount) else (if (origin =? 0) then (prim subtract (project ledger leadValue) amount : Nat) else (project ledger leadValue))), qualifiedValue := (if (goal =? 1) then ((if (origin =? 1) then (prim subtract (project ledger qualifiedValue) amount : Nat) else (project ledger qualifiedValue)) + amount) else (if (origin =? 1) then (prim subtract (project ledger qualifiedValue) amount : Nat) else (project ledger qualifiedValue))), proposalValue := (if (goal =? 2) then ((if (origin =? 2) then (prim subtract (project ledger proposalValue) amount : Nat) else (project ledger proposalValue)) + amount) else (if (origin =? 2) then (prim subtract (project ledger proposalValue) amount : Nat) else (project ledger proposalValue))), wonValue := (if (goal =? 3) then ((if (origin =? 3) then (prim subtract (project ledger wonValue) amount : Nat) else (project ledger wonValue)) + amount) else (if (origin =? 3) then (prim subtract (project ledger wonValue) amount : Nat) else (project ledger wonValue))), lostValue := (if (goal =? 4) then ((if (origin =? 4) then (prim subtract (project ledger lostValue) amount : Nat) else (project ledger lostValue)) + amount) else (if (origin =? 4) then (prim subtract (project ledger lostValue) amount : Nat) else (project ledger lostValue)))})
}

definition{
  name: withTarget,
  parameters: [ledger : Ledger, amount : Nat],
  result: Ledger,
  body: (record Ledger {valid := (project ledger valid), target := amount, count := (project ledger count), leads := (project ledger leads), qualifieds := (project ledger qualifieds), proposals := (project ledger proposals), wins := (project ledger wins), losses := (project ledger losses), leadValue := (project ledger leadValue), qualifiedValue := (project ledger qualifiedValue), proposalValue := (project ledger proposalValue), wonValue := (project ledger wonValue), lostValue := (project ledger lostValue)})
}

definition{
  name: invalidated,
  parameters: [ledger : Ledger],
  result: Ledger,
  body: (record Ledger {valid := 0, target := (project ledger target), count := (project ledger count), leads := (project ledger leads), qualifieds := (project ledger qualifieds), proposals := (project ledger proposals), wins := (project ledger wins), losses := (project ledger losses), leadValue := (project ledger leadValue), qualifiedValue := (project ledger qualifiedValue), proposalValue := (project ledger proposalValue), wonValue := (project ledger wonValue), lostValue := (project ledger lostValue)})
}

definition{
  name: numberKind,
  parameters: [bad : Nat, negative : Nat, digits : Nat],
  result: Nat,
  body: (if ((not (bad =? 0)) || (digits =? 0)) then (kindNotNumber) else (if ((maxDigits) <? digits) then (kindTooLarge) else (if (negative =? 1) then (kindNegative) else (kindNumber))))
}

definition{
  name: judgeAmount,
  parameters: [kind : Nat, amount : Nat, refusal : Nat],
  result: Nat,
  body: (if (kind =? (kindNumber)) then (if (amount =? 0) then refusal else (verdictOk)) else (if (kind =? (kindNegative)) then refusal else (if (kind =? (kindTooLarge)) then (refusedLarge) else (refusedNumber))))
}

definition{
  name: judgeAdd,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Nat,
  body: (if (not ((judgeAmount kind amount (refusedValue)) =? (verdictOk))) then (judgeAmount kind amount (refusedValue)) else (if (3 <? owner) then (refusedOwner) else (if (nameLength =? 0) then (refusedName) else (if ((maxName) <? nameLength) then (refusedLong) else (if ((maxDeals) <=? count) then (refusedFull) else (verdictOk))))))
}

definition{
  name: judgeTarget,
  parameters: [kind : Nat, amount : Nat],
  result: Nat,
  body: (judgeAmount kind amount (refusedTarget))
}

definition{
  name: judgeLocate,
  parameters: [index : Nat, count : Nat, goal : Nat],
  result: Nat,
  body: (if (4 <? goal) then (refusedStage) else (if ((1 <=? index) && (index <=? count)) then (verdictOk) else (refusedMissing)))
}

definition{
  name: judgeMove,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Nat,
  body: (if (not ((judgeLocate index count goal) =? (verdictOk))) then (judgeLocate index count goal) else (if (origin =? (stageWon)) then (refusedWon) else (if (origin =? (stageLost)) then (refusedLost) else (if (goal =? origin) then (refusedSame) else (if (goal <? origin) then (refusedBack) else (if (goal =? (stageLost)) then (verdictOk) else (if (goal =? (origin + 1)) then (verdictOk) else (refusedSkip))))))))
}

definition{
  name: judgeFilter,
  parameters: [wantStage : Nat, wantOwner : Nat],
  result: Nat,
  body: (if (5 <? wantStage) then (refusedStage) else (if (4 <? wantOwner) then (refusedOwner) else (verdictOk)))
}

definition{
  name: matches,
  parameters: [wantStage : Nat, wantOwner : Nat, stage : Nat, owner : Nat],
  result: Bool,
  body: (((wantStage =? (anyStage)) || (wantStage =? stage)) && ((wantOwner =? (anyOwner)) || (wantOwner =? owner)))
}

definition{
  name: tallyStep,
  parameters: [tally : Tally, shown : Bool, amount : Nat],
  result: Tally,
  body: (record Tally {matched := (if shown then ((project tally matched) + 1) else (project tally matched)), matchedValue := (if shown then ((project tally matchedValue) + amount) else (project tally matchedValue))})
}

definition{
  name: pick,
  parameters: [verdict : Nat, next : Ledger, ledger : Ledger],
  result: Ledger,
  body: (record Ledger {valid := (if (verdict =? (verdictOk)) then (project next valid) else (project ledger valid)), target := (if (verdict =? (verdictOk)) then (project next target) else (project ledger target)), count := (if (verdict =? (verdictOk)) then (project next count) else (project ledger count)), leads := (if (verdict =? (verdictOk)) then (project next leads) else (project ledger leads)), qualifieds := (if (verdict =? (verdictOk)) then (project next qualifieds) else (project ledger qualifieds)), proposals := (if (verdict =? (verdictOk)) then (project next proposals) else (project ledger proposals)), wins := (if (verdict =? (verdictOk)) then (project next wins) else (project ledger wins)), losses := (if (verdict =? (verdictOk)) then (project next losses) else (project ledger losses)), leadValue := (if (verdict =? (verdictOk)) then (project next leadValue) else (project ledger leadValue)), qualifiedValue := (if (verdict =? (verdictOk)) then (project next qualifiedValue) else (project ledger qualifiedValue)), proposalValue := (if (verdict =? (verdictOk)) then (project next proposalValue) else (project ledger proposalValue)), wonValue := (if (verdict =? (verdictOk)) then (project next wonValue) else (project ledger wonValue)), lostValue := (if (verdict =? (verdictOk)) then (project next lostValue) else (project ledger lostValue))})
}

definition{
  name: applyAdd,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Ledger,
  body: (pick verdict (addAt ledger (stageLead) amount) ledger)
}

definition{
  name: applyMove,
  parameters: [ledger : Ledger, verdict : Nat, origin : Nat, goal : Nat, amount : Nat],
  result: Ledger,
  body: (pick verdict (moveIn ledger origin goal amount) ledger)
}

definition{
  name: applyTarget,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Ledger,
  body: (pick verdict (withTarget ledger amount) ledger)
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
  parameters: [value : Bytes, start : Nat, stop : Nat, wanted : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => stop
    | Nat.succ rest => (if (stop <=? start) then stop else (if ((byteOr value start) =? wanted) then start else (findIn value (start + 1) stop wanted rest)))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: findNext,
  parameters: [value : Bytes, start : Nat, wanted : Nat],
  result: Nat,
  body: (findIn value start (Foundation.Bytes::byteLength value) wanted (Foundation.Bytes::byteLength value)),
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

definition{name: emptyScan, parameters: [], result: Scan, body: (record Scan {whole := 0, digits := 0, bad := 0})}

definition{
  name: scanStep,
  parameters: [scan : Scan, byte : Nat],
  result: Scan,
  body: (if ((48 <=? byte) && (byte <=? 57)) then (record Scan {whole := (if ((project scan digits) <? 10) then ((prim multiply (project scan whole) 10 : Nat) + (prim subtract byte 48 : Nat)) else (project scan whole)), digits := ((project scan digits) + 1), bad := (project scan bad)}) else (record Scan {whole := (project scan whole), digits := (project scan digits), bad := 1}))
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
  name: numberFrom,
  parameters: [scan : Scan, negative : Nat],
  result: Reading,
  body: (record Reading {kind := (numberKind (project scan bad) negative (project scan digits)), amount := (project scan whole)})
}

definition{
  name: numberAt,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Reading,
  body: (if ((start <? stop) && ((byteOr value start) =? 45)) then (numberFrom (scanBetween value (start + 1) stop) 1) else (numberFrom (scanBetween value start stop) 0)),
  axioms: [Quot.sound, propext]
}

definition{
  name: plainValid,
  parameters: [scan : Scan],
  result: Bool,
  body: (((project scan bad) =? 0) && ((1 <=? (project scan digits)) && ((project scan digits) <=? (maxDigits))))
}

definition{
  name: stageOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "lead" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "qualified" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "proposal" : Bytes) : Bool) then 2 else (if (prim equal word (prim utf8_encode "won" : Bytes) : Bool) then 3 else (if (prim equal word (prim utf8_encode "lost" : Bytes) : Bool) then 4 else 5)))))
}

definition{
  name: ownerOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "ana" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "ben" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "cleo" : Bytes) : Bool) then 2 else (if (prim equal word (prim utf8_encode "dev" : Bytes) : Bool) then 3 else 4))))
}

definition{
  name: stageWord,
  parameters: [stage : Nat],
  result: Bytes,
  body: (if (stage =? 0) then (prim utf8_encode "lead" : Bytes) else (if (stage =? 1) then (prim utf8_encode "qualified" : Bytes) else (if (stage =? 2) then (prim utf8_encode "proposal" : Bytes) else (if (stage =? 3) then (prim utf8_encode "won" : Bytes) else (prim utf8_encode "lost" : Bytes)))))
}

definition{
  name: ownerWord,
  parameters: [owner : Nat],
  result: Bytes,
  body: (if (owner =? 0) then (prim utf8_encode "ana" : Bytes) else (if (owner =? 1) then (prim utf8_encode "ben" : Bytes) else (if (owner =? 2) then (prim utf8_encode "cleo" : Bytes) else (prim utf8_encode "dev" : Bytes))))
}

definition{
  name: wantedStage,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "all" : Bytes) : Bool) then (anyStage) else (if ((stageOf word) =? 5) then 6 else (stageOf word)))
}

definition{
  name: wantedOwner,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "all" : Bytes) : Bool) then (anyOwner) else (if ((ownerOf word) =? 4) then 5 else (ownerOf word)))
}

definition{
  name: lineOf,
  parameters: [stage : Nat, owner : Nat, scan : Scan, nameLength : Nat],
  result: Line,
  body: (record Line {lineValid := (if ((stage <=? 4) && ((owner <=? 3) && ((plainValid scan) && ((1 <=? (project scan whole)) && ((1 <=? nameLength) && (nameLength <=? (maxName))))))) then 1 else 0), lineStage := stage, lineOwner := owner, lineValue := (project scan whole)})
}

definition{
  name: lineParts,
  parameters: [value : Bytes, start : Nat, stop : Nat, stageEnd : Nat, ownerEnd : Nat, valueEnd : Nat],
  result: Line,
  body: (lineOf (stageOf (between value start stageEnd)) (ownerOf (between value (stageEnd + 1) ownerEnd)) (scanBetween value (ownerEnd + 1) valueEnd) (if (valueEnd <? stop) then (prim subtract stop (valueEnd + 1) : Nat) else 0)),
  axioms: [Quot.sound, propext]
}

definition{
  name: lineAfterOwner,
  parameters: [value : Bytes, start : Nat, stop : Nat, stageEnd : Nat, ownerEnd : Nat],
  result: Line,
  body: (lineParts value start stop stageEnd ownerEnd (findIn value (ownerEnd + 1) stop 32 (prim subtract stop start : Nat))),
  axioms: [Quot.sound, propext]
}

definition{
  name: lineAfterStage,
  parameters: [value : Bytes, start : Nat, stop : Nat, stageEnd : Nat],
  result: Line,
  body: (lineAfterOwner value start stop stageEnd (findIn value (stageEnd + 1) stop 32 (prim subtract stop start : Nat))),
  axioms: [Quot.sound, propext]
}

definition{
  name: lineAt,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Line,
  body: (lineAfterStage value start stop (findIn value start stop 32 (prim subtract stop start : Nat))),
  axioms: [Quot.sound, propext]
}

definition{
  name: foldLine,
  parameters: [ledger : Ledger, line : Line],
  result: Ledger,
  body: (if ((project line lineValid) =? 1) then (addAt ledger (project line lineStage) (project line lineValue)) else (invalidated ledger))
}

definition{
  name: foldLines,
  parameters: [value : Bytes, start : Nat, ledger : Ledger, fuel : Nat],
  result: Ledger,
  body: (match fuel
    | Nat.zero => (invalidated ledger)
    | Nat.succ rest => (if ((Foundation.Bytes::byteLength value) <? start) then ledger else (foldLines value ((findNext value start 10) + 1) (foldLine ledger (lineAt value start (findNext value start 10))) rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: openLedger,
  parameters: [scan : Scan],
  result: Ledger,
  body: (record Ledger {valid := (if ((plainValid scan) && (1 <=? (project scan whole))) then 1 else 0), target := (project scan whole), count := 0, leads := 0, qualifieds := 0, proposals := 0, wins := 0, losses := 0, leadValue := 0, qualifiedValue := 0, proposalValue := 0, wonValue := 0, lostValue := 0})
}

definition{
  name: firstLedger,
  parameters: [state : Bytes],
  result: Ledger,
  body: (openLedger (scanBetween state 0 (findNext state 0 10))),
  axioms: [Quot.sound, propext]
}

definition{
  name: ledgerOf,
  parameters: [state : Bytes],
  result: Ledger,
  body: (foldLines state ((findNext state 0 10) + 1) (firstLedger state) ((Foundation.Bytes::byteLength state) + 1)),
  axioms: [Quot.sound, propext]
}

definition{
  name: usable,
  parameters: [ledger : Ledger],
  result: Bool,
  body: (((project ledger valid) =? 1) && ((project ledger count) <=? (maxDeals)))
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
  body: (prim append 0x20 (prim append name (prim append 0x3d (decimal value) : Bytes) : Bytes) : Bytes)
}

definition{
  name: pair,
  parameters: [name : Bytes, count : Nat, value : Nat],
  result: Bytes,
  body: (prim append 0x20 (prim append name (prim append 0x3d (prim append (decimal count) (prim append 0x3a (decimal value) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: trendWord,
  parameters: [trend : Nat],
  result: Bytes,
  body: (if (trend =? (trendUp)) then (prim utf8_encode "up" : Bytes) else (if (trend =? (trendDown)) then (prim utf8_encode "down" : Bytes) else (prim utf8_encode "flat" : Bytes)))
}

definition{
  name: changed,
  parameters: [name : Bytes, trend : Nat, amount : Nat],
  result: Bytes,
  body: (prim append 0x20 (prim append name (prim append 0x3d (prim append (trendWord trend) (prim append 0x3a (decimal amount) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: summaryText,
  parameters: [summary : Summary, ledger : Ledger],
  result: Bytes,
  body: (prim append (if ((project summary met) =? 1) then (prim utf8_encode "ok met" : Bytes) else (prim utf8_encode "ok short" : Bytes)) (prim append (field (prim utf8_encode "target" : Bytes) (project summary quota)) (prim append (field (prim utf8_encode "pipeline" : Bytes) (project summary pipeline)) (prim append (field (prim utf8_encode "revenue" : Bytes) (project summary revenue)) (prim append (field (prim utf8_encode "rate" : Bytes) (project summary rate)) (prim append (field (prim utf8_encode "gap" : Bytes) (project summary gap)) (prim append (field (prim utf8_encode "open" : Bytes) (openOf ledger)) (prim append (field (prim utf8_encode "closed" : Bytes) (closedOf ledger)) (prim append (pair (prim utf8_encode "lead" : Bytes) (project ledger leads) (project ledger leadValue)) (prim append (pair (prim utf8_encode "qualified" : Bytes) (project ledger qualifieds) (project ledger qualifiedValue)) (prim append (pair (prim utf8_encode "proposal" : Bytes) (project ledger proposals) (project ledger proposalValue)) (prim append (pair (prim utf8_encode "won" : Bytes) (project ledger wins) (project ledger wonValue)) (prim append (pair (prim utf8_encode "lost" : Bytes) (project ledger losses) (project ledger lostValue)) (prim append 0x0a (prim append (prim utf8_encode "change" : Bytes) (prim append (changed (prim utf8_encode "pipeline" : Bytes) (project summary pipelineTrend) (project summary pipelineBy)) (prim append (changed (prim utf8_encode "revenue" : Bytes) (project summary revenueTrend) (project summary revenueBy)) (prim append (changed (prim utf8_encode "rate" : Bytes) (project summary rateTrend) (project summary rateBy)) (changed (prim utf8_encode "gap" : Bytes) (project summary gapTrend) (project summary gapBy)) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: refusalText,
  parameters: [verdict : Nat],
  result: Bytes,
  body: (if (verdict =? (refusedValue)) then (prim utf8_encode "A deal is worth more than zero." : Bytes) else (if (verdict =? (refusedNumber)) then (prim utf8_encode "Write a whole number, like 12000." : Bytes) else (if (verdict =? (refusedLarge)) then (prim utf8_encode "Keep it under a billion." : Bytes) else (if (verdict =? (refusedOwner)) then (prim utf8_encode "Unknown owner: choose ana, ben, cleo or dev." : Bytes) else (if (verdict =? (refusedName)) then (prim utf8_encode "A deal needs a name." : Bytes) else (if (verdict =? (refusedLong)) then (prim utf8_encode "The name is too long: keep it to 24 bytes." : Bytes) else (if (verdict =? (refusedFull)) then (prim utf8_encode "The pipeline is full: it holds 24 deals." : Bytes) else (if (verdict =? (refusedMissing)) then (prim utf8_encode "No such deal." : Bytes) else (if (verdict =? (refusedStage)) then (prim utf8_encode "Unknown stage: choose lead, qualified, proposal, won or lost." : Bytes) else (if (verdict =? (refusedWon)) then (prim utf8_encode "A won deal is closed: it cannot move." : Bytes) else (if (verdict =? (refusedLost)) then (prim utf8_encode "A lost deal is closed: it cannot move." : Bytes) else (if (verdict =? (refusedSame)) then (prim utf8_encode "The deal is already at that stage." : Bytes) else (if (verdict =? (refusedBack)) then (prim utf8_encode "A deal does not move back a stage." : Bytes) else (if (verdict =? (refusedSkip)) then (prim utf8_encode "A deal moves one stage at a time." : Bytes) else (if (verdict =? (refusedTarget)) then (prim utf8_encode "A target is more than zero." : Bytes) else (prim utf8_encode "invalid request" : Bytes))))))))))))))))
}

definition{
  name: answer,
  parameters: [verdict : Nat, before : Ledger, after : Ledger, state : Bytes],
  result: Bytes,
  body: (if (verdict =? (verdictOk)) then (prim append (summaryText (summarize before after) after) (prim append 0x0a state : Bytes) : Bytes) else (refusalText verdict))
}

definition{
  name: dealLine,
  parameters: [owner : Nat, amount : Nat, name : Bytes],
  result: Bytes,
  body: (prim append 0x0a (prim append (prim utf8_encode "lead " : Bytes) (prim append (ownerWord owner) (prim append 0x20 (prim append (decimal amount) (prim append 0x20 name : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: addJudged,
  parameters: [state : Bytes, ledger : Ledger, owner : Nat, amount : Nat, name : Bytes, verdict : Nat],
  result: Bytes,
  body: (answer verdict ledger (applyAdd ledger verdict amount) (prim append state (dealLine owner amount name) : Bytes))
}

definition{
  name: addRead,
  parameters: [state : Bytes, ledger : Ledger, owner : Nat, reading : Reading, name : Bytes],
  result: Bytes,
  body: (addJudged state ledger owner (project reading amount) name (judgeAdd (project reading kind) (project reading amount) owner (Foundation.Bytes::byteLength name) (project ledger count))),
  axioms: [Quot.sound, propext]
}

definition{
  name: addParts,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger, ownerEnd : Nat, valueEnd : Nat],
  result: Bytes,
  body: (addRead state ledger (ownerOf (between request 4 ownerEnd)) (numberAt request (ownerEnd + 1) valueEnd) (if (valueEnd <? stop) then (between request (valueEnd + 1) stop) else 0x)),
  axioms: [Quot.sound, propext]
}

definition{
  name: addRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if ((findIn request 4 stop 32 stop) =? stop) then (refusalText (refusedInvalid)) else (addParts request stop state ledger (findIn request 4 stop 32 stop) (findIn request ((findIn request 4 stop 32 stop) + 1) stop 32 stop))),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveJudged,
  parameters: [state : Bytes, ledger : Ledger, goal : Nat, lineStart : Nat, line : Line, stageEnd : Nat, verdict : Nat],
  result: Bytes,
  body: (answer verdict ledger (applyMove ledger verdict (project line lineStage) goal (project line lineValue)) (prim append (sliceOf state 0 lineStart) (prim append (stageWord goal) (between state stageEnd (Foundation.Bytes::byteLength state)) : Bytes) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveLine,
  parameters: [state : Bytes, ledger : Ledger, index : Nat, goal : Nat, lineStart : Nat, lineStop : Nat, line : Line],
  result: Bytes,
  body: (moveJudged state ledger goal lineStart line (findIn state lineStart lineStop 32 (prim subtract lineStop lineStart : Nat)) (judgeMove index (project ledger count) (project line lineStage) goal)),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveSpan,
  parameters: [state : Bytes, ledger : Ledger, index : Nat, goal : Nat, lineStart : Nat, lineStop : Nat],
  result: Bytes,
  body: (moveLine state ledger index goal lineStart lineStop (lineAt state lineStart lineStop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveFound,
  parameters: [state : Bytes, ledger : Ledger, index : Nat, goal : Nat, lineStart : Nat],
  result: Bytes,
  body: (moveSpan state ledger index goal lineStart (findNext state lineStart 10)),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveRead,
  parameters: [state : Bytes, ledger : Ledger, scan : Scan, goal : Nat],
  result: Bytes,
  body: (if (plainValid scan) then (if ((judgeLocate (project scan whole) (project ledger count) goal) =? (verdictOk)) then (moveFound state ledger (project scan whole) goal ((nthNewline state 0 (project scan whole)) + 1)) else (refusalText (judgeLocate (project scan whole) (project ledger count) goal))) else (refusalText (refusedInvalid))),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if ((findIn request 5 stop 32 stop) =? stop) then (refusalText (refusedInvalid)) else (moveRead state ledger (scanBetween request 5 (findIn request 5 stop 32 stop)) (stageOf (between request ((findIn request 5 stop 32 stop) + 1) stop)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: targetJudged,
  parameters: [state : Bytes, ledger : Ledger, amount : Nat, verdict : Nat],
  result: Bytes,
  body: (answer verdict ledger (applyTarget ledger verdict amount) (prim append (decimal amount) (between state (findNext state 0 10) (Foundation.Bytes::byteLength state)) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: targetRead,
  parameters: [state : Bytes, ledger : Ledger, reading : Reading],
  result: Bytes,
  body: (targetJudged state ledger (project reading amount) (judgeTarget (project reading kind) (project reading amount))),
  axioms: [Quot.sound, propext]
}

definition{
  name: targetRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (targetRead state ledger (numberAt request 7 stop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: shownLine,
  parameters: [wantStage : Nat, wantOwner : Nat, line : Line],
  result: Bool,
  body: (matches wantStage wantOwner (project line lineStage) (project line lineOwner))
}

definition{
  name: tallyLine,
  parameters: [tally : Tally, wantStage : Nat, wantOwner : Nat, line : Line],
  result: Tally,
  body: (tallyStep tally (shownLine wantStage wantOwner line) (project line lineValue))
}

definition{
  name: tallyFrom,
  parameters: [value : Bytes, start : Nat, wantStage : Nat, wantOwner : Nat, tally : Tally, fuel : Nat],
  result: Tally,
  body: (match fuel
    | Nat.zero => tally
    | Nat.succ rest => (if ((Foundation.Bytes::byteLength value) <? start) then tally else (tallyFrom value ((findNext value start 10) + 1) wantStage wantOwner (tallyLine tally wantStage wantOwner (lineAt value start (findNext value start 10))) rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: maskFrom,
  parameters: [value : Bytes, start : Nat, wantStage : Nat, wantOwner : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (if ((Foundation.Bytes::byteLength value) <? start) then 0x else (prim append (if (shownLine wantStage wantOwner (lineAt value start (findNext value start 10))) then 0x31 else 0x30) (maskFrom value ((findNext value start 10) + 1) wantStage wantOwner rest) : Bytes))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: filterText,
  parameters: [tally : Tally, mask : Bytes],
  result: Bytes,
  body: (prim append (prim utf8_encode "ok filter" : Bytes) (prim append (field (prim utf8_encode "count" : Bytes) (project tally matched)) (prim append (field (prim utf8_encode "value" : Bytes) (project tally matchedValue)) (prim append 0x0a mask : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: filterWanted,
  parameters: [state : Bytes, wantStage : Nat, wantOwner : Nat],
  result: Bytes,
  body: (if ((judgeFilter wantStage wantOwner) =? (verdictOk)) then (filterText (tallyFrom state ((findNext state 0 10) + 1) wantStage wantOwner (record Tally {matched := 0, matchedValue := 0}) ((Foundation.Bytes::byteLength state) + 1)) (maskFrom state ((findNext state 0 10) + 1) wantStage wantOwner ((Foundation.Bytes::byteLength state) + 1))) else (refusalText (judgeFilter wantStage wantOwner))),
  axioms: [Quot.sound, propext]
}

definition{
  name: filterRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes],
  result: Bytes,
  body: (if ((findIn request 7 stop 32 stop) =? stop) then (refusalText (refusedInvalid)) else (filterWanted state (wantedStage (between request 7 (findIn request 7 stop 32 stop))) (wantedOwner (between request ((findIn request 7 stop 32 stop) + 1) stop)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: seriesLine,
  parameters: [ledger : Ledger],
  result: Bytes,
  body: (prim append 0x0a (prim append (decimal (pipelineOf ledger)) (prim append 0x20 (prim append (decimal (project ledger wonValue)) (prim append 0x20 (prim append (decimal (rateOf ledger)) (prim append 0x20 (decimal (gapOf ledger)) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: seriesFrom,
  parameters: [value : Bytes, start : Nat, ledger : Ledger, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (prim append (seriesLine ledger) (if ((Foundation.Bytes::byteLength value) <? start) then 0x else (seriesFrom value ((findNext value start 10) + 1) (foldLine ledger (lineAt value start (findNext value start 10))) rest)) : Bytes)),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: trendRequest,
  parameters: [state : Bytes],
  result: Bytes,
  body: (prim append (prim utf8_encode "ok trend" : Bytes) (seriesFrom state ((findNext state 0 10) + 1) (firstLedger state) ((Foundation.Bytes::byteLength state) + 1)) : Bytes),
  axioms: [Quot.sound, propext]
}

definition{
  name: command,
  parameters: [request : Bytes, stop : Nat, state : Bytes, ledger : Ledger],
  result: Bytes,
  body: (if (not (usable ledger)) then (refusalText (refusedInvalid)) else (if (prim equal (sliceOf request 0 stop) (prim utf8_encode "show" : Bytes) : Bool) then (answer (verdictOk) ledger ledger state) else (if (prim equal (sliceOf request 0 stop) (prim utf8_encode "trend" : Bytes) : Bool) then (trendRequest state) else (if (prim equal (sliceOf request 0 4) (prim utf8_encode "add " : Bytes) : Bool) then (addRequest request stop state ledger) else (if (prim equal (sliceOf request 0 5) (prim utf8_encode "move " : Bytes) : Bool) then (moveRequest request stop state ledger) else (if (prim equal (sliceOf request 0 7) (prim utf8_encode "target " : Bytes) : Bool) then (targetRequest request stop state ledger) else (if (prim equal (sliceOf request 0 7) (prim utf8_encode "filter " : Bytes) : Bool) then (filterRequest request stop state) else (refusalText (refusedInvalid))))))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: stateOf,
  parameters: [request : Bytes, stop : Nat],
  result: Bytes,
  body: (if (stop =? (Foundation.Bytes::byteLength request)) then (decimal (startTarget)) else (between request (stop + 1) (Foundation.Bytes::byteLength request))),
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
  body: (((project left valid) =? (project right valid)) && (((project left target) =? (project right target)) && (((project left count) =? (project right count)) && (((project left leads) =? (project right leads)) && (((project left qualifieds) =? (project right qualifieds)) && (((project left proposals) =? (project right proposals)) && (((project left wins) =? (project right wins)) && (((project left losses) =? (project right losses)) && (((project left leadValue) =? (project right leadValue)) && (((project left qualifiedValue) =? (project right qualifiedValue)) && (((project left proposalValue) =? (project right proposalValue)) && (((project left wonValue) =? (project right wonValue)) && ((project left lostValue) =? (project right lostValue))))))))))))))
}

definition{
  name: breaksPipelineIsSumOfOpenStages,
  parameters: [before : Ledger, after : Ledger],
  result: Bool,
  body: (not (((project (summarize before after) pipeline) =? ((project after leadValue) + ((project after qualifiedValue) + (project after proposalValue)))) && ((project (summarize before after) revenue) =? (project after wonValue))))
}

theorem{
  name: pipeline_is_sum_of_open_stages,
  parameters: [before : Ledger, after : Ledger],
  statement: ((breaksPipelineIsSumOfOpenStages before after) = false),
  proof: linear_arithmetic{
    definitions: [breaksPipelineIsSumOfOpenStages, byOf, capped, gapOf, metOf, pipelineOf, rateOf, summarize, trendDown, trendFlat, trendOf, trendUp, winRate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksEmptyPipelineCountsNothing,
  parameters: [scan : Scan],
  result: Bool,
  body: (not (((project (openLedger scan) count) =? (dealsOf (openLedger scan))) && ((worthOf (openLedger scan)) =? 0)))
}

theorem{
  name: empty_pipeline_counts_nothing,
  parameters: [scan : Scan],
  statement: ((breaksEmptyPipelineCountsNothing scan) = false),
  proof: linear_arithmetic{
    definitions: [breaksEmptyPipelineCountsNothing, dealsOf, maxDigits, openLedger, plainValid, worthOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAddKeepsCount,
  parameters: [ledger : Ledger, stage : Nat, amount : Nat],
  result: Bool,
  body: ((stage <=? 4) && (((project ledger count) =? (dealsOf ledger)) && (not (((project (addAt ledger stage amount) count) =? (dealsOf (addAt ledger stage amount))) && ((worthOf (addAt ledger stage amount)) =? ((worthOf ledger) + amount))))))
}

theorem{
  name: add_keeps_count,
  parameters: [ledger : Ledger, stage : Nat, amount : Nat],
  statement: ((breaksAddKeepsCount ledger stage amount) = false),
  proof: linear_arithmetic{
    definitions: [addAt, breaksAddKeepsCount, dealsOf, worthOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAdvanceKeepsCount,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 2) && ((1 <=? (countAt ledger origin)) && (not (((project (moveIn ledger origin (origin + 1) amount) count) =? (project ledger count)) && ((dealsOf (moveIn ledger origin (origin + 1) amount)) =? (dealsOf ledger))))))
}

theorem{
  name: advance_keeps_count,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksAdvanceKeepsCount ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksAdvanceKeepsCount, countAt, dealsOf, moveIn]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAdvanceKeepsWorth,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 2) && ((amount <=? (valueAt ledger origin)) && (not ((worthOf (moveIn ledger origin (origin + 1) amount)) =? (worthOf ledger)))))
}

theorem{
  name: advance_keeps_worth,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksAdvanceKeepsWorth ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksAdvanceKeepsWorth, moveIn, valueAt, worthOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLossKeepsCount,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 2) && ((1 <=? (countAt ledger origin)) && (not (((project (moveIn ledger origin (stageLost) amount) count) =? (project ledger count)) && ((dealsOf (moveIn ledger origin (stageLost) amount)) =? (dealsOf ledger))))))
}

theorem{
  name: loss_keeps_count,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksLossKeepsCount ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksLossKeepsCount, countAt, dealsOf, moveIn, stageLost]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLossKeepsWorth,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 2) && ((amount <=? (valueAt ledger origin)) && (not ((worthOf (moveIn ledger origin (stageLost) amount)) =? (worthOf ledger)))))
}

theorem{
  name: loss_keeps_worth,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksLossKeepsWorth ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksLossKeepsWorth, moveIn, stageLost, valueAt, worthOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTargetKeepsCount,
  parameters: [ledger : Ledger, amount : Nat],
  result: Bool,
  body: (((project ledger count) =? (dealsOf ledger)) && (not (((project (withTarget ledger amount) count) =? (dealsOf (withTarget ledger amount))) && ((worthOf (withTarget ledger amount)) =? (worthOf ledger)))))
}

theorem{
  name: target_keeps_count,
  parameters: [ledger : Ledger, amount : Nat],
  statement: ((breaksTargetKeepsCount ledger amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksTargetKeepsCount, dealsOf, withTarget, worthOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNewDealJoinsThePipeline,
  parameters: [ledger : Ledger, amount : Nat],
  result: Bool,
  body: (not (((pipelineOf (addAt ledger (stageLead) amount)) =? ((pipelineOf ledger) + amount)) && (((project (addAt ledger (stageLead) amount) wonValue) =? (project ledger wonValue)) && (((project (addAt ledger (stageLead) amount) leads) =? ((project ledger leads) + 1)) && ((project (addAt ledger (stageLead) amount) target) =? (project ledger target))))))
}

theorem{
  name: new_deal_joins_the_pipeline,
  parameters: [ledger : Ledger, amount : Nat],
  statement: ((breaksNewDealJoinsThePipeline ledger amount) = false),
  proof: linear_arithmetic{
    definitions: [addAt, breaksNewDealJoinsThePipeline, pipelineOf, stageLead]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAdvanceKeepsPipeline,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 1) && ((amount <=? (valueAt ledger origin)) && (not (((pipelineOf (moveIn ledger origin (origin + 1) amount)) =? (pipelineOf ledger)) && ((project (moveIn ledger origin (origin + 1) amount) wonValue) =? (project ledger wonValue))))))
}

theorem{
  name: advance_keeps_pipeline,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksAdvanceKeepsPipeline ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksAdvanceKeepsPipeline, moveIn, pipelineOf, valueAt]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWinMovesValueToRevenue,
  parameters: [ledger : Ledger, amount : Nat],
  result: Bool,
  body: ((amount <=? (project ledger proposalValue)) && (not ((((pipelineOf (moveIn ledger (stageProposal) (stageWon) amount)) + amount) =? (pipelineOf ledger)) && (((project (moveIn ledger (stageProposal) (stageWon) amount) wonValue) =? ((project ledger wonValue) + amount)) && ((project (moveIn ledger (stageProposal) (stageWon) amount) wins) =? ((project ledger wins) + 1))))))
}

theorem{
  name: win_moves_value_to_revenue,
  parameters: [ledger : Ledger, amount : Nat],
  statement: ((breaksWinMovesValueToRevenue ledger amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksWinMovesValueToRevenue, moveIn, pipelineOf, stageProposal, stageWon]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLossLeavesRevenue,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  result: Bool,
  body: ((origin <=? 2) && ((amount <=? (valueAt ledger origin)) && (not ((((pipelineOf (moveIn ledger origin (stageLost) amount)) + amount) =? (pipelineOf ledger)) && (((project (moveIn ledger origin (stageLost) amount) wonValue) =? (project ledger wonValue)) && ((project (moveIn ledger origin (stageLost) amount) losses) =? ((project ledger losses) + 1)))))))
}

theorem{
  name: loss_leaves_revenue,
  parameters: [ledger : Ledger, origin : Nat, amount : Nat],
  statement: ((breaksLossLeavesRevenue ledger origin amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksLossLeavesRevenue, moveIn, pipelineOf, stageLost, valueAt]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRevenueGrowsOnlyOnAWin,
  parameters: [ledger : Ledger, index : Nat, count : Nat, origin : Nat, goal : Nat, amount : Nat],
  result: Bool,
  body: (((project (applyMove ledger (judgeMove index count origin goal) origin goal amount) wonValue) <? (project ledger wonValue)) || (((project ledger wonValue) <? (project (applyMove ledger (judgeMove index count origin goal) origin goal amount) wonValue)) && (not ((goal =? (stageWon)) && ((origin =? (stageProposal)) && ((judgeMove index count origin goal) =? (verdictOk)))))))
}

theorem{
  name: revenue_grows_only_on_a_win,
  parameters: [ledger : Ledger, index : Nat, count : Nat, origin : Nat, goal : Nat, amount : Nat],
  statement: ((breaksRevenueGrowsOnlyOnAWin ledger index count origin goal amount) = false),
  proof: linear_arithmetic{
    definitions: [applyMove, breaksRevenueGrowsOnlyOnAWin, judgeLocate, judgeMove, moveIn, pick, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageProposal, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAddLeavesRevenue,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Bool,
  body: (not ((project (applyAdd ledger verdict amount) wonValue) =? (project ledger wonValue)))
}

theorem{
  name: add_leaves_revenue,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  statement: ((breaksAddLeavesRevenue ledger verdict amount) = false),
  proof: linear_arithmetic{
    definitions: [addAt, applyAdd, breaksAddLeavesRevenue, pick, stageLead, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTargetLeavesRevenue,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Bool,
  body: (not (((project (applyTarget ledger verdict amount) wonValue) =? (project ledger wonValue)) && ((pipelineOf (applyTarget ledger verdict amount)) =? (pipelineOf ledger))))
}

theorem{
  name: target_leaves_revenue,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  statement: ((breaksTargetLeavesRevenue ledger verdict amount) = false),
  proof: linear_arithmetic{
    definitions: [applyTarget, breaksTargetLeavesRevenue, pick, pipelineOf, verdictOk, withTarget]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedAddLeavesLedger,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (applyAdd ledger verdict amount) ledger)))
}

theorem{
  name: refused_add_leaves_ledger,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  statement: ((breaksRefusedAddLeavesLedger ledger verdict amount) = false),
  proof: linear_arithmetic{
    definitions: [addAt, applyAdd, breaksRefusedAddLeavesLedger, pick, sameLedger, stageLead, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedChangeLeavesLedger,
  parameters: [ledger : Ledger, next : Ledger, verdict : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (pick verdict next ledger) ledger)))
}

theorem{
  name: refused_change_leaves_ledger,
  parameters: [ledger : Ledger, next : Ledger, verdict : Nat],
  statement: ((breaksRefusedChangeLeavesLedger ledger next verdict) = false),
  proof: linear_arithmetic{
    definitions: [breaksRefusedChangeLeavesLedger, pick, sameLedger, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedTargetLeavesLedger,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameLedger (applyTarget ledger verdict amount) ledger)))
}

theorem{
  name: refused_target_leaves_ledger,
  parameters: [ledger : Ledger, verdict : Nat, amount : Nat],
  statement: ((breaksRefusedTargetLeavesLedger ledger verdict amount) = false),
  proof: linear_arithmetic{
    definitions: [applyTarget, breaksRefusedTargetLeavesLedger, pick, sameLedger, verdictOk, withTarget]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWinRateAtMost100,
  parameters: [won : Nat, lost : Nat],
  result: Bool,
  body: (100 <? (winRate won lost))
}

theorem{
  name: win_rate_at_most_100,
  parameters: [won : Nat, lost : Nat],
  statement: ((breaksWinRateAtMost100 won lost) = false),
  proof: linear_arithmetic{
    definitions: [breaksWinRateAtMost100, capped, winRate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWinRateWithoutClosedDeals,
  parameters: [won : Nat, lost : Nat],
  result: Bool,
  body: (((won + lost) =? 0) && (not ((winRate won lost) =? 0)))
}

theorem{
  name: win_rate_without_closed_deals,
  parameters: [won : Nat, lost : Nat],
  statement: ((breaksWinRateWithoutClosedDeals won lost) = false),
  proof: linear_arithmetic{
    definitions: [breaksWinRateWithoutClosedDeals, capped, winRate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWinRateAllWon,
  parameters: [won : Nat, lost : Nat],
  result: Bool,
  body: ((1 <=? won) && ((lost =? 0) && (not ((winRate won lost) =? 100))))
}

theorem{
  name: win_rate_all_won,
  parameters: [won : Nat, lost : Nat],
  statement: ((breaksWinRateAllWon won lost) = false),
  proof: linear_arithmetic{
    definitions: [breaksWinRateAllWon, capped, winRate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWinRateNoneWon,
  parameters: [won : Nat, lost : Nat],
  result: Bool,
  body: ((won =? 0) && (not ((winRate won lost) =? 0)))
}

theorem{
  name: win_rate_none_won,
  parameters: [won : Nat, lost : Nat],
  statement: ((breaksWinRateNoneWon won lost) = false),
  proof: linear_arithmetic{
    definitions: [breaksWinRateNoneWon, capped, winRate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTargetMetExactly,
  parameters: [ledger : Ledger],
  result: Bool,
  body: ((((metOf ledger) =? 1) && (not ((project ledger target) <=? (project ledger wonValue)))) || ((not ((metOf ledger) =? 1)) && ((project ledger target) <=? (project ledger wonValue))))
}

theorem{
  name: target_met_exactly,
  parameters: [ledger : Ledger],
  statement: ((breaksTargetMetExactly ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksTargetMetExactly, metOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksGapIsTargetMinusRevenue,
  parameters: [ledger : Ledger],
  result: Bool,
  body: ((((metOf ledger) =? 1) && (not ((gapOf ledger) =? 0))) || ((not ((metOf ledger) =? 1)) && (not (((gapOf ledger) + (project ledger wonValue)) =? (project ledger target)))))
}

theorem{
  name: gap_is_target_minus_revenue,
  parameters: [ledger : Ledger],
  statement: ((breaksGapIsTargetMinusRevenue ledger) = false),
  proof: linear_arithmetic{
    definitions: [breaksGapIsTargetMinusRevenue, gapOf, metOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksChangeIsExact,
  parameters: [earlier : Nat, later : Nat],
  result: Bool,
  body: ((((trendOf earlier later) =? (trendUp)) && (not ((earlier + (byOf earlier later)) =? later))) || ((((trendOf earlier later) =? (trendDown)) && (not ((later + (byOf earlier later)) =? earlier))) || ((((trendOf earlier later) =? (trendFlat)) && (not ((earlier =? later) && ((byOf earlier later) =? 0)))) || (2 <? (trendOf earlier later)))))
}

theorem{
  name: change_is_exact,
  parameters: [earlier : Nat, later : Nat],
  statement: ((breaksChangeIsExact earlier later) = false),
  proof: linear_arithmetic{
    definitions: [breaksChangeIsExact, byOf, trendDown, trendFlat, trendOf, trendUp]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAcceptedDealIsWellFormed,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: (((judgeAdd kind amount owner nameLength count) =? (verdictOk)) && (not (((kind =? (kindNumber)) && (1 <=? amount)) && ((owner <=? 3) && (((1 <=? nameLength) && (nameLength <=? (maxName))) && (count <? (maxDeals)))))))
}

theorem{
  name: accepted_deal_is_well_formed,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksAcceptedDealIsWellFormed kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksAcceptedDealIsWellFormed, judgeAdd, judgeAmount, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksValueReadsAsWholeNumber,
  parameters: [bad : Nat, negative : Nat, digits : Nat],
  result: Bool,
  body: (((numberKind bad negative digits) =? (kindNumber)) && (not ((bad =? 0) && ((not (negative =? 1)) && ((1 <=? digits) && (digits <=? (maxDigits)))))))
}

theorem{
  name: value_reads_as_whole_number,
  parameters: [bad : Nat, negative : Nat, digits : Nat],
  statement: ((breaksValueReadsAsWholeNumber bad negative digits) = false),
  proof: linear_arithmetic{
    definitions: [breaksValueReadsAsWholeNumber, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDigits, numberKind]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksStoredDealIsWellFormed,
  parameters: [stage : Nat, owner : Nat, scan : Scan, nameLength : Nat],
  result: Bool,
  body: (((project (lineOf stage owner scan nameLength) lineValid) =? 1) && (not ((stage <=? 4) && ((owner <=? 3) && ((1 <=? (project scan whole)) && (((project scan bad) =? 0) && ((1 <=? nameLength) && (nameLength <=? (maxName)))))))))
}

theorem{
  name: stored_deal_is_well_formed,
  parameters: [stage : Nat, owner : Nat, scan : Scan, nameLength : Nat],
  statement: ((breaksStoredDealIsWellFormed stage owner scan nameLength) = false),
  proof: linear_arithmetic{
    definitions: [breaksStoredDealIsWellFormed, lineOf, maxDigits, maxName, plainValid]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAcceptedMoveIsLegal,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((judgeMove index count origin goal) =? (verdictOk)) && (not ((1 <=? index) && ((index <=? count) && ((origin <=? 2) && ((goal =? (origin + 1)) || (goal =? (stageLost))))))))
}

theorem{
  name: accepted_move_is_legal,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksAcceptedMoveIsLegal index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksAcceptedMoveIsLegal, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLegalMoveIsAccepted,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: ((1 <=? index) && ((index <=? count) && ((origin <=? 2) && (((goal =? (origin + 1)) || (goal =? (stageLost))) && (not ((judgeMove index count origin goal) =? (verdictOk)))))))
}

theorem{
  name: legal_move_is_accepted,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksLegalMoveIsAccepted index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksLegalMoveIsAccepted, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFilterMatchesExactly,
  parameters: [wantStage : Nat, wantOwner : Nat, stage : Nat, owner : Nat],
  result: Bool,
  body: (((matches wantStage wantOwner stage owner) && (not (((wantStage =? (anyStage)) || (wantStage =? stage)) && ((wantOwner =? (anyOwner)) || (wantOwner =? owner))))) || ((not (matches (anyStage) (anyOwner) stage owner)) || (((wantStage <=? 4) && ((not (wantStage =? stage)) && (matches wantStage wantOwner stage owner))) || ((wantOwner <=? 3) && ((not (wantOwner =? owner)) && (matches wantStage wantOwner stage owner))))))
}

theorem{
  name: filter_matches_exactly,
  parameters: [wantStage : Nat, wantOwner : Nat, stage : Nat, owner : Nat],
  statement: ((breaksFilterMatchesExactly wantStage wantOwner stage owner) = false),
  proof: linear_arithmetic{
    definitions: [anyOwner, anyStage, breaksFilterMatchesExactly, matches]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTallyCountsOnlyMatches,
  parameters: [tally : Tally, wantStage : Nat, wantOwner : Nat, stage : Nat, owner : Nat, amount : Nat],
  result: Bool,
  body: (((matches wantStage wantOwner stage owner) && (not (((project (tallyStep tally (matches wantStage wantOwner stage owner) amount) matched) =? ((project tally matched) + 1)) && ((project (tallyStep tally (matches wantStage wantOwner stage owner) amount) matchedValue) =? ((project tally matchedValue) + amount))))) || ((not (matches wantStage wantOwner stage owner)) && (not (((project (tallyStep tally (matches wantStage wantOwner stage owner) amount) matched) =? (project tally matched)) && ((project (tallyStep tally (matches wantStage wantOwner stage owner) amount) matchedValue) =? (project tally matchedValue))))))
}

theorem{
  name: tally_counts_only_matches,
  parameters: [tally : Tally, wantStage : Nat, wantOwner : Nat, stage : Nat, owner : Nat, amount : Nat],
  statement: ((breaksTallyCountsOnlyMatches tally wantStage wantOwner stage owner amount) = false),
  proof: linear_arithmetic{
    definitions: [anyOwner, anyStage, breaksTallyCountsOnlyMatches, matches, tallyStep]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNonPositiveValueRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: (((kind =? (kindNegative)) || ((kind =? (kindNumber)) && (amount =? 0))) && (not ((judgeAdd kind amount owner nameLength count) =? (refusedValue))))
}

theorem{
  name: non_positive_value_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksNonPositiveValueRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksNonPositiveValueRefused, judgeAdd, judgeAmount, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNotANumberRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: ((kind =? (kindNotNumber)) && (not (((judgeAdd kind amount owner nameLength count) =? (refusedNumber)) && ((judgeTarget kind amount) =? (refusedNumber)))))
}

theorem{
  name: not_a_number_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksNotANumberRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksNotANumberRefused, judgeAdd, judgeAmount, judgeTarget, kindNegative, kindNotNumber, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedTarget, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTooLargeRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: ((kind =? (kindTooLarge)) && (not (((judgeAdd kind amount owner nameLength count) =? (refusedLarge)) && ((judgeTarget kind amount) =? (refusedLarge)))))
}

theorem{
  name: too_large_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksTooLargeRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksTooLargeRefused, judgeAdd, judgeAmount, judgeTarget, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedTarget, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksUnknownOwnerRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: ((((kind =? (kindNumber)) && (1 <=? amount)) && ((3 <? owner) && (not ((judgeAdd kind amount owner nameLength count) =? (refusedOwner))))) || ((4 <? owner) && ((count <=? 5) && (not ((judgeFilter count owner) =? (refusedOwner))))))
}

theorem{
  name: unknown_owner_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksUnknownOwnerRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksUnknownOwnerRefused, judgeAdd, judgeAmount, judgeFilter, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedStage, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNamelessDealRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: (((kind =? (kindNumber)) && (1 <=? amount)) && ((owner <=? 3) && ((nameLength =? 0) && (not ((judgeAdd kind amount owner nameLength count) =? (refusedName))))))
}

theorem{
  name: nameless_deal_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksNamelessDealRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksNamelessDealRefused, judgeAdd, judgeAmount, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLongNameRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: (((kind =? (kindNumber)) && (1 <=? amount)) && ((owner <=? 3) && (((maxName) <? nameLength) && (not ((judgeAdd kind amount owner nameLength count) =? (refusedLong))))))
}

theorem{
  name: long_name_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksLongNameRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksLongNameRefused, judgeAdd, judgeAmount, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFullPipelineRefused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  result: Bool,
  body: (((kind =? (kindNumber)) && (1 <=? amount)) && ((owner <=? 3) && (((1 <=? nameLength) && (nameLength <=? (maxName))) && (((maxDeals) <=? count) && (not ((judgeAdd kind amount owner nameLength count) =? (refusedFull)))))))
}

theorem{
  name: full_pipeline_refused,
  parameters: [kind : Nat, amount : Nat, owner : Nat, nameLength : Nat, count : Nat],
  statement: ((breaksFullPipelineRefused kind amount owner nameLength count) = false),
  proof: linear_arithmetic{
    definitions: [breaksFullPipelineRefused, judgeAdd, judgeAmount, kindNegative, kindNumber, kindTooLarge, maxDeals, maxName, refusedFull, refusedLarge, refusedLong, refusedName, refusedNumber, refusedOwner, refusedValue, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksMissingDealRefused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: ((goal <=? 4) && (((index =? 0) || (count <? index)) && (not ((judgeMove index count origin goal) =? (refusedMissing)))))
}

theorem{
  name: missing_deal_refused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksMissingDealRefused index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksMissingDealRefused, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksUnknownStageRefused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((4 <? goal) && (not ((judgeMove index count origin goal) =? (refusedStage)))) || ((5 <? goal) && (not ((judgeFilter goal origin) =? (refusedStage)))))
}

theorem{
  name: unknown_stage_refused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksUnknownStageRefused index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksUnknownStageRefused, judgeFilter, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedOwner, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWonDealStaysWon,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((goal <=? 4) && ((1 <=? index) && (index <=? count))) && ((origin =? (stageWon)) && (not ((judgeMove index count origin goal) =? (refusedWon)))))
}

theorem{
  name: won_deal_stays_won,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksWonDealStaysWon index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksWonDealStaysWon, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLostDealStaysLost,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((goal <=? 4) && ((1 <=? index) && (index <=? count))) && ((origin =? (stageLost)) && (not ((judgeMove index count origin goal) =? (refusedLost)))))
}

theorem{
  name: lost_deal_stays_lost,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksLostDealStaysLost index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksLostDealStaysLost, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksSameStageRefused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((goal <=? 4) && ((1 <=? index) && (index <=? count))) && ((origin <=? 2) && ((goal =? origin) && (not ((judgeMove index count origin goal) =? (refusedSame))))))
}

theorem{
  name: same_stage_refused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksSameStageRefused index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksSameStageRefused, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksBackwardMoveRefused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((goal <=? 4) && ((1 <=? index) && (index <=? count))) && ((origin <=? 2) && ((goal <? origin) && (not ((judgeMove index count origin goal) =? (refusedBack))))))
}

theorem{
  name: backward_move_refused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksBackwardMoveRefused index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksBackwardMoveRefused, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksSkippedStageRefused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  result: Bool,
  body: (((goal <=? 4) && ((1 <=? index) && (index <=? count))) && ((origin <=? 2) && (((origin + 1) <? goal) && ((goal <=? 3) && (not ((judgeMove index count origin goal) =? (refusedSkip)))))))
}

theorem{
  name: skipped_stage_refused,
  parameters: [index : Nat, count : Nat, origin : Nat, goal : Nat],
  statement: ((breaksSkippedStageRefused index count origin goal) = false),
  proof: linear_arithmetic{
    definitions: [breaksSkippedStageRefused, judgeLocate, judgeMove, refusedBack, refusedLost, refusedMissing, refusedSame, refusedSkip, refusedStage, refusedWon, stageLost, stageWon, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNonPositiveTargetRefused,
  parameters: [kind : Nat, amount : Nat],
  result: Bool,
  body: ((((kind =? (kindNegative)) || ((kind =? (kindNumber)) && (amount =? 0))) && (not ((judgeTarget kind amount) =? (refusedTarget)))) || (((judgeTarget kind amount) =? (verdictOk)) && (not ((kind =? (kindNumber)) && (1 <=? amount)))))
}

theorem{
  name: non_positive_target_refused,
  parameters: [kind : Nat, amount : Nat],
  statement: ((breaksNonPositiveTargetRefused kind amount) = false),
  proof: linear_arithmetic{
    definitions: [breaksNonPositiveTargetRefused, judgeAmount, judgeTarget, kindNegative, kindNumber, kindTooLarge, refusedLarge, refusedNumber, refusedTarget, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOversizedRequestRefused,
  parameters: [length : Nat],
  result: Bool,
  body: (((maxRequest) <? length) && (accepts length))
}

theorem{
  name: oversized_request_refused,
  parameters: [length : Nat],
  statement: ((breaksOversizedRequestRefused length) = false),
  proof: linear_arithmetic{
    definitions: [accepts, breaksOversizedRequestRefused, maxRequest]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: application,
  parameters: [],
  result: Foundation.View.Text.V1.Model::TextApplication,
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Dashboard", cargoName := "prism-dashboard", cargoVersion := "0.1.0", cargoDescription := "Keeps a sales pipeline of deals in five stages, and answers the open pipeline, the won revenue, the win rate, the count in each stage and whether the monthly target is met.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "show" : Bytes), response := 0x6f6b2073686f7274207461726765743d31303030303020706970656c696e653d3020726576656e75653d3020726174653d30206761703d313030303030206f70656e3d3020636c6f7365643d30206c6561643d303a30207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a313030303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d343230303020726576656e75653d323030303020726174653d3530206761703d3330303030206f70656e3d3220636c6f7365643d32206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b2073686f7274207461726765743d31353030303020706970656c696e653d32303435303020726576656e75653d31323330303020726174653d3630206761703d3237303030206f70656e3d3720636c6f7365643d35206c6561643d333a3835353030207175616c69666965643d323a34393530302070726f706f73616c3d323a363935303020776f6e3d333a313233303030206c6f73743d323a33383030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a3735303030, response := 0x6f6b2073686f7274207461726765743d373530303020706970656c696e653d3020726576656e75653d3020726174653d30206761703d3735303030206f70656e3d3020636c6f7365643d30206c6561643d303a30207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3735303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c656164206465762031303233204465616c206e756d626572203234, response := 0x6f6b2073686f7274207461726765743d393030303020706970656c696e653d323432373620726576656e75653d3020726174653d30206761703d3930303030206f70656e3d323420636c6f7365643d30206c6561643d32343a3234323736207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c656164206465762031303233204465616c206e756d626572203234}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "trend" : Bytes), response := 0x6f6b207472656e640a302030203020313030303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x7472656e640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b207472656e640a30203020302035303030300a3132303030203020302035303030300a3432303030203020302035303030300a3432303030203230303030203130302033303030300a3432303030203230303030203530203330303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x7472656e640a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b207472656e640a3020302030203135303030300a3020343830303020313030203130323030300a30203834303030203130302036363030300a302038343030302036362036363030300a34323030302038343030302036362036363030300a36393530302038343030302036362036363030300a3130303530302038343030302036362036363030300a3131393030302038343030302036362036363030300a3133313030302038343030302036362036363030300a3139353030302038343030302036362036363030300a313935303030203132333030302037352032373030300a313935303030203132333030302036302032373030300a32303435303020313233303030203630203237303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "add ana 12000 Acme" : Bytes), response := 0x6f6b2073686f7274207461726765743d31303030303020706970656c696e653d313230303020726576656e75653d3020726174653d30206761703d313030303030206f70656e3d3120636c6f7365643d30206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d75703a313230303020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3130303030300a6c65616420616e612031323030302041636d65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6164642062656e20333030303020426f7265616c69730a35303030300a6c65616420616e612031323030302041636d65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d343230303020726576656e75653d3020726174653d30206761703d3530303030206f70656e3d3220636c6f7365643d30206c6561643d323a3432303030207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d75703a333030303020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a6c6561642062656e20333030303020426f7265616c6973}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6164642064657620393939393939393939204e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d3130303030343139393920726576656e75653d323030303020726174653d3530206761703d3330303030206f70656e3d3320636c6f7365643d32206c6561643d323a31303030303131393939207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d75703a39393939393939393920726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e650a6c6561642064657620393939393939393939204e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420636c656f203030343220436166c3a9206372c3a86d650a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d343230343220726576656e75653d323030303020726174653d3530206761703d3330303030206f70656e3d3320636c6f7365643d32206c6561643d323a3132303432207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d75703a343220726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e650a6c65616420636c656f20343220436166c3a9206372c3a86d65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120373030202074776f207370616365730a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d343237303020726576656e75653d323030303020726174653d3530206761703d3330303030206f70656e3d3320636c6f7365643d32206c6561643d323a3132373030207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d75703a37303020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e650a6c65616420616e6120373030202074776f20737061636573}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a3939393939393939390a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f2039393939393939393920575757575757575757575757575757575757575757575757, response := 0x6f6b2073686f7274207461726765743d39393939393939393920706970656c696e653d323339393939393939373620726576656e75653d3020726174653d30206761703d393939393939393939206f70656e3d323420636c6f7365643d30206c6561643d313a393939393939393939207175616c69666965643d32333a32323939393939393937372070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d75703a39393939393939393920726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3939393939393939390a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a7175616c696669656420636c656f20393939393939393939205757575757575757575757575757575757575757575757570a6c65616420636c656f2039393939393939393920575757575757575757575757575757575757575757575757}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652031207175616c69666965640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d343230303020726576656e75653d323030303020726174653d3530206761703d3330303030206f70656e3d3220636c6f7365643d32206c6561643d303a30207175616c69666965643d313a31323030302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a35303030300a7175616c696669656420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203220776f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b206d6574207461726765743d353030303020706970656c696e653d313230303020726576656e75653d353030303020726174653d3636206761703d30206f70656e3d3120636c6f7365643d33206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d323a3530303030206c6f73743d313a353030300a6368616e676520706970656c696e653d646f776e3a333030303020726576656e75653d75703a333030303020726174653d75703a3136206761703d646f776e3a33303030300a35303030300a6c65616420616e612031323030302041636d650a776f6e2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652031206c6f73740a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d333030303020726576656e75653d323030303020726174653d3333206761703d3330303030206f70656e3d3120636c6f7365643d33206c6561643d303a30207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d323a31373030300a6368616e676520706970656c696e653d646f776e3a313230303020726576656e75653d666c61743a3020726174653d646f776e3a3137206761703d666c61743a300a35303030300a6c6f737420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652032206c6f73740a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d353030303020706970656c696e653d313230303020726576656e75653d323030303020726174653d3333206761703d3330303030206f70656e3d3120636c6f7365643d33206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d313a3230303030206c6f73743d323a33353030300a6368616e676520706970656c696e653d646f776e3a333030303020726576656e75653d666c61743a3020726174653d646f776e3a3137206761703d666c61743a300a35303030300a6c65616420616e612031323030302041636d650a6c6f73742062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f766520342070726f706f73616c0a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := (prim utf8_encode "The deal is already at that stage." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f766520362070726f706f73616c0a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b2073686f7274207461726765743d31353030303020706970656c696e653d32303435303020726576656e75653d31323330303020726174653d3630206761703d3237303030206f70656e3d3720636c6f7365643d35206c6561643d333a3835353030207175616c69666965643d313a31383530302070726f706f73616c3d333a31303035303020776f6e3d333a313233303030206c6f73743d323a33383030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a70726f706f73616c2062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203132207175616c69666965640a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b2073686f7274207461726765743d31353030303020706970656c696e653d32303435303020726576656e75653d31323330303020726174653d3630206761703d3237303030206f70656e3d3720636c6f7365643d35206c6561643d323a3736303030207175616c69666965643d333a35393030302070726f706f73616c3d323a363935303020776f6e3d333a313233303030206c6f73743d323a33383030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a7175616c69666965642062656e2039353030204661626c652073746172746572}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203234206c6f73740a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c656164206465762031303233204465616c206e756d626572203234, response := 0x6f6b2073686f7274207461726765743d393030303020706970656c696e653d323332353320726576656e75653d3020726174653d30206761703d3930303030206f70656e3d323320636c6f7365643d31206c6561643d32333a3233323533207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d313a313032330a6368616e676520706970656c696e653d646f776e3a3130323320726576656e75653d666c61743a3020726174653d666c61743a30206761703d666c61743a300a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c6f7374206465762031303233204465616c206e756d626572203234}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203220776f6e0a32303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c6973, response := 0x6f6b206d6574207461726765743d323030303020706970656c696e653d313230303020726576656e75653d333030303020726174653d313030206761703d30206f70656e3d3120636c6f7365643d31206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d313a3330303030206c6f73743d303a300a6368616e676520706970656c696e653d646f776e3a333030303020726576656e75653d75703a333030303020726174653d75703a313030206761703d646f776e3a32303030300a32303030300a6c65616420616e612031323030302041636d650a776f6e2062656e20333030303020426f7265616c6973}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x7461726765742032303030300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b206d6574207461726765743d323030303020706970656c696e653d343230303020726576656e75653d323030303020726174653d3530206761703d30206f70656e3d3220636c6f7365643d32206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d646f776e3a33303030300a32303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x7461726765742032303030310a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d323030303120706970656c696e653d343230303020726576656e75653d323030303020726174653d3530206761703d31206f70656e3d3220636c6f7365643d32206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d646f776e3a32393939390a32303030310a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x746172676574203939393939393939390a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2073686f7274207461726765743d39393939393939393920706970656c696e653d343230303020726576656e75653d323030303020726174653d3530206761703d393939393739393939206f70656e3d3220636c6f7365643d32206c6561643d313a3132303030207175616c69666965643d303a302070726f706f73616c3d313a333030303020776f6e3d313a3230303030206c6f73743d313a353030300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d75703a3939393934393939390a3939393939393939390a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "target 1" : Bytes), response := 0x6f6b2073686f7274207461726765743d3120706970656c696e653d3020726576656e75653d3020726174653d30206761703d31206f70656e3d3020636c6f7365643d30206c6561643d303a30207175616c69666965643d303a302070726f706f73616c3d303a3020776f6e3d303a30206c6f73743d303a300a6368616e676520706970656c696e653d666c61743a3020726576656e75653d666c61743a3020726174653d666c61743a30206761703d646f776e3a39393939390a31}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220616c6c20616c6c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2066696c74657220636f756e743d342076616c75653d36373030300a31313131}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c7465722070726f706f73616c20616c6c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2066696c74657220636f756e743d312076616c75653d33303030300a30313030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220616c6c20636c656f0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2066696c74657220636f756e743d312076616c75653d32303030300a30303130}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220776f6e20636c656f0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2066696c74657220636f756e743d312076616c75653d32303030300a30303130}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c746572206c656164206465760a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := 0x6f6b2066696c74657220636f756e743d302076616c75653d300a30303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c746572206c65616420616c6c0a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b2066696c74657220636f756e743d332076616c75653d38353530300a303030303030303131303031}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220616c6c20616e610a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := 0x6f6b2066696c74657220636f756e743d332076616c75653d3135343030300a313030313030303031303030}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "filter all all" : Bytes), response := 0x6f6b2066696c74657220636f756e743d302076616c75653d300a}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e612030205a65726f0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal is worth more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e61202d35204d696e75730a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal is worth more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e612031322e3520446563696d616c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e61207477656c766520576f7264730a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120312c32303020436f6d6d610a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e61202053706163650a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120313030303030303030302042696c6c696f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Keep it under a billion." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x616464207a65642031303020537472616e6765720a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown owner: choose ana, ben, cleo or dev." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420416e6120313030204361706974616c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown owner: choose ana, ben, cleo or dev." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e61203130300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal needs a name." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120313030200a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal needs a name." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120313030204e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "The name is too long: keep it to 24 bytes." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e6120313030204f6e65206d6f72650a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c656164206465762031303233204465616c206e756d626572203234, response := (prim utf8_encode "The pipeline is full: it holds 24 deals." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203020776f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "No such deal." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652035206c6f73740a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "No such deal." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 lost" : Bytes), response := (prim utf8_encode "No such deal." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203120636c6f7365640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown stage: choose lead, qualified, proposal, won or lost." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203920636c6f7365640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown stage: choose lead, qualified, proposal, won or lost." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652033206c6f73740a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A won deal is closed: it cannot move." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203320776f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A won deal is closed: it cannot move." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652034206c6561640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A lost deal is closed: it cannot move." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652034206c6f73740a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A lost deal is closed: it cannot move." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652031206c6561640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "The deal is already at that stage." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f766520322070726f706f73616c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "The deal is already at that stage." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652032206c6561640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal does not move back a stage." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f76652032207175616c69666965640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal does not move back a stage." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f766520312070726f706f73616c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal moves one stage at a time." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203120776f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A deal moves one stage at a time." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665203620776f6e0a3135303030300a776f6e20616e61203438303030204e6f72746877696e642072656e6577616c0a776f6e2062656e2033363030302048616c63796f6e20726f6c6c6f75740a6c6f737420636c656f2032323030302056657264616e742070696c6f740a70726f706f73616c20616e612034323030302041636d6520657870616e73696f6e0a70726f706f73616c20646576203237353030204c756d656e20616e616c79746963730a7175616c69666965642062656e203331303030204f72626974206f6e626f617264696e670a7175616c696669656420636c656f2031383530302050696e6563726573742073656174730a6c65616420646576203132303030204a756e6970657220747269616c0a6c65616420616e612036343030302041746c617320706c6174666f726d0a776f6e20636c656f203339303030204b65737472656c20757067726164650a6c6f737420646576203136303030205175617272792061756469740a6c6561642062656e2039353030204661626c652073746172746572, response := (prim utf8_encode "A deal moves one stage at a time." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x74617267657420300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A target is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x746172676574202d3130300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "A target is more than zero." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x746172676574206c6f74730a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x74617267657420313030303030303030300a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Keep it under a billion." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x746172676574200a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Write a whole number, like 12000." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220636c6f73656420616c6c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown stage: choose lead, qualified, proposal, won or lost." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220616c6c207a65640a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown owner: choose ana, ben, cleo or dev." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220416c6c20616c6c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "Unknown stage: choose lead, qualified, proposal, won or lost." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "hello" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f77200a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x61646420616e610a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f766520310a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6d6f7665206f6e6520776f6e0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x66696c74657220616c6c0a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x72656d6f766520310a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a30, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a616263, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e612031323030302041636d650a70726f706f73616c2062656e20333030303020426f7265616c69730a776f6e20636c656f20323030303020436f727669640a6c6f73742064657620353030302044756e650a, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c656164207a65642031303020537472616e676572, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6f70656e20616e612031303020556e6b6e6f776e207374616765, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e612030205a65726f, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e6120313030, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e6120313030204e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e4e, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a35303030300a6c65616420616e6120317830204c657474657273, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f770a39303030300a6c65616420616e612031303030204465616c206e756d6265722030310a6c6561642062656e2031303031204465616c206e756d6265722030320a6c65616420636c656f2031303032204465616c206e756d6265722030330a6c656164206465762031303033204465616c206e756d6265722030340a6c65616420616e612031303034204465616c206e756d6265722030350a6c6561642062656e2031303035204465616c206e756d6265722030360a6c65616420636c656f2031303036204465616c206e756d6265722030370a6c656164206465762031303037204465616c206e756d6265722030380a6c65616420616e612031303038204465616c206e756d6265722030390a6c6561642062656e2031303039204465616c206e756d6265722031300a6c65616420636c656f2031303130204465616c206e756d6265722031310a6c656164206465762031303131204465616c206e756d6265722031320a6c65616420616e612031303132204465616c206e756d6265722031330a6c6561642062656e2031303133204465616c206e756d6265722031340a6c65616420636c656f2031303134204465616c206e756d6265722031350a6c656164206465762031303135204465616c206e756d6265722031360a6c65616420616e612031303136204465616c206e756d6265722031370a6c6561642062656e2031303137204465616c206e756d6265722031380a6c65616420636c656f2031303138204465616c206e756d6265722031390a6c656164206465762031303139204465616c206e756d6265722032300a6c65616420616e612031303230204465616c206e756d6265722032310a6c6561642062656e2031303231204465616c206e756d6265722032320a6c65616420636c656f2031303232204465616c206e756d6265722032330a6c656164206465762031303233204465616c206e756d6265722032340a6c65616420616e6120313030205477656e74792d6669667468, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73686f772020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020, response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (2048 : UInt32), responseMaximum := (2048 : UInt32), guestAllocationMaximum := (16384 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Dashboard", heading := "Dashboard", inputLabel := "A command, a newline, then the state the model last answered", submitLabel := "Send", outputLabel := "The figures, the change, then the next state", inputError := "invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{"schema":"prism/theme/1","preset":"noir"}
```

## app/view/app.js

```js
// Aster, the sales dashboard's page. The model decides every figure, every move and every refusal; this file sends
// it a command with the state it last answered, and shows what comes back. No rule lives here (R1).
//
// The protocol, one request and one answer, both plain text:
//   request  <command>\n<state>
//   command  show | add <owner> <value> <name> | move <n> <stage> | target <value> | filter <stage|all> <owner|all> | trend
//   state    <target>, then one line per deal, oldest first: <stage> <owner> <value> <name>
//   answer   to show, add, move and target, three parts:
//              ok <met|short> target=<t> pipeline=<p> revenue=<r> rate=<%> gap=<g> open=<n> closed=<n> lead=<n>:<v> … lost=<n>:<v>
//              change pipeline=<up|down|flat>:<by> revenue=… rate=… gap=…
//              <the next state>
//            to filter:  ok filter count=<n> value=<v>\n<one 1 or 0 per deal>
//            to trend:   ok trend, then one line per deal and one before the first: <pipeline> <revenue> <rate> <gap>
//            or one refusal sentence, and then the state is unchanged.
const { invoke } = globalThis.prism;
const { ui } = globalThis;
const { h } = ui;

const $ = (id) => document.getElementById(id);
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const money = (units) => dollars.format(units);
const percent = (n) => `${n}%`;
const plural = (n, one, many) => (n === 1 ? one : many);
const KEY = 'prism-dashboard-state';
const VIEWS = { overview: 'Overview', deals: 'Deals', settings: 'Settings' };
// How the page words and colours what the model names. The names are the model's; the order is the pipeline's.
const STAGES = { lead: ['Lead', 'default'], qualified: ['Qualified', 'default'], proposal: ['Proposal', 'warning'], won: ['Won', 'success'], lost: ['Lost', 'destructive'] };
const OWNERS = { ana: 'Ana Ruiz', ben: 'Ben Okafor', cleo: 'Cleo Marchetti', dev: 'Dev Patel' };

// The first state: the sample pipeline. It is data, not a rule; the model checks it like any other state.
const SEED = [
  '150000',
  'won ana 48000 Northwind renewal',
  'won ben 36000 Halcyon rollout',
  'lost cleo 22000 Verdant pilot',
  'proposal ana 42000 Acme expansion',
  'proposal dev 27500 Lumen analytics',
  'qualified ben 31000 Orbit onboarding',
  'qualified cleo 18500 Pinecrest seats',
  'lead dev 12000 Juniper trial',
  'lead ana 64000 Atlas platform',
  'won cleo 39000 Kestrel upgrade',
  'lost dev 16000 Quarry audit',
  'lead ben 9500 Fable starter',
].join('\n');

// Which control a refusal belongs to: the model's registered refusal sentences, matched exactly.
const FIELD_OF = {
  'A deal is worth more than zero.': 'deal-value',
  'Write a whole number, like 12000.': 'deal-value',
  'Keep it under a billion.': 'deal-value',
  'Unknown owner: choose ana, ben, cleo or dev.': 'deal-owner',
  'A deal needs a name.': 'deal-name',
  'The name is too long: keep it to 24 bytes.': 'deal-name',
};

let state = SEED; // the model's last state, sent back with every request
let figures = null; // the model's last figures and how they changed
let series = []; // the model's figures after each deal
let match = { count: 0, value: 0, mask: '' }; // the model's answer to the filter
let charted = 'revenue'; // the figure the chart card draws

const remember = (text) => { try { localStorage.setItem(KEY, text); } catch { /* storage is optional */ } };
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const request = (command) => invoke(`${command}\n${state}`);

// Ask the model for a change. An `ok` answer moves the page to its state and redraws; a refusal comes back as words.
async function ask(command) {
  const answer = await request(command);
  if (!answer.startsWith('ok ')) return { refusal: answer };
  const first = answer.indexOf('\n');
  const second = answer.indexOf('\n', first + 1);
  state = answer.slice(second + 1);
  remember(state);
  figures = readFigures(answer.slice(0, first), answer.slice(first + 1, second));
  await follow();
  draw();
  return { ok: true };
}

// The two questions that follow every state: the figures deal by deal, and which deals the filter shows.
async function follow() {
  const trend = await request('trend');
  if (!trend.startsWith('ok trend')) throw new Error(trend);
  series = trend.split('\n').slice(1).map((line) => {
    const [pipeline, revenue, rate, gap] = line.split(' ').map(Number);
    return { pipeline, revenue, rate, gap };
  });
  await refilter();
}
async function refilter() {
  const answer = await request(`filter ${$('filter-stage').value} ${$('filter-owner').value}`);
  if (!answer.startsWith('ok filter')) throw new Error(answer);
  const [head, mask = ''] = answer.split('\n');
  const words = Object.fromEntries(head.split(' ').slice(2).map((w) => w.split('=')));
  match = { count: Number(words.count), value: Number(words.value), mask };
}

function readFigures(summary, change) {
  const words = summary.split(' ');
  const f = { met: words[1] === 'met', stages: {}, change: {} };
  for (const word of words.slice(2)) {
    const [key, value] = word.split('=');
    if (value.includes(':')) {
      const [count, worth] = value.split(':').map(Number);
      f.stages[key] = { count, worth };
    } else f[key] = Number(value);
  }
  for (const word of change.split(' ').slice(1)) {
    const [key, value] = word.split('=');
    const [trend, by] = value.split(':');
    f.change[key] = { trend, by: Number(by) };
  }
  return f;
}

const deals = () => state.split('\n').slice(1).map((line, i) => {
  const [stage, owner, value, ...name] = line.split(' ');
  return { n: i + 1, stage, owner, value: Number(value), name: name.join(' ') };
});

// A section card's badge: how the last request moved the figure, as the model answered it.
function changed(id, change, amount) {
  const badge = $(id);
  const [icon, words] = badge.children;
  if (change.trend === 'up') icon.setAttribute('data-icon', 'trending-up');
  else if (change.trend === 'down') icon.setAttribute('data-icon', 'trending-down');
  else icon.setAttribute('data-icon', 'minus');
  words.textContent = change.trend === 'flat' ? 'Steady' : `${change.trend === 'up' ? '+' : '−'}${amount}`;
  badge.dataset.tooltip = change.trend === 'flat' ? 'The last request did not change it' : `${change.trend === 'up' ? 'Up' : 'Down'} ${amount} with the last request`;
  badge.hidden = false;
}
function spark(id, key, label, format) {
  const fig = $(id);
  fig.dataset.values = series.map((point, i) => `${i}:${point[key]}`).join(',');
  fig.setAttribute('aria-label', `${label} after each deal, oldest first: from ${format(series[0][key])} to ${format(series[series.length - 1][key])}`);
}

// The chart card: one of the model's series, chosen with the toggle group.
function drawChart() {
  const f = figures;
  const won = f.stages.won.count;
  const kinds = {
    revenue: ['Revenue', 'Won revenue', money, f.met ? `The ${money(f.target)} target is met` : `${money(f.gap)} short of the ${money(f.target)} target`],
    pipeline: ['Pipeline', 'Open pipeline', money, `${f.open} open ${plural(f.open, 'deal', 'deals')}, deal by deal`],
    rate: ['Win rate', 'Win rate', percent, `${won} won of ${f.closed} closed, deal by deal`],
  };
  const [title, label, format, description] = kinds[charted];
  const chart = $('trend-chart');
  if (charted === 'rate') {
    chart.removeAttribute('data-currency');
    chart.dataset.suffix = '%';
  } else {
    chart.removeAttribute('data-suffix');
    chart.dataset.currency = 'USD';
  }
  chart.dataset.values = series.map((point, i) => `${i === 0 ? 'Start' : i}:${point[charted]}`).join(',');
  chart.setAttribute('aria-label', `${label} after each deal, oldest first: ${format(series[0][charted])} at the start, ${format(series[series.length - 1][charted])} now`);
  // The catalogue's toggle draws no ground for the one that is on, so the page gives it one, in the system's words.
  for (const item of $('trend-toggle').children) item.classList.toggle('bg-primary/10', item.value === charted);
  $('trend-title').textContent = title;
  $('trend-description').textContent = description;
}
$('trend-toggle').addEventListener('ui:toggle', (event) => {
  if (!event.detail.on || !figures) return;
  charted = event.detail.value;
  drawChart();
});

function draw() {
  const f = figures;
  const won = f.stages.won.count;
  $('pipeline-value').textContent = money(f.pipeline);
  $('revenue-value').textContent = money(f.revenue);
  $('rate-value').textContent = percent(f.rate);
  $('gap-value').textContent = f.met ? 'Met' : money(f.gap);
  changed('pipeline-change', f.change.pipeline, money(f.change.pipeline.by));
  changed('revenue-change', f.change.revenue, money(f.change.revenue.by));
  changed('rate-change', f.change.rate, `${f.change.rate.by} ${plural(f.change.rate.by, 'pt', 'pts')}`);
  changed('gap-change', f.change.gap, money(f.change.gap.by));
  $('pipeline-line').textContent = `${f.open} open ${plural(f.open, 'deal', 'deals')}`;
  $('revenue-line').textContent = `${won} ${plural(won, 'deal', 'deals')} won`;
  $('rate-line').textContent = `${won} won of ${f.closed} closed`;
  $('gap-line').textContent = f.met ? `The ${money(f.target)} target is met` : `Of a ${money(f.target)} target`;
  spark('pipeline-spark', 'pipeline', 'Open pipeline', money);
  spark('revenue-spark', 'revenue', 'Won revenue', money);
  spark('rate-spark', 'rate', 'Win rate', percent);
  spark('gap-spark', 'gap', 'Left to the target', money);
  drawChart();

  $('stage-rows').replaceChildren(...Object.entries(STAGES).map(([key, [label, tone]]) => h('tr', null,
    h('td', null, h('span', { slot: 'status', tone }, label)),
    h('td', { 'data-align': 'end', class: 'tabular-nums' }, String(f.stages[key].count)),
    h('td', { 'data-align': 'end', class: 'tabular-nums' }, money(f.stages[key].worth)))));
  $('stages-description').textContent = `${f.open} open and ${f.closed} closed`;

  if (document.activeElement !== $('target')) $('target').value = String(f.target);
  drawRows();
  $('main').removeAttribute('aria-busy');
}

// The deals table: the rows the model's filter shows, narrowed by the words typed in the search box.
function drawRows() {
  const typed = $('search').value.trim();
  const all = deals();
  const shown = all.filter((deal, i) => match.mask[i] === '1' && deal.name.toLowerCase().includes(typed.toLowerCase()));
  $('rows').replaceChildren(...shown.map((deal) => {
    const [label, tone] = STAGES[deal.stage];
    const select = h('select', { slot: 'native-select', 'aria-label': `Move ${deal.name} to a stage`, 'data-move': String(deal.n) },
      h('option', { value: '' }, 'Move to…'), ...Object.entries(STAGES).map(([key, [word]]) => h('option', { value: key }, word)));
    select.addEventListener('change', () => move(deal, select));
    const chevron = h('span', { slot: 'icon' });
    chevron.setAttribute('data-icon', 'chevron-down');
    return h('tr', null,
      h('td', { class: 'font-medium' }, deal.name),
      h('td', null, h('span', { class: 'flex items-center gap-2 whitespace-nowrap' }, h('span', { slot: 'avatar', size: 'sm', 'data-name': OWNERS[deal.owner], 'aria-hidden': 'true' }), OWNERS[deal.owner])),
      h('td', null, h('span', { slot: 'status', tone }, label)),
      h('td', { 'data-align': 'end', class: 'tabular-nums' }, money(deal.value)),
      h('td', null, h('div', { slot: 'native-select-wrapper' }, select, h('span', { slot: 'native-select-icon', 'aria-hidden': 'true' }, chevron))));
  }));
  const filtered = $('filter-stage').value !== 'all' || $('filter-owner').value !== 'all';
  $('table-box').hidden = shown.length === 0;
  $('list-empty').hidden = shown.length !== 0;
  $('empty-title').textContent = all.length === 0 ? 'No deals yet' : 'No deals match';
  $('empty-text').textContent = all.length === 0 ? 'Add the first deal and the model keeps the figures.' : 'Nothing in the pipeline fits this search and these filters.';
  $('clear-filters').hidden = all.length === 0;
  const counted = `${match.count} ${plural(match.count, 'deal', 'deals')} worth ${money(match.value)}${filtered ? ' in this filter' : ''}`;
  $('list-description').textContent = typed ? `${counted}; ${shown.length} named like “${typed}”.` : `${counted}, oldest first.`;
}

function failed(error) {
  $('failure-text').textContent = error && error.message ? error.message : String(error);
  $('failure').hidden = false;
  $('main').removeAttribute('aria-busy');
}
async function busy(control, work) {
  control.disabled = true;
  control.setAttribute('aria-busy', 'true');
  try {
    return await work();
  } catch (error) {
    failed(error);
    return null;
  } finally {
    control.disabled = false;
    control.removeAttribute('aria-busy');
  }
}

// Field errors: the model's own words under the control they concern, cleared on the next try.
function showError(name, words) {
  $(`${name}-field`).setAttribute('data-invalid', 'true');
  $(name).setAttribute('aria-invalid', 'true');
  $(name).setAttribute('aria-describedby', `${name}-error`);
  const error = $(`${name}-error`);
  error.textContent = words;
  error.setAttribute('role', 'alert');
  error.hidden = false;
}
function clearError(name) {
  if (!$(`${name}-field`).hasAttribute('data-invalid')) return;
  $(`${name}-field`).removeAttribute('data-invalid');
  $(name).removeAttribute('aria-invalid');
  if ($(`${name}-hint`)) $(name).setAttribute('aria-describedby', `${name}-hint`); else $(name).removeAttribute('aria-describedby');
  $(`${name}-error`).hidden = true;
}
for (const name of ['deal-name', 'deal-owner', 'deal-value', 'target']) $(name).addEventListener('input', () => clearError(name));

// The three views, switched in the page.
function show(view) {
  for (const name of Object.keys(VIEWS)) $(`view-${name}`).hidden = name !== view;
  for (const button of document.querySelectorAll('[data-view]')) {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  }
  document.title = `${VIEWS[view]} · Aster`;
}
for (const button of document.querySelectorAll('[data-view]')) button.addEventListener('click', () => show(button.dataset.view));
$('view-all').addEventListener('click', () => show('deals'));

// Move a deal: the model answers the next state, or says by name why the move is not allowed.
async function move(deal, select) {
  const goal = select.value;
  if (!goal) return;
  $('move-alert').hidden = true;
  const result = await busy(select, () => ask(`move ${deal.n} ${goal}`));
  select.value = '';
  if (!result) return;
  if (result.refusal) {
    $('move-alert-text').textContent = `${deal.name}: ${result.refusal}`;
    $('move-alert').hidden = false;
    select.focus();
    return;
  }
  ui.toast(`${deal.name} moved to ${STAGES[goal][0].toLowerCase()}`, { variant: 'success' });
  const again = document.querySelector(`[data-move="${deal.n}"]`);
  if (again) again.focus();
}

// Search narrows the rows by name; the stage and owner filters are questions to the model.
async function filterAgain() {
  try {
    await refilter();
    drawRows();
  } catch (error) {
    failed(error);
  }
}
$('search').addEventListener('input', drawRows);
$('filter-stage').addEventListener('change', filterAgain);
$('filter-owner').addEventListener('change', filterAgain);
$('clear-filters').addEventListener('click', () => {
  $('search').value = '';
  $('filter-stage').value = 'all';
  $('filter-owner').value = 'all';
  filterAgain();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
  if (event.target instanceof HTMLElement && event.target.matches('input, select, textarea')) return;
  event.preventDefault();
  show('deals');
  $('search').focus();
});

// Add a deal, in the dialog.
const ADD_FIELDS = ['deal-name', 'deal-owner', 'deal-value'];
for (const opener of document.querySelectorAll('[data-open=add-dialog]')) {
  opener.addEventListener('click', () => {
    for (const name of ADD_FIELDS) clearError(name);
    $('add-alert').hidden = true;
  });
}
$('add-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('add-button');
  if (button.disabled) return;
  for (const name of ADD_FIELDS) clearError(name);
  $('add-alert').hidden = true;
  const name = $('deal-name').value.trim().replace(/\s+/g, ' ');
  const value = $('deal-value').value.replace(/\s+/g, '');
  const result = await busy(button, () => ask(`add ${$('deal-owner').value} ${value} ${name}`));
  if (!result) return;
  if (result.refusal) {
    const field = FIELD_OF[result.refusal];
    if (field) {
      showError(field, result.refusal);
      $(field).focus();
    } else {
      $('add-alert-text').textContent = result.refusal;
      $('add-alert').hidden = false;
    }
    return;
  }
  $('add-dialog').close();
  $('add-form').reset();
  ui.toast(`${name} added as a lead`, { variant: 'success' });
});

// Save the target, through the model.
$('target-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('target-save');
  if (button.disabled) return;
  clearError('target');
  const result = await busy(button, () => ask(`target ${$('target').value.replace(/\s+/g, '')}`));
  if (!result) return;
  if (result.refusal) {
    showError('target', result.refusal);
    return;
  }
  $('target').value = String(figures.target);
  ui.toast(`Target saved: ${money(figures.target)}`, { variant: 'success' });
});

// Start again from the sample.
$('restore-confirm').addEventListener('click', async () => {
  const kept = state;
  state = SEED;
  const result = await busy($('restore-confirm'), () => ask('show'));
  $('restore-dialog').close();
  if (!result || result.refusal) {
    state = kept;
    if (result) failed(new Error(result.refusal));
    return;
  }
  ui.toast('Sample pipeline restored', { variant: 'success' });
});

// The eyebrow names the month the person is in; the model keeps no calendar.
$('month').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());

// The first answer: the pipeline this browser kept, if the model accepts it, or the sample.
(async () => {
  try {
    const kept = recall();
    if (kept) {
      state = kept;
      if ((await ask('show')).ok) return;
    }
    state = SEED;
    const result = await ask('show');
    if (result.refusal) throw new Error(result.refusal);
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
  <title>Aster</title>
  <!--
    Aster, the sales dashboard reference app, built from the Prism design system with the noir preset (app/DESIGN.md).
    The layout follows shadcn/ui's dashboard block: a sidebar menu, section cards, a chart card with a toggle group, and
    a table in a container. The model (app/src/App.lex.tex) decides every figure, every move and every refusal;
    this page sends a command with the state the model last answered, and shows the answer.
  -->
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="prism.css">
  <script src="prism-ui.js"></script>
  <script type="module" src="prism.js"></script>
  <script type="module" src="app.js"></script>
</head>
<body>
  <div data-slot="app">
    <div data-slot="split">
      <nav data-slot="sidebar" aria-label="Sections">
        <div data-slot="sidebar-header">
          <div data-slot="brand">
            <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="sparkles"></span></span>
            <span data-slot="brand-name">Aster</span>
          </div>
        </div>
        <div data-slot="sidebar-content">
          <div data-slot="sidebar-group">
            <div data-slot="sidebar-group-content" class="flex flex-col gap-2">
              <button data-slot="button" type="button" class="w-full justify-start" data-open="add-dialog"><span data-slot="icon" data-icon="plus" aria-hidden="true"></span>Add deal</button>
              <ul data-slot="sidebar-menu" class="flex-row md:flex-col">
                <li data-slot="sidebar-menu-item" class="flex-1 md:flex-none"><button data-slot="sidebar-menu-button" type="button" data-view="overview" aria-current="page"><span data-slot="icon" data-icon="layout-dashboard" aria-hidden="true"></span><span>Overview</span></button></li>
                <li data-slot="sidebar-menu-item" class="flex-1 md:flex-none"><button data-slot="sidebar-menu-button" type="button" data-view="deals"><span data-slot="icon" data-icon="briefcase" aria-hidden="true"></span><span>Deals</span></button></li>
                <li data-slot="sidebar-menu-item" class="flex-1 md:flex-none"><button data-slot="sidebar-menu-button" type="button" data-view="settings"><span data-slot="icon" data-icon="settings" aria-hidden="true"></span><span>Settings</span></button></li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <main id="main" class="flex flex-col min-w-0 gap-4 px-4 pb-12 lg:px-6" aria-busy="true">
        <div data-slot="alert" data-variant="destructive" role="alert" id="failure" class="mt-6" hidden>
          <p data-slot="alert-title">The model could not answer</p>
          <p data-slot="alert-description" id="failure-text"></p>
        </div>

        <!-- Overview: the figures the model answers. -->
        <section id="view-overview" class="flex flex-col gap-4" aria-labelledby="overview-title">
          <div class="flex items-end justify-between gap-4 flex-wrap">
            <header data-slot="page-header" class="pb-2">
              <p data-slot="eyebrow" id="month">This month</p>
              <h1 id="overview-title">Overview</h1>
              <p>The pipeline, the revenue won and the month's target.</p>
            </header>
            <div class="flex items-center gap-3 pb-2">
              <span data-slot="badge" data-variant="outline" data-tooltip="Every figure is computed by the app's model, whose rules Lean's kernel proved" tabindex="0"><span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span>Proved model</span>
            </div>
          </div>

          <section class="grid gap-4 md:grid-cols-2 lg:grid-cols-4" aria-label="Key figures">
            <div data-slot="card">
              <div data-slot="card-header">
                <div data-slot="card-description">Open pipeline</div>
                <div data-slot="card-title" class="text-2xl font-semibold tabular-nums" id="pipeline-value"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
                <div data-slot="card-action"><span data-slot="badge" data-variant="outline" id="pipeline-change" tabindex="0" hidden><span data-slot="icon" data-icon="minus" aria-hidden="true"></span><span></span></span></div>
              </div>
              <div data-slot="card-content"><figure data-slot="chart" data-type="spark" data-values="" id="pipeline-spark" aria-label="Open pipeline after each deal"></figure></div>
              <div data-slot="card-footer" class="flex-col items-start gap-1 text-sm"><div class="font-medium" id="pipeline-line">Open deals</div><div class="text-muted-foreground">Lead, qualified and proposal</div></div>
            </div>
            <div data-slot="card">
              <div data-slot="card-header">
                <div data-slot="card-description">Won revenue</div>
                <div data-slot="card-title" class="text-2xl font-semibold tabular-nums" id="revenue-value"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
                <div data-slot="card-action"><span data-slot="badge" data-variant="outline" id="revenue-change" tabindex="0" hidden><span data-slot="icon" data-icon="minus" aria-hidden="true"></span><span></span></span></div>
              </div>
              <div data-slot="card-content"><figure data-slot="chart" data-type="spark" data-values="" id="revenue-spark" aria-label="Won revenue after each deal"></figure></div>
              <div data-slot="card-footer" class="flex-col items-start gap-1 text-sm"><div class="font-medium" id="revenue-line">Deals won</div><div class="text-muted-foreground">It never falls: a won deal stays won</div></div>
            </div>
            <div data-slot="card">
              <div data-slot="card-header">
                <div data-slot="card-description">Win rate</div>
                <div data-slot="card-title" class="text-2xl font-semibold tabular-nums" id="rate-value"><span data-slot="skeleton" class="block h-8 w-20" aria-hidden="true"></span></div>
                <div data-slot="card-action"><span data-slot="badge" data-variant="outline" id="rate-change" tabindex="0" hidden><span data-slot="icon" data-icon="minus" aria-hidden="true"></span><span></span></span></div>
              </div>
              <div data-slot="card-content"><figure data-slot="chart" data-type="spark" data-values="" id="rate-spark" aria-label="Win rate after each deal"></figure></div>
              <div data-slot="card-footer" class="flex-col items-start gap-1 text-sm"><div class="font-medium" id="rate-line">Won of closed</div><div class="text-muted-foreground">Won deals over closed deals</div></div>
            </div>
            <div data-slot="card">
              <div data-slot="card-header">
                <div data-slot="card-description">To target</div>
                <div data-slot="card-title" class="text-2xl font-semibold tabular-nums" id="gap-value"><span data-slot="skeleton" class="block h-8 w-32" aria-hidden="true"></span></div>
                <div data-slot="card-action"><span data-slot="badge" data-variant="outline" id="gap-change" tabindex="0" hidden><span data-slot="icon" data-icon="minus" aria-hidden="true"></span><span></span></span></div>
              </div>
              <div data-slot="card-content"><figure data-slot="chart" data-type="spark" data-values="" id="gap-spark" aria-label="Left to the target after each deal"></figure></div>
              <div data-slot="card-footer" class="flex-col items-start gap-1 text-sm"><div class="font-medium" id="gap-line">Of the monthly target</div><div class="text-muted-foreground">Revenue still to win this month</div></div>
            </div>
          </section>

          <section data-slot="card" aria-labelledby="trend-title">
            <div data-slot="card-header" class="flex flex-col md:grid">
              <h2 data-slot="card-title" id="trend-title">Revenue</h2>
              <div data-slot="card-description" id="trend-description">Deal by deal, oldest first</div>
              <div data-slot="card-action">
                <div data-slot="toggle-group" data-variant="outline" role="group" aria-label="Figure to chart" id="trend-toggle">
                  <button data-slot="toggle-group-item" data-variant="outline" data-state="on" aria-pressed="true" type="button" value="revenue">Revenue</button>
                  <button data-slot="toggle-group-item" data-variant="outline" type="button" value="pipeline">Pipeline</button>
                  <button data-slot="toggle-group-item" data-variant="outline" type="button" value="rate">Win rate</button>
                </div>
              </div>
            </div>
            <div data-slot="card-content"><figure data-slot="chart" data-type="line" data-currency="USD" data-values="" id="trend-chart" aria-label="Won revenue after each deal"></figure></div>
          </section>

          <section class="flex flex-col gap-3" aria-labelledby="stages-title">
            <div class="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 class="text-base font-semibold" id="stages-title">Pipeline by stage</h2>
                <p class="text-sm text-muted-foreground" id="stages-description">Deals and their value in each stage</p>
              </div>
              <button data-slot="button" data-variant="outline" data-size="sm" type="button" id="view-all">View all deals<span data-slot="icon" data-icon="arrow-right" aria-hidden="true"></span></button>
            </div>
            <div data-slot="table-container" class="rounded-lg border">
              <table data-slot="table" aria-labelledby="stages-title">
                <thead class="bg-muted"><tr><th scope="col">Stage</th><th scope="col" data-align="end">Deals</th><th scope="col" data-align="end">Value</th></tr></thead>
                <tbody id="stage-rows"></tbody>
              </table>
            </div>
          </section>

          <aside data-slot="tip"><span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span><strong>Proved</strong><p>Won revenue never falls, and a closed deal never moves: Lean's kernel proved both of the model.</p></aside>
        </section>

        <!-- Deals: every deal, searched, filtered and moved. -->
        <section id="view-deals" class="flex flex-col gap-4" aria-labelledby="deals-title" hidden>
          <header data-slot="page-header" class="pb-2">
            <p data-slot="eyebrow">Pipeline</p>
            <h1 id="deals-title">Deals</h1>
            <p id="list-description" aria-live="polite">Every deal, its owner and its stage.</p>
          </header>

          <div class="grid gap-3 md:grid-cols-4">
            <div data-slot="input-group" class="md:col-span-2">
              <input data-slot="input-group-control" id="search" type="search" aria-label="Search deals by name" placeholder="Search deals…" autocomplete="off">
              <div data-slot="input-group-addon"><span data-slot="icon" data-icon="search" aria-hidden="true"></span></div>
              <div data-slot="input-group-addon" data-align="inline-end"><kbd data-slot="kbd">/</kbd></div>
            </div>
            <div data-slot="native-select-wrapper" class="w-full">
              <select data-slot="native-select" id="filter-stage" aria-label="Stage">
                <option value="all">All stages</option><option value="lead">Lead</option><option value="qualified">Qualified</option><option value="proposal">Proposal</option><option value="won">Won</option><option value="lost">Lost</option>
              </select>
              <span data-slot="native-select-icon" aria-hidden="true"><span data-slot="icon" data-icon="chevron-down"></span></span>
            </div>
            <div data-slot="native-select-wrapper" class="w-full">
              <select data-slot="native-select" id="filter-owner" aria-label="Owner">
                <option value="all">All owners</option><option value="ana">Ana Ruiz</option><option value="ben">Ben Okafor</option><option value="cleo">Cleo Marchetti</option><option value="dev">Dev Patel</option>
              </select>
              <span data-slot="native-select-icon" aria-hidden="true"><span data-slot="icon" data-icon="chevron-down"></span></span>
            </div>
          </div>

          <div data-slot="alert" data-variant="destructive" role="alert" id="move-alert" hidden>
            <p data-slot="alert-title">The model refused the move</p>
            <p data-slot="alert-description" id="move-alert-text"></p>
          </div>

          <div data-slot="table-container" class="rounded-lg border" id="table-box">
            <table data-slot="table" aria-labelledby="deals-title">
              <thead class="bg-muted"><tr><th scope="col">Deal</th><th scope="col">Owner</th><th scope="col">Stage</th><th scope="col" data-align="end">Value</th><th scope="col">Move</th></tr></thead>
              <tbody id="rows"></tbody>
            </table>
          </div>

          <div data-slot="empty" class="border border-dashed" id="list-empty" hidden>
            <div data-slot="empty-header">
              <div data-slot="empty-icon" data-variant="icon"><span data-slot="icon" data-icon="search" aria-hidden="true"></span></div>
              <h2 data-slot="empty-title" id="empty-title">No deals match</h2>
              <div data-slot="empty-description" id="empty-text">Nothing in the pipeline fits this search and these filters.</div>
            </div>
            <div data-slot="empty-content"><button data-slot="button" data-variant="outline" type="button" id="clear-filters">Clear filters</button></div>
          </div>
        </section>

        <!-- Settings: the target, saved through the model. -->
        <section id="view-settings" class="flex flex-col gap-4" aria-labelledby="settings-title" hidden>
          <header data-slot="page-header" class="pb-2">
            <p data-slot="eyebrow">Workspace</p>
            <h1 id="settings-title">Settings</h1>
            <p>The monthly target the team sells towards.</p>
          </header>
          <div class="grid gap-4 lg:grid-cols-2 items-start">
            <form data-slot="card" id="target-form" aria-labelledby="target-title" novalidate autocomplete="off">
              <div data-slot="card-header">
                <h2 data-slot="card-title" id="target-title">Monthly target</h2>
                <p data-slot="card-description">Won revenue is measured against it.</p>
              </div>
              <div data-slot="card-content">
                <div data-slot="field" id="target-field">
                  <label data-slot="label" for="target">Target</label>
                  <div data-slot="input-group">
                    <input data-slot="input-group-control" id="target" inputmode="numeric" placeholder="150000" aria-describedby="target-hint">
                    <div data-slot="input-group-addon"><span data-slot="icon" data-icon="dollar-sign" aria-hidden="true"></span></div>
                  </div>
                  <p data-slot="field-description" id="target-hint">A whole number of dollars.</p>
                  <p data-slot="field-error" id="target-error" hidden></p>
                </div>
              </div>
              <div data-slot="card-footer"><button data-slot="button" type="submit" id="target-save">Save target</button></div>
            </form>
            <section data-slot="card" aria-labelledby="sample-title">
              <div data-slot="card-header">
                <h2 data-slot="card-title" id="sample-title">Sample pipeline</h2>
                <p data-slot="card-description">Twelve deals and a target, to explore the dashboard with.</p>
              </div>
              <div data-slot="card-footer"><button data-slot="button" data-variant="outline" type="button" data-open="restore-dialog"><span data-slot="icon" data-icon="rotate-ccw" aria-hidden="true"></span>Restore the sample</button></div>
            </section>
          </div>
        </section>
      </main>
    </div>
  </div>

  <dialog data-slot="dialog" id="add-dialog" aria-labelledby="add-title">
    <form id="add-form" class="grid gap-4" novalidate autocomplete="off">
      <div data-slot="dialog-header">
        <h2 data-slot="dialog-title" id="add-title">Add a deal</h2>
        <p data-slot="dialog-description">It joins the pipeline as a lead.</p>
      </div>
      <div data-slot="field" id="deal-name-field">
        <label data-slot="label" for="deal-name">Name</label>
        <input data-slot="input" id="deal-name" placeholder="Acme expansion">
        <p data-slot="field-error" id="deal-name-error" hidden></p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 items-start">
        <div data-slot="field" id="deal-owner-field">
          <label data-slot="label" for="deal-owner">Owner</label>
          <div data-slot="native-select-wrapper" class="w-full">
            <select data-slot="native-select" id="deal-owner">
              <option value="ana">Ana Ruiz</option><option value="ben">Ben Okafor</option><option value="cleo">Cleo Marchetti</option><option value="dev">Dev Patel</option>
            </select>
            <span data-slot="native-select-icon" aria-hidden="true"><span data-slot="icon" data-icon="chevron-down"></span></span>
          </div>
          <p data-slot="field-error" id="deal-owner-error" hidden></p>
        </div>
        <div data-slot="field" id="deal-value-field">
          <label data-slot="label" for="deal-value">Value</label>
          <div data-slot="input-group">
            <input data-slot="input-group-control" id="deal-value" inputmode="numeric" placeholder="12000">
            <div data-slot="input-group-addon"><span data-slot="icon" data-icon="dollar-sign" aria-hidden="true"></span></div>
          </div>
          <p data-slot="field-error" id="deal-value-error" hidden></p>
        </div>
      </div>
      <div data-slot="alert" data-variant="destructive" role="alert" id="add-alert" hidden>
        <p data-slot="alert-title">The model refused the deal</p>
        <p data-slot="alert-description" id="add-alert-text"></p>
      </div>
      <div data-slot="dialog-footer">
        <button data-slot="button" data-variant="outline" type="button" data-close>Cancel</button>
        <button data-slot="button" type="submit" id="add-button">Add deal</button>
      </div>
    </form>
  </dialog>

  <dialog data-slot="dialog" id="restore-dialog" aria-labelledby="restore-title">
    <div data-slot="dialog-header">
      <h2 data-slot="dialog-title" id="restore-title">Restore the sample pipeline?</h2>
      <p data-slot="dialog-description">Your deals and your target are replaced by the sample's.</p>
    </div>
    <div data-slot="dialog-footer">
      <button data-slot="button" data-variant="outline" type="button" data-close>Cancel</button>
      <button data-slot="button" type="button" id="restore-confirm">Restore</button>
    </div>
  </dialog>
</body>
</html>
```
