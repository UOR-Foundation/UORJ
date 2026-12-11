# Reference app: klondike

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

Klondike solitaire, draw one, built on Prism's design system (DK-54) from the catalogue alone. The model in `app/src/App.lex.tex` decides every deal, draw and move; the page in `app/view/` only draws the table the model answers. It is a reference for any stateful app: the state travels in each request and the next state comes back in the answer.

Rebuild it from nothing but prism-code:

```bash
node examples/design/build.mjs klondike <out-dir>
```

That runs `init`, lays these files over the fresh template, then `lock`, `check`, `build` and `verify`. The files here are only those that differ from a fresh `init`: the model, the page, its look (`app/design/theme.json` and `app/DESIGN.md`), the two ledgers and `CONFORMANCE.md`. `CONFORMANCE.md` is what `build` writes from `model/ids.toml`; it is here because `build.mjs` runs `check` first, and `check` refuses a stale one.

## app/DESIGN.md

```markdown
# Klondike's look

Evergreen: warm paper, one green accent and a serif display, the look of a card table. The felt is the catalogue's table-top; the cards are its printed paper and ink. Icons only where they mean something: the spade in the wordmark, undo, new game, the recycle mark on an empty stock and the trophy of a win.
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
definition{
  name: verdictOk,
  parameters: [],
  result: Nat,
  body: 0
}

definition{
  name: verdictInvalid,
  parameters: [],
  result: Nat,
  body: 1
}

definition{
  name: verdictFoundation,
  parameters: [],
  result: Nat,
  body: 2
}

definition{
  name: verdictColumn,
  parameters: [],
  result: Nat,
  body: 3
}

definition{
  name: verdictLift,
  parameters: [],
  result: Nat,
  body: 4
}

definition{
  name: verdictEmpty,
  parameters: [],
  result: Nat,
  body: 5
}

definition{
  name: verdictTarget,
  parameters: [],
  result: Nat,
  body: 6
}

definition{
  name: noCard,
  parameters: [],
  result: Nat,
  body: 52
}

definition{
  name: anyFoundation,
  parameters: [],
  result: Nat,
  body: 99
}

definition{
  name: noPile,
  parameters: [],
  result: Nat,
  body: 98
}

structure{
  name: Table,
  type_parameters: [],
  parameters: [],
  fields: [{name: moves, type: Nat}, {name: piles, type: (List (List Nat))}]
}

structure{
  name: Outcome,
  type_parameters: [],
  parameters: [],
  fields: [{name: verdict, type: Nat}, {name: table, type: Table}]
}

structure{
  name: Column,
  type_parameters: [],
  parameters: [],
  fields: [{name: shown, type: (List Nat)}, {name: hidden, type: (List Nat)}]
}

structure{
  name: Read,
  type_parameters: [],
  parameters: [],
  fields: [{name: cards, type: (List Nat)}, {name: next, type: Nat}]
}

structure{
  name: Parsed,
  type_parameters: [],
  parameters: [],
  fields: [{name: piles, type: (List (List Nat))}, {name: next, type: Nat}, {name: ok, type: Bool}]
}

structure{
  name: Number,
  type_parameters: [],
  parameters: [],
  fields: [{name: value, type: Nat}, {name: next, type: Nat}, {name: digits, type: Nat}]
}

structure{
  name: Reading,
  type_parameters: [],
  parameters: [],
  fields: [{name: table, type: Table}, {name: ok, type: Bool}]
}

definition{
  name: suitOf,
  parameters: [card : Nat],
  result: Nat,
  body: (prim quotient card 13 0 : Nat)
}

definition{
  name: rankOf,
  parameters: [card : Nat],
  result: Nat,
  body: ((prim remainder card 13 0 : Nat) + 1)
}

definition{
  name: isRed,
  parameters: [suit : Nat],
  result: Bool,
  body: ((suit =? 1) || (suit =? 2))
}

definition{
  name: sameColour,
  parameters: [suit : Nat, other : Nat],
  result: Bool,
  body: (((isRed suit) && (isRed other)) || ((not (isRed suit)) && (not (isRed other))))
}

definition{
  name: foundationTakes,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat, count : Nat],
  result: Bool,
  body: ((count =? 1) && (((topRank =? 0) && (rank =? 1)) || ((1 <=? topRank) && ((suit =? topSuit) && (rank =? (topRank + 1))))))
}

definition{
  name: columnTakes,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat],
  result: Bool,
  body: (((topRank =? 0) && (rank =? 13)) || ((1 <=? topRank) && (((rank + 1) =? topRank) && (not (sameColour suit topSuit)))))
}

definition{
  name: isFoundation,
  parameters: [pile : Nat],
  result: Bool,
  body: ((2 <=? pile) && (pile <=? 5))
}

definition{
  name: isShown,
  parameters: [pile : Nat],
  result: Bool,
  body: ((7 <=? pile) && ((pile <=? 19) && ((prim remainder pile 2 0 : Nat) =? 1)))
}

definition{
  name: isHidden,
  parameters: [pile : Nat],
  result: Bool,
  body: ((6 <=? pile) && ((pile <=? 18) && ((prim remainder pile 2 0 : Nat) =? 0)))
}

definition{
  name: canLift,
  parameters: [from : Nat, count : Nat, size : Nat],
  result: Bool,
  body: (((from =? 1) || ((isFoundation from) || (isShown from))) && ((1 <=? count) && ((count <=? size) && ((isShown from) || (count =? 1)))))
}

definition{
  name: canTarget,
  parameters: [from : Nat, to : Nat],
  result: Bool,
  body: (((isFoundation to) || (isShown to)) && (not (from =? to)))
}

definition{
  name: wonSizes,
  parameters: [a : Nat, b : Nat, c : Nat, d : Nat],
  result: Bool,
  body: ((a =? 13) && ((b =? 13) && ((c =? 13) && (d =? 13))))
}

definition{
  name: countMove,
  parameters: [moves : Nat],
  result: Nat,
  body: (if (moves <? 99999) then (moves + 1) else moves)
}

definition{
  name: drawVerdict,
  parameters: [stock : Nat, waste : Nat],
  result: Nat,
  body: (if ((stock + waste) =? 0) then (verdictEmpty) else (verdictOk))
}

definition{
  name: accepts,
  parameters: [length : Nat],
  result: Bool,
  body: (length <=? 128)
}

definition{
  name: lengthOf,
  parameters: [cards : (List Nat)],
  result: Nat,
  body: (match cards
    | List.nil => 0
    | List.cons card rest => ((lengthOf rest) + 1)),
  recursive_argument: cards
}

definition{
  name: pileCount,
  parameters: [piles : (List (List Nat))],
  result: Nat,
  body: (match piles
    | List.nil => 0
    | List.cons cards rest => ((pileCount rest) + 1)),
  recursive_argument: piles
}

definition{
  name: takeCards,
  parameters: [cards : (List Nat), count : Nat],
  result: (List Nat),
  body: (match cards
    | List.nil => (nil Nat)
    | List.cons card rest => (match count
      | Nat.zero => (nil Nat)
      | Nat.succ less => (cons card (takeCards rest less)))),
  recursive_argument: cards
}

definition{
  name: dropCards,
  parameters: [cards : (List Nat), count : Nat],
  result: (List Nat),
  body: (match cards
    | List.nil => (nil Nat)
    | List.cons card rest => (match count
      | Nat.zero => (cons card rest)
      | Nat.succ less => (dropCards rest less))),
  recursive_argument: cards
}

definition{
  name: nthCard,
  parameters: [cards : (List Nat), index : Nat],
  result: Nat,
  body: (match cards
    | List.nil => (noCard)
    | List.cons card rest => (match index
      | Nat.zero => card
      | Nat.succ less => (nthCard rest less))),
  recursive_argument: cards
}

definition{
  name: removeCard,
  parameters: [cards : (List Nat), index : Nat],
  result: (List Nat),
  body: (match cards
    | List.nil => (nil Nat)
    | List.cons card rest => (match index
      | Nat.zero => rest
      | Nat.succ less => (cons card (removeCard rest less)))),
  recursive_argument: cards
}

definition{
  name: appendCards,
  parameters: [front : (List Nat), back : (List Nat)],
  result: (List Nat),
  body: (match front
    | List.nil => back
    | List.cons card rest => (cons card (appendCards rest back))),
  recursive_argument: front
}

definition{
  name: reverseOnto,
  parameters: [cards : (List Nat), onto : (List Nat)],
  result: (List Nat),
  body: (match cards
    | List.nil => onto
    | List.cons card rest => (reverseOnto rest (cons card onto))),
  recursive_argument: cards
}

definition{
  name: holdsCard,
  parameters: [cards : (List Nat), wanted : Nat],
  result: Bool,
  body: (match cards
    | List.nil => false
    | List.cons card rest => ((card =? wanted) || (holdsCard rest wanted))),
  recursive_argument: cards
}

definition{
  name: holdsAll,
  parameters: [cards : (List Nat), count : Nat],
  result: Bool,
  body: (match count
    | Nat.zero => true
    | Nat.succ less => ((holdsCard cards less) && (holdsAll cards less))),
  recursive_argument: count
}

definition{
  name: rankOnTop,
  parameters: [cards : (List Nat)],
  result: Nat,
  body: (match cards
    | List.nil => 0
    | List.cons card rest => (rankOf card))
}

definition{
  name: suitOnTop,
  parameters: [cards : (List Nat)],
  result: Nat,
  body: (match cards
    | List.nil => 0
    | List.cons card rest => (suitOf card))
}

definition{
  name: pileAt,
  parameters: [piles : (List (List Nat)), index : Nat],
  result: (List Nat),
  body: (match piles
    | List.nil => (nil Nat)
    | List.cons cards rest => (match index
      | Nat.zero => cards
      | Nat.succ less => (pileAt rest less))),
  recursive_argument: piles
}

definition{
  name: putPile,
  parameters: [piles : (List (List Nat)), index : Nat, placed : (List Nat)],
  result: (List (List Nat)),
  body: (match piles
    | List.nil => (nil (List Nat))
    | List.cons cards rest => (match index
      | Nat.zero => (cons placed rest)
      | Nat.succ less => (cons cards (putPile rest less placed)))),
  recursive_argument: piles
}

definition{
  name: flattenPiles,
  parameters: [piles : (List (List Nat))],
  result: (List Nat),
  body: (match piles
    | List.nil => (nil Nat)
    | List.cons cards rest => (appendCards cards (flattenPiles rest))),
  recursive_argument: piles
}

definition{
  name: pileSizes,
  parameters: [piles : (List (List Nat))],
  result: (List Nat),
  body: (match piles
    | List.nil => (nil Nat)
    | List.cons cards rest => (cons (lengthOf cards) (pileSizes rest))),
  recursive_argument: piles
}

definition{
  name: ascends,
  parameters: [cards : (List Nat)],
  result: Bool,
  body: (match cards
    | List.nil => true
    | List.cons card rest => (match rest
      | List.nil => ((rankOf card) =? 1)
      | List.cons below deeper => ((foundationTakes (rankOf below) (suitOf below) (rankOf card) (suitOf card) 1) && (ascends rest)))),
  recursive_argument: cards
}

definition{
  name: descends,
  parameters: [cards : (List Nat)],
  result: Bool,
  body: (match cards
    | List.nil => true
    | List.cons card rest => (match rest
      | List.nil => true
      | List.cons below deeper => ((columnTakes (rankOf below) (suitOf below) (rankOf card) (suitOf card)) && (descends rest)))),
  recursive_argument: cards
}

definition{
  name: columnOk,
  parameters: [hidden : (List Nat), shown : (List Nat)],
  result: Bool,
  body: ((descends shown) && ((1 <=? (lengthOf shown)) || ((lengthOf hidden) =? 0)))
}

definition{
  name: columnsOk,
  parameters: [piles : (List (List Nat)), count : Nat],
  result: Bool,
  body: (match count
    | Nat.zero => true
    | Nat.succ less => ((columnOk (pileAt piles (6 + (prim multiply 2 less : Nat))) (pileAt piles (7 + (prim multiply 2 less : Nat)))) && (columnsOk piles less))),
  recursive_argument: count
}

definition{
  name: isSound,
  parameters: [table : Table],
  result: Bool,
  body: (let piles : (List (List Nat)) := (project table piles); (let all : (List Nat) := (flattenPiles piles); (((pileCount piles) =? 20) && (((lengthOf all) =? 52) && ((holdsAll all 52) && ((ascends (pileAt piles 2)) && ((ascends (pileAt piles 3)) && ((ascends (pileAt piles 4)) && ((ascends (pileAt piles 5)) && (columnsOk piles 7))))))))))
}

definition{
  name: isWon,
  parameters: [piles : (List (List Nat))],
  result: Bool,
  body: (wonSizes (lengthOf (pileAt piles 2)) (lengthOf (pileAt piles 3)) (lengthOf (pileAt piles 4)) (lengthOf (pileAt piles 5)))
}

definition{
  name: settle,
  parameters: [table : Table, next : Table, verdict : Nat],
  result: Outcome,
  body: (if (verdict =? 0) then (record Outcome {verdict := 0, table := next}) else (record Outcome {verdict := verdict, table := table}))
}

definition{
  name: invalidOf,
  parameters: [table : Table],
  result: Outcome,
  body: (record Outcome {verdict := (verdictInvalid), table := table})
}

definition{
  name: guarded,
  parameters: [safe : Bool, outcome : Outcome, table : Table],
  result: Outcome,
  body: (if safe then outcome else (invalidOf table))
}

definition{
  name: advance,
  parameters: [table : Table, piles : (List (List Nat))],
  result: Table,
  body: (record Table {moves := (countMove (project table moves)), piles := piles})
}

definition{
  name: turnUp,
  parameters: [shown : (List Nat), hidden : (List Nat)],
  result: Column,
  body: (match shown
    | List.nil => (match hidden
      | List.nil => (record Column {shown := (nil Nat), hidden := (nil Nat)})
      | List.cons card rest => (record Column {shown := (cons card (nil Nat)), hidden := rest}))
    | List.cons card rest => (record Column {shown := shown, hidden := hidden}))
}

definition{
  name: exposeColumn,
  parameters: [piles : (List (List Nat)), pile : Nat],
  result: (List (List Nat)),
  body: (if (isShown pile) then (let column : Column := (turnUp (pileAt piles pile) (pileAt piles (prim subtract pile 1 : Nat))); (putPile (putPile piles pile (project column shown)) (prim subtract pile 1 : Nat) (project column hidden))) else piles)
}

definition{
  name: moveVerdict,
  parameters: [piles : (List (List Nat)), from : Nat, to : Nat, count : Nat],
  result: Nat,
  body: (let source : (List Nat) := (pileAt piles from); (let target : (List Nat) := (pileAt piles to); (let moving : Nat := (nthCard source (prim subtract count 1 : Nat)); (if (not (canTarget from to)) then (verdictTarget) else (if (not (canLift from count (lengthOf source))) then (verdictLift) else (if (isFoundation to) then (if (foundationTakes (rankOnTop target) (suitOnTop target) (rankOf moving) (suitOf moving) count) then (verdictOk) else (verdictFoundation)) else (if (columnTakes (rankOnTop target) (suitOnTop target) (rankOf moving) (suitOf moving)) then (verdictOk) else (verdictColumn))))))))
}

definition{
  name: moved,
  parameters: [piles : (List (List Nat)), from : Nat, to : Nat, count : Nat],
  result: (List (List Nat)),
  body: (let source : (List Nat) := (pileAt piles from); (exposeColumn (putPile (putPile piles from (dropCards source count)) to (appendCards (takeCards source count) (pileAt piles to))) from))
}

definition{
  name: playMove,
  parameters: [table : Table, from : Nat, to : Nat, count : Nat],
  result: Outcome,
  body: (settle table (advance table (moved (project table piles) from to count)) (moveVerdict (project table piles) from to count))
}

definition{
  name: firstFoundation,
  parameters: [piles : (List (List Nat)), from : Nat, count : Nat],
  result: Nat,
  body: (if ((moveVerdict piles from 2 count) =? 0) then 2 else (if ((moveVerdict piles from 3 count) =? 0) then 3 else (if ((moveVerdict piles from 4 count) =? 0) then 4 else 5)))
}

definition{
  name: drawPiles,
  parameters: [piles : (List (List Nat))],
  result: (List (List Nat)),
  body: (match piles
    | List.nil => piles
    | List.cons stock others => (match others
      | List.nil => piles
      | List.cons waste rest => (match stock
        | List.nil => (cons (reverseOnto waste (nil Nat)) (cons (nil Nat) rest))
        | List.cons card remaining => (cons remaining (cons (cons card waste) rest)))))
}

definition{
  name: playDraw,
  parameters: [table : Table],
  result: Outcome,
  body: (settle table (advance table (drawPiles (project table piles))) (drawVerdict (lengthOf (pileAt (project table piles) 0)) (lengthOf (pileAt (project table piles) 1))))
}

definition{
  name: nextSeed,
  parameters: [seed : Nat],
  result: Nat,
  body: (prim remainder ((prim multiply seed 1103515245 : Nat) + 12345) 2147483648 0 : Nat)
}

definition{
  name: freshDeck,
  parameters: [count : Nat, deck : (List Nat)],
  result: (List Nat),
  body: (match count
    | Nat.zero => deck
    | Nat.succ less => (freshDeck less (cons less deck))),
  recursive_argument: count
}

definition{
  name: shuffle,
  parameters: [deck : (List Nat), size : Nat, seed : Nat, dealt : (List Nat), fuel : Nat],
  result: (List Nat),
  body: (match fuel
    | Nat.zero => dealt
    | Nat.succ rest => (let next : Nat := (nextSeed seed); (let index : Nat := (prim remainder (prim quotient next 65536 0 : Nat) size 0 : Nat); (shuffle (removeCard deck index) (prim subtract size 1 : Nat) next (cons (nthCard deck index) dealt) rest)))),
  recursive_argument: fuel
}

definition{
  name: columnStart,
  parameters: [column : Nat],
  result: Nat,
  body: (prim quotient (prim multiply column (prim subtract column 1 : Nat) : Nat) 2 0 : Nat)
}

definition{
  name: columnHidden,
  parameters: [deck : (List Nat), column : Nat],
  result: (List Nat),
  body: (takeCards (dropCards deck (columnStart column)) (prim subtract column 1 : Nat))
}

definition{
  name: columnShown,
  parameters: [deck : (List Nat), column : Nat],
  result: (List Nat),
  body: (cons (nthCard deck ((columnStart column) + (prim subtract column 1 : Nat))) (nil Nat))
}

definition{
  name: layOut,
  parameters: [deck : (List Nat)],
  result: (List (List Nat)),
  body: (cons (dropCards deck 28) (cons (nil Nat) (cons (nil Nat) (cons (nil Nat) (cons (nil Nat) (cons (nil Nat) (cons (columnHidden deck 1) (cons (columnShown deck 1) (cons (columnHidden deck 2) (cons (columnShown deck 2) (cons (columnHidden deck 3) (cons (columnShown deck 3) (cons (columnHidden deck 4) (cons (columnShown deck 4) (cons (columnHidden deck 5) (cons (columnShown deck 5) (cons (columnHidden deck 6) (cons (columnShown deck 6) (cons (columnHidden deck 7) (cons (columnShown deck 7) (nil (List Nat))))))))))))))))))))))
}

definition{
  name: dealOf,
  parameters: [seed : Nat],
  result: Table,
  body: (record Table {moves := 0, piles := (layOut (shuffle (freshDeck 52 (nil Nat)) 52 seed (nil Nat) 52))})
}

definition{
  name: byteOr,
  parameters: [value : Bytes, offset : Nat],
  result: Nat,
  body: (match (Foundation.Bytes::byteAt value offset)
    | Option.none => 0
    | Option.some byte => (prim to_nat byte : Nat)),
  axioms: [Quot.sound, propext]
}

definition{
  name: isCardByte,
  parameters: [byte : Nat],
  result: Bool,
  body: (((65 <=? byte) && (byte <=? 90)) || ((97 <=? byte) && (byte <=? 122)))
}

definition{
  name: cardOfByte,
  parameters: [byte : Nat],
  result: Nat,
  body: (if (byte <=? 90) then (prim subtract byte 65 : Nat) else (prim subtract byte 71 : Nat))
}

definition{
  name: isDigit,
  parameters: [byte : Nat],
  result: Bool,
  body: ((48 <=? byte) && (byte <=? 57))
}

definition{
  name: separatorAfter,
  parameters: [pile : Nat],
  result: Nat,
  body: (if (isHidden pile) then 46 else 47)
}

definition{
  name: readCards,
  parameters: [value : Bytes, offset : Nat, cards : (List Nat), fuel : Nat],
  result: Read,
  body: (match fuel
    | Nat.zero => (record Read {cards := cards, next := offset})
    | Nat.succ rest => (if (isCardByte (byteOr value offset)) then (readCards value (offset + 1) (cons (cardOfByte (byteOr value offset)) cards) rest) else (record Read {cards := cards, next := offset}))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: readPiles,
  parameters: [value : Bytes, offset : Nat, pile : Nat, fuel : Nat],
  result: Parsed,
  body: (match fuel
    | Nat.zero => (record Parsed {piles := (nil (List Nat)), next := offset, ok := true})
    | Nat.succ rest => (let read : Read := (readCards value offset (nil Nat) 53); (if (rest =? 0) then (record Parsed {piles := (cons (project read cards) (nil (List Nat))), next := (project read next), ok := true}) else (if ((byteOr value (project read next)) =? (separatorAfter pile)) then (let others : Parsed := (readPiles value ((project read next) + 1) (pile + 1) rest); (record Parsed {piles := (cons (project read cards) (project others piles)), next := (project others next), ok := (project others ok)})) else (record Parsed {piles := (nil (List Nat)), next := offset, ok := false}))))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: readNumber,
  parameters: [value : Bytes, offset : Nat, total : Nat, digits : Nat, fuel : Nat],
  result: Number,
  body: (match fuel
    | Nat.zero => (record Number {value := total, next := offset, digits := digits})
    | Nat.succ rest => (if (isDigit (byteOr value offset)) then (readNumber value (offset + 1) ((prim multiply total 10 : Nat) + (prim subtract (byteOr value offset) 48 : Nat)) (digits + 1) rest) else (record Number {value := total, next := offset, digits := digits}))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: readTable,
  parameters: [value : Bytes, offset : Nat],
  result: Reading,
  body: (let count : Number := (readNumber value offset 0 0 5); (let parsed : Parsed := (readPiles value ((project count next) + 1) 0 20); (record Reading {table := (record Table {moves := (project count value), piles := (project parsed piles)}), ok := ((1 <=? (project count digits)) && (((byteOr value (project count next)) =? 32) && ((project parsed ok) && ((project parsed next) =? (Foundation.Bytes::byteLength value)))))}))),
  axioms: [Quot.sound, propext]
}

definition{
  name: soundReading,
  parameters: [reading : Reading],
  result: Bool,
  body: ((project reading ok) && (isSound (project reading table)))
}

definition{
  name: pileCode,
  parameters: [byte : Nat],
  result: Nat,
  body: (if (byte =? 115) then 0 else (if (byte =? 119) then 1 else (if ((97 <=? byte) && (byte <=? 100)) then (prim subtract byte 95 : Nat) else (if ((49 <=? byte) && (byte <=? 55)) then ((prim multiply 2 (prim subtract byte 48 : Nat) : Nat) + 5) else (if (byte =? 102) then (anyFoundation) else (noPile))))))
}

definition{
  name: emptyTable,
  parameters: [],
  result: Table,
  body: (record Table {moves := 0, piles := (nil (List Nat))})
}

definition{
  name: isWord,
  parameters: [value : Bytes, w0 : Nat, w1 : Nat, w2 : Nat, w3 : Nat],
  result: Bool,
  body: (((byteOr value 0) =? w0) && (((byteOr value 1) =? w1) && (((byteOr value 2) =? w2) && (((byteOr value 3) =? w3) && ((byteOr value 4) =? 32))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: judgeDeal,
  parameters: [value : Bytes],
  result: Outcome,
  body: (let seed : Number := (readNumber value 5 0 0 9); (if ((1 <=? (project seed digits)) && ((project seed next) =? (Foundation.Bytes::byteLength value))) then (record Outcome {verdict := (verdictOk), table := (dealOf (project seed value))}) else (invalidOf (emptyTable)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: judgeDraw,
  parameters: [value : Bytes],
  result: Outcome,
  body: (let reading : Reading := (readTable value 5); (guarded (soundReading reading) (playDraw (project reading table)) (project reading table))),
  axioms: [Quot.sound, propext]
}

definition{
  name: playTo,
  parameters: [table : Table, from : Nat, to : Nat, count : Nat],
  result: Outcome,
  body: (if (to =? (anyFoundation)) then (playMove table from (firstFoundation (project table piles) from count) count) else (playMove table from to count))
}

definition{
  name: judgeMove,
  parameters: [value : Bytes],
  result: Outcome,
  body: (let from : Nat := (pileCode (byteOr value 5)); (let to : Nat := (pileCode (byteOr value 7)); (let count : Number := (readNumber value 9 0 0 2); (let reading : Reading := (readTable value ((project count next) + 1)); (let shaped : Bool := ((not (from =? (noPile))) && ((not (to =? (noPile))) && (((byteOr value 6) =? 32) && (((byteOr value 8) =? 32) && ((1 <=? (project count digits)) && ((byteOr value (project count next)) =? 32)))))); (guarded (shaped && (soundReading reading)) (playTo (project reading table) from to (project count value)) (project reading table))))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: judge,
  parameters: [value : Bytes],
  result: Outcome,
  body: (if (isWord value 100 101 97 108) then (judgeDeal value) else (if (isWord value 100 114 97 119) then (judgeDraw value) else (if (isWord value 109 111 118 101) then (judgeMove value) else (invalidOf (emptyTable))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: alphabet,
  parameters: [],
  result: Bytes,
  body: (prim utf8_encode "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" : Bytes)
}

definition{
  name: digitsText,
  parameters: [],
  result: Bytes,
  body: (prim utf8_encode "0123456789" : Bytes)
}

definition{
  name: cardText,
  parameters: [card : Nat],
  result: Bytes,
  body: (match (Foundation.Bytes::sliceBytes (alphabet) card 1)
    | Option.none => 0x
    | Option.some text => text),
  axioms: [Quot.sound, propext]
}

definition{
  name: digitText,
  parameters: [digit : Nat],
  result: Bytes,
  body: (match (Foundation.Bytes::sliceBytes (digitsText) digit 1)
    | Option.none => 0x
    | Option.some text => text),
  axioms: [Quot.sound, propext]
}

definition{
  name: pileText,
  parameters: [cards : (List Nat)],
  result: Bytes,
  body: (match cards
    | List.nil => 0x
    | List.cons card rest => (prim append (pileText rest) (cardText card) : Bytes)),
  axioms: [Quot.sound, propext],
  recursive_argument: cards
}

definition{
  name: separatorText,
  parameters: [pile : Nat],
  result: Bytes,
  body: (if (pile =? 19) then 0x else (if (isHidden pile) then (prim utf8_encode "." : Bytes) else (prim utf8_encode "/" : Bytes)))
}

definition{
  name: pilesText,
  parameters: [piles : (List (List Nat)), pile : Nat],
  result: Bytes,
  body: (match piles
    | List.nil => 0x
    | List.cons cards rest => (prim append (pileText cards) (prim append (separatorText pile) (pilesText rest (pile + 1)) : Bytes) : Bytes)),
  axioms: [Quot.sound, propext],
  recursive_argument: piles
}

definition{
  name: numberText,
  parameters: [value : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (if (value <=? 9) then (digitText value) else (prim append (numberText (prim quotient value 10 0 : Nat) rest) (digitText (prim remainder value 10 0 : Nat)) : Bytes))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: render,
  parameters: [table : Table],
  result: Bytes,
  body: (prim append (numberText (project table moves) 6) (prim append (prim utf8_encode " " : Bytes) (pilesText (project table piles) 0) : Bytes) : Bytes),
  axioms: [Quot.sound, propext]
}

definition{
  name: refusal,
  parameters: [verdict : Nat],
  result: Bytes,
  body: (if (verdict =? 2) then (prim utf8_encode "illegal move: a foundation takes an ace, then the next card of its suit, one at a time" : Bytes) else (if (verdict =? 3) then (prim utf8_encode "illegal move: a column takes a king when empty, else a card one lower in the other colour" : Bytes) else (if (verdict =? 4) then (prim utf8_encode "illegal move: only face-up cards move, and only the top card of the waste or a foundation" : Bytes) else (if (verdict =? 5) then (prim utf8_encode "illegal move: the stock and the waste are empty" : Bytes) else (if (verdict =? 6) then (prim utf8_encode "illegal move: cards go to a foundation or a column" : Bytes) else (prim utf8_encode "invalid request" : Bytes))))))
}

definition{
  name: answer,
  parameters: [outcome : Outcome],
  result: Bytes,
  body: (if ((project outcome verdict) =? 0) then (prim append (if (isWon (project (project outcome table) piles)) then (prim utf8_encode "won " : Bytes) else (prim utf8_encode "ok " : Bytes)) (render (project outcome table)) : Bytes) else (refusal (project outcome verdict))),
  axioms: [Quot.sound, propext]
}

definition{
  name: dispatch,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (accepts (Foundation.Bytes::byteLength value)) then (answer (judge value)) else (prim utf8_encode "invalid request" : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFoundation,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat, count : Nat],
  result: Bool,
  body: ((foundationTakes topRank topSuit rank suit count) && (not (((rank =? (topRank + 1)) && (count =? 1)) && ((topRank =? 0) || (suit =? topSuit)))))
}

theorem{
  name: foundation_grows_by_suit_and_rank,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat, count : Nat],
  statement: ((breaksFoundation topRank topSuit rank suit count) = false),
  proof: linear_arithmetic{
    definitions: [breaksFoundation, foundationTakes]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksColumn,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat],
  result: Bool,
  body: ((columnTakes topRank topSuit rank suit) && ((1 <=? topRank) && ((not ((rank + 1) =? topRank)) || (sameColour suit topSuit))))
}

theorem{
  name: column_takes_one_lower_in_the_other_colour,
  parameters: [topRank : Nat, topSuit : Nat, rank : Nat, suit : Nat],
  statement: ((breaksColumn topRank topSuit rank suit) = false),
  proof: linear_arithmetic{
    definitions: [breaksColumn, columnTakes, isRed, sameColour]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksEmptyColumn,
  parameters: [topSuit : Nat, rank : Nat, suit : Nat],
  result: Bool,
  body: ((columnTakes 0 topSuit rank suit) && (not (rank =? 13)))
}

theorem{
  name: empty_column_takes_only_a_king,
  parameters: [topSuit : Nat, rank : Nat, suit : Nat],
  statement: ((breaksEmptyColumn topSuit rank suit) = false),
  proof: linear_arithmetic{
    definitions: [breaksEmptyColumn, columnTakes, isRed, sameColour]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLift,
  parameters: [from : Nat, count : Nat, size : Nat],
  result: Bool,
  body: ((canLift from count size) && ((count =? 0) || ((size <? count) || ((from =? 0) || ((isHidden from) || ((not (isShown from)) && (2 <=? count)))))))
}

theorem{
  name: lifts_only_face_up_cards,
  parameters: [from : Nat, count : Nat, size : Nat],
  statement: ((breaksLift from count size) = false),
  proof: linear_arithmetic{
    definitions: [breaksLift, canLift, isFoundation, isHidden, isShown]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTarget,
  parameters: [from : Nat, to : Nat],
  result: Bool,
  body: ((canTarget from to) && ((to <=? 1) || ((isHidden to) || ((to =? from) || (19 <? to)))))
}

theorem{
  name: lands_only_on_a_foundation_or_a_column,
  parameters: [from : Nat, to : Nat],
  statement: ((breaksTarget from to) = false),
  proof: linear_arithmetic{
    definitions: [breaksTarget, canTarget, isFoundation, isHidden, isShown]
  },
  axioms: [Quot.sound, propext]
}

theorem{
  name: refusal_keeps_the_table,
  parameters: [table : Table, next : Table, verdict : Nat],
  statement: ((project (settle table next (verdict + 1)) table) = table),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: legal_move_gives_the_next_table,
  parameters: [table : Table, next : Table],
  statement: ((project (settle table next 0) table) = next),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: unsound_table_is_never_played,
  parameters: [outcome : Outcome, table : Table],
  statement: ((guarded false outcome table) = (invalidOf table)),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCount,
  parameters: [moves : Nat],
  result: Bool,
  body: ((moves <? 99999) && (not ((countMove moves) =? (moves + 1))))
}

theorem{
  name: legal_move_counts_one,
  parameters: [moves : Nat],
  statement: ((breaksCount moves) = false),
  proof: linear_arithmetic{
    definitions: [breaksCount, countMove]
  },
  axioms: [Quot.sound, propext]
}

theorem{
  name: exposed_card_turns_face_up,
  parameters: [card : Nat, hidden : (List Nat)],
  statement: ((turnUp (nil Nat) (cons card hidden)) = (record Column {shown := (cons card (nil Nat)), hidden := hidden})),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: draw_turns_the_top_card,
  parameters: [card : Nat, stock : (List Nat), waste : (List Nat), others : (List (List Nat))],
  statement: ((drawPiles (cons (cons card stock) (cons waste others))) = (cons stock (cons (cons card waste) others))),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: empty_stock_takes_the_waste_back,
  parameters: [waste : (List Nat), others : (List (List Nat))],
  statement: ((drawPiles (cons (nil Nat) (cons waste others))) = (cons (reverseOnto waste (nil Nat)) (cons (nil Nat) others))),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksDraw,
  parameters: [stock : Nat, waste : Nat],
  result: Bool,
  body: ((((drawVerdict stock waste) =? 0) && ((stock + waste) =? 0)) || ((not ((drawVerdict stock waste) =? 0)) && (1 <=? (stock + waste))))
}

theorem{
  name: draw_refused_exactly_when_stock_and_waste_are_empty,
  parameters: [stock : Nat, waste : Nat],
  statement: ((breaksDraw stock waste) = false),
  proof: linear_arithmetic{
    definitions: [breaksDraw, drawVerdict, verdictEmpty, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksWin,
  parameters: [a : Nat, b : Nat, c : Nat, d : Nat],
  result: Bool,
  body: (((a <=? 13) && ((b <=? 13) && ((c <=? 13) && (d <=? 13)))) && (((wonSizes a b c d) && (not ((a + (b + (c + d))) =? 52))) || ((not (wonSizes a b c d)) && ((a + (b + (c + d))) =? 52))))
}

theorem{
  name: won_exactly_when_the_foundations_hold_every_card,
  parameters: [a : Nat, b : Nat, c : Nat, d : Nat],
  statement: ((breaksWin a b c d) = false),
  proof: linear_arithmetic{
    definitions: [breaksWin, wonSizes]
  },
  axioms: [Quot.sound, propext]
}

theorem{
  name: every_seed_deals_the_klondike_layout,
  parameters: [seed : Nat],
  statement: ((pileSizes (project (dealOf seed) piles)) = (cons 24 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 1 (cons 1 (cons 1 (cons 2 (cons 1 (cons 3 (cons 1 (cons 4 (cons 1 (cons 5 (cons 1 (cons 6 (cons 1 (nil Nat)))))))))))))))))))))),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAcceptance,
  parameters: [length : Nat],
  result: Bool,
  body: ((128 <? length) && (accepts length))
}

theorem{
  name: refuses_oversized_request,
  parameters: [length : Nat],
  statement: ((breaksAcceptance length) = false),
  proof: linear_arithmetic{
    definitions: [accepts, breaksAcceptance]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: application,
  parameters: [],
  result: Foundation.View.Text.V1.Model::TextApplication,
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Klondike", cargoName := "prism-klondike", cargoVersion := "0.1.0", cargoDescription := "Klondike solitaire, draw one: deals a table from a seed, then judges each draw and move on the table the request carries and answers the next table.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 1" : Bytes), response := (prim utf8_encode "ok 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 2" : Bytes), response := (prim utf8_encode "ok 0 YUpdNajKVeHLnPtzoyXOuwbk//////.J/q.x/TR.Q/EAS.m/vrlF.c/WIZgG.i/MhCfBD.s" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 0" : Bytes), response := (prim utf8_encode "ok 0 AxnTtIpiZdwoWKvPFaUJbMrR//////.m/z.u/BC.c/kys.f/gLqj.N/hVSlH.D/QXeGEY.O" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 999999999" : Bytes), response := (prim utf8_encode "ok 0 BXfmdIeruMovJkKWLVtZONqQ//////.b/E.c/ns.z/iSD.Y/TAHy.l/hPUxw.g/FGpjRa.C" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 1 qvNXukKsWBYTFMCIxPUmjfJ/e/////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 2 a 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 1 qvNXukKsWBYTFMCIxPUmjfJe//A////.E/.r/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 3 5 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 1 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/d.L/Owc.Z/iRno.tS/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 4 1 2 4 qvNXukKsWBYTFMCIxPUmjfJe/////A/./.r/.d/Owc.ZL/iRno.tSE/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 5 qvNXukKsWBYTFMCIxPUmjfJe/////A/.ZL/.r/.d/Ow.c/iRno.tSE/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 7 1 1 4 qvNXukKsWBYTFMCIxPUmjfJe/////A/./.r/.d/Owc.ZL/iRno.tSE/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 5 qvNXukKsWBYTFMCIxPUmjfJe/////A/.z/.r/.d/Owc.ZL/iRno.tSE/lQhgH.V/GDpay.b" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move d 7 1 11 qvNXukKsWBYTFMCIxPUm/eJfj////A/.ZL/.rd/.z/Ow.c/iRno.tSE/lQhgH.V/GDpay.b" : Bytes), response := (prim utf8_encode "ok 12 qvNXukKsWBYTFMCIxPUm/eJfj/////.ZL/.rd/.z/Ow.c/iRno.tSE/lQhgH.V/GDpay.bA" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move w 5 1 28 qvNXukKsWBYTFM/eJfjmUPxIC////A/.ZL/.r/.z/Ow.c/iRno.tSEd/lQhgH.V/GDpay.b" : Bytes), response := (prim utf8_encode "ok 29 qvNXukKsWBYTFM/eJfjmUPxI////A/.ZL/.r/.z/Ow.c/iRno.tSEdC/lQhgH.V/GDpay.b" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move w d 1 39 qvNXukKsW/eJfjmUPxICMFTYB////A/.ZL/.r/.z/Ow.c/iRno.tSEd/lQhgH.V/GDpay.b" : Bytes), response := (prim utf8_encode "ok 40 qvNXukKsW/eJfjmUPxICMFTY////AB/.ZL/.r/.z/Ow.c/iRno.tSEd/lQhgH.V/GDpay.b" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 2 f 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "ok 1 qvNXukKsWBYTFMCIxPUmjfJe//A////.E/.r/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 80 /eJfjmUPxICMFTYBWsKXvq/N///A/.ZLk/.rd/.z/Ow.c/iRno.tSE/lQhgH.Vu/GDpay.b" : Bytes), response := (prim utf8_encode "ok 81 qvXKsWBYTFMCIxPUmjfJe//N///A/.ZLk/.rd/.z/Ow.c/iRno.tSE/lQhgH.Vu/GDpay.b" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 a 1 211 //ABCDEFGHIJKL/NOPQRSTUVWXYZ/abcdefghijklm/nopqrstuvwxyz/.M/./././././." : Bytes), response := (prim utf8_encode "won 212 //ABCDEFGHIJKLM/NOPQRSTUVWXYZ/abcdefghijklm/nopqrstuvwxyz/././././././." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 f 1 211 //ABCDEFGHIJKL/NOPQRSTUVWXYZ/abcdefghijklm/nopqrstuvwxyz/.M/./././././." : Bytes), response := (prim utf8_encode "won 212 //ABCDEFGHIJKLM/NOPQRSTUVWXYZ/abcdefghijklm/nopqrstuvwxyz/././././././." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 211 //ABCDEFGHIJKL/NOPQRSTUVWXYZ/abcdefghijklm/nopqrstuvwxyz/.M/./././././." : Bytes), response := (prim utf8_encode "illegal move: the stock and the waste are empty" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 a 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: a foundation takes an ace, then the next card of its suit, one at a time" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 2 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: a column takes a king when empty, else a card one lower in the other colour" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 7 3 2 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: only face-up cards move, and only the top card of the waste or a foundation" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move w 1 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: only face-up cards move, and only the top card of the waste or a foundation" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move s 1 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: only face-up cards move, and only the top card of the waste or a foundation" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 s 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: cards go to a foundation or a column" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 w 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: cards go to a foundation or a column" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 2 2 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: cards go to a foundation or a column" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 3 3 0 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: cards go to a foundation or a column" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 3 1 0 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "illegal move: only face-up cards move, and only the top card of the waste or a foundation" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "hello" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal " : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 1x" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "deal 1234567890" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "Deal 1" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 0 qvNXukKsWBYTFMCIxPUmjfJe/////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.." : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z " : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw x0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 9 1 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1  1 1 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "move 1 2 100 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 3 qvNXukKsWYTFMCIxPUmjfJe//B////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 999999 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.z" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "draw 0 qvNXukKsWBYTFMCIxPUmjfJe//////.E/r.A/dL.S/Owc.Z/iRno.t/lQhgH.V/GDpayb.zAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector)))))))))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (128 : UInt32), responseMaximum := (128 : UInt32), guestAllocationMaximum := (4096 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Klondike", heading := "Klondike", inputLabel := "deal <seed>, draw <table> or move <from> <to> <count> <table>", submitLabel := "Play", outputLabel := "ok or won and the next table, or the refusal", inputError := "Invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{
  "schema": "prism/theme/1",
  "name": "Klondike",
  "preset": "evergreen"
}
```

## app/view/app.js

```js
// Klondike's page. The model in app/src deals every table from a seed and judges every draw and move; this page only
// draws the table the model answers, keeps earlier tables for undo, and turns what the person does into requests:
//
//   deal <seed>                    ok <table>
//   draw <table>                   ok <table>, or the refusal
//   move <from> <to> <n> <table>   ok <table>, won <table>, or the refusal
//
// A table is "<moves> <stock>/<waste>/<f1>/<f2>/<f3>/<f4>/<hidden1>.<shown1>/…/<hidden7>.<shown7>", each pile written
// bottom card first, one letter a card: A–M spades, N–Z hearts, a–m diamonds, n–z clubs, each ace to king. A pile is
// named by one character: s stock, w waste, a–d the foundations, 1–7 the columns, and f "whichever foundation takes it".
// prism.js gives globalThis.prism and prism-ui.js gives globalThis.ui; the scripts never import each other.
const { invoke } = globalThis.prism;
const ui = globalThis.ui;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const WORDS = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
const FOUNDATIONS = ['a', 'b', 'c', 'd'];
const COLUMNS = ['1', '2', '3', '4', '5', '6', '7'];
// The table as it is laid out, row by row, for the arrow keys; null is the gap between the waste and the foundations.
const ROWS = [['s', 'w', null, 'a', 'b', 'c', 'd'], COLUMNS];

const $ = (id) => document.getElementById(id);
const pileEl = (code) => $(`pile-${code}`);
const codeOf = (pile) => pile.id.slice(5);
const tableEl = $('table');
const statusEl = $('status');

const cardOf = (letter) => { const n = LETTERS.indexOf(letter); return { rank: RANKS[n % 13], suit: SUITS[Math.floor(n / 13)] }; };
const nameOf = (letter) => { const c = cardOf(letter); return `${WORDS[c.rank] || c.rank} of ${c.suit}`; };
const pileName = (code) => (code === 's' ? 'the stock' : code === 'w' ? 'the waste' : FOUNDATIONS.includes(code) ? `foundation ${FOUNDATIONS.indexOf(code) + 1}` : `column ${code}`);
const cardsIn = (pile) => [...pile.querySelectorAll(':scope > [data-slot=playing-card]')];

/** The model's table, read into piles of letters; nothing here judges it. */
function read(text) {
  const [moves, body] = text.split(' ');
  const parts = body.split('/');
  const piles = { s: parts[0], w: parts[1], a: parts[2], b: parts[3], c: parts[4], d: parts[5] };
  COLUMNS.forEach((k, i) => { const [hidden, shown] = parts[6 + i].split('.'); piles[k] = { hidden, shown }; });
  return { moves: Number(moves), piles };
}

let table = null; // the current table, exactly as the model answered it
let seed = null;
let busy = false;
const history = []; // the tables before it, for undo

// ---- Drawing the table. The runtime draws each card's corner and names it from that ("Q, Queen of hearts").

const faceDown = () => ui.h('div', { slot: 'playing-card', face: 'down', 'aria-hidden': 'true' });
const faceUp = (letter, covered) => {
  const c = cardOf(letter);
  return covered
    ? ui.h('div', { slot: 'playing-card', face: 'up', rank: c.rank, suit: c.suit, 'aria-hidden': 'true' })
    : ui.h('button', { slot: 'playing-card', face: 'up', rank: c.rank, suit: c.suit, type: 'button', 'data-letter': letter });
};
/** An empty pile a picked card can be dropped on is itself a control, so the keyboard can reach it. */
const target = (pile, label, droppable) => {
  pile.setAttribute('aria-label', label);
  if (droppable) { pile.setAttribute('role', 'button'); pile.tabIndex = 0; } else { pile.setAttribute('role', 'group'); pile.removeAttribute('tabindex'); }
};

function draw() {
  const { moves, piles } = read(table);
  const stock = pileEl('s');
  stock.replaceChildren(...(piles.s.length ? [faceDown()] : []));
  stock.setAttribute('aria-label', piles.s.length ? `Stock, ${piles.s.length} cards: draw one` : piles.w.length ? 'Stock is empty: turn the waste over' : 'Stock and waste are empty');
  $('stock-count').textContent = String(piles.s.length);
  $('stock-count').hidden = piles.s.length === 0;
  $('recycle').toggleAttribute('hidden', !(piles.s.length === 0 && piles.w.length > 0));

  for (const code of ['w', ...FOUNDATIONS]) {
    const letters = piles[code];
    const pile = pileEl(code);
    const shown = [];
    if (letters.length > 1) shown.push(faceUp(letters.at(-2), true)); // the card beneath shows while the top is dragged
    if (letters.length) shown.push(faceUp(letters.at(-1), false));
    pile.replaceChildren(...shown);
    const name = code === 'w' ? 'Waste' : `Foundation ${FOUNDATIONS.indexOf(code) + 1}`;
    target(pile, letters.length ? `${name}, ${letters.length} ${letters.length === 1 ? 'card' : 'cards'}` : `${name}, empty`, code !== 'w' && letters.length === 0);
  }

  for (const k of COLUMNS) {
    const { hidden, shown } = piles[k];
    const pile = pileEl(k);
    pile.replaceChildren(...[...hidden].map(faceDown), ...[...shown].map((l) => faceUp(l, false)));
    const label = shown.length ? `Column ${k}${hidden.length ? `, ${hidden.length} face down` : ''}` : `Column ${k}, empty`;
    target(pile, label, shown.length === 0);
  }

  const home = FOUNDATIONS.reduce((n, f) => n + piles[f].length, 0);
  $('moves').textContent = String(moves);
  $('home').textContent = `${home}/52`;
  $('progress').value = home;
  $('title').textContent = `Deal ${seed}`;
  $('undo').disabled = history.length === 0;
  tableEl.removeAttribute('aria-busy');
}

// ---- Asking the model

const say = (text) => { statusEl.textContent = text; };
/** A refusal in the model's words, said where it stays (the status line) and as a toast. */
function refuse(answer) {
  const words = answer.startsWith('illegal move: ') ? answer.slice(14) : 'The model refused the request';
  const sentence = `${words[0].toUpperCase()}${words.slice(1)}.`;
  say(sentence);
  ui.toast(sentence, { variant: 'destructive' });
}
function failed(error) {
  $('failure-text').textContent = String(error && error.message ? error.message : error);
  $('failure').hidden = false;
  say('The model did not answer.');
}
/** The runtime's pick, dropped: the page redraws the cards it pointed at. */
const unpick = () => ui.unpick();

/** Ask the model; on ok or won, keep the table it answers (and the one before, for undo) and draw it. */
async function ask(line, { keep = true } = {}) {
  if (busy) return null;
  busy = true;
  tableEl.setAttribute('aria-busy', 'true');
  let answer;
  try {
    answer = await invoke(line);
  } catch (error) {
    busy = false;
    tableEl.removeAttribute('aria-busy');
    failed(error);
    return null;
  }
  busy = false;
  tableEl.removeAttribute('aria-busy');
  $('failure').hidden = true;
  const word = answer.slice(0, answer.indexOf(' '));
  if (word !== 'ok' && word !== 'won') { refuse(answer); return null; }
  unpick();
  if (keep && table !== null) history.push(table);
  table = answer.slice(word.length + 1);
  draw();
  return word;
}

async function deal(next) {
  seed = next;
  history.length = 0;
  table = null;
  if (await ask(`deal ${seed}`, { keep: false })) say(`Deal ${seed} is on the table. Drag a card, or pick one and then where it goes.`);
}
const newSeed = () => Math.floor(Math.random() * 1e9);

async function drawCard() {
  if (table === null) return;
  const hadFocus = tableEl.contains(document.activeElement);
  const before = read(table).piles;
  if (await ask(`draw ${table}`)) {
    const after = read(table).piles;
    say(before.s.length ? `Drew the ${nameOf(after.w.at(-1))}.` : 'Turned the waste over onto the stock.');
    if (hadFocus) pileEl('s').focus();
  }
}

async function move(from, to, count) {
  if (table === null) return;
  const hadFocus = tableEl.contains(document.activeElement);
  const before = read(table).piles;
  const letters = typeof before[from] === 'string' ? before[from] : before[from].shown;
  const moving = letters.at(-count);
  const word = await ask(`move ${from} ${to} ${count} ${table}`);
  if (!word) return;
  const after = read(table).piles;
  const landed = to === 'f' ? FOUNDATIONS.find((f) => after[f].at(-1) === moving) : to;
  say(`Moved the ${nameOf(moving)}${count > 1 ? ` and ${count - 1} more` : ''} to ${pileName(landed)}.`);
  if (hadFocus) { const card = cardsIn(pileEl(landed)).find((c) => c.dataset.letter === moving); (card || pileEl(landed)).focus(); }
  if (word === 'won') {
    $('won-text').textContent = `In ${read(table).moves} moves, deal ${seed}.`;
    $('won').showModal();
  }
}

/** Send a face-up card, and the cards on it, to whichever foundation takes it: the model chooses. */
function sendHome(card) {
  const pile = card.closest('[data-slot=pile]');
  const cards = cardsIn(pile);
  move(codeOf(pile), 'f', cards.length - cards.indexOf(card));
}

function undo() {
  if (busy || history.length === 0) return;
  unpick();
  table = history.pop();
  draw();
  say('Took back the last move.');
}

function askNewGame() {
  if (table !== null && read(table).moves > 0 && !$('won').open) $('confirm-new').showModal();
  else deal(newSeed());
}

// ---- What the person does

// The runtime turns a drag, or a pick and a drop, into one ui:move; the model judges it.
document.addEventListener('ui:move', (event) => {
  const { from, to, count } = event.detail;
  move(from.slice(5), to.slice(5), count);
});
// The runtime lifts a picked card and announces the pick; the page has nothing to add.
document.addEventListener('dblclick', (event) => {
  const card = event.target.closest('[data-slot=playing-card][data-face=up]');
  if (card && card.tagName === 'BUTTON') sendHome(card);
});

const stockEl = pileEl('s');
stockEl.addEventListener('click', (event) => { event.stopPropagation(); unpick(); drawCard(); });

// Enter or Space on an empty pile drops what is picked there, as a click would; on the stock it draws.
tableEl.addEventListener('keydown', (event) => {
  const el = event.target;
  if ((event.key === 'Enter' || event.key === ' ') && el.matches('[data-slot=pile][role=button]')) {
    event.preventDefault();
    el.click();
    return;
  }
  const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
  if (!step) return;
  const pile = el.closest('[data-slot=pile]');
  if (!pile) return;
  event.preventDefault();
  arrow(pile, el, step);
});

/** Where focus goes in a pile: its top face-up card, else the pile when it is a control. */
const stopOf = (code) => {
  if (code === null) return null;
  const pile = pileEl(code);
  const cards = cardsIn(pile).filter((c) => c.tagName === 'BUTTON');
  return cards.at(-1) || (pile.tabIndex === 0 ? pile : null);
};
function arrow(pile, el, [dr, dc]) {
  const code = codeOf(pile);
  const r = ROWS[0].includes(code) ? 0 : 1;
  const c = ROWS[r].indexOf(code);
  if (dr && r === 1) { // up and down walk a column's face-up cards before leaving it
    const cards = cardsIn(pile).filter((x) => x.tagName === 'BUTTON');
    const i = cards.indexOf(el);
    const j = i + dr;
    if (i >= 0 && j >= 0 && j < cards.length) { cards[j].focus(); return; }
    if (dr > 0) return;
  }
  if (dr) {
    const row = ROWS[r + dr];
    if (!row) return;
    for (const d of [0, -1, 1, -2, 2, -3, 3]) { const s = stopOf(row[c + d] ?? null); if (s) { s.focus(); return; } }
    return;
  }
  for (let k = c + dc; k >= 0 && k < ROWS[r].length; k += dc) { const s = stopOf(ROWS[r][k]); if (s) { s.focus(); return; } }
}

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.metaKey || document.querySelector('dialog[open]')) return;
  if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select')) return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey) { if (key === 'z') { event.preventDefault(); undo(); } return; }
  if (key === 'd') drawCard();
  else if (key === 'u') undo();
  else if (key === 'n') askNewGame();
  else if (key === 'f') { const card = document.activeElement?.closest?.('button[data-slot=playing-card]'); if (card) sendHome(card); }
});

$('undo').addEventListener('click', undo);
$('new').addEventListener('click', askNewGame);
$('confirm-deal').addEventListener('click', () => { $('confirm-new').close(); deal(newSeed()); });
$('again').addEventListener('click', () => { $('won').close(); deal(newSeed()); });

// A deal to start: the one the address names (#seed=42), else a new one. Nothing takes focus.
const named = /seed=(\d{1,9})/.exec(location.hash);
deal(named ? Number(named[1]) : newSeed());
```

## app/view/index.html

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Klondike</title>
  <!--
    Klondike, draw one. The model (app/src) deals every table from a seed and judges every draw and move; this page
    only draws the table it answers. Built from the Prism design system alone, in the Evergreen look (app/design):
    a wordmark, a serif title, one green accent, table-top, pile and playing-card with the runtime's drag and drop.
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
        <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="spade"></span></span>
        <h1 data-slot="brand-name">Klondike</h1>
      </div>
      <div data-slot="button-group" role="group" aria-label="Game">
        <button data-slot="button" data-variant="outline" data-size="sm" id="undo" type="button" aria-keyshortcuts="U" data-tooltip="Undo the last move (U)" disabled>
          <span data-slot="icon" data-icon="undo-2" aria-hidden="true"></span>
          Undo
        </button>
        <button data-slot="button" data-variant="outline" data-size="sm" id="new" type="button" aria-keyshortcuts="N" data-tooltip="Deal a new game (N)">
          <span data-slot="icon" data-icon="sparkles" aria-hidden="true"></span>
          New game
        </button>
      </div>
    </header>

    <main class="flex flex-col flex-1 gap-6 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 py-8 md:py-12">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div class="grid gap-2 min-w-0">
          <h2 class="font-display text-4xl font-normal tracking-tight" id="title">Deal</h2>
          <p class="text-sm text-muted-foreground text-pretty">Solitaire, draw one. Every deal and move is judged by the app's model, whose rules Lean's kernel proved.</p>
        </div>
        <dl class="grid grid-cols-2 gap-4 w-full sm:w-auto">
          <div data-slot="stat" class="px-5 py-3"><dt data-slot="stat-label">Moves</dt><dd data-slot="stat-value" class="text-xl" id="moves">0</dd></div>
          <div data-slot="stat" class="px-5 py-3">
            <dt data-slot="stat-label">Cards home</dt>
            <dd data-slot="stat-value" class="grid gap-2 text-xl"><span id="home">0/52</span><progress data-slot="progress" id="progress" value="0" max="52" aria-label="Cards on the foundations"></progress></dd>
          </div>
        </dl>
      </div>

      <div data-slot="alert" data-variant="destructive" role="alert" id="failure" hidden>
        <p data-slot="alert-title">The model did not answer</p>
        <p data-slot="alert-description" id="failure-text">Try dealing again.</p>
      </div>

      <section data-slot="table-top" id="table" class="grid gap-4 md:gap-6 p-2 md:p-6 select-none" aria-label="Klondike table" aria-busy="true">
        <div class="grid grid-cols-7 gap-2 md:gap-4">
          <div class="relative grid">
            <div data-slot="pile" id="pile-s" role="button" tabindex="0" aria-keyshortcuts="D" aria-label="Stock"></div>
            <span data-slot="badge" data-variant="secondary" class="hidden sm:inline-flex absolute bottom-1 right-1 tabular-nums pointer-events-none" id="stock-count" aria-hidden="true" hidden></span>
            <span class="absolute inset-0 grid place-items-center text-muted-foreground pointer-events-none" id="recycle" aria-hidden="true" hidden><span data-slot="icon" data-icon="rotate-ccw" data-size="lg"></span></span>
          </div>
          <div data-slot="pile" id="pile-w" role="group" aria-label="Waste"></div>
          <div aria-hidden="true"></div>
          <div data-slot="pile" id="pile-a" role="group" aria-label="Foundation 1"></div>
          <div data-slot="pile" id="pile-b" role="group" aria-label="Foundation 2"></div>
          <div data-slot="pile" id="pile-c" role="group" aria-label="Foundation 3"></div>
          <div data-slot="pile" id="pile-d" role="group" aria-label="Foundation 4"></div>
        </div>
        <div class="grid grid-cols-7 gap-2 md:gap-4 items-start">
          <div data-slot="pile" id="pile-1" role="group" data-fan="down" aria-label="Column 1"></div>
          <div data-slot="pile" id="pile-2" role="group" data-fan="down" aria-label="Column 2"></div>
          <div data-slot="pile" id="pile-3" role="group" data-fan="down" aria-label="Column 3"></div>
          <div data-slot="pile" id="pile-4" role="group" data-fan="down" aria-label="Column 4"></div>
          <div data-slot="pile" id="pile-5" role="group" data-fan="down" aria-label="Column 5"></div>
          <div data-slot="pile" id="pile-6" role="group" data-fan="down" aria-label="Column 6"></div>
          <div data-slot="pile" id="pile-7" role="group" data-fan="down" aria-label="Column 7"></div>
        </div>
      </section>

      <p class="text-sm text-muted-foreground min-h-5" id="status" role="status" aria-live="polite">Dealing…</p>
      <p class="hidden md:block text-xs text-muted-foreground leading-relaxed">
        Drag a card, or click it and then where it goes. Double-click sends a card home.
        Keys: <kbd data-slot="kbd">Enter</kbd> picks and drops, <kbd data-slot="kbd-group"><kbd data-slot="kbd">←</kbd><kbd data-slot="kbd">→</kbd></kbd> move between piles,
        <kbd data-slot="kbd">F</kbd> sends home, <kbd data-slot="kbd">D</kbd> draws, <kbd data-slot="kbd">U</kbd> or <kbd data-slot="kbd-group"><kbd data-slot="kbd">Ctrl</kbd><kbd data-slot="kbd">Z</kbd></kbd> undoes, <kbd data-slot="kbd">N</kbd> deals.
      </p>
    </main>
  </div>

  <dialog data-slot="dialog" id="won" aria-labelledby="won-title">
    <div data-slot="dialog-header">
      <h2 data-slot="dialog-title" class="font-display text-2xl font-normal" id="won-title">You won</h2>
      <p data-slot="dialog-description">The model checked every move on the way.</p>
    </div>
    <div data-slot="item" data-variant="muted">
      <div data-slot="item-media" data-variant="icon"><span data-slot="icon" data-icon="trophy" aria-hidden="true"></span></div>
      <div data-slot="item-content">
        <div data-slot="item-title">All 52 cards are home</div>
        <p data-slot="item-description" id="won-text">In 0 moves.</p>
      </div>
    </div>
    <div data-slot="dialog-footer">
      <button data-slot="button" data-variant="outline" type="button" data-close>Look at the table</button>
      <button data-slot="button" type="button" id="again">Deal again</button>
    </div>
  </dialog>

  <dialog data-slot="dialog" id="confirm-new" aria-labelledby="confirm-title">
    <div data-slot="dialog-header">
      <h2 data-slot="dialog-title" class="font-display text-2xl font-normal" id="confirm-title">Deal a new game?</h2>
      <p data-slot="dialog-description">This game ends, and its moves cannot be undone after.</p>
    </div>
    <div data-slot="dialog-footer">
      <button data-slot="button" data-variant="outline" type="button" data-close>Keep playing</button>
      <button data-slot="button" type="button" id="confirm-deal">New game</button>
    </div>
  </dialog>
</body>
</html>
```
