# Reference app: chess

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

Starboard is chess by the full rules, in the Deep Space theme. The model in `app/src/App.lex.tex` decides every rule: legal moves, check, checkmate, stalemate, castling, en passant and promotion. Lean's kernel proves its 26 theorems, and the build replays its 40 acceptance vectors. The page in `app/view/` is built only from the catalogue. It holds the position the model last answered, sends it back with a square or a move, and draws the answer. The page is authored, not proved.

This folder holds only what differs from `prism-code init`. To rebuild it from nothing:

```bash
node examples/design/build.mjs chess <out-dir>
```

That runs `init`, lays these files over the result, then runs `lock`, `check`, `build` and `verify`.

## app/DESIGN.md

```markdown
# Design: Starboard, in Deep Space

This file describes the look of the app in words. Its tokens are in `design/theme.json`. Re-read this before changing the page.

- **Product.** Starboard. The toolbar holds the wordmark: a crown icon on the accent, then the name in the display face.
- **Theme.** Deep Space, written by hand rather than from the `midnight` preset. Midnight's navy, gold and serif read as a club room. The brief asked for a sci-fi look, and the cool navy with one cyan accent does that better.
- **Ground.** Dark only. The ground is deep navy (`#050a17`); cards and the toolbar sit on slightly lifted navy. There is no light mode. In immersive mode the navy surfaces stay and the frame's photo shows through.
- **One accent.** Cyan (`#3ddcff`), as both `primary` and `brand`. It marks the wordmark, the one default button, focus, the selected square and the last move, and nothing else. Status colour is semantic: green for "to move" and play, red for check and mate, amber for stalemate.
- **Pieces.** These are the catalogue's paper and ink (`data-piece`), each outlined in the other, so they read the same in every theme.
- **Type.** The display face is squared and technical: Orbitron where installed, then Bahnschrift, Eurostile, DIN Alternate, Segoe UI. It is used for the wordmark and the large status line ("White to move"), with a small uppercase eyebrow above that line. Body text keeps the brand's sans.
- **Icons.** There are four, each with a job:
  - crown, the mark;
  - undo-2, Undo;
  - rotate-ccw, New game;
  - trophy, the result.
- **Shape and rhythm.** Radii are tighter than the brand's (0.25 to 0.75 rem). Spacing is generous (gaps of 1.5 to 2 rem). The board is the largest thing on every screen. Its coordinates sit beside it on the ground, not inside the squares, where they could not reach 4.5:1.
- **Restraint.** No glow, no gradients and no colour outside the theme's roles. Every pair of text and surface passes 4.5:1.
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
  name: white,
  parameters: [],
  result: Nat,
  body: 0
}

definition{
  name: black,
  parameters: [],
  result: Nat,
  body: 1
}

definition{
  name: statusPlay,
  parameters: [],
  result: Nat,
  body: 0
}

definition{
  name: statusCheck,
  parameters: [],
  result: Nat,
  body: 1
}

definition{
  name: statusMate,
  parameters: [],
  result: Nat,
  body: 2
}

definition{
  name: statusStalemate,
  parameters: [],
  result: Nat,
  body: 3
}

structure{
  name: Game,
  type_parameters: [],
  parameters: [],
  fields: [{name: board, type: (List Nat)}, {name: turn, type: Nat}, {name: whiteShort, type: Nat}, {name: whiteLong, type: Nat}, {name: blackShort, type: Nat}, {name: blackLong, type: Nat}, {name: passant, type: Nat}]
}

definition{
  name: decrement,
  parameters: [value : Nat],
  result: Nat,
  body: (match value
    | Nat.zero => 0
    | Nat.succ rest => rest)
}

definition{
  name: subtract,
  parameters: [value : Nat, amount : Nat],
  result: Nat,
  body: (match amount
    | Nat.zero => value
    | Nat.succ rest => (decrement (subtract value rest))),
  recursive_argument: amount
}

definition{
  name: flag,
  parameters: [value : Bool],
  result: Nat,
  body: (if value then 1 else 0)
}

definition{
  name: nextTurn,
  parameters: [turn : Nat],
  result: Nat,
  body: (if (turn =? 0) then (black) else (white))
}

definition{
  name: pieceOf,
  parameters: [kind : Nat, side : Nat],
  result: Nat,
  body: (if (side =? 0) then kind else (kind + 6))
}

definition{
  name: square,
  parameters: [row : Nat, col : Nat],
  result: Nat,
  body: ((prim multiply row 8 : Nat) + col)
}

definition{
  name: pieceAt,
  parameters: [board : (List Nat), index : Nat],
  result: Nat,
  body: (match board
    | List.nil => 0
    | List.cons head rest => (match index
      | Nat.zero => head
      | Nat.succ next => (pieceAt rest next))),
  recursive_argument: board
}

definition{
  name: placeAt,
  parameters: [board : (List Nat), index : Nat, piece : Nat],
  result: (List Nat),
  body: (match board
    | List.nil => (nil Nat)
    | List.cons head rest => (match index
      | Nat.zero => (cons piece rest)
      | Nat.succ next => (cons head (placeAt rest next piece)))),
  recursive_argument: board
}

definition{
  name: ownedBy,
  parameters: [piece : Nat, turn : Nat],
  result: Bool,
  body: (((turn =? 0) && ((1 <=? piece) && (piece <=? 6))) || ((1 <=? turn) && ((7 <=? piece) && (piece <=? 12))))
}

definition{
  name: isKind,
  parameters: [piece : Nat, kind : Nat],
  result: Bool,
  body: ((piece =? kind) || (piece =? (kind + 6)))
}

definition{
  name: apart,
  parameters: [left : Nat, right : Nat, distance : Nat],
  result: Bool,
  body: (((left + distance) =? right) || ((right + distance) =? left))
}

definition{
  name: direction,
  parameters: [origin : Nat, target : Nat],
  result: Nat,
  body: (if (origin <? target) then 2 else (if (origin =? target) then 1 else 0))
}

definition{
  name: stepAlong,
  parameters: [coordinate : Nat, heading : Nat],
  result: Nat,
  body: (if (heading =? 0) then (decrement coordinate) else (if (heading =? 1) then coordinate else (coordinate + 1)))
}

definition{
  name: leavesBoard,
  parameters: [coordinate : Nat, heading : Nat],
  result: Bool,
  body: (((heading =? 0) && (coordinate =? 0)) || ((heading =? 2) && (coordinate =? 7)))
}

definition{
  name: slides,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat, rowHeading : Nat, colHeading : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => false
    | Nat.succ rest => (if ((leavesBoard row rowHeading) || (leavesBoard col colHeading)) then false else (if (((stepAlong row rowHeading) =? toRow) && ((stepAlong col colHeading) =? toCol)) then true else (if ((pieceAt board (square (stepAlong row rowHeading) (stepAlong col colHeading))) =? 0) then (slides board (stepAlong row rowHeading) (stepAlong col colHeading) toRow toCol rowHeading colHeading rest) else false)))),
  recursive_argument: fuel
}

definition{
  name: clearLine,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (slides board row col toRow toCol (direction row toRow) (direction col toCol) 8)
}

definition{
  name: straight,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if ((row =? toRow) || (col =? toCol)) then (clearLine board row col toRow toCol) else false)
}

definition{
  name: diagonal,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if ((not (row =? toRow)) && (((row + toCol) =? (toRow + col)) || ((row + col) =? (toRow + toCol)))) then (clearLine board row col toRow toCol) else false)
}

definition{
  name: knightShape,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (((apart row toRow 1) && (apart col toCol 2)) || ((apart row toRow 2) && (apart col toCol 1)))
}

definition{
  name: kingShape,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (((apart row toRow 1) || (row =? toRow)) && ((apart col toCol 1) || (col =? toCol)))
}

definition{
  name: forward,
  parameters: [turn : Nat, row : Nat, toRow : Nat, distance : Nat],
  result: Bool,
  body: (if (turn =? 0) then ((toRow + distance) =? row) else ((row + distance) =? toRow))
}

definition{
  name: pawnHome,
  parameters: [turn : Nat, row : Nat],
  result: Bool,
  body: (if (turn =? 0) then (row =? 6) else (row =? 1))
}

definition{
  name: lastRow,
  parameters: [turn : Nat, row : Nat],
  result: Bool,
  body: (if (turn =? 0) then (row =? 0) else (row =? 7))
}

definition{
  name: homeRow,
  parameters: [turn : Nat],
  result: Nat,
  body: (if (turn =? 0) then 7 else 0)
}

definition{
  name: landingRow,
  parameters: [turn : Nat],
  result: Nat,
  body: (if (turn =? 0) then 2 else 5)
}

definition{
  name: enPassantWith,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  result: Bool,
  body: ((passant =? (toCol + 1)) && ((toRow =? landing) && ((sideways =? 1) && ((ahead =? 1) && (victim =? enemyPawn)))))
}

definition{
  name: enPassantShape,
  parameters: [board : (List Nat), turn : Nat, passant : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (enPassantWith passant toCol toRow (landingRow turn) (flag (apart col toCol 1)) (flag (forward turn row toRow 1)) (pieceAt board (square row toCol)) (pieceOf 1 (nextTurn turn)))
}

definition{
  name: pawnShape,
  parameters: [board : (List Nat), turn : Nat, passant : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if ((pieceAt board (square toRow toCol)) =? 0) then (((col =? toCol) && ((forward turn row toRow 1) || (if ((pawnHome turn row) && (forward turn row toRow 2)) then (clearLine board row col toRow toCol) else false))) || (enPassantShape board turn passant row col toRow toCol)) else ((apart col toCol 1) && (forward turn row toRow 1)))
}

definition{
  name: rayHit,
  parameters: [board : (List Nat), row : Nat, col : Nat, rowHeading : Nat, colHeading : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => 0
    | Nat.succ rest => (if ((leavesBoard row rowHeading) || (leavesBoard col colHeading)) then 0 else (if ((pieceAt board (square (stepAlong row rowHeading) (stepAlong col colHeading))) =? 0) then (rayHit board (stepAlong row rowHeading) (stepAlong col colHeading) rowHeading colHeading rest) else (pieceAt board (square (stepAlong row rowHeading) (stepAlong col colHeading)))))),
  recursive_argument: fuel
}

definition{
  name: slider,
  parameters: [hit : Nat, kind : Nat, side : Nat],
  result: Bool,
  body: ((hit =? (pieceOf kind side)) || (hit =? (pieceOf 5 side)))
}

definition{
  name: lineAttack,
  parameters: [board : (List Nat), row : Nat, col : Nat, side : Nat],
  result: Bool,
  body: ((slider (rayHit board row col 0 1 7) 4 side) || ((slider (rayHit board row col 2 1 7) 4 side) || ((slider (rayHit board row col 1 0 7) 4 side) || ((slider (rayHit board row col 1 2 7) 4 side) || ((slider (rayHit board row col 0 0 7) 3 side) || ((slider (rayHit board row col 0 2 7) 3 side) || ((slider (rayHit board row col 2 0 7) 3 side) || (slider (rayHit board row col 2 2 7) 3 side))))))))
}

definition{
  name: fits,
  parameters: [coordinate : Nat, heading : Nat, distance : Nat],
  result: Bool,
  body: (if (heading =? 0) then (distance <=? coordinate) else (if (heading =? 2) then ((coordinate + distance) <=? 7) else true))
}

definition{
  name: shift,
  parameters: [coordinate : Nat, heading : Nat, distance : Nat],
  result: Nat,
  body: (if (heading =? 0) then (subtract coordinate distance) else (if (heading =? 2) then (coordinate + distance) else coordinate))
}

definition{
  name: pieceNear,
  parameters: [board : (List Nat), row : Nat, col : Nat, rowHeading : Nat, rowDistance : Nat, colHeading : Nat, colDistance : Nat],
  result: Nat,
  body: (if ((fits row rowHeading rowDistance) && (fits col colHeading colDistance)) then (pieceAt board (square (shift row rowHeading rowDistance) (shift col colHeading colDistance))) else 0)
}

definition{
  name: knightAttack,
  parameters: [board : (List Nat), row : Nat, col : Nat, side : Nat],
  result: Bool,
  body: (((pieceNear board row col 0 1 0 2) =? (pieceOf 2 side)) || (((pieceNear board row col 0 1 2 2) =? (pieceOf 2 side)) || (((pieceNear board row col 2 1 0 2) =? (pieceOf 2 side)) || (((pieceNear board row col 2 1 2 2) =? (pieceOf 2 side)) || (((pieceNear board row col 0 2 0 1) =? (pieceOf 2 side)) || (((pieceNear board row col 0 2 2 1) =? (pieceOf 2 side)) || (((pieceNear board row col 2 2 0 1) =? (pieceOf 2 side)) || ((pieceNear board row col 2 2 2 1) =? (pieceOf 2 side)))))))))
}

definition{
  name: kingAttack,
  parameters: [board : (List Nat), row : Nat, col : Nat, side : Nat],
  result: Bool,
  body: (((pieceNear board row col 0 1 0 1) =? (pieceOf 6 side)) || (((pieceNear board row col 0 1 1 0) =? (pieceOf 6 side)) || (((pieceNear board row col 0 1 2 1) =? (pieceOf 6 side)) || (((pieceNear board row col 1 0 0 1) =? (pieceOf 6 side)) || (((pieceNear board row col 1 0 2 1) =? (pieceOf 6 side)) || (((pieceNear board row col 2 1 0 1) =? (pieceOf 6 side)) || (((pieceNear board row col 2 1 1 0) =? (pieceOf 6 side)) || ((pieceNear board row col 2 1 2 1) =? (pieceOf 6 side)))))))))
}

definition{
  name: pawnBehind,
  parameters: [side : Nat],
  result: Nat,
  body: (if (side =? 0) then 2 else 0)
}

definition{
  name: pawnAttack,
  parameters: [board : (List Nat), row : Nat, col : Nat, side : Nat],
  result: Bool,
  body: (((pieceNear board row col (pawnBehind side) 1 0 1) =? (pieceOf 1 side)) || ((pieceNear board row col (pawnBehind side) 1 2 1) =? (pieceOf 1 side)))
}

definition{
  name: attacked,
  parameters: [board : (List Nat), row : Nat, col : Nat, side : Nat],
  result: Bool,
  body: ((pawnAttack board row col side) || ((knightAttack board row col side) || ((kingAttack board row col side) || (lineAttack board row col side))))
}

definition{
  name: findPiece,
  parameters: [board : (List Nat), piece : Nat, index : Nat],
  result: Nat,
  body: (match board
    | List.nil => 64
    | List.cons head rest => (if (head =? piece) then index else (findPiece rest piece (index + 1)))),
  recursive_argument: board
}

definition{
  name: rowOfIndex,
  parameters: [index : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => 0
    | Nat.succ rest => (if (index <? 8) then 0 else ((rowOfIndex (subtract index 8) rest) + 1))),
  recursive_argument: fuel
}

definition{
  name: colOfIndex,
  parameters: [index : Nat],
  result: Nat,
  body: (subtract index (prim multiply (rowOfIndex index 8) 8 : Nat))
}

definition{
  name: attackedAt,
  parameters: [board : (List Nat), index : Nat, side : Nat],
  result: Bool,
  body: (attacked board (rowOfIndex index 8) (colOfIndex index) side)
}

definition{
  name: inCheckOn,
  parameters: [board : (List Nat), side : Nat],
  result: Bool,
  body: (attackedAt board (findPiece board (pieceOf 6 side) 0) (nextTurn side))
}

definition{
  name: castleWith,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((right =? 1) && ((rook =? 1) && ((clear =? 1) && ((threatened =? 0) && (passage =? 0)))))
}

definition{
  name: emptyAt,
  parameters: [board : (List Nat), row : Nat, col : Nat],
  result: Bool,
  body: ((pieceAt board (square row col)) =? 0)
}

definition{
  name: castleShort,
  parameters: [board : (List Nat), turn : Nat, right : Nat, row : Nat],
  result: Bool,
  body: (castleWith right (flag ((pieceAt board (square row 7)) =? (pieceOf 4 turn))) (flag ((emptyAt board row 5) && (emptyAt board row 6))) (flag (attacked board row 4 (nextTurn turn))) (flag (attacked board row 5 (nextTurn turn))))
}

definition{
  name: castleLong,
  parameters: [board : (List Nat), turn : Nat, right : Nat, row : Nat],
  result: Bool,
  body: (castleWith right (flag ((pieceAt board (square row 0)) =? (pieceOf 4 turn))) (flag ((emptyAt board row 1) && ((emptyAt board row 2) && (emptyAt board row 3)))) (flag (attacked board row 4 (nextTurn turn))) (flag (attacked board row 3 (nextTurn turn))))
}

definition{
  name: shortRight,
  parameters: [game : Game],
  result: Nat,
  body: (if ((project game turn) =? 0) then (project game whiteShort) else (project game blackShort))
}

definition{
  name: longRight,
  parameters: [game : Game],
  result: Nat,
  body: (if ((project game turn) =? 0) then (project game whiteLong) else (project game blackLong))
}

definition{
  name: castleShape,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if ((row =? (homeRow (project game turn))) && ((col =? 4) && (toRow =? row))) then (if (toCol =? 6) then (castleShort (project game board) (project game turn) (shortRight game) row) else (if (toCol =? 2) then (castleLong (project game board) (project game turn) (longRight game) row) else false)) else false)
}

definition{
  name: shapeFits,
  parameters: [game : Game, piece : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if (isKind piece 1) then (pawnShape (project game board) (project game turn) (project game passant) row col toRow toCol) else (if (isKind piece 2) then (knightShape row col toRow toCol) else (if (isKind piece 3) then (diagonal (project game board) row col toRow toCol) else (if (isKind piece 4) then (straight (project game board) row col toRow toCol) else (if (isKind piece 5) then ((straight (project game board) row col toRow toCol) || (diagonal (project game board) row col toRow toCol)) else ((kingShape row col toRow toCol) || (castleShape game row col toRow toCol)))))))
}

definition{
  name: onBoard,
  parameters: [row : Nat, col : Nat],
  result: Bool,
  body: ((row <=? 7) && (col <=? 7))
}

definition{
  name: legalWith,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((onBoard row col) && ((onBoard toRow toCol) && ((not ((row =? toRow) && (col =? toCol))) && ((ownedBy mover turn) && ((not (ownedBy target turn)) && ((shape =? 1) && ((promotion =? 1) && (exposed =? 0))))))))
}

definition{
  name: needsPromotion,
  parameters: [mover : Nat, turn : Nat, toRow : Nat],
  result: Bool,
  body: ((isKind mover 1) && (lastRow turn toRow))
}

definition{
  name: promotionWith,
  parameters: [needs : Nat, choice : Nat],
  result: Bool,
  body: (((needs =? 1) && ((2 <=? choice) && (choice <=? 5))) || ((not (needs =? 1)) && (choice =? 0)))
}

definition{
  name: promotionCode,
  parameters: [board : (List Nat), turn : Nat, row : Nat, col : Nat, toRow : Nat, choice : Nat],
  result: Nat,
  body: (flag (promotionWith (flag (needsPromotion (pieceAt board (square row col)) turn toRow)) choice))
}

definition{
  name: placed,
  parameters: [mover : Nat, choice : Nat, turn : Nat],
  result: Nat,
  body: (if (choice =? 0) then mover else (pieceOf choice turn))
}

definition{
  name: basicMoved,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat, piece : Nat],
  result: (List Nat),
  body: (placeAt (placeAt board (square row col) 0) (square toRow toCol) piece)
}

definition{
  name: passantCleared,
  parameters: [board : (List Nat), after : (List Nat), mover : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: (List Nat),
  body: (if ((isKind mover 1) && ((not (col =? toCol)) && ((pieceAt board (square toRow toCol)) =? 0))) then (placeAt after (square row toCol) 0) else after)
}

definition{
  name: rookShifted,
  parameters: [after : (List Nat), mover : Nat, turn : Nat, row : Nat, col : Nat, toCol : Nat],
  result: (List Nat),
  body: (if ((isKind mover 6) && (apart col toCol 2)) then (if (toCol =? 6) then (placeAt (placeAt after (square row 7) 0) (square row 5) (pieceOf 4 turn)) else (placeAt (placeAt after (square row 0) 0) (square row 3) (pieceOf 4 turn))) else after)
}

definition{
  name: movedWith,
  parameters: [board : (List Nat), mover : Nat, turn : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: (List Nat),
  body: (rookShifted (passantCleared board (basicMoved board row col toRow toCol (placed mover choice turn)) mover row col toRow toCol) mover turn row col toCol)
}

definition{
  name: moved,
  parameters: [board : (List Nat), turn : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: (List Nat),
  body: (movedWith board (pieceAt board (square row col)) turn row col toRow toCol choice)
}

definition{
  name: shapeCode,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Nat,
  body: (flag (shapeFits game (pieceAt (project game board) (square row col)) row col toRow toCol))
}

definition{
  name: movable,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Bool,
  body: (legalWith row col toRow toCol (pieceAt (project game board) (square row col)) (pieceAt (project game board) (square toRow toCol)) (project game turn) (shapeCode game row col toRow toCol) (promotionCode (project game board) (project game turn) row col toRow choice) 0)
}

definition{
  name: exposedCode,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Nat,
  body: (if (movable game row col toRow toCol choice) then (flag (inCheckOn (moved (project game board) (project game turn) row col toRow toCol choice) (project game turn))) else 0)
}

definition{
  name: legal,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Bool,
  body: (legalWith row col toRow toCol (pieceAt (project game board) (square row col)) (pieceAt (project game board) (square toRow toCol)) (project game turn) (shapeCode game row col toRow toCol) (promotionCode (project game board) (project game turn) row col toRow choice) (exposedCode game row col toRow toCol choice))
}

definition{
  name: keeps,
  parameters: [right : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat, cornerRow : Nat, cornerCol : Nat],
  result: Nat,
  body: (if (((row =? cornerRow) && (col =? cornerCol)) || ((toRow =? cornerRow) && (toCol =? cornerCol))) then 0 else right)
}

definition{
  name: passantAfter,
  parameters: [mover : Nat, row : Nat, toRow : Nat, toCol : Nat],
  result: Nat,
  body: (if ((isKind mover 1) && (apart row toRow 2)) then (toCol + 1) else 0)
}

definition{
  name: advance,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Game,
  body: (record Game {board := (moved (project game board) (project game turn) row col toRow toCol choice), turn := (nextTurn (project game turn)), whiteShort := (keeps (keeps (project game whiteShort) row col toRow toCol 7 4) row col toRow toCol 7 7), whiteLong := (keeps (keeps (project game whiteLong) row col toRow toCol 7 4) row col toRow toCol 7 0), blackShort := (keeps (keeps (project game blackShort) row col toRow toCol 0 4) row col toRow toCol 0 7), blackLong := (keeps (keeps (project game blackLong) row col toRow toCol 0 4) row col toRow toCol 0 0), passant := (passantAfter (pieceAt (project game board) (square row col)) row toRow toCol)})
}

definition{
  name: captured,
  parameters: [board : (List Nat), row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Nat,
  body: (if ((pieceAt board (square toRow toCol)) =? 0) then (if ((isKind (pieceAt board (square row col)) 1) && (not (col =? toCol))) then (pieceAt board (square row toCol)) else 0) else (pieceAt board (square toRow toCol)))
}

definition{
  name: choiceFor,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat],
  result: Nat,
  body: (if (needsPromotion (pieceAt (project game board) (square row col)) (project game turn) toRow) then 5 else 0)
}

definition{
  name: near,
  parameters: [left : Nat, right : Nat, distance : Nat],
  result: Bool,
  body: ((left <=? (right + distance)) && (right <=? (left + distance)))
}

definition{
  name: aligned,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: ((row =? toRow) || (col =? toCol))
}

definition{
  name: slanted,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (((row + toCol) =? (toRow + col)) || ((row + col) =? (toRow + toCol)))
}

definition{
  name: reaches,
  parameters: [mover : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if (isKind mover 1) then ((near row toRow 2) && (near col toCol 1)) else (if (isKind mover 2) then (knightShape row col toRow toCol) else (if (isKind mover 3) then (slanted row col toRow toCol) else (if (isKind mover 4) then (aligned row col toRow toCol) else (if (isKind mover 5) then ((aligned row col toRow toCol) || (slanted row col toRow toCol)) else ((near row toRow 1) && (near col toCol 2)))))))
}

definition{
  name: tryMove,
  parameters: [game : Game, mover : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: (if (reaches mover row col toRow toCol) then (if (movable game row col toRow toCol (choiceFor game row col toRow)) then (legal game row col toRow toCol (choiceFor game row col toRow)) else false) else false)
}

definition{
  name: anyTo,
  parameters: [game : Game, mover : Nat, row : Nat, col : Nat, toRow : Nat, toCol : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => false
    | Nat.succ rest => (if (tryMove game mover row col toRow toCol) then true else (if (toCol =? 7) then (anyTo game mover row col (toRow + 1) 0 rest) else (anyTo game mover row col toRow (toCol + 1) rest)))),
  recursive_argument: fuel
}

definition{
  name: anyFrom,
  parameters: [game : Game, row : Nat, col : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => false
    | Nat.succ rest => (if (ownedBy (pieceAt (project game board) (square row col)) (project game turn)) then (if (anyTo game (pieceAt (project game board) (square row col)) row col 0 0 64) then true else (if (col =? 7) then (anyFrom game (row + 1) 0 rest) else (anyFrom game row (col + 1) rest))) else (if (col =? 7) then (anyFrom game (row + 1) 0 rest) else (anyFrom game row (col + 1) rest)))),
  recursive_argument: fuel
}

definition{
  name: statusOf,
  parameters: [threat : Nat, mobile : Nat],
  result: Nat,
  body: (if (mobile =? 0) then (if (threat =? 1) then (statusMate) else (statusStalemate)) else (if (threat =? 1) then (statusCheck) else (statusPlay)))
}

definition{
  name: statusOfGame,
  parameters: [game : Game],
  result: Nat,
  body: (statusOf (flag (inCheckOn (project game board) (project game turn))) (flag (anyFrom game 0 0 64)))
}

definition{
  name: glyph,
  parameters: [piece : Nat],
  result: Bytes,
  body: (if (piece =? 1) then (prim utf8_encode "P" : Bytes) else (if (piece =? 2) then (prim utf8_encode "N" : Bytes) else (if (piece =? 3) then (prim utf8_encode "B" : Bytes) else (if (piece =? 4) then (prim utf8_encode "R" : Bytes) else (if (piece =? 5) then (prim utf8_encode "Q" : Bytes) else (if (piece =? 6) then (prim utf8_encode "K" : Bytes) else (if (piece =? 7) then (prim utf8_encode "p" : Bytes) else (if (piece =? 8) then (prim utf8_encode "n" : Bytes) else (if (piece =? 9) then (prim utf8_encode "b" : Bytes) else (if (piece =? 10) then (prim utf8_encode "r" : Bytes) else (if (piece =? 11) then (prim utf8_encode "q" : Bytes) else (if (piece =? 12) then (prim utf8_encode "k" : Bytes) else (prim utf8_encode "." : Bytes)))))))))))))
}

definition{
  name: fileText,
  parameters: [col : Nat],
  result: Bytes,
  body: (if (col =? 0) then (prim utf8_encode "a" : Bytes) else (if (col =? 1) then (prim utf8_encode "b" : Bytes) else (if (col =? 2) then (prim utf8_encode "c" : Bytes) else (if (col =? 3) then (prim utf8_encode "d" : Bytes) else (if (col =? 4) then (prim utf8_encode "e" : Bytes) else (if (col =? 5) then (prim utf8_encode "f" : Bytes) else (if (col =? 6) then (prim utf8_encode "g" : Bytes) else (prim utf8_encode "h" : Bytes))))))))
}

definition{
  name: rankText,
  parameters: [row : Nat],
  result: Bytes,
  body: (if (row =? 0) then (prim utf8_encode "8" : Bytes) else (if (row =? 1) then (prim utf8_encode "7" : Bytes) else (if (row =? 2) then (prim utf8_encode "6" : Bytes) else (if (row =? 3) then (prim utf8_encode "5" : Bytes) else (if (row =? 4) then (prim utf8_encode "4" : Bytes) else (if (row =? 5) then (prim utf8_encode "3" : Bytes) else (if (row =? 6) then (prim utf8_encode "2" : Bytes) else (prim utf8_encode "1" : Bytes))))))))
}

definition{
  name: renderCells,
  parameters: [board : (List Nat), row : Nat, col : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (prim append (glyph (pieceAt board (square row col))) (renderCells board row (col + 1) rest) : Bytes)),
  recursive_argument: fuel
}

definition{
  name: renderRows,
  parameters: [board : (List Nat), row : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (prim append (renderCells board row 0 8) (if (row =? 7) then 0x else (prim append (prim utf8_encode "/" : Bytes) (renderRows board (row + 1) rest) : Bytes)) : Bytes)),
  recursive_argument: fuel
}

definition{
  name: rightText,
  parameters: [right : Nat, letter : Bytes],
  result: Bytes,
  body: (if (right =? 1) then letter else (prim utf8_encode "-" : Bytes))
}

definition{
  name: passantText,
  parameters: [passant : Nat],
  result: Bytes,
  body: (if (passant =? 0) then (prim utf8_encode "-" : Bytes) else (fileText (decrement passant)))
}

definition{
  name: render,
  parameters: [game : Game],
  result: Bytes,
  body: (prim append (renderRows (project game board) 0 8) (prim append (if ((project game turn) =? 0) then (prim utf8_encode " w " : Bytes) else (prim utf8_encode " b " : Bytes)) (prim append (rightText (project game whiteShort) (prim utf8_encode "K" : Bytes)) (prim append (rightText (project game whiteLong) (prim utf8_encode "Q" : Bytes)) (prim append (rightText (project game blackShort) (prim utf8_encode "k" : Bytes)) (prim append (rightText (project game blackLong) (prim utf8_encode "q" : Bytes)) (prim append (prim utf8_encode " " : Bytes) (passantText (project game passant)) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: statusText,
  parameters: [status : Nat],
  result: Bytes,
  body: (if (status =? 0) then (prim utf8_encode "play" : Bytes) else (if (status =? 1) then (prim utf8_encode "check" : Bytes) else (if (status =? 2) then (prim utf8_encode "mate" : Bytes) else (prim utf8_encode "stalemate" : Bytes))))
}

definition{
  name: answerOk,
  parameters: [game : Game, status : Nat, piece : Nat],
  result: Bytes,
  body: (prim append (render game) (prim append (prim utf8_encode " " : Bytes) (prim append (statusText status) (prim append (prim utf8_encode " " : Bytes) (glyph piece) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: answerAfter,
  parameters: [next : Game, piece : Nat],
  result: Bytes,
  body: (answerOk next (statusOfGame next) piece)
}

definition{
  name: listed,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Bool,
  body: (legal game row col toRow toCol choice)
}

definition{
  name: squareText,
  parameters: [row : Nat, col : Nat],
  result: Bytes,
  body: (prim append (fileText col) (rankText row) : Bytes)
}

definition{
  name: choiceText,
  parameters: [choice : Nat],
  result: Bytes,
  body: (if (choice =? 5) then (prim utf8_encode "q" : Bytes) else (if (choice =? 4) then (prim utf8_encode "r" : Bytes) else (if (choice =? 3) then (prim utf8_encode "b" : Bytes) else (if (choice =? 2) then (prim utf8_encode "n" : Bytes) else 0x))))
}

definition{
  name: offer,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Bytes,
  body: (if (listed game row col toRow toCol choice) then (prim append (prim utf8_encode " " : Bytes) (prim append (squareText row col) (prim append (squareText toRow toCol) (choiceText choice) : Bytes) : Bytes) : Bytes) else 0x)
}

definition{
  name: offersAt,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bytes,
  body: (if (needsPromotion (pieceAt (project game board) (square row col)) (project game turn) toRow) then (prim append (offer game row col toRow toCol 5) (prim append (offer game row col toRow toCol 4) (prim append (offer game row col toRow toCol 3) (offer game row col toRow toCol 2) : Bytes) : Bytes) : Bytes) else (offer game row col toRow toCol 0))
}

definition{
  name: offers,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (prim append (offersAt game row col toRow toCol) (if (toCol =? 7) then (offers game row col (toRow + 1) 0 rest) else (offers game row col toRow (toCol + 1) rest)) : Bytes)),
  recursive_argument: fuel
}

definition{
  name: listAnswer,
  parameters: [game : Game, row : Nat, col : Nat],
  result: Bytes,
  body: (prim append (prim utf8_encode "moves" : Bytes) (offers game row col 0 0 64) : Bytes)
}

definition{
  name: play,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  result: Bytes,
  body: (if (legal game row col toRow toCol choice) then (answerAfter (advance game row col toRow toCol choice) (captured (project game board) row col toRow toCol)) else (if (movable game row col toRow toCol choice) then (prim utf8_encode "leaves king in check" : Bytes) else (prim utf8_encode "illegal move" : Bytes)))
}

definition{
  name: startBoard,
  parameters: [],
  result: (List Nat),
  body: (cons 10 (cons 8 (cons 9 (cons 11 (cons 12 (cons 9 (cons 8 (cons 10 (cons 7 (cons 7 (cons 7 (cons 7 (cons 7 (cons 7 (cons 7 (cons 7 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 0 (cons 1 (cons 1 (cons 1 (cons 1 (cons 1 (cons 1 (cons 1 (cons 1 (cons 4 (cons 2 (cons 3 (cons 5 (cons 6 (cons 3 (cons 2 (cons 4 (nil Nat)))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))
}

definition{
  name: startGame,
  parameters: [],
  result: Game,
  body: (record Game {board := (startBoard), turn := (white), whiteShort := 1, whiteLong := 1, blackShort := 1, blackLong := 1, passant := 0})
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
  name: decodePiece,
  parameters: [byte : Nat],
  result: Nat,
  body: (if (byte =? 80) then 1 else (if (byte =? 78) then 2 else (if (byte =? 66) then 3 else (if (byte =? 82) then 4 else (if (byte =? 81) then 5 else (if (byte =? 75) then 6 else (if (byte =? 112) then 7 else (if (byte =? 110) then 8 else (if (byte =? 98) then 9 else (if (byte =? 114) then 10 else (if (byte =? 113) then 11 else (if (byte =? 107) then 12 else 0))))))))))))
}

definition{
  name: validCell,
  parameters: [byte : Nat],
  result: Bool,
  body: ((byte =? 46) || (1 <=? (decodePiece byte)))
}

definition{
  name: validBoard,
  parameters: [value : Bytes, offset : Nat, col : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => true
    | Nat.succ rest => (if (validCell (byteOr value offset)) then (if (col =? 7) then (if (offset =? 70) then true else (if ((byteOr value (offset + 1)) =? 47) then (validBoard value (offset + 2) 0 rest) else false)) else (validBoard value (offset + 1) (col + 1) rest)) else false)),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: parseBoard,
  parameters: [value : Bytes, offset : Nat, col : Nat, fuel : Nat],
  result: (List Nat),
  body: (match fuel
    | Nat.zero => (nil Nat)
    | Nat.succ rest => (cons (decodePiece (byteOr value offset)) (if (col =? 7) then (parseBoard value (offset + 2) 0 rest) else (parseBoard value (offset + 1) (col + 1) rest)))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: isFile,
  parameters: [byte : Nat],
  result: Bool,
  body: ((97 <=? byte) && (byte <=? 104))
}

definition{
  name: isRank,
  parameters: [byte : Nat],
  result: Bool,
  body: ((49 <=? byte) && (byte <=? 56))
}

definition{
  name: rightOf,
  parameters: [byte : Nat, letter : Nat],
  result: Nat,
  body: (if (byte =? letter) then 1 else 0)
}

definition{
  name: validRight,
  parameters: [byte : Nat, letter : Nat],
  result: Bool,
  body: ((byte =? letter) || (byte =? 45))
}

definition{
  name: validState,
  parameters: [value : Bytes],
  result: Bool,
  body: ((validBoard value 0 0 64) && (((byteOr value 71) =? 32) && ((((byteOr value 72) =? 119) || ((byteOr value 72) =? 98)) && (((byteOr value 73) =? 32) && ((validRight (byteOr value 74) 75) && ((validRight (byteOr value 75) 81) && ((validRight (byteOr value 76) 107) && ((validRight (byteOr value 77) 113) && (((byteOr value 78) =? 32) && (((byteOr value 79) =? 45) || (isFile (byteOr value 79)))))))))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: parseGame,
  parameters: [value : Bytes],
  result: Game,
  body: (record Game {board := (parseBoard value 0 0 64), turn := (if ((byteOr value 72) =? 98) then 1 else 0), whiteShort := (rightOf (byteOr value 74) 75), whiteLong := (rightOf (byteOr value 75) 81), blackShort := (rightOf (byteOr value 76) 107), blackLong := (rightOf (byteOr value 77) 113), passant := (if (isFile (byteOr value 79)) then ((subtract (byteOr value 79) 97) + 1) else 0)}),
  axioms: [Quot.sound, propext]
}

definition{
  name: colOfByte,
  parameters: [byte : Nat],
  result: Nat,
  body: (subtract byte 97)
}

definition{
  name: rowOfByte,
  parameters: [byte : Nat],
  result: Nat,
  body: (subtract 56 byte)
}

definition{
  name: squareOk,
  parameters: [value : Bytes, offset : Nat],
  result: Bool,
  body: ((isFile (byteOr value offset)) && (isRank (byteOr value (offset + 1)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: choiceOf,
  parameters: [byte : Nat],
  result: Nat,
  body: (if (byte =? 113) then 5 else (if (byte =? 114) then 4 else (if (byte =? 98) then 3 else (if (byte =? 110) then 2 else 0))))
}

definition{
  name: isNew,
  parameters: [value : Bytes],
  result: Bool,
  body: (((Foundation.Bytes::byteLength value) =? 3) && (((byteOr value 0) =? 110) && (((byteOr value 1) =? 101) && ((byteOr value 2) =? 119)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: listRequest,
  parameters: [value : Bytes],
  result: Bool,
  body: (((Foundation.Bytes::byteLength value) =? 83) && (((byteOr value 80) =? 32) && (squareOk value 81))),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveRequest,
  parameters: [value : Bytes],
  result: Bool,
  body: ((((Foundation.Bytes::byteLength value) =? 85) || (((Foundation.Bytes::byteLength value) =? 86) && (1 <=? (choiceOf (byteOr value 85))))) && (((byteOr value 80) =? 32) && ((squareOk value 81) && (squareOk value 83)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: moveAnswer,
  parameters: [game : Game, value : Bytes],
  result: Bytes,
  body: (play game (rowOfByte (byteOr value 82)) (colOfByte (byteOr value 81)) (rowOfByte (byteOr value 84)) (colOfByte (byteOr value 83)) (choiceOf (byteOr value 85))),
  axioms: [Quot.sound, propext]
}

definition{
  name: accepts,
  parameters: [length : Nat],
  result: Bool,
  body: (length <=? 1024)
}

definition{
  name: route,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (isNew value) then (answerOk (startGame) (statusPlay) 0) else (if (validState value) then (if (listRequest value) then (listAnswer (parseGame value) (rowOfByte (byteOr value 82)) (colOfByte (byteOr value 81))) else (if (moveRequest value) then (moveAnswer (parseGame value) value) else (prim utf8_encode "invalid request" : Bytes))) else (prim utf8_encode "invalid request" : Bytes))),
  axioms: [Quot.sound, propext]
}

definition{
  name: dispatch,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (accepts (Foundation.Bytes::byteLength value)) then (route value) else (prim utf8_encode "invalid request" : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksBoard,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: (((7 <? row) || ((7 <? col) || ((7 <? toRow) || (7 <? toCol)))) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: stays_on_board,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksBoard row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksBoard, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksStandStill,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: (((row =? toRow) && (col =? toCol)) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: never_stands_still,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksStandStill row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksStandStill, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTurnOrder,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((not (ownedBy mover turn)) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: moves_only_own_piece,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksTurnOrder row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksTurnOrder, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOwnCapture,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((ownedBy target turn) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: never_captures_own_piece,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksOwnCapture row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksOwnCapture, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPieceRule,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((not (shape =? 1)) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: obeys_piece_rule,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksPieceRule row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksPieceRule, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPromotion,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((not (promotion =? 1)) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: promotes_when_required,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksPromotion row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksPromotion, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksExposure,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  result: Bool,
  body: ((not (exposed =? 0)) && (legalWith row col toRow toCol mover target turn shape promotion exposed))
}

theorem{
  name: never_exposes_king,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat, mover : Nat, target : Nat, turn : Nat, shape : Nat, promotion : Nat, exposed : Nat],
  statement: ((breaksExposure row col toRow toCol mover target turn shape promotion exposed) = false),
  proof: linear_arithmetic{
    definitions: [breaksExposure, legalWith, onBoard, ownedBy]
  },
  axioms: [Quot.sound, propext]
}

theorem{
  name: legal_applies_every_rule,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  statement: ((legal game row col toRow toCol choice) = (legalWith row col toRow toCol (pieceAt (project game board) (square row col)) (pieceAt (project game board) (square toRow toCol)) (project game turn) (shapeCode game row col toRow toCol) (promotionCode (project game board) (project game turn) row col toRow choice) (exposedCode game row col toRow toCol choice))),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: listed_moves_are_legal,
  parameters: [game : Game, row : Nat, col : Nat, toRow : Nat, toCol : Nat, choice : Nat],
  statement: ((listed game row col toRow toCol choice) = (legal game row col toRow toCol choice)),
  proof: reflexivity{},
  axioms: [Quot.sound, propext]
}

theorem{
  name: turn_passes,
  parameters: [],
  statement: (((nextTurn (white)) = (black)) /\ ((nextTurn (black)) = (white))),
  proof: decide{},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksKingReach,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  result: Bool,
  body: ((kingShape row col toRow toCol) && (((row + 1) <? toRow) || (((col + 1) <? toCol) || (((toRow + 1) <? row) || ((toCol + 1) <? col)))))
}

theorem{
  name: king_moves_one_square,
  parameters: [row : Nat, col : Nat, toRow : Nat, toCol : Nat],
  statement: ((breaksKingReach row col toRow toCol) = false),
  proof: linear_arithmetic{
    definitions: [apart, breaksKingReach, kingShape]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCastleRight,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((not (right =? 1)) && (castleWith right rook clear threatened passage))
}

theorem{
  name: castles_only_with_right,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  statement: ((breaksCastleRight right rook clear threatened passage) = false),
  proof: linear_arithmetic{
    definitions: [breaksCastleRight, castleWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCastleRook,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((not (rook =? 1)) && (castleWith right rook clear threatened passage))
}

theorem{
  name: castles_only_with_rook,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  statement: ((breaksCastleRook right rook clear threatened passage) = false),
  proof: linear_arithmetic{
    definitions: [breaksCastleRook, castleWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCastleClear,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((not (clear =? 1)) && (castleWith right rook clear threatened passage))
}

theorem{
  name: castles_only_across_empty_squares,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  statement: ((breaksCastleClear right rook clear threatened passage) = false),
  proof: linear_arithmetic{
    definitions: [breaksCastleClear, castleWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCastleCheck,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((not (threatened =? 0)) && (castleWith right rook clear threatened passage))
}

theorem{
  name: never_castles_out_of_check,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  statement: ((breaksCastleCheck right rook clear threatened passage) = false),
  proof: linear_arithmetic{
    definitions: [breaksCastleCheck, castleWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCastlePassage,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  result: Bool,
  body: ((not (passage =? 0)) && (castleWith right rook clear threatened passage))
}

theorem{
  name: never_castles_through_attack,
  parameters: [right : Nat, rook : Nat, clear : Nat, threatened : Nat, passage : Nat],
  statement: ((breaksCastlePassage right rook clear threatened passage) = false),
  proof: linear_arithmetic{
    definitions: [breaksCastlePassage, castleWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPassantFile,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  result: Bool,
  body: ((not (passant =? (toCol + 1))) && (enPassantWith passant toCol toRow landing sideways ahead victim enemyPawn))
}

theorem{
  name: en_passant_only_on_named_file,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  statement: ((breaksPassantFile passant toCol toRow landing sideways ahead victim enemyPawn) = false),
  proof: linear_arithmetic{
    definitions: [breaksPassantFile, enPassantWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPassantRank,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  result: Bool,
  body: ((not (toRow =? landing)) && (enPassantWith passant toCol toRow landing sideways ahead victim enemyPawn))
}

theorem{
  name: en_passant_only_to_landing_rank,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  statement: ((breaksPassantRank passant toCol toRow landing sideways ahead victim enemyPawn) = false),
  proof: linear_arithmetic{
    definitions: [breaksPassantRank, enPassantWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPassantVictim,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  result: Bool,
  body: ((not (victim =? enemyPawn)) && (enPassantWith passant toCol toRow landing sideways ahead victim enemyPawn))
}

theorem{
  name: en_passant_takes_only_enemy_pawn,
  parameters: [passant : Nat, toCol : Nat, toRow : Nat, landing : Nat, sideways : Nat, ahead : Nat, victim : Nat, enemyPawn : Nat],
  statement: ((breaksPassantVictim passant toCol toRow landing sideways ahead victim enemyPawn) = false),
  proof: linear_arithmetic{
    definitions: [breaksPassantVictim, enPassantWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPromotionChoice,
  parameters: [needs : Nat, choice : Nat],
  result: Bool,
  body: (((needs =? 1) && ((choice <? 2) || (5 <? choice))) && (promotionWith needs choice))
}

theorem{
  name: promotes_to_four_pieces,
  parameters: [needs : Nat, choice : Nat],
  statement: ((breaksPromotionChoice needs choice) = false),
  proof: linear_arithmetic{
    definitions: [breaksPromotionChoice, promotionWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPromotionNeed,
  parameters: [needs : Nat, choice : Nat],
  result: Bool,
  body: (((not (needs =? 1)) && (not (choice =? 0))) && (promotionWith needs choice))
}

theorem{
  name: promotes_only_on_last_rank,
  parameters: [needs : Nat, choice : Nat],
  statement: ((breaksPromotionNeed needs choice) = false),
  proof: linear_arithmetic{
    definitions: [breaksPromotionNeed, promotionWith]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksPromotedSide,
  parameters: [choice : Nat, turn : Nat],
  result: Bool,
  body: (((2 <=? choice) && (choice <=? 5)) && (not (ownedBy (pieceOf choice turn) turn)))
}

theorem{
  name: promoted_piece_is_own,
  parameters: [choice : Nat, turn : Nat],
  statement: ((breaksPromotedSide choice turn) = false),
  proof: linear_arithmetic{
    definitions: [breaksPromotedSide, ownedBy, pieceOf]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksMate,
  parameters: [threat : Nat, mobile : Nat],
  result: Bool,
  body: (((statusOf threat mobile) =? (statusMate)) && (not ((threat =? 1) && (mobile =? 0))))
}

theorem{
  name: mate_only_in_check_without_moves,
  parameters: [threat : Nat, mobile : Nat],
  statement: ((breaksMate threat mobile) = false),
  proof: linear_arithmetic{
    definitions: [breaksMate, statusCheck, statusMate, statusOf, statusPlay, statusStalemate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksStalemate,
  parameters: [threat : Nat, mobile : Nat],
  result: Bool,
  body: (((statusOf threat mobile) =? (statusStalemate)) && (not ((not (threat =? 1)) && (mobile =? 0))))
}

theorem{
  name: stalemate_only_without_check_or_moves,
  parameters: [threat : Nat, mobile : Nat],
  statement: ((breaksStalemate threat mobile) = false),
  proof: linear_arithmetic{
    definitions: [breaksStalemate, statusCheck, statusMate, statusOf, statusPlay, statusStalemate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCheck,
  parameters: [threat : Nat, mobile : Nat],
  result: Bool,
  body: ((threat =? 1) && ((statusOf threat mobile) =? (statusPlay)))
}

theorem{
  name: check_is_always_reported,
  parameters: [threat : Nat, mobile : Nat],
  statement: ((breaksCheck threat mobile) = false),
  proof: linear_arithmetic{
    definitions: [breaksCheck, statusCheck, statusMate, statusOf, statusPlay, statusStalemate]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAcceptance,
  parameters: [length : Nat],
  result: Bool,
  body: ((1024 <? length) && (accepts length))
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
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Chess", cargoName := "prism-chess", cargoVersion := "0.2.0", cargoDescription := "Plays chess by the full rules: check, mate, stalemate, castling, en passant and promotion. The page holds the position and the model answers every move.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "new" : Bytes), response := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2e4" : Bytes), response := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../....P.../......../PPPP.PPP/RNBQKBNR b KQkq e play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - g1f3" : Bytes), response := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../.....N../PPPPPPPP/RNBQKB.R b KQkq - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2" : Bytes), response := (prim utf8_encode "moves e2e4 e2e3" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - g1" : Bytes), response := (prim utf8_encode "moves g1f3 g1h3" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e7" : Bytes), response := (prim utf8_encode "moves" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2e5" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e7e5" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e1g1" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - a1a3" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....r..k/......../......../......../......../......../....B.../....K... w ---- - e2d3" : Bytes), response := (prim utf8_encode "leaves king in check" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....r..k/......../......../......../......../......../....B.../....K... w ---- - e1d1" : Bytes), response := (prim utf8_encode "....r..k/......../......../......../......../......../....B.../...K.... b ---- - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R...K..R w KQkq - e1" : Bytes), response := (prim utf8_encode "moves e1c1 e1d1 e1f1 e1g1" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R...K..R w KQkq - e1g1" : Bytes), response := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R....RK. b --kq - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R...K..R w KQkq - e1c1" : Bytes), response := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/..KR...R b --kq - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R...K..R w KQkq - h1g1" : Bytes), response := (prim utf8_encode "r...k..r/pppppppp/......../......../......../......../PPPPPPPP/R...K.R. b -Qkq - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....kr../......../......../......../......../......../PPPPP.PP/R...K..R w KQ-- - e1g1" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....kr../......../......../......../......../......../PPPPP.PP/R...K..R w KQ-- - e1c1" : Bytes), response := (prim utf8_encode "....kr../......../......../......../......../......../PPPPP.PP/..KR...R b ---- - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "k...r.../......../......../......../......../......../PPPP.PPP/R...K..R w KQ-- - e1g1" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....k.../......../......../...pP.../......../......../......../....K... w ---- d e5" : Bytes), response := (prim utf8_encode "moves e5d6 e5e6" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....k.../......../......../...pP.../......../......../......../....K... w ---- d e5d6" : Bytes), response := (prim utf8_encode "....k.../......../...P..../......../......../......../......../....K... b ---- - play p" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....k.../......../......../...pP.../......../......../......../....K... w ---- - e5d6" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/P......./......../......../......../......../......../....K... w ---- - a7" : Bytes), response := (prim utf8_encode "moves a7a8q a7a8r a7a8b a7a8n" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/P......./......../......../......../......../......../....K... w ---- - a7a8q" : Bytes), response := (prim utf8_encode "Q......k/......../......../......../......../......../......../....K... b ---- - check ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/P......./......../......../......../......../......../....K... w ---- - a7a8n" : Bytes), response := (prim utf8_encode "N......k/......../......../......../......../......../......../....K... b ---- - play ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/P......./......../......../......../......../......../....K... w ---- - a7a8" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/P......./......../......../......../......../......../....K... w ---- - e1e2q" : Bytes), response := (prim utf8_encode "illegal move" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppp.ppp/......../....p.../......P./.....P../PPPPP..P/RNBQKBNR b KQkq g d8h4" : Bytes), response := (prim utf8_encode "rnb.kbnr/pppp.ppp/......../....p.../......Pq/.....P../PPPPP..P/RNBQKBNR w KQkq - mate ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "r.bqkb.r/pppp.ppp/..n..n../....p..Q/..B.P.../......../PPPP.PPP/RNB.K.NR w KQkq - h5f7" : Bytes), response := (prim utf8_encode "r.bqkb.r/pppp.Qpp/..n..n../....p.../..B.P.../......../PPPP.PPP/RNB.K.NR b KQkq - mate p" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "......k./.....ppp/......../......../......../......../......../R...K... w ---- - a1a8" : Bytes), response := (prim utf8_encode "R.....k./.....ppp/......../......../......../......../......../....K... b ---- - mate ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "....r..k/......../......../......../......../......../....B.../....K... w ---- - e2" : Bytes), response := (prim utf8_encode "moves" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode ".......k/.....K../......../......Q./......../......../......../........ w ---- - g5g6" : Bytes), response := (prim utf8_encode ".......k/.....K../......Q./......../......../......../......../........ b ---- - stalemate ." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "hello" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2e9" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2e4x" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq - e2e" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR x KQkq - e2e4" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNZ w KQkq - e2e4" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6532653478787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878, response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector))))))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (1024 : UInt32), responseMaximum := (256 : UInt32), guestAllocationMaximum := (4096 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Chess", heading := "Chess", inputLabel := "A position and a move, like new or <position> e2e4", submitLabel := "Play", outputLabel := "The next position and its status, or the refusal", inputError := "Invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{
  "schema": "prism/theme/1",
  "name": "Deep Space",
  "modes": [
    "dark"
  ],
  "dark": {
    "background": "#050a17",
    "foreground": "#e4eeff",
    "card": "#0b1428",
    "card-foreground": "#e4eeff",
    "popover": "#0d182f",
    "popover-foreground": "#e4eeff",
    "primary": "#3ddcff",
    "primary-foreground": "#03111d",
    "secondary": "#121f3a",
    "secondary-foreground": "#dbe7ff",
    "muted": "#101b33",
    "muted-foreground": "#94a8c9",
    "accent": "#15264a",
    "accent-foreground": "#e4eeff",
    "brand": "#3ddcff",
    "brand-foreground": "#03111d",
    "destructive": "#ff6b7d",
    "destructive-foreground": "#1d0207",
    "success": "#4fe0a5",
    "success-foreground": "#03150d",
    "warning": "#ffb547",
    "warning-foreground": "#1d1200",
    "info": "#7cc8ff",
    "link": "#3ddcff",
    "link-hover": "#8fecff",
    "muted-foreground-subtle": "#6f83a6",
    "border": "#1f2d4d",
    "input": "#2a3b61",
    "ring": "#3ddcff",
    "chart-1": "#3ddcff",
    "chart-2": "#ffb547",
    "chart-3": "#9d8cff",
    "chart-4": "#4fe0a5",
    "chart-5": "#5d6f92",
    "sidebar": "#081123",
    "sidebar-foreground": "#e4eeff",
    "sidebar-primary": "#3ddcff",
    "sidebar-primary-foreground": "#03111d",
    "sidebar-accent": "#15264a",
    "sidebar-accent-foreground": "#e4eeff",
    "sidebar-border": "#1f2d4d",
    "sidebar-ring": "#3ddcff",
    "destructive-subtle": "#2a0f1a",
    "destructive-border": "#6e2638",
    "warning-subtle": "#2a1d08",
    "warning-border": "#6e4c17",
    "success-subtle": "#0a2a20",
    "success-border": "#1d5e45",
    "info-subtle": "#0d2340",
    "info-border": "#21497a",
    "primary-hover": "#7be8ff",
    "accent-pressed": "#1b2f5a",
    "border-solid": "#1f2d4d",
    "border-strong": "#2e4371",
    "scrim": "#01030acc",
    "shadow": "#0000008c"
  },
  "radius": {
    "sm": "0.25rem",
    "md": "0.375rem",
    "lg": "0.5rem",
    "xl": "0.75rem"
  },
  "font": {
    "display": "Orbitron, Bahnschrift, Eurostile, 'DIN Alternate', 'Segoe UI', sans-serif",
    "mono": "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace"
  }
}
```

## app/view/app.js

```js
// The chess page. It holds no rule: it keeps the position the model last answered, sends it back with a square or a
// move, and draws the answer. The model (app/src/App.lex.tex) decides every legal move, check, mate, castling,
// en passant and promotion. prism.js gives globalThis.prism and prism-ui.js gives globalThis.ui; no file imports another.
//
// The protocol, all plain text:
//   new                      -> <position> play .
//   <position> e2            -> moves e2e4 e2e3          (the legal moves from a square; e7e8q e7e8r ... for a promotion)
//   <position> e2e4 | e7e8q  -> <position> <status> <taken>   or   illegal move | leaves king in check | invalid request
// A position is the board rank 8 first, the side to move, the castling rights and the en passant file:
//   rnbqkbnr/pppppppp/......../......../......../......../PPPPPPPP/RNBQKBNR w KQkq -
const { invoke } = globalThis.prism;
// ui.toast is called by that name: the build ships the toast part only when the page's text says ui.toast(.
const ui = globalThis.ui;
const { h } = ui;

const $ = (id) => document.getElementById(id);
const boardEl = $('board');
const FILES = 'abcdefgh';
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
// Filled glyphs for both sides, drawn as text (U+FE0E) so no platform turns a pawn into an emoji.
const GLYPH = { p: '\u265F', n: '\u265E', b: '\u265D', r: '\u265C', q: '\u265B', k: '\u265A' };
const glyph = (letter) => `${GLYPH[letter.toLowerCase()]}\uFE0E`;
const sideOf = (letter) => (letter === letter.toUpperCase() ? 'white' : 'black');
const STATUS = {
  play: { badge: 'In play', variant: 'secondary' },
  check: { badge: 'Check', variant: 'destructive' },
  mate: { badge: 'Checkmate', variant: 'destructive' },
  stalemate: { badge: 'Stalemate', variant: 'outline' },
};
const REFUSALS = {
  'illegal move': ['The model refused the move', 'That piece cannot move there under the rules of chess.'],
  'leaves king in check': ['Your king would be in check', 'That move would leave your own king attacked, so the model refused it.'],
  'invalid request': ['The model could not read the request', 'The page sent something that is not a position and a move.'],
};

// What the page holds: the model's last answer and everything drawn from the answers before it.
let game = null; // { position, status, last: [from, to] | null, moves: [text], taken: { white: [], black: [] } }
const history = []; // earlier games, for undo
let selected = null; // a square, like 'e2'
let offers = []; // the moves the model listed for the selected square, like ['e2e4', 'e2e3']
let busy = false;

const squareName = (row, col) => `${FILES[col]}${8 - row}`;
const boardOf = (position) => position.split(' ')[0].split('/').map((row) => [...row]);
const turnOf = (position) => (position.split(' ')[1] === 'w' ? 'white' : 'black');
const pieceOn = (position, square) => boardOf(position)[8 - Number(square[1])][FILES.indexOf(square[0])];

// ---- Drawing

const cells = [];
for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    const name = squareName(row, col);
    const cell = h('button', { slot: 'board-cell', type: 'button', 'data-square': name, 'aria-label': `${name}, empty` });
    cell.addEventListener('click', () => choose(name));
    cells.push(cell);
  }
}
boardEl.append(...cells);
boardEl.addEventListener('keydown', (event) => { if (event.key === 'Escape') { letGo(); draw(); } });

function draw() {
  const board = boardOf(game.position);
  const turn = turnOf(game.position);
  const targets = new Set(offers.map((m) => m.slice(2, 4)));
  const danger = game.status === 'check' || game.status === 'mate' ? (turn === 'white' ? 'K' : 'k') : null;
  cells.forEach((cell, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    const name = squareName(row, col);
    const letter = board[row][col];
    const words = [name];
    cell.replaceChildren();
    if (letter !== '.') {
      cell.dataset.piece = sideOf(letter);
      cell.append(glyph(letter));
      words.push(`${sideOf(letter)} ${NAMES[letter.toLowerCase()]}`);
    } else {
      delete cell.dataset.piece;
      words.push('empty');
    }
    cell.toggleAttribute('data-selected', name === selected);
    cell.toggleAttribute('data-target', targets.has(name));
    cell.toggleAttribute('data-last', Boolean(game.last && game.last.includes(name)));
    cell.toggleAttribute('data-danger', letter === danger);
    if (name === selected) words.push('selected');
    if (targets.has(name)) words.push('a legal move');
    if (letter === danger) words.push(game.status === 'mate' ? 'checkmated' : 'in check');
    cell.setAttribute('aria-label', words.join(', '));
  });

  const status = STATUS[game.status];
  const badge = $('status-badge');
  badge.textContent = status.badge;
  badge.dataset.variant = status.variant;
  const over = game.status === 'mate' || game.status === 'stalemate';
  const side = turn === 'white' ? 'White' : 'Black';
  const other = turn === 'white' ? 'Black' : 'White';
  $('status-line').textContent = over ? (game.status === 'mate' ? `${other} wins` : 'Draw') : `${side} to move${game.status === 'check' ? ', in check' : ''}`;
  $('hint').textContent = over ? 'The game is over. Start a new one, or take back a move.' : selected ? `${selected} is chosen: pick a marked square, or another piece.` : 'Choose a piece to see where it can go.';
  $('eyebrow').textContent = over ? `Game over after ${game.moves.length} moves` : `Move ${Math.floor(game.moves.length / 2) + 1}`;
  $('outcome').hidden = !over;
  alerts();
  if (over) {
    $('outcome-title').textContent = game.status === 'mate' ? `Checkmate. ${other} wins.` : 'Stalemate. The game is drawn.';
    $('outcome-text').textContent = game.status === 'mate' ? `${side}'s king is in check and has no legal move.` : `${side} is not in check and has no legal move.`;
  }
  for (const who of ['white', 'black']) {
    const mark = $(`${who}-turn`);
    mark.hidden = over || turn !== who;
    mark.textContent = game.status === 'check' ? 'In check' : 'To move';
    mark.dataset.tone = game.status === 'check' ? 'destructive' : 'success';
  }
  for (const who of ['white', 'black']) {
    const taken = game.taken[who];
    $(`${who}-taken`).textContent = taken.map(glyph).join('');
    $(`${who}-taken-text`).textContent = taken.length ? `Took ${taken.length}: ${taken.map((l) => NAMES[l.toLowerCase()]).join(', ')}` : 'Nothing taken';
  }

  const rows = [];
  for (let i = 0; i < game.moves.length; i += 2) {
    rows.push(h('tr', null, h('td', { class: 'text-muted-foreground' }, String(i / 2 + 1)), h('td', null, game.moves[i]), h('td', null, game.moves[i + 1] ?? '')));
  }
  $('moves').replaceChildren(...rows);
  $('moves-empty').hidden = game.moves.length > 0;
  $('moves-scroll').hidden = game.moves.length === 0;
  $('moves-count').textContent = game.moves.length ? `${game.moves.length} ${game.moves.length === 1 ? 'move' : 'moves'}, long algebraic` : 'None yet';
  $('undo').disabled = history.length === 0 || busy;
}

function showRefusal(answer) {
  const [title, text] = REFUSALS[answer] ?? ['The model answered something unexpected', answer];
  $('refusal-title').textContent = title;
  $('refusal-text').textContent = text;
  $('refusal').hidden = false;
  alerts();
  ui.toast(title, { variant: 'destructive' });
}

function alerts() { $('status-alerts').hidden = $('refusal').hidden && $('outcome').hidden; }

function hideRefusal() { $('refusal').hidden = true; alerts(); }

function failed(error) {
  $('refusal-title').textContent = 'The model could not answer';
  $('refusal-text').textContent = String(error && error.message ? error.message : error);
  $('refusal').hidden = false;
  alerts();
}

// ---- Asking the model

async function ask(text) {
  busy = true;
  boardEl.setAttribute('aria-busy', 'true');
  try {
    return await invoke(text);
  } finally {
    busy = false;
    boardEl.removeAttribute('aria-busy');
  }
}

function letGo() { selected = null; offers = []; }

async function choose(square) {
  if (!game || busy) return;
  hideRefusal();
  if (square === selected) { letGo(); draw(); return; }
  const chosen = offers.filter((m) => m.slice(2, 4) === square);
  if (chosen.length > 1) { await promote(chosen); return; }
  if (chosen.length === 1) { await play(chosen[0]); return; }
  let listing;
  try { listing = await ask(`${game.position} ${square}`); } catch (error) { failed(error); return; }
  const moves = listing.startsWith('moves') ? listing.split(' ').slice(1) : [];
  if (moves.length) {
    selected = square;
    offers = moves;
  } else if (selected) {
    // Not a square the model listed: send the move anyway, so the model says why it is refused.
    const move = `${selected}${square}`;
    letGo();
    await play(move);
    return;
  } else {
    letGo();
    const letter = pieceOn(game.position, square);
    if (letter !== '.' && sideOf(letter) === turnOf(game.position) && game.status !== 'mate' && game.status !== 'stalemate') {
      draw();
      $('hint').textContent = `The ${NAMES[letter.toLowerCase()]} on ${square} has no legal move.`;
      return;
    }
  }
  draw();
}

function promote(choices) {
  const dialog = $('promotion');
  const box = $('promotion-choices');
  const white = turnOf(game.position) === 'white';
  box.replaceChildren(...choices.map((move) => {
    const letter = move[4];
    return h('button', { slot: 'button', variant: 'outline', type: 'submit', value: move, class: `h-16 text-4xl ${white ? 'text-foreground' : 'text-muted-foreground'}`, 'aria-label': `Promote to a ${NAMES[letter]}` }, glyph(white ? letter.toUpperCase() : letter));
  }));
  $('promotion-text').textContent = `The pawn reaches ${choices[0].slice(2, 4)}. Choose the piece it becomes.`;
  return new Promise((resolve) => {
    dialog.addEventListener('close', async () => {
      const move = dialog.returnValue;
      dialog.returnValue = '';
      if (move) await play(move); else { letGo(); draw(); }
      resolve();
    }, { once: true });
    dialog.showModal();
  });
}

function describe(before, move, answer) {
  const from = move.slice(0, 2);
  const to = move.slice(2, 4);
  const letter = pieceOn(before, from);
  const [, , , , status, taken] = answer.split(' ');
  const suffix = status === 'mate' ? '#' : status === 'check' ? '+' : '';
  if (letter.toLowerCase() === 'k' && Math.abs(FILES.indexOf(from[0]) - FILES.indexOf(to[0])) === 2) return `${to[0] === 'g' ? 'O-O' : 'O-O-O'}${suffix}`;
  const piece = letter.toLowerCase() === 'p' ? '' : glyph(letter);
  const promoted = move[4] ? `=${glyph(move[4])}` : '';
  return `${piece}${from}${taken !== '.' ? '\u00D7' : '\u2013'}${to}${promoted}${suffix}`;
}

async function play(move) {
  const before = game.position;
  let answer;
  try { answer = await ask(`${before} ${move}`); } catch (error) { failed(error); return; }
  letGo();
  const parts = answer.split(' ');
  if (parts.length !== 6) { showRefusal(answer); draw(); return; }
  const mover = turnOf(before);
  const taken = parts[5];
  history.push(game);
  game = {
    position: parts.slice(0, 4).join(' '),
    status: parts[4],
    last: [move.slice(0, 2), move.slice(2, 4)],
    moves: [...game.moves, describe(before, move, answer)],
    taken: { ...game.taken, [mover]: taken === '.' ? game.taken[mover] : [...game.taken[mover], taken] },
  };
  const letter = pieceOn(before, move.slice(0, 2));
  $('announce').textContent = `${mover} ${NAMES[letter.toLowerCase()]} ${move.slice(0, 2)} to ${move.slice(2, 4)}${taken !== '.' ? `, takes ${NAMES[taken.toLowerCase()]}` : ''}. ${STATUS[game.status].badge}.`;
  if (game.status === 'mate') ui.toast(`Checkmate. ${mover === 'white' ? 'White' : 'Black'} wins.`, { variant: 'success' });
  else if (game.status === 'stalemate') ui.toast('Stalemate. The game is drawn.');
  draw();
}

async function newGame() {
  if (busy) return;
  hideRefusal();
  let answer;
  try { answer = await ask('new'); } catch (error) { failed(error); return; }
  const parts = answer.split(' ');
  history.length = 0;
  letGo();
  game = { position: parts.slice(0, 4).join(' '), status: parts[4], last: null, moves: [], taken: { white: [], black: [] } };
  $('board-frame').removeAttribute('aria-busy');
  draw();
}

function undo() {
  if (busy || history.length === 0) return;
  hideRefusal();
  letGo();
  game = history.pop();
  $('announce').textContent = 'Move taken back.';
  draw();
}

$('new-game').addEventListener('click', newGame);
$('undo').addEventListener('click', undo);
newGame();
```

## app/view/index.html

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Starboard</title>
  <!--
    Starboard, the chess app's page, built only from the Prism design system: components named with data-slot and
    utilities with Tailwind's names, bound to the Deep Space theme in design/theme.json. Every rule is the model's
    (app/src/App.lex.tex): this page sends the position it was given and draws what the model answers.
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
      <div class="flex items-center gap-3 min-w-0">
        <div data-slot="brand">
          <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="crown"></span></span>
          <h1 data-slot="brand-name">Starboard</h1>
        </div>
        <span data-slot="badge" data-variant="outline" class="hidden sm:inline-flex" data-tooltip="Every rule is decided by the app's model, whose theorems Lean's kernel proved">Proved rules</span>
      </div>
      <div data-slot="button-group" role="group" aria-label="Game actions">
        <button data-slot="button" data-variant="outline" data-size="sm" type="button" id="undo" disabled data-tooltip="Take back the last move">
          <span data-slot="icon" data-icon="undo-2" aria-hidden="true"></span>Undo
        </button>
        <button data-slot="button" data-variant="outline" data-size="sm" type="button" id="new-game">
          <span data-slot="icon" data-icon="rotate-ccw" aria-hidden="true"></span>New game
        </button>
      </div>
    </header>

    <main class="flex-1 w-full max-w-6xl mx-auto grid gap-8 px-4 py-6 md:px-8 md:py-10 lg:grid-cols-12">
      <section class="lg:col-span-7 flex flex-col items-center gap-4 min-w-0" aria-labelledby="board-title">
        <h2 id="board-title" class="sr-only">Board</h2>
        <div class="flex items-center justify-between gap-3 w-full max-w-2xl">
          <div class="flex items-center gap-3 min-w-0">
            <span data-slot="avatar" class="bg-card text-foreground border text-lg" aria-hidden="true">&#x265A;&#xFE0E;</span>
            <div class="grid min-w-0">
              <span class="text-sm font-medium">Black</span>
              <span class="text-xs text-muted-foreground truncate" id="black-taken-text">Nothing taken</span>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <p class="flex flex-wrap justify-end text-xl leading-none text-muted-foreground" id="black-taken" aria-hidden="true"></p>
            <span data-slot="status" data-tone="success" id="black-turn" hidden>To move</span>
          </div>
        </div>

        <div class="grid gap-2 w-full max-w-2xl" id="board-frame" aria-busy="true">
          <div class="flex gap-2">
            <div class="flex flex-col w-4 text-xs font-medium text-muted-foreground select-none" aria-hidden="true"><span class="flex flex-1 items-center justify-center">8</span><span class="flex flex-1 items-center justify-center">7</span><span class="flex flex-1 items-center justify-center">6</span><span class="flex flex-1 items-center justify-center">5</span><span class="flex flex-1 items-center justify-center">4</span><span class="flex flex-1 items-center justify-center">3</span><span class="flex flex-1 items-center justify-center">2</span><span class="flex flex-1 items-center justify-center">1</span></div>
            <div data-slot="board" data-size="8" data-pattern="checker" class="flex-1" id="board" aria-label="Chess board" aria-describedby="hint"></div>
          </div>
          <div class="flex pl-6 text-xs font-medium text-muted-foreground select-none" aria-hidden="true"><span class="flex-1 text-center">a</span><span class="flex-1 text-center">b</span><span class="flex-1 text-center">c</span><span class="flex-1 text-center">d</span><span class="flex-1 text-center">e</span><span class="flex-1 text-center">f</span><span class="flex-1 text-center">g</span><span class="flex-1 text-center">h</span></div>
        </div>

        <div class="flex items-center justify-between gap-3 w-full max-w-2xl">
          <div class="flex items-center gap-3 min-w-0">
            <span data-slot="avatar" class="bg-foreground text-card text-lg" aria-hidden="true">&#x265A;&#xFE0E;</span>
            <div class="grid min-w-0">
              <span class="text-sm font-medium">White</span>
              <span class="text-xs text-muted-foreground truncate" id="white-taken-text">Nothing taken</span>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <p class="flex flex-wrap justify-end text-xl leading-none text-muted-foreground" id="white-taken" aria-hidden="true"></p>
            <span data-slot="status" data-tone="success" id="white-turn" hidden>To move</span>
          </div>
        </div>
      </section>

      <aside class="lg:col-span-5 relative min-w-0" aria-label="Game">
        <div class="flex flex-col gap-6 lg:absolute lg:inset-0">
          <section data-slot="card" aria-labelledby="status-line">
            <div data-slot="card-header">
            <p data-slot="eyebrow" id="eyebrow">Move 1</p>
            <h2 data-slot="card-title" class="font-display text-3xl font-semibold tracking-tight text-balance" id="status-line" aria-live="polite">
              <span class="sr-only">Setting up the board</span><span data-slot="skeleton" class="h-10 w-full" aria-hidden="true"></span>
            </h2>
            <p data-slot="card-description" class="text-pretty" id="hint">Choose a piece to see where it can go.</p>
            <div data-slot="card-action"><span data-slot="badge" data-variant="secondary" id="status-badge">Setting up</span></div>
            </div>
            <div data-slot="card-content" class="grid gap-3" id="status-alerts" hidden>
            <div data-slot="alert" data-variant="destructive" role="alert" id="refusal" hidden>
              <p data-slot="alert-title" id="refusal-title">The model refused the move</p>
              <p data-slot="alert-description" id="refusal-text"></p>
            </div>
            <div data-slot="alert" data-variant="success" role="status" id="outcome" hidden>
              <p data-slot="alert-title" class="flex items-center gap-2"><span data-slot="icon" data-icon="trophy" aria-hidden="true"></span><span id="outcome-title"></span></p>
              <p data-slot="alert-description" id="outcome-text"></p>
            </div>
            </div>
          </section>

          <section data-slot="card" class="flex-1 min-h-0" aria-labelledby="moves-title">
            <div data-slot="card-header">
              <h2 data-slot="card-title" id="moves-title">Moves</h2>
              <p data-slot="card-description" id="moves-count">None yet</p>
            </div>
            <div data-slot="card-content" class="flex flex-col flex-1 min-h-0">
              <div data-slot="empty" id="moves-empty">
                <h3 class="text-sm font-medium">No moves yet</h3>
                <p class="text-sm text-muted-foreground text-balance">White opens. Each move is judged by the proved model before it appears here.</p>
              </div>
              <div data-slot="scroll-area" data-stick="bottom" class="flex-1 min-h-0" tabindex="0" aria-label="Moves played" id="moves-scroll" hidden>
                <table data-slot="table">
                  <caption class="sr-only">Moves played, white and black</caption>
                  <thead><tr><th scope="col">#</th><th scope="col">White</th><th scope="col">Black</th></tr></thead>
                  <tbody id="moves" class="tabular-nums"></tbody>
                </table>
              </div>
            </div>
          </section>

          <p class="text-xs text-muted-foreground text-pretty">The rules are proved by Lean's kernel. This page is authored, not proved: it only draws what the model answers. Arrows move between squares, <kbd data-slot="kbd">Enter</kbd> picks, <kbd data-slot="kbd">Esc</kbd> lets go.</p>
        </div>
      </aside>
    </main>
  </div>

  <dialog data-slot="dialog" id="promotion" aria-labelledby="promotion-title" aria-describedby="promotion-text">
    <form method="dialog" class="grid gap-4">
      <div data-slot="dialog-header">
        <h2 data-slot="dialog-title" id="promotion-title">Promote the pawn</h2>
        <p data-slot="dialog-description" id="promotion-text">Choose the piece it becomes.</p>
      </div>
      <div class="grid grid-cols-4 gap-3" id="promotion-choices"></div>
      <div data-slot="dialog-footer">
        <button data-slot="button" data-variant="ghost" type="submit" value="">Cancel</button>
      </div>
    </form>
  </dialog>

  <p class="sr-only" aria-live="polite" id="announce"></p>
</body>
</html>
```
