# Reference app: booking

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

Verbena, a salon's bookings for one week. It is the design system's reference for a form-led app with a landing screen: a hero, then the booking as four numbered steps of choice cards. The model decides everything: the services and their lengths, the opening hours, which times are free, and every refusal. The page sends a command with the bookings the model last answered, then draws what comes back.

```bash
node examples/design/build.mjs booking <out-dir>   # init, lay these files over it, lock, check, build, verify
```

This folder holds only the files that differ from a fresh `prism-code init`: the model (`app/src/App.lex.tex`), the page (`app/view/`), the look (`app/design/theme.json`, `app/DESIGN.md`), the ledgers (`model/ids.toml`, `features/suites/app.feature`), the `CONFORMANCE.md` the build generates from them, and `prism.toml`.

## app/DESIGN.md

```markdown
# Verbena, the look

Verbena is a hair salon's booking page: a landing screen, then the booking as four numbered steps.

- **Theme:** the `paper` preset (`app/design/theme.json`), unchanged. That is cream paper (#fcfbf8), white cards, near-black ink and hairline borders, in light and dark.
- **One accent:** ink. The wordmark's mark, the large button, the step numbers and the chosen card are all near-black on cream. There is no second colour; green and red appear only for the confirmation and the refusals.
- **Type:** the preset's serif display face, a stack every system has, at regular weight for the wordmark, the headline, the card titles and the step titles. Everything else is the brand's sans, with tabular figures for times.
- **Landing:** a chip above a two-line serif headline, one paragraph, a button of size `xl` and a quiet link, with a white card of the week's opening hours beside it.
- **Form:** numbered steps in one card. Every choice is a card with a quiet second line: a service with its length and price, a stylist with their role, a day with its hours, a time.
- **Icons:** six, each with a job: scissors in the wordmark, sparkles in the chip, a calendar in the empty states, an arrow on the main button, a cross to cancel and a shield on the proof note.
- **Rhythm:** 48 px between the sections, 32 px between the steps, 12 px between the cards of a step.
- **Modes:** light, dark and immersive, all from the preset and the catalogue. The page has no CSS and no colour of its own.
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

definition{name: refusedService, parameters: [], result: Nat, body: 1}

definition{name: refusedStylist, parameters: [], result: Nat, body: 2}

definition{name: refusedDay, parameters: [], result: Nat, body: 3}

definition{name: refusedTime, parameters: [], result: Nat, body: 4}

definition{name: refusedClosed, parameters: [], result: Nat, body: 5}

definition{name: refusedHours, parameters: [], result: Nat, body: 6}

definition{name: refusedLate, parameters: [], result: Nat, body: 7}

definition{name: refusedTaken, parameters: [], result: Nat, body: 8}

definition{name: refusedName, parameters: [], result: Nat, body: 9}

definition{name: refusedLong, parameters: [], result: Nat, body: 10}

definition{name: refusedFull, parameters: [], result: Nat, body: 11}

definition{name: refusedMissing, parameters: [], result: Nat, body: 12}

definition{name: refusedInvalid, parameters: [], result: Nat, body: 13}

definition{name: maxBookings, parameters: [], result: Nat, body: 48}

definition{name: maxName, parameters: [], result: Nat, body: 24}

definition{name: maxRequest, parameters: [], result: Nat, body: 2048}

definition{name: noNumber, parameters: [], result: Nat, body: 100}

structure{
  name: Booking,
  type_parameters: [],
  parameters: [],
  fields: [{name: ok, type: Nat}, {name: stylist, type: Nat}, {name: day, type: Nat}, {name: start, type: Nat}, {name: length, type: Nat}]
}

structure{
  name: Walk,
  type_parameters: [],
  parameters: [],
  fields: [{name: valid, type: Nat}, {name: count, type: Nat}, {name: slots, type: Nat}, {name: lastStylist, type: Nat}, {name: lastDay, type: Nat}, {name: lastStart, type: Nat}, {name: lastLength, type: Nat}, {name: ahead, type: Nat}]
}

structure{
  name: Tally,
  type_parameters: [],
  parameters: [],
  fields: [{name: count, type: Nat}, {name: slots, type: Nat}]
}

definition{
  name: serviceSlots,
  parameters: [service : Nat],
  result: Nat,
  body: (if (service =? 0) then 2 else (if (service =? 1) then 4 else (if (service =? 2) then 1 else (if (service =? 3) then 3 else 0))))
}

definition{
  name: servicePrice,
  parameters: [service : Nat],
  result: Nat,
  body: (if (service =? 0) then 52 else (if (service =? 1) then 118 else (if (service =? 2) then 32 else (if (service =? 3) then 74 else 0))))
}

definition{
  name: opens,
  parameters: [day : Nat],
  result: Nat,
  body: (if (day <=? 5) then 18 else 0)
}

definition{
  name: closes,
  parameters: [day : Nat],
  result: Nat,
  body: (if (day <=? 2) then 34 else (if (day =? 3) then 38 else (if (day =? 4) then 34 else (if (day =? 5) then 30 else 0))))
}

definition{
  name: before,
  parameters: [a : Booking, b : Booking],
  result: Bool,
  body: (((project a stylist) <? (project b stylist)) || (((project a stylist) =? (project b stylist)) && (((project a day) <? (project b day)) || (((project a day) =? (project b day)) && (((project a start) + (project a length)) <=? (project b start))))))
}

definition{
  name: covers,
  parameters: [booking : Booking, stylist : Nat, day : Nat, slot : Nat],
  result: Bool,
  body: (((project booking stylist) =? stylist) && (((project booking day) =? day) && (((project booking start) <=? slot) && (slot <? ((project booking start) + (project booking length))))))
}

definition{
  name: overlap,
  parameters: [aStart : Nat, aLength : Nat, bStart : Nat, bLength : Nat],
  result: Nat,
  body: (if ((aStart <? (bStart + bLength)) && (bStart <? (aStart + aLength))) then 1 else 0)
}

definition{
  name: clash,
  parameters: [a : Booking, b : Booking],
  result: Nat,
  body: (if (((project a stylist) =? (project b stylist)) && ((project a day) =? (project b day))) then (overlap (project a start) (project a length) (project b start) (project b length)) else 0)
}

definition{
  name: meet,
  parameters: [a : Booking, b : Booking],
  result: Nat,
  body: (if ((project a start) <=? (project b start)) then (project b start) else (project a start))
}

definition{
  name: slotVerdict,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, count : Nat, clashes : Nat],
  result: Nat,
  body: (if (3 <? service) then (refusedService) else (if (2 <? stylist) then (refusedStylist) else (if (6 <? day) then (refusedDay) else (if ((closes day) =? 0) then (refusedClosed) else (if (47 <? start) then (refusedTime) else (if ((start <? (opens day)) || ((closes day) <=? start)) then (refusedHours) else (if ((closes day) <? (start + (serviceSlots service))) then (refusedLate) else (if ((maxBookings) <=? count) then (refusedFull) else (if (1 <=? clashes) then (refusedTaken) else (verdictOk))))))))))
}

definition{
  name: judgeBook,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Nat,
  body: (if (not ((slotVerdict service stylist day start count clashes) =? (verdictOk))) then (slotVerdict service stylist day start count clashes) else (if (nameLength =? 0) then (refusedName) else (if ((maxName) <? nameLength) then (refusedLong) else (verdictOk))))
}

definition{
  name: listed,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, count : Nat, clashes : Nat],
  result: Nat,
  body: (if ((slotVerdict service stylist day start count clashes) =? (verdictOk)) then 1 else 0)
}

definition{
  name: judgeCancel,
  parameters: [index : Nat, count : Nat],
  result: Nat,
  body: (if ((1 <=? index) && (index <=? count)) then (verdictOk) else (refusedMissing))
}

definition{
  name: addTo,
  parameters: [tally : Tally, length : Nat],
  result: Tally,
  body: (record Tally {count := ((project tally count) + 1), slots := ((project tally slots) + length)})
}

definition{
  name: takeFrom,
  parameters: [tally : Tally, length : Nat],
  result: Tally,
  body: (record Tally {count := (prim subtract (project tally count) 1 : Nat), slots := (prim subtract (project tally slots) length : Nat)})
}

definition{
  name: pick,
  parameters: [verdict : Nat, next : Tally, tally : Tally],
  result: Tally,
  body: (record Tally {count := (if (verdict =? (verdictOk)) then (project next count) else (project tally count)), slots := (if (verdict =? (verdictOk)) then (project next slots) else (project tally slots))})
}

definition{
  name: applyBook,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  result: Tally,
  body: (pick verdict (addTo tally length) tally)
}

definition{
  name: applyCancel,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  result: Tally,
  body: (pick verdict (takeFrom tally length) tally)
}

definition{
  name: sameTally,
  parameters: [left : Tally, right : Tally],
  result: Bool,
  body: (((project left count) =? (project right count)) && ((project left slots) =? (project right slots)))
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
  name: digitOf,
  parameters: [byte : Nat],
  result: Nat,
  body: (if ((48 <=? byte) && (byte <=? 57)) then (prim subtract byte 48 : Nat) else (noNumber))
}

definition{
  name: halfOf,
  parameters: [tens : Nat, ones : Nat, minuteTens : Nat, minuteOnes : Nat],
  result: Nat,
  body: (if ((tens <=? 2) && ((ones <=? 9) && ((((prim multiply tens 10 : Nat) + ones) <=? 23) && ((minuteOnes =? 0) && ((minuteTens =? 0) || (minuteTens =? 3)))))) then ((prim multiply ((prim multiply tens 10 : Nat) + ones) 2 : Nat) + (if (minuteTens =? 3) then 1 else 0)) else (noNumber))
}

definition{
  name: clockOf,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Nat,
  body: (if (((prim subtract stop start : Nat) =? 5) && ((byteOr value (start + 2)) =? 58)) then (halfOf (digitOf (byteOr value start)) (digitOf (byteOr value (start + 1))) (digitOf (byteOr value (start + 3))) (digitOf (byteOr value (start + 4)))) else (noNumber)),
  axioms: [Quot.sound, propext]
}

definition{
  name: numberOf,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Nat,
  body: (if ((prim subtract stop start : Nat) =? 1) then (digitOf (byteOr value start)) else (if (((prim subtract stop start : Nat) =? 2) && (((digitOf (byteOr value start)) <=? 9) && ((digitOf (byteOr value (start + 1))) <=? 9))) then ((prim multiply (digitOf (byteOr value start)) 10 : Nat) + (digitOf (byteOr value (start + 1)))) else (noNumber))),
  axioms: [Quot.sound, propext]
}

definition{
  name: lineOk,
  parameters: [stylist : Nat, day : Nat, start : Nat, service : Nat, gap : Nat, nameLength : Nat],
  result: Bool,
  body: (((slotVerdict service stylist day start 0 0) =? (verdictOk)) && ((gap =? 32) && ((1 <=? nameLength) && (nameLength <=? (maxName)))))
}

definition{
  name: entryFrom,
  parameters: [stylist : Nat, day : Nat, start : Nat, service : Nat, gap : Nat, nameLength : Nat],
  result: Booking,
  body: (record Booking {ok := (if (lineOk stylist day start service gap nameLength) then 1 else 0), stylist := stylist, day := day, start := start, length := (serviceSlots service)})
}

definition{
  name: entryAt,
  parameters: [value : Bytes, start : Nat, stop : Nat],
  result: Booking,
  body: (entryFrom (digitOf (byteOr value start)) (digitOf (byteOr value (start + 1))) (halfOf (digitOf (byteOr value (start + 2))) (digitOf (byteOr value (start + 3))) (digitOf (byteOr value (start + 4))) (digitOf (byteOr value (start + 5)))) (digitOf (byteOr value (start + 6))) (byteOr value (start + 7)) (prim subtract stop (start + 8) : Nat)),
  axioms: [Quot.sound, propext]
}

definition{
  name: lastOf,
  parameters: [walk : Walk],
  result: Booking,
  body: (record Booking {ok := 1, stylist := (project walk lastStylist), day := (project walk lastDay), start := (project walk lastStart), length := (project walk lastLength)})
}

definition{
  name: walkStep,
  parameters: [walk : Walk, entry : Booking, mine : Booking],
  result: Walk,
  body: (record Walk {valid := (if (((project walk valid) =? 1) && (((project entry ok) =? 1) && (before (lastOf walk) entry))) then 1 else 0), count := ((project walk count) + 1), slots := ((project walk slots) + (project entry length)), lastStylist := (project entry stylist), lastDay := (project entry day), lastStart := (project entry start), lastLength := (project entry length), ahead := ((project walk ahead) + (if (before entry mine) then 1 else 0))})
}

definition{
  name: invalidated,
  parameters: [walk : Walk],
  result: Walk,
  body: (record Walk {valid := 0, count := (project walk count), slots := (project walk slots), lastStylist := (project walk lastStylist), lastDay := (project walk lastDay), lastStart := (project walk lastStart), lastLength := (project walk lastLength), ahead := (project walk ahead)})
}

definition{
  name: emptyWalk,
  parameters: [],
  result: Walk,
  body: (record Walk {valid := 1, count := 0, slots := 0, lastStylist := 0, lastDay := 0, lastStart := 0, lastLength := 0, ahead := 0})
}

definition{
  name: walkLines,
  parameters: [value : Bytes, start : Nat, walk : Walk, mine : Booking, fuel : Nat],
  result: Walk,
  body: (match fuel
    | Nat.zero => (invalidated walk)
    | Nat.succ rest => (if ((findNext value start 10) =? (Foundation.Bytes::byteLength value)) then (walkStep walk (entryAt value start (Foundation.Bytes::byteLength value)) mine) else (walkLines value ((findNext value start 10) + 1) (walkStep walk (entryAt value start (findNext value start 10)) mine) mine rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: walkOf,
  parameters: [state : Bytes, mine : Booking],
  result: Walk,
  body: (if ((Foundation.Bytes::byteLength state) =? 0) then (emptyWalk) else (walkLines state 0 (emptyWalk) mine (Foundation.Bytes::byteLength state))),
  axioms: [Quot.sound, propext]
}

definition{
  name: usable,
  parameters: [walk : Walk],
  result: Bool,
  body: (((project walk valid) =? 1) && ((project walk count) <=? (maxBookings)))
}

definition{
  name: tallyOf,
  parameters: [walk : Walk],
  result: Tally,
  body: (record Tally {count := (project walk count), slots := (project walk slots)})
}

definition{
  name: nobody,
  parameters: [],
  result: Booking,
  body: (record Booking {ok := 1, stylist := 0, day := 0, start := 0, length := 0})
}

definition{
  name: busyStep,
  parameters: [busy : (List Nat), entry : Booking, stylist : Nat, day : Nat],
  result: (List Nat),
  body: (if (((project entry stylist) =? stylist) && ((project entry day) =? day)) then (cons ((prim multiply (project entry start) 64 : Nat) + (project entry length)) busy) else busy)
}

definition{
  name: busyLines,
  parameters: [value : Bytes, start : Nat, busy : (List Nat), stylist : Nat, day : Nat, fuel : Nat],
  result: (List Nat),
  body: (match fuel
    | Nat.zero => busy
    | Nat.succ rest => (if ((findNext value start 10) =? (Foundation.Bytes::byteLength value)) then (busyStep busy (entryAt value start (Foundation.Bytes::byteLength value)) stylist day) else (busyLines value ((findNext value start 10) + 1) (busyStep busy (entryAt value start (findNext value start 10)) stylist day) stylist day rest))),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: busyOn,
  parameters: [state : Bytes, stylist : Nat, day : Nat],
  result: (List Nat),
  body: (if ((Foundation.Bytes::byteLength state) =? 0) then (nil Nat) else (busyLines state 0 (nil Nat) stylist day (Foundation.Bytes::byteLength state))),
  axioms: [Quot.sound, propext]
}

definition{
  name: clashesIn,
  parameters: [busy : (List Nat), start : Nat, length : Nat],
  result: Nat,
  body: (match busy
    | List.nil => 0
    | List.cons head rest => ((overlap (prim quotient head 64 0 : Nat) (prim remainder head 64 0 : Nat) start length) + (clashesIn rest start length))),
  recursive_argument: busy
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
  body: (decimalOf value 6)
}

definition{
  name: twoDigits,
  parameters: [value : Nat],
  result: Bytes,
  body: (prim append (digitByte (prim quotient value 10 0 : Nat)) (digitByte (prim remainder value 10 0 : Nat)) : Bytes)
}

definition{
  name: minutes,
  parameters: [half : Nat],
  result: Bytes,
  body: (if ((prim remainder half 2 0 : Nat) =? 1) then (prim utf8_encode "30" : Bytes) else (prim utf8_encode "00" : Bytes))
}

definition{
  name: clock,
  parameters: [half : Nat],
  result: Bytes,
  body: (prim append (twoDigits (prim quotient half 2 0 : Nat)) (prim append 0x3a (minutes half) : Bytes) : Bytes)
}

definition{
  name: serviceOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "cut" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "colour" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "blowdry" : Bytes) : Bool) then 2 else (if (prim equal word (prim utf8_encode "restyle" : Bytes) : Bool) then 3 else 4))))
}

definition{
  name: stylistOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "ada" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "noor" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "theo" : Bytes) : Bool) then 2 else 3)))
}

definition{
  name: weekdayOf,
  parameters: [word : Bytes],
  result: Nat,
  body: (if (prim equal word (prim utf8_encode "mon" : Bytes) : Bool) then 0 else (if (prim equal word (prim utf8_encode "tue" : Bytes) : Bool) then 1 else (if (prim equal word (prim utf8_encode "wed" : Bytes) : Bool) then 2 else (if (prim equal word (prim utf8_encode "thu" : Bytes) : Bool) then 3 else (if (prim equal word (prim utf8_encode "fri" : Bytes) : Bool) then 4 else (if (prim equal word (prim utf8_encode "sat" : Bytes) : Bool) then 5 else (if (prim equal word (prim utf8_encode "sun" : Bytes) : Bool) then 6 else 7)))))))
}

definition{
  name: serviceWord,
  parameters: [service : Nat],
  result: Bytes,
  body: (if (service =? 0) then (prim utf8_encode "cut" : Bytes) else (if (service =? 1) then (prim utf8_encode "colour" : Bytes) else (if (service =? 2) then (prim utf8_encode "blowdry" : Bytes) else (prim utf8_encode "restyle" : Bytes))))
}

definition{
  name: serviceTitle,
  parameters: [service : Nat],
  result: Bytes,
  body: (if (service =? 0) then (prim utf8_encode "Cut and finish" : Bytes) else (if (service =? 1) then (prim utf8_encode "Colour and gloss" : Bytes) else (if (service =? 2) then (prim utf8_encode "Wash and blow-dry" : Bytes) else (prim utf8_encode "Restyle" : Bytes))))
}

definition{
  name: stylistWord,
  parameters: [stylist : Nat],
  result: Bytes,
  body: (if (stylist =? 0) then (prim utf8_encode "ada" : Bytes) else (if (stylist =? 1) then (prim utf8_encode "noor" : Bytes) else (prim utf8_encode "theo" : Bytes)))
}

definition{
  name: stylistTitle,
  parameters: [stylist : Nat],
  result: Bytes,
  body: (if (stylist =? 0) then (prim utf8_encode "Ada Whitlock: Senior stylist" : Bytes) else (if (stylist =? 1) then (prim utf8_encode "Noor Haddad: Colourist" : Bytes) else (prim utf8_encode "Theo Lindqvist: Stylist" : Bytes)))
}

definition{
  name: dayWord,
  parameters: [day : Nat],
  result: Bytes,
  body: (if (day =? 0) then (prim utf8_encode "mon" : Bytes) else (if (day =? 1) then (prim utf8_encode "tue" : Bytes) else (if (day =? 2) then (prim utf8_encode "wed" : Bytes) else (if (day =? 3) then (prim utf8_encode "thu" : Bytes) else (if (day =? 4) then (prim utf8_encode "fri" : Bytes) else (if (day =? 5) then (prim utf8_encode "sat" : Bytes) else (prim utf8_encode "sun" : Bytes)))))))
}

definition{
  name: dayTitle,
  parameters: [day : Nat],
  result: Bytes,
  body: (if (day =? 0) then (prim utf8_encode "Monday" : Bytes) else (if (day =? 1) then (prim utf8_encode "Tuesday" : Bytes) else (if (day =? 2) then (prim utf8_encode "Wednesday" : Bytes) else (if (day =? 3) then (prim utf8_encode "Thursday" : Bytes) else (if (day =? 4) then (prim utf8_encode "Friday" : Bytes) else (if (day =? 5) then (prim utf8_encode "Saturday" : Bytes) else (prim utf8_encode "Sunday" : Bytes)))))))
}

definition{
  name: serviceLine,
  parameters: [service : Nat],
  result: Bytes,
  body: (prim append 0x0a (prim append (prim utf8_encode "service " : Bytes) (prim append (serviceWord service) (prim append 0x20 (prim append (decimal (prim multiply (serviceSlots service) 30 : Nat)) (prim append 0x20 (prim append (decimal (servicePrice service)) (prim append 0x20 (serviceTitle service) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: stylistLine,
  parameters: [stylist : Nat],
  result: Bytes,
  body: (prim append 0x0a (prim append (prim utf8_encode "stylist " : Bytes) (prim append (stylistWord stylist) (prim append 0x20 (stylistTitle stylist) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: dayLine,
  parameters: [day : Nat],
  result: Bytes,
  body: (prim append 0x0a (prim append (prim utf8_encode "day " : Bytes) (prim append (dayWord day) (prim append 0x20 (prim append (if ((closes day) =? 0) then (prim utf8_encode "closed" : Bytes) else (prim append (clock (opens day)) (prim append 0x20 (clock (closes day)) : Bytes) : Bytes)) (prim append 0x20 (dayTitle day) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: menuText,
  parameters: [],
  result: Bytes,
  body: (prim append (prim utf8_encode "ok menu" : Bytes) (prim append (serviceLine 0) (prim append (serviceLine 1) (prim append (serviceLine 2) (prim append (serviceLine 3) (prim append (stylistLine 0) (prim append (stylistLine 1) (prim append (stylistLine 2) (prim append (dayLine 0) (prim append (dayLine 1) (prim append (dayLine 2) (prim append (dayLine 3) (prim append (dayLine 4) (prim append (dayLine 5) (dayLine 6) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: refusalText,
  parameters: [verdict : Nat],
  result: Bytes,
  body: (if (verdict =? (refusedService)) then (prim utf8_encode "Unknown service." : Bytes) else (if (verdict =? (refusedStylist)) then (prim utf8_encode "Unknown stylist." : Bytes) else (if (verdict =? (refusedDay)) then (prim utf8_encode "Unknown day." : Bytes) else (if (verdict =? (refusedTime)) then (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes) else (if (verdict =? (refusedClosed)) then (prim utf8_encode "The salon is closed that day." : Bytes) else (if (verdict =? (refusedHours)) then (prim utf8_encode "That time is outside opening hours." : Bytes) else (if (verdict =? (refusedLate)) then (prim utf8_encode "That service would run past closing." : Bytes) else (if (verdict =? (refusedTaken)) then (prim utf8_encode "That stylist is already booked then." : Bytes) else (if (verdict =? (refusedName)) then (prim utf8_encode "A booking needs a name." : Bytes) else (if (verdict =? (refusedLong)) then (prim utf8_encode "The name is too long." : Bytes) else (if (verdict =? (refusedFull)) then (prim utf8_encode "The book is full: cancel a booking first." : Bytes) else (if (verdict =? (refusedMissing)) then (prim utf8_encode "No such booking." : Bytes) else (prim utf8_encode "invalid request" : Bytes)))))))))))))
}

definition{
  name: tallyText,
  parameters: [tally : Tally],
  result: Bytes,
  body: (prim append (prim utf8_encode "ok bookings=" : Bytes) (prim append (decimal (project tally count)) (prim append (prim utf8_encode " booked=" : Bytes) (decimal (project tally slots)) : Bytes) : Bytes) : Bytes)
}

definition{
  name: bookLine,
  parameters: [stylist : Nat, day : Nat, start : Nat, service : Nat, name : Bytes],
  result: Bytes,
  body: (prim append (digitByte stylist) (prim append (digitByte day) (prim append (twoDigits (prim quotient start 2 0 : Nat)) (prim append (minutes start) (prim append (digitByte service) (prim append 0x20 name : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: cutOf,
  parameters: [state : Bytes, ahead : Nat, count : Nat],
  result: Nat,
  body: (if (ahead =? 0) then 0 else (if (count <=? ahead) then (Foundation.Bytes::byteLength state) else ((nthNewline state 0 ahead) + 1))),
  axioms: [Quot.sound, propext]
}

definition{
  name: inserted,
  parameters: [state : Bytes, cut : Nat, line : Bytes],
  result: Bytes,
  body: (if ((Foundation.Bytes::byteLength state) =? 0) then line else (if (cut =? (Foundation.Bytes::byteLength state)) then (prim append state (prim append 0x0a line : Bytes) : Bytes) else (prim append (sliceOf state 0 cut) (prim append line (prim append 0x0a (between state cut (Foundation.Bytes::byteLength state)) : Bytes) : Bytes) : Bytes))),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookJudged,
  parameters: [state : Bytes, walk : Walk, verdict : Nat, stylist : Nat, day : Nat, start : Nat, service : Nat, name : Bytes],
  result: Bytes,
  body: (if (verdict =? (verdictOk)) then (prim append (tallyText (applyBook (tallyOf walk) verdict (serviceSlots service))) (prim append (prim utf8_encode " at=" : Bytes) (prim append (decimal ((project walk ahead) + 1)) (prim append 0x0a (inserted state (cutOf state (project walk ahead) (project walk count)) (bookLine stylist day start service name)) : Bytes) : Bytes) : Bytes) : Bytes) else (refusalText verdict)),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookWith,
  parameters: [state : Bytes, walk : Walk, service : Nat, stylist : Nat, day : Nat, start : Nat, name : Bytes],
  result: Bytes,
  body: (if (not (usable walk)) then (refusalText (refusedInvalid)) else (bookJudged state walk (judgeBook service stylist day start (Foundation.Bytes::byteLength name) (project walk count) (clashesIn (busyOn state stylist day) start (serviceSlots service))) stylist day start service name)),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookFields,
  parameters: [state : Bytes, service : Nat, stylist : Nat, day : Nat, start : Nat, name : Bytes],
  result: Bytes,
  body: (bookWith state (walkOf state (record Booking {ok := 1, stylist := stylist, day := day, start := start, length := (serviceSlots service)})) service stylist day start name),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookParsed,
  parameters: [request : Bytes, stop : Nat, state : Bytes, gapA : Nat, gapB : Nat, gapC : Nat, gapD : Nat],
  result: Bytes,
  body: (bookFields state (serviceOf (between request 5 gapA)) (stylistOf (between request (gapA + 1) gapB)) (weekdayOf (between request (gapB + 1) gapC)) (clockOf request (gapC + 1) gapD) (if (gapD <? stop) then (between request (gapD + 1) stop) else 0x)),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookGapC,
  parameters: [request : Bytes, stop : Nat, state : Bytes, gapA : Nat, gapB : Nat, gapC : Nat],
  result: Bytes,
  body: (if (gapC =? stop) then (refusalText (refusedInvalid)) else (bookParsed request stop state gapA gapB gapC (findIn request (gapC + 1) stop 32 stop))),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookGapB,
  parameters: [request : Bytes, stop : Nat, state : Bytes, gapA : Nat, gapB : Nat],
  result: Bytes,
  body: (bookGapC request stop state gapA gapB (findIn request (gapB + 1) stop 32 stop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookGapA,
  parameters: [request : Bytes, stop : Nat, state : Bytes, gapA : Nat],
  result: Bytes,
  body: (bookGapB request stop state gapA (findIn request (gapA + 1) stop 32 stop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: bookRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes],
  result: Bytes,
  body: (bookGapA request stop state (findIn request 5 stop 32 stop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: freeFrom,
  parameters: [busy : (List Nat), service : Nat, stylist : Nat, day : Nat, count : Nat, start : Nat, fuel : Nat],
  result: Bytes,
  body: (match fuel
    | Nat.zero => 0x
    | Nat.succ rest => (prim append (if ((listed service stylist day start count (clashesIn busy start (serviceSlots service))) =? 1) then (prim append 0x20 (clock start) : Bytes) else 0x) (freeFrom busy service stylist day count (start + 1) rest) : Bytes)),
  recursive_argument: fuel
}

definition{
  name: freeWith,
  parameters: [state : Bytes, walk : Walk, service : Nat, stylist : Nat, day : Nat],
  result: Bytes,
  body: (if (not (usable walk)) then (refusalText (refusedInvalid)) else (if (3 <? service) then (refusalText (refusedService)) else (if (2 <? stylist) then (refusalText (refusedStylist)) else (if (6 <? day) then (refusalText (refusedDay)) else (if ((closes day) =? 0) then (prim utf8_encode "ok closed" : Bytes) else (prim append (prim utf8_encode "ok free" : Bytes) (freeFrom (busyOn state stylist day) service stylist day (project walk count) (opens day) (prim subtract (closes day) (opens day) : Nat)) : Bytes)))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: freeGapB,
  parameters: [request : Bytes, stop : Nat, state : Bytes, gapA : Nat, gapB : Nat],
  result: Bytes,
  body: (if (gapB =? stop) then (refusalText (refusedInvalid)) else (freeWith state (walkOf state (nobody)) (serviceOf (between request 5 gapA)) (stylistOf (between request (gapA + 1) gapB)) (weekdayOf (between request (gapB + 1) stop)))),
  axioms: [Quot.sound, propext]
}

definition{
  name: freeRequest,
  parameters: [request : Bytes, stop : Nat, state : Bytes],
  result: Bytes,
  body: (freeGapB request stop state (findIn request 5 stop 32 stop) (findIn request ((findIn request 5 stop 32 stop) + 1) stop 32 stop)),
  axioms: [Quot.sound, propext]
}

definition{
  name: removed,
  parameters: [state : Bytes, start : Nat, stop : Nat],
  result: Bytes,
  body: (if (stop =? (Foundation.Bytes::byteLength state)) then (sliceOf state 0 (prim subtract start 1 : Nat)) else (prim append (sliceOf state 0 start) (between state (stop + 1) (Foundation.Bytes::byteLength state)) : Bytes)),
  axioms: [Quot.sound, propext]
}

definition{
  name: cancelCut,
  parameters: [state : Bytes, walk : Walk, start : Nat, stop : Nat],
  result: Bytes,
  body: (prim append (tallyText (applyCancel (tallyOf walk) (verdictOk) (project (entryAt state start stop) length))) (prim append 0x0a (removed state start stop) : Bytes) : Bytes),
  axioms: [Quot.sound, propext]
}

definition{
  name: cancelLine,
  parameters: [state : Bytes, walk : Walk, start : Nat],
  result: Bytes,
  body: (cancelCut state walk start (findNext state start 10)),
  axioms: [Quot.sound, propext]
}

definition{
  name: cancelWith,
  parameters: [state : Bytes, walk : Walk, index : Nat],
  result: Bytes,
  body: (if (not (usable walk)) then (refusalText (refusedInvalid)) else (if ((noNumber) <=? index) then (refusalText (refusedInvalid)) else (if (not ((judgeCancel index (project walk count)) =? (verdictOk))) then (refusalText (judgeCancel index (project walk count))) else (cancelLine state walk (if (index =? 1) then 0 else ((nthNewline state 0 (prim subtract index 1 : Nat)) + 1)))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: listWith,
  parameters: [state : Bytes, walk : Walk],
  result: Bytes,
  body: (if (not (usable walk)) then (refusalText (refusedInvalid)) else (prim append (tallyText (tallyOf walk)) (prim append 0x0a state : Bytes) : Bytes))
}

definition{
  name: stateOf,
  parameters: [request : Bytes, stop : Nat],
  result: Bytes,
  body: (if (stop =? (Foundation.Bytes::byteLength request)) then 0x else (between request (stop + 1) (Foundation.Bytes::byteLength request))),
  axioms: [Quot.sound, propext]
}

definition{
  name: commandWith,
  parameters: [request : Bytes, stop : Nat, state : Bytes],
  result: Bytes,
  body: (if (prim equal (sliceOf request 0 5) (prim utf8_encode "book " : Bytes) : Bool) then (bookRequest request stop state) else (if (prim equal (sliceOf request 0 5) (prim utf8_encode "free " : Bytes) : Bool) then (freeRequest request stop state) else (if (prim equal (sliceOf request 0 stop) (prim utf8_encode "list" : Bytes) : Bool) then (listWith state (walkOf state (nobody))) else (if (prim equal (sliceOf request 0 7) (prim utf8_encode "cancel " : Bytes) : Bool) then (cancelWith state (walkOf state (nobody)) (numberOf request 7 stop)) else (refusalText (refusedInvalid)))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: command,
  parameters: [request : Bytes, stop : Nat],
  result: Bytes,
  body: (if (prim equal (sliceOf request 0 stop) (prim utf8_encode "menu" : Bytes) : Bool) then (menuText) else (commandWith request stop (stateOf request stop))),
  axioms: [Quot.sound, propext]
}

definition{
  name: dispatch,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (accepts (Foundation.Bytes::byteLength value)) then (command value (findNext value 0 10)) else (refusalText (refusedInvalid))),
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksNoShare,
  parameters: [a : Booking, b : Booking, stylist : Nat, day : Nat, slot : Nat],
  result: Bool,
  body: ((before a b) && ((covers a stylist day slot) && (covers b stylist day slot)))
}

theorem{
  name: ordered_bookings_share_no_slot,
  parameters: [a : Booking, b : Booking, stylist : Nat, day : Nat, slot : Nat],
  statement: ((breaksNoShare a b stylist day slot) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksNoShare, covers]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTransitive,
  parameters: [a : Booking, b : Booking, c : Booking],
  result: Bool,
  body: ((before a b) && ((before b c) && (not (before a c))))
}

theorem{
  name: order_is_transitive,
  parameters: [a : Booking, b : Booking, c : Booking],
  statement: ((breaksTransitive a b c) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksTransitive]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOrdered,
  parameters: [line : Booking, mine : Booking],
  result: Bool,
  body: (((clash line mine) =? 0) && (not ((before line mine) || (before mine line))))
}

theorem{
  name: accepted_booking_is_ordered,
  parameters: [line : Booking, mine : Booking],
  statement: ((breaksOrdered line mine) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksOrdered, clash, overlap]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksForget,
  parameters: [count : Nat, aStart : Nat, aLength : Nat, bStart : Nat, bLength : Nat],
  result: Bool,
  body: (((count + (overlap aStart aLength bStart bLength)) =? 0) && (not ((count =? 0) && ((overlap aStart aLength bStart bLength) =? 0))))
}

theorem{
  name: clash_count_never_forgets,
  parameters: [count : Nat, aStart : Nat, aLength : Nat, bStart : Nat, bLength : Nat],
  statement: ((breaksForget count aStart aLength bStart bLength) = false),
  proof: linear_arithmetic{
    definitions: [breaksForget, overlap]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksStep,
  parameters: [walk : Walk, entry : Booking, mine : Booking],
  result: Bool,
  body: (((project (walkStep walk entry mine) valid) =? 1) && (not (((project walk valid) =? 1) && (((project entry ok) =? 1) && (before (lastOf walk) entry)))))
}

theorem{
  name: checked_line_follows_the_last,
  parameters: [walk : Walk, entry : Booking, mine : Booking],
  statement: ((breaksStep walk entry mine) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksStep, lastOf, walkStep]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLast,
  parameters: [walk : Walk, entry : Booking, mine : Booking],
  result: Bool,
  body: (not (((project (walkStep walk entry mine) lastStylist) =? (project entry stylist)) && (((project (walkStep walk entry mine) lastDay) =? (project entry day)) && (((project (walkStep walk entry mine) lastStart) =? (project entry start)) && (((project (walkStep walk entry mine) lastLength) =? (project entry length)) && (((project (walkStep walk entry mine) count) =? ((project walk count) + 1)) && ((project (walkStep walk entry mine) slots) =? ((project walk slots) + (project entry length)))))))))
}

theorem{
  name: checked_line_becomes_the_last,
  parameters: [walk : Walk, entry : Booking, mine : Booking],
  statement: ((breaksLast walk entry mine) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksLast, lastOf, walkStep]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLine,
  parameters: [stylist : Nat, day : Nat, start : Nat, service : Nat, gap : Nat, nameLength : Nat],
  result: Bool,
  body: ((lineOk stylist day start service gap nameLength) && (not ((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (((opens day) <=? start) && (((start + (serviceSlots service)) <=? (closes day)) && ((1 <=? nameLength) && (nameLength <=? (maxName))))))))))
}

theorem{
  name: state_line_is_a_valid_booking,
  parameters: [stylist : Nat, day : Nat, start : Nat, service : Nat, gap : Nat, nameLength : Nat],
  statement: ((breaksLine stylist day start service gap nameLength) = false),
  proof: linear_arithmetic{
    definitions: [breaksLine, closes, lineOk, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAccepted,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((judgeBook service stylist day start nameLength count clashes) =? (verdictOk)) && (not ((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && ((not ((closes day) =? 0)) && (((opens day) <=? start) && (((start + (serviceSlots service)) <=? (closes day)) && ((count <? (maxBookings)) && ((clashes =? 0) && ((1 <=? nameLength) && (nameLength <=? (maxName)))))))))))))
}

theorem{
  name: accepted_booking_is_well_formed,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksAccepted service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksAccepted, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksListed,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((((listed service stylist day start count clashes) =? 1) && ((1 <=? nameLength) && ((nameLength <=? (maxName)) && (not ((judgeBook service stylist day start nameLength count clashes) =? (verdictOk)))))) || (((judgeBook service stylist day start nameLength count clashes) =? (verdictOk)) && (not ((listed service stylist day start count clashes) =? 1))))
}

theorem{
  name: listed_time_books,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksListed service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksListed, closes, judgeBook, listed, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedBook,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameTally (applyBook tally verdict length) tally)))
}

theorem{
  name: refused_book_leaves_bookings,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  statement: ((breaksRefusedBook tally verdict length) = false),
  proof: linear_arithmetic{
    definitions: [addTo, applyBook, breaksRefusedBook, pick, sameTally, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedCancel,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  result: Bool,
  body: ((not (verdict =? (verdictOk))) && (not (sameTally (applyCancel tally verdict length) tally)))
}

theorem{
  name: refused_cancel_leaves_bookings,
  parameters: [tally : Tally, verdict : Nat, length : Nat],
  statement: ((breaksRefusedCancel tally verdict length) = false),
  proof: linear_arithmetic{
    definitions: [applyCancel, breaksRefusedCancel, pick, sameTally, takeFrom, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksBookTally,
  parameters: [tally : Tally, length : Nat],
  result: Bool,
  body: (not (((project (applyBook tally (verdictOk) length) count) =? ((project tally count) + 1)) && ((project (applyBook tally (verdictOk) length) slots) =? ((project tally slots) + length))))
}

theorem{
  name: book_adds_exactly_its_slots,
  parameters: [tally : Tally, length : Nat],
  statement: ((breaksBookTally tally length) = false),
  proof: linear_arithmetic{
    definitions: [addTo, applyBook, breaksBookTally, pick, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCancelTally,
  parameters: [tally : Tally, length : Nat],
  result: Bool,
  body: ((1 <=? (project tally count)) && ((length <=? (project tally slots)) && (not ((((project (applyCancel tally (verdictOk) length) count) + 1) =? (project tally count)) && (((project (applyCancel tally (verdictOk) length) slots) + length) =? (project tally slots))))))
}

theorem{
  name: cancel_frees_exactly_its_slots,
  parameters: [tally : Tally, length : Nat],
  statement: ((breaksCancelTally tally length) = false),
  proof: linear_arithmetic{
    definitions: [applyCancel, breaksCancelTally, pick, takeFrom, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFreed,
  parameters: [a : Booking, c : Booking, b : Booking, mine : Booking],
  result: Bool,
  body: ((before a c) && ((before c b) && (((project mine stylist) =? (project c stylist)) && (((project mine day) =? (project c day)) && (((project c start) <=? (project mine start)) && ((((project mine start) + (project mine length)) <=? ((project c start) + (project c length))) && (not ((before a mine) && (before mine b)))))))))
}

theorem{
  name: cancelled_slots_are_free_again,
  parameters: [a : Booking, c : Booking, b : Booking, mine : Booking],
  statement: ((breaksFreed a c b mine) = false),
  proof: linear_arithmetic{
    definitions: [before, breaksFreed]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksServiceTime,
  parameters: [service : Nat],
  result: Bool,
  body: ((service <=? 3) && (not ((1 <=? (serviceSlots service)) && ((serviceSlots service) <=? 4))))
}

theorem{
  name: every_service_takes_time,
  parameters: [service : Nat],
  statement: ((breaksServiceTime service) = false),
  proof: linear_arithmetic{
    definitions: [breaksServiceTime, serviceSlots]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksHoursDay,
  parameters: [day : Nat],
  result: Bool,
  body: (not (((opens day) <=? (closes day)) && ((closes day) <=? 48)))
}

theorem{
  name: hours_are_within_the_day,
  parameters: [day : Nat],
  statement: ((breaksHoursDay day) = false),
  proof: linear_arithmetic{
    definitions: [breaksHoursDay, closes, opens]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksService,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((3 <? service) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedService))))
}

theorem{
  name: unknown_service_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksService service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksService, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksStylist,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((service <=? 3) && ((2 <? stylist) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedStylist)))))
}

theorem{
  name: unknown_stylist_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksStylist service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksStylist, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksClosed,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (((closes day) =? 0) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedClosed)))))))
}

theorem{
  name: closed_day_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksClosed service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksClosed, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksHours,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (start <=? 47)))) && ((not ((closes day) =? 0)) && (((start <? (opens day)) || ((closes day) <=? start)) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedHours))))))
}

theorem{
  name: outside_hours_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksHours service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksHours, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLate,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (start <=? 47)))) && (((opens day) <=? start) && ((start <? (closes day)) && (((closes day) <? (start + (serviceSlots service))) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedLate)))))))
}

theorem{
  name: past_closing_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksLate service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksLate, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTaken,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (start <=? 47)))) && (((opens day) <=? start) && (((start + (serviceSlots service)) <=? (closes day)) && ((count <? (maxBookings)) && ((1 <=? clashes) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedTaken))))))))
}

theorem{
  name: taken_time_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksTaken service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksTaken, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksShared,
  parameters: [line : Booking, mine : Booking],
  result: Bool,
  body: (((clash line mine) =? 1) && ((1 <=? (project line length)) && ((1 <=? (project mine length)) && (not ((covers line (project mine stylist) (project mine day) (meet line mine)) && (covers mine (project mine stylist) (project mine day) (meet line mine)))))))
}

theorem{
  name: taken_only_when_a_slot_is_shared,
  parameters: [line : Booking, mine : Booking],
  statement: ((breaksShared line mine) = false),
  proof: linear_arithmetic{
    definitions: [breaksShared, clash, covers, meet, overlap]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksName,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((slotVerdict service stylist day start count clashes) =? (verdictOk)) && ((nameLength =? 0) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedName)))))
}

theorem{
  name: missing_name_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksName service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksName, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksLong,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((slotVerdict service stylist day start count clashes) =? (verdictOk)) && (((maxName) <? nameLength) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedLong)))))
}

theorem{
  name: long_name_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksLong service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksLong, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFull,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: (((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && (start <=? 47)))) && (((opens day) <=? start) && (((start + (serviceSlots service)) <=? (closes day)) && (((maxBookings) <=? count) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedFull)))))))
}

theorem{
  name: full_book_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksFull service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksFull, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksCancelIndex,
  parameters: [index : Nat, count : Nat],
  result: Bool,
  body: ((((judgeCancel index count) =? (verdictOk)) && (not ((1 <=? index) && (index <=? count)))) || ((not ((judgeCancel index count) =? (verdictOk))) && (((1 <=? index) && (index <=? count)) || (not ((judgeCancel index count) =? (refusedMissing))))))
}

theorem{
  name: cancel_only_existing,
  parameters: [index : Nat, count : Nat],
  statement: ((breaksCancelIndex index count) = false),
  proof: linear_arithmetic{
    definitions: [breaksCancelIndex, judgeCancel, refusedMissing, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksDay,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((service <=? 3) && ((stylist <=? 2) && ((6 <? day) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedDay))))))
}

theorem{
  name: unknown_day_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksDay service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksDay, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTime,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  result: Bool,
  body: ((service <=? 3) && ((stylist <=? 2) && ((day <=? 6) && ((not ((closes day) =? 0)) && ((47 <? start) && (not ((judgeBook service stylist day start nameLength count clashes) =? (refusedTime))))))))
}

theorem{
  name: malformed_time_refused,
  parameters: [service : Nat, stylist : Nat, day : Nat, start : Nat, nameLength : Nat, count : Nat, clashes : Nat],
  statement: ((breaksTime service stylist day start nameLength count clashes) = false),
  proof: linear_arithmetic{
    definitions: [breaksTime, closes, judgeBook, maxBookings, maxName, opens, refusedClosed, refusedDay, refusedFull, refusedHours, refusedLate, refusedLong, refusedName, refusedService, refusedStylist, refusedTaken, refusedTime, serviceSlots, slotVerdict, verdictOk]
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
  name: breaksClock,
  parameters: [tens : Nat, ones : Nat, minuteTens : Nat, minuteOnes : Nat],
  result: Bool,
  body: ((not ((halfOf tens ones minuteTens minuteOnes) =? (noNumber))) && (not (((halfOf tens ones minuteTens minuteOnes) <=? 47) && ((minuteOnes =? 0) && ((minuteTens =? 0) || (minuteTens =? 3))))))
}

theorem{
  name: clock_time_is_a_half_hour,
  parameters: [tens : Nat, ones : Nat, minuteTens : Nat, minuteOnes : Nat],
  statement: ((breaksClock tens ones minuteTens minuteOnes) = false),
  proof: linear_arithmetic{
    definitions: [breaksClock, halfOf, noNumber]
  },
  axioms: [Quot.sound, propext]
}

definition{
  name: application,
  parameters: [],
  result: Foundation.View.Text.V1.Model::TextApplication,
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Booking", cargoName := "prism-booking", cargoVersion := "0.1.0", cargoDescription := "Keeps a salon's bookings for one week: lists the free times for a service, a stylist and a day, books one and cancels one, and never lets two bookings of one stylist overlap.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "menu" : Bytes), response := 0x6f6b206d656e750a73657276696365206375742036302035322043757420616e642066696e6973680a7365727669636520636f6c6f7572203132302031313820436f6c6f757220616e6420676c6f73730a7365727669636520626c6f77647279203330203332205761736820616e6420626c6f772d6472790a736572766963652072657374796c652039302037342052657374796c650a7374796c697374206164612041646120576869746c6f636b3a2053656e696f72207374796c6973740a7374796c697374206e6f6f72204e6f6f72204861646461643a20436f6c6f75726973740a7374796c697374207468656f205468656f204c696e6471766973743a205374796c6973740a646179206d6f6e2030393a30302031373a3030204d6f6e6461790a646179207475652030393a30302031373a303020547565736461790a646179207765642030393a30302031373a3030205765646e65736461790a646179207468752030393a30302031393a30302054687572736461790a646179206672692030393a30302031373a3030204672696461790a646179207361742030393a30302031353a30302053617475726461790a6461792073756e20636c6f7365642053756e646179}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "list" : Bytes), response := (prim append (prim utf8_encode "ok bookings=0 booked=0" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=0 booked=0" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=4 booked=10" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut ada tue" : Bytes), response := (prim utf8_encode "ok free 09:00 09:30 10:00 10:30 11:00 11:30 12:00 12:30 13:00 13:30 14:00 14:30 15:00 15:30 16:00" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free cut ada tue" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok free 09:00 11:00 11:30 12:00 15:00 15:30 16:00" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free colour ada tue" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok free 11:00 15:00" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free blowdry noor thu" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok free 09:30 10:00 10:30 11:00 11:30 12:00 12:30 13:00 13:30 14:00 14:30 15:00 15:30 16:00 16:30 17:00 17:30 18:00 18:30" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free restyle theo sat" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok free 09:00 09:30 10:00 10:30 11:00 11:30 12:00" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free colour theo sat" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok free 09:00 09:30 10:00 10:30 11:00 11:30" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut ada sun" : Bytes), response := (prim utf8_encode "ok closed" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free cut noor sun" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "ok closed" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free colour noor thu" : Bytes), response := (prim utf8_encode "ok free 09:00 09:30 10:00 10:30 11:00 11:30 12:00 12:30 13:00 13:30 14:00 14:30 15:00 15:30 16:00 16:30 17:00" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10:00 Maya Lind" : Bytes), response := (prim append (prim utf8_encode "ok bookings=1 booked=2 at=1" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book colour ada tue 13:00 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=2 booked=6 at=2" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim utf8_encode "0113001 Jo Park" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry noor thu 09:00 Sam Okoro" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim utf8_encode "0113001 Jo Park" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=3 booked=7 at=3" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "1309002 Sam Okoro" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book restyle theo sat 13:30 Priya Nair" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "1309002 Sam Okoro" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=4 booked=10 at=4" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry ada mon 09:00 Wen" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=11 at=1" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0009002 Wen" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 11:00 Lee Adeyemi" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=12 at=2" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0111000 Lee Adeyemi" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 09:00 Kit" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=12 at=1" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0109000 Kit" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry ada tue 12:30 Ari" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=11 at=2" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0112302 Ari" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 15:00 Zed" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=12 at=3" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0115000 Zed" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book restyle noor thu 17:30 Late Thursday" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=13 at=4" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1317303 Late Thursday" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry theo sat 14:30 Last one" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "1309002 Sam Okoro" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=4 booked=8 at=4" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2514302 Last one" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut noor wed 16:00 Closing cut" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=5 booked=12 at=3" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1216000 Closing cut" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book colour theo fri 09:00 A name of twenty-four b." : Bytes), response := (prim append (prim utf8_encode "ok bookings=1 booked=4 at=1" : Bytes) (prim append 0x0a (prim utf8_encode "2409001 A name of twenty-four b." : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x626f6f6b20637574207468656f207765642031323a3030205a6fc3ab204272c3a46e6e737472c3b66d, response := 0x6f6b20626f6f6b696e67733d3120626f6f6b65643d322061743d310a32323132303030205a6fc3ab204272c3a46e6e737472c3b66d}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book perm ada tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book Cut ada tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free perm ada tue" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut maya tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown stylist." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book perm maya tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut maya tue" : Bytes), response := (prim utf8_encode "Unknown stylist." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada sun  " : Bytes), response := (prim utf8_encode "The salon is closed that day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada sun 10:15 Maya" : Bytes), response := (prim utf8_encode "The salon is closed that day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada sun 10:00 Maya" : Bytes), response := (prim utf8_encode "The salon is closed that day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book colour theo sun 09:00 Maya" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "The salon is closed that day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 08:30 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 17:00 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 23:30 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 00:00 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book blowdry theo sat 15:00 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut noor thu 19:00 Maya" : Bytes), response := (prim utf8_encode "That time is outside opening hours." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 16:30 Maya" : Bytes), response := (prim utf8_encode "That service would run past closing." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book colour ada tue 15:30 Maya" : Bytes), response := (prim utf8_encode "That service would run past closing." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book restyle theo sat 14:00 Maya" : Bytes), response := (prim utf8_encode "That service would run past closing." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book colour noor thu 17:30 Maya" : Bytes), response := (prim utf8_encode "That service would run past closing." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book restyle ada fri 16:00 Maya" : Bytes), response := (prim utf8_encode "That service would run past closing." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 10:00 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 09:30 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 10:30 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book colour ada tue 11:30 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry ada tue 14:30 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book colour ada tue 09:00 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book blowdry noor thu 09:00 Other" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "That stylist is already booked then." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10:00" : Bytes), response := (prim utf8_encode "A booking needs a name." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10:00 " : Bytes), response := (prim utf8_encode "A booking needs a name." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 12:00" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "A booking needs a name." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10:00 A name of twenty-five by." : Bytes), response := (prim utf8_encode "The name is too long." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut ada tue 12:00 Bartholomew Featherstonehaugh" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "The name is too long." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x626f6f6b20637574206e6f6f72207468752031303a3030204f6e65206d6f72650a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333, response := (prim utf8_encode "The book is full: cancel a booking first." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6672656520637574206e6f6f72207468750a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333, response := (prim utf8_encode "ok free" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6c6973740a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333, response := 0x6f6b20626f6f6b696e67733d343820626f6f6b65643d34380a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x626f6f6b20637574206e6f6f72207468752031303a303020546865206c6173740a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a3032313630303220477565737420323332, response := 0x6f6b20626f6f6b696e67733d343820626f6f6b65643d34392061743d34380a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3133313030303020546865206c617374}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x63616e63656c2034380a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333, response := 0x6f6b20626f6f6b696e67733d343720626f6f6b65643d34370a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a3032313630303220477565737420323332}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6672656520626c6f7764727920616461206d6f6e0a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a3032313633303220477565737420323333, response := (prim utf8_encode "ok free" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 1" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=3 booked=8" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 2" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=3 booked=6" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 4" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=3 booked=7" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "1309002 Sam Okoro" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 1" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=0 booked=0" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 03" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim append (prim utf8_encode "ok bookings=3 booked=9" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 0" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such booking." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 5" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such booking." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "cancel 1" : Bytes), response := (prim utf8_encode "No such booking." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 99" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "No such booking." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "hello" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "menu please" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "list all" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut ada" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel x" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 100" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "1309002 Sam Okoro" : Bytes) (prim append 0x0a (prim utf8_encode "2513303 Priya Nair" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book  ada tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut  tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown stylist." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada  10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue  Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue  " : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book     " : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free  ada tue" : Bytes), response := (prim utf8_encode "Unknown service." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut  tue" : Bytes), response := (prim utf8_encode "Unknown stylist." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut ada " : Bytes), response := (prim utf8_encode "Unknown day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10:15 Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 9:30 Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 24:00 Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue 10.30 Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada tue ten Maya" : Bytes), response := (prim utf8_encode "Choose a time on the half-hour, like 10:30." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada funday 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "free cut ada funday" : Bytes), response := (prim utf8_encode "Unknown day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "book cut ada Tue 10:00 Maya" : Bytes), response := (prim utf8_encode "Unknown day." : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim utf8_encode "0110301 Overlap" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0110000 Maya Lind" : Bytes) (prim append 0x0a (prim utf8_encode "" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110000" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 " : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110000Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "3110000 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0710000 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110004 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110150 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0108000 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0116300 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0610000 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "2514303 Priya Nair" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 A name of twenty-five by." : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "list" : Bytes) (prim append 0x0a (prim utf8_encode "x110000 Maya" : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "book cut theo fri 10:00 Maya" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "free cut theo fri" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim append (prim utf8_encode "cancel 1" : Bytes) (prim append 0x0a (prim append (prim utf8_encode "0113001 Jo Park" : Bytes) (prim append 0x0a (prim utf8_encode "0110000 Maya Lind" : Bytes) : Bytes) : Bytes) : Bytes) : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6c6973740a30303039303032204775657374203031380a30303039333032204775657374203031390a30303130303032204775657374203032300a30303130333032204775657374203032310a30303131303032204775657374203032320a30303131333032204775657374203032330a30303132303032204775657374203032340a30303132333032204775657374203032350a30303133303032204775657374203032360a30303133333032204775657374203032370a30303134303032204775657374203032380a30303134333032204775657374203032390a30303135303032204775657374203033300a30303135333032204775657374203033310a30303136303032204775657374203033320a30303136333032204775657374203033330a30313039303032204775657374203131380a30313039333032204775657374203131390a30313130303032204775657374203132300a30313130333032204775657374203132310a30313131303032204775657374203132320a30313131333032204775657374203132330a30313132303032204775657374203132340a30313132333032204775657374203132350a30313133303032204775657374203132360a30313133333032204775657374203132370a30313134303032204775657374203132380a30313134333032204775657374203132390a30313135303032204775657374203133300a30313135333032204775657374203133310a30313136303032204775657374203133320a30313136333032204775657374203133330a30323039303032204775657374203231380a30323039333032204775657374203231390a30323130303032204775657374203232300a30323130333032204775657374203232310a30323131303032204775657374203232320a30323131333032204775657374203232330a30323132303032204775657374203232340a30323132333032204775657374203232350a30323133303032204775657374203232360a30323133333032204775657374203232370a30323134303032204775657374203232380a30323134333032204775657374203232390a30323135303032204775657374203233300a30323135333032204775657374203233310a30323136303032204775657374203233320a30323136333032204775657374203233330a3133303930303220466f7274792d6e696e65, response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x6c6973742078787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878, response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector)))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (2048 : UInt32), responseMaximum := (2048 : UInt32), guestAllocationMaximum := (16384 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Booking", heading := "Booking", inputLabel := "A command, a newline, then the bookings the model last answered", submitLabel := "Send", outputLabel := "The answer, then the next bookings", inputError := "invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{
  "schema": "prism/theme/1",
  "preset": "paper"
}
```

## app/view/app.js

```js
// Verbena's booking page. The model decides everything: the services and their lengths, the opening hours, which
// times are free, and every refusal. This file sends a command with the bookings the model last answered, and shows
// what comes back. No rule lives here (R1).
//
// The protocol, one request and one answer, both plain text:
//   request  <command>\n<bookings>
//   command  menu | list | free <service> <stylist> <day> | book <service> <stylist> <day> <HH:MM> <name> | cancel <n>
//   answer   ok menu, then a line per service, stylist and day
//            ok bookings=<n> booked=<half-hours>[ at=<n>]\n<bookings>      (list, book, cancel)
//            ok free <HH:MM> ...   or   ok closed                           (free)
//            or one refusal sentence, and then the bookings are unchanged.
//   bookings one line each, in the model's order: <stylist><day><HHMM><service> <name>, digits naming the menu's rows
const { invoke } = globalThis.prism;
const { ui } = globalThis;
const { h } = ui;

const $ = (id) => document.getElementById(id);
const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const KEY = 'prism-booking-state';

// Which step a refusal belongs to: the model's registered refusal sentences, matched exactly.
const PLACE = {
  'Unknown service.': 'service',
  'Unknown stylist.': 'stylist',
  'Unknown day.': 'day',
  'The salon is closed that day.': 'day',
  'Choose a time on the half-hour, like 10:30.': 'time',
  'That time is outside opening hours.': 'time',
  'That service would run past closing.': 'time',
  'That stylist is already booked then.': 'time',
  'A booking needs a name.': 'name',
  'The name is too long.': 'name',
};
const PLACES = ['service', 'stylist', 'day', 'time', 'name'];

const menu = { services: [], stylists: [], days: [] }; // what the model offers, in its order
let state = ''; // the bookings the model last answered, sent back with every request
let pending = 0; // the booking the cancel dialog asks about
let asked = 0; // the latest request for free times; an older answer is dropped

const remember = (text) => { try { localStorage.setItem(KEY, text); } catch { /* storage is optional */ } };
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const send = (command) => invoke(state ? `${command}\n${state}` : command);
const picked = (name) => document.querySelector(`input[name=${name}]:checked`)?.value ?? '';
const named = (rows, word) => rows.find((row) => row.word === word);

// The menu: one line per service, stylist and day, as the model wrote them.
function readMenu(answer) {
  for (const line of answer.split('\n').slice(1)) {
    const [kind, word, ...rest] = line.split(' ');
    if (kind === 'service') menu.services.push({ word, minutes: rest[0], price: pounds.format(Number(rest[1])), title: rest.slice(2).join(' ') });
    if (kind === 'stylist') { const [name, role] = rest.join(' ').split(': '); menu.stylists.push({ word, name, role }); }
    if (kind === 'day') { const closed = rest[0] === 'closed'; menu.days.push({ word, closed, hours: closed ? 'Closed' : `${rest[0]} to ${rest[1]}`, title: rest.slice(closed ? 1 : 2).join(' ') }); }
  }
}

// One option as a card: a radio in its label, a title and a quiet second line.
function choice(name, value, title, line) {
  const input = h('input', { type: 'radio', name, value });
  return h('label', { slot: 'choice' }, input, h('span', { class: 'font-medium' }, title), line ? h('span', { class: 'text-muted-foreground' }, line) : null);
}

function drawMenu() {
  $('service').replaceChildren(...menu.services.map((s) => choice('service', s.word, s.title, `${s.minutes} min · ${s.price}`)));
  $('stylist').replaceChildren(...menu.stylists.map((s) => choice('stylist', s.word, s.name, s.role)));
  $('day').replaceChildren(...menu.days.map((d) => choice('day', d.word, d.title, d.hours)));
  $('hours').replaceChildren(...menu.days.map((d) => {
    const hours = h('td', { 'data-align': 'end' }, d.hours);
    hours.classList.add(d.closed ? 'text-muted-foreground' : 'tabular-nums');
    return h('tr', null, h('td', { class: 'font-medium' }, d.title), hours);
  }));
}

// A line of the bookings, read against the menu.
function read(line) {
  return { stylist: menu.stylists[Number(line[0])], day: menu.days[Number(line[1])], time: `${line.slice(2, 4)}:${line.slice(4, 6)}`, service: menu.services[Number(line[6])], name: line.slice(8) };
}
const lines = () => (state ? state.split('\n') : []);
const span = (halfHours) => { const hours = Math.floor(halfHours / 2); return `${hours ? `${hours} h` : ''}${hours && halfHours % 2 ? ' ' : ''}${halfHours % 2 ? '30 min' : ''}`; };

// Take an `ok bookings=…` answer: keep its bookings and draw them.
function accept(answer) {
  const cut = answer.indexOf('\n');
  const figures = Object.fromEntries(answer.slice(0, cut).split(' ').slice(1).map((w) => w.split('=')));
  state = answer.slice(cut + 1);
  remember(state);
  const items = lines().map((line, i) => {
    const b = read(line);
    // The icon is named with dataset.icon and a literal, where the build finds it and compiles it into prism.css.
    const cross = h('span', { slot: 'icon', 'aria-hidden': 'true' });
    cross.dataset.icon = 'x';
    const cancel = h('button', {
      slot: 'button', variant: 'ghost', size: 'icon', type: 'button', 'data-open': 'cancel-dialog', 'data-tooltip': 'Cancel',
      'aria-label': `Cancel ${b.service.title} for ${b.name}, ${b.day.title} at ${b.time}`,
      onclick: () => { pending = i + 1; $('cancel-text').textContent = `${b.service.title} with ${b.stylist.name}, ${b.day.title} at ${b.time}, for ${b.name}. The time becomes free at once.`; },
    }, cross);
    return h('li', { slot: 'item', variant: 'outline' },
      h('div', { slot: 'item-media' }, h('span', { slot: 'avatar', 'data-name': b.stylist.name, 'aria-hidden': 'true' })),
      h('div', { slot: 'item-content' },
        h('div', { slot: 'item-title' }, `${b.day.title} ${b.time} · ${b.name}`),
        h('p', { slot: 'item-description' }, `${b.service.title} with ${b.stylist.name}`)),
      h('div', { slot: 'item-actions' }, cancel));
  });
  const count = Number(figures.bookings);
  $('booking-list').replaceChildren(...items);
  $('booking-list').hidden = count === 0;
  $('bookings-empty').hidden = count !== 0;
  $('bookings-loading').hidden = true;
  $('bookings-description').textContent = count === 0 ? 'This week' : `${count} this week, ${span(Number(figures.booked))} in the chair`;
  $('count').textContent = String(count);
  $('count').setAttribute('aria-label', `${count} booked`);
  $('count').hidden = count === 0;
  $('main').removeAttribute('aria-busy');
  return figures;
}

// Refusals: show the model's own words under the step they concern, and clear them on the next try.
function showError(name, words) {
  const control = $(name);
  const error = $(`${name}-error`);
  $(`${name}-field`).toggleAttribute('data-invalid', true);
  control.setAttribute('aria-invalid', 'true');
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
  if ($(`${name}-hint`) && name === 'name') $(name).setAttribute('aria-describedby', 'name-hint'); else $(name).removeAttribute('aria-describedby');
  $(`${name}-error`).hidden = true;
}
function refused(words) {
  const place = PLACE[words];
  if (place) { showError(place, words); return; }
  $('book-alert-text').textContent = words;
  $('book-alert').hidden = false;
}
function failed(error) {
  $('failure-text').textContent = error && error.message ? error.message : String(error);
  $('failure').hidden = false;
  $('main').removeAttribute('aria-busy');
}

// The free times for the service, stylist and day chosen: only what the model lists.
async function showTimes() {
  const service = picked('service'), stylist = picked('stylist'), day = picked('day');
  const mine = asked += 1;
  clearError('time');
  if (!service || !stylist || !day) {
    $('time-hint').hidden = false;
    $('time').hidden = true;
    $('time-empty').hidden = true;
    return;
  }
  let answer;
  try { answer = await send(`free ${service} ${stylist} ${day}`); } catch (error) { failed(error); return; }
  if (mine !== asked) return;
  const times = answer.startsWith('ok free') ? answer.split(' ').slice(2) : [];
  const kept = picked('time');
  $('time-hint').hidden = true;
  $('time').replaceChildren(...times.map((t) => { const c = choice('time', t, t, null); c.classList.add('text-center', 'tabular-nums'); if (t === kept) c.firstChild.checked = true; return c; }));
  $('time').hidden = times.length === 0;
  $('time-empty').hidden = times.length !== 0 || !answer.startsWith('ok ');
  if (answer === 'ok closed') {
    $('time-empty-title').textContent = `Closed on ${named(menu.days, day).title}`;
    $('time-empty-text').textContent = 'Pick another day to see its free times.';
  } else if (times.length === 0 && answer.startsWith('ok ')) {
    $('time-empty-title').textContent = `No free times on ${named(menu.days, day).title}`;
    $('time-empty-text').textContent = `${named(menu.stylists, stylist).name} has no room for it that day. Try another day or stylist.`;
  } else if (!answer.startsWith('ok ')) {
    showError(PLACE[answer] ?? 'time', answer);
  }
}

for (const name of ['service', 'stylist', 'day']) $(name).addEventListener('change', () => { clearError(name); showTimes(); });
$('time').addEventListener('change', () => clearError('time'));
$('name').addEventListener('input', () => clearError('name'));

async function busy(button, work) {
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try { return await work(); } catch (error) { failed(error); return null; } finally { button.disabled = false; button.removeAttribute('aria-busy'); }
}

// Confirm: send what is chosen, as it is. The model says what is missing or not allowed.
$('book').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('confirm');
  if (button.disabled) return;
  for (const name of PLACES) clearError(name);
  $('book-alert').hidden = true;
  $('booked').hidden = true;
  const answer = await busy(button, () => send(`book ${picked('service')} ${picked('stylist')} ${picked('day')} ${picked('time')} ${$('name').value.trim()}`));
  if (answer === null) return;
  if (!answer.startsWith('ok ')) { refused(answer); return; }
  const figures = accept(answer);
  const b = read(lines()[Number(figures.at) - 1]);
  $('booked-title').textContent = `Booked: ${b.service.title} with ${b.stylist.name}`;
  $('booked-text').textContent = `${b.day.title} at ${b.time}, ${b.service.minutes} min, ${b.service.price}, under the name ${b.name}.`;
  $('booked').hidden = false;
  $('name').value = '';
  await showTimes();
});

// Cancel a booking, after the dialog confirms it.
$('cancel-confirm').addEventListener('click', async () => {
  const answer = await busy($('cancel-confirm'), () => send(`cancel ${pending}`));
  $('cancel-dialog').close();
  if (answer === null) return;
  if (!answer.startsWith('ok ')) { ui.toast(answer, { variant: 'destructive' }); return; }
  accept(answer);
  $('booked').hidden = true;
  ui.toast('Booking cancelled');
  await showTimes();
});

// The landing screen's buttons go to a section of this page.
for (const link of document.querySelectorAll('[data-go]')) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    $(link.dataset.go).scrollIntoView({ behavior: ui.reduced() ? 'auto' : 'smooth', block: 'start' });
  });
}

// The first answers: the menu, then the bookings this browser kept, if the model accepts them, or an empty book.
(async () => {
  try {
    readMenu(await invoke('menu'));
    drawMenu();
    state = recall() ?? '';
    let answer = await send('list');
    if (!answer.startsWith('ok ')) { state = ''; answer = await send('list'); }
    accept(answer);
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
  <title>Verbena</title>
  <!--
    Verbena, a salon's booking page: a landing screen, then the booking as four numbered steps. It is built from the
    Prism design system alone (prism-code design lists it), and every rule is the model's (app/src/): the services,
    the opening hours, which times are free and every refusal. The page sends a command with the bookings the model
    last answered and draws what comes back.
  -->
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="prism.css">
  <script src="prism-ui.js"></script>
  <script type="module" src="prism.js"></script>
  <script type="module" src="app.js"></script>
</head>
<body>
  <div data-slot="app">
    <header data-slot="toolbar" class="px-4 md:px-8">
      <div data-slot="brand">
        <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="scissors"></span></span>
        <span data-slot="brand-name">Verbena</span>
      </div>
      <nav class="flex items-center gap-2" aria-label="Sections">
        <a data-slot="button" data-variant="ghost" href="#bookings" data-go="bookings">Your bookings<span data-slot="badge" data-variant="secondary" id="count" hidden></span></a>
        <a data-slot="button" href="#book" data-go="book" class="hidden sm:inline-flex">Book a visit</a>
      </nav>
    </header>

    <main data-slot="page" id="main" class="grid gap-12 pb-16" aria-busy="true">
      <div class="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
        <section data-slot="hero">
          <span data-slot="badge" data-variant="chip"><span data-slot="icon" data-icon="sparkles" aria-hidden="true"></span>Now booking this week</span>
          <h1>Good hair.<br>No waiting.</h1>
          <p>Choose a service, a stylist and a time that is truly free. A proved model keeps the book, so no chair is ever promised twice.</p>
          <div class="flex items-center gap-6 flex-wrap">
            <a data-slot="button" data-size="xl" href="#book" data-go="book">Book a visit <span data-slot="icon" data-icon="arrow-right" aria-hidden="true"></span></a>
            <a data-slot="button" data-variant="link" href="#bookings" data-go="bookings">See your bookings</a>
          </div>
        </section>

        <section data-slot="card" class="lg:my-8" aria-labelledby="hours-title">
          <div data-slot="card-header">
            <h2 data-slot="card-title" id="hours-title" class="font-display font-normal text-2xl">Open this week</h2>
            <p data-slot="card-description" class="text-base">Appointments start on the half-hour. The last one ends at closing.</p>
          </div>
          <div class="px-6"><hr data-slot="separator"></div>
          <div data-slot="card-content">
            <table data-slot="table">
              <caption class="sr-only">Opening hours this week</caption>
              <thead class="sr-only"><tr><th scope="col">Day</th><th scope="col">Hours</th></tr></thead>
              <tbody id="hours">
                <tr><td><span data-slot="skeleton" class="block h-4 w-24" aria-hidden="true"></span></td><td data-align="end"><span data-slot="skeleton" class="inline-block h-4 w-24" aria-hidden="true"></span></td></tr>
                <tr><td><span data-slot="skeleton" class="block h-4 w-24" aria-hidden="true"></span></td><td data-align="end"><span data-slot="skeleton" class="inline-block h-4 w-24" aria-hidden="true"></span></td></tr>
                <tr><td><span data-slot="skeleton" class="block h-4 w-24" aria-hidden="true"></span></td><td data-align="end"><span data-slot="skeleton" class="inline-block h-4 w-24" aria-hidden="true"></span></td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div data-slot="alert" data-variant="destructive" role="alert" id="failure" hidden>
        <p data-slot="alert-title">The model could not answer</p>
        <p data-slot="alert-description" id="failure-text"></p>
      </div>

      <div class="grid gap-8 lg:grid-cols-5 items-start">
        <form data-slot="card" id="book" class="lg:col-span-3" aria-labelledby="book-title" novalidate autocomplete="off">
          <div data-slot="card-header">
            <h2 data-slot="card-title" id="book-title" class="font-display font-normal text-2xl">Book a visit</h2>
            <p data-slot="card-description" class="text-base">Four steps. The model checks each one.</p>
          </div>
          <div data-slot="card-content" class="grid gap-8">
            <ol data-slot="steps">
              <li data-slot="step" id="service-step">
                <h3 data-slot="step-title" id="service-title">Choose a service</h3>
                <div data-slot="field" id="service-field">
                  <div data-slot="choice-group" role="radiogroup" id="service" aria-labelledby="service-title" class="grid gap-3 sm:grid-cols-2">
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                  </div>
                  <p data-slot="field-error" id="service-error" hidden></p>
                </div>
              </li>
              <li data-slot="step" id="stylist-step">
                <h3 data-slot="step-title" id="stylist-title">Choose a stylist</h3>
                <div data-slot="field" id="stylist-field">
                  <div data-slot="choice-group" role="radiogroup" id="stylist" aria-labelledby="stylist-title" class="grid gap-3 sm:grid-cols-3">
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                  </div>
                  <p data-slot="field-error" id="stylist-error" hidden></p>
                </div>
              </li>
              <li data-slot="step" id="time-step">
                <h3 data-slot="step-title" id="day-title">Pick a day and time</h3>
                <div data-slot="field" id="day-field">
                  <div data-slot="choice-group" role="radiogroup" id="day" aria-labelledby="day-title" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                    <div data-slot="skeleton" class="h-16 w-full" aria-hidden="true"></div>
                  </div>
                  <p data-slot="field-error" id="day-error" hidden></p>
                </div>
                <div data-slot="field" id="time-field">
                  <p id="time-title" class="pt-2 text-sm font-medium">Free times</p>
                  <p class="text-sm text-muted-foreground" id="time-hint">Choose a service, a stylist and a day to see the free times.</p>
                  <div data-slot="choice-group" role="radiogroup" id="time" aria-labelledby="time-title" class="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6" hidden></div>
                  <div data-slot="empty" id="time-empty" hidden>
                    <div data-slot="empty-header">
                      <div data-slot="empty-icon" data-variant="icon"><span data-slot="icon" data-icon="calendar" aria-hidden="true"></span></div>
                      <h4 data-slot="empty-title" id="time-empty-title"></h4>
                      <p data-slot="empty-description" id="time-empty-text"></p>
                    </div>
                  </div>
                  <p data-slot="field-error" id="time-error" hidden></p>
                </div>
              </li>
              <li data-slot="step" id="details-step">
                <h3 data-slot="step-title">Your details</h3>
                <div data-slot="field-group">
                  <div data-slot="field" id="name-field">
                    <label data-slot="field-label" for="name">Name</label>
                    <input data-slot="input" id="name" name="name" placeholder="Maya Lind" autocomplete="off" aria-describedby="name-hint">
                    <p data-slot="field-description" id="name-hint">The name the booking is kept under.</p>
                    <p data-slot="field-error" id="name-error" hidden></p>
                  </div>
                </div>
              </li>
            </ol>
            <div data-slot="alert" data-variant="destructive" id="book-alert" hidden>
              <p data-slot="alert-title">Not booked</p>
              <p data-slot="alert-description" id="book-alert-text"></p>
            </div>
            <div data-slot="alert" data-variant="success" role="status" id="booked" hidden>
              <p data-slot="alert-title" id="booked-title"></p>
              <p data-slot="alert-description" id="booked-text"></p>
            </div>
          </div>
          <div data-slot="card-footer">
            <button data-slot="button" data-size="lg" type="submit" id="confirm" class="w-full">Confirm booking</button>
          </div>
        </form>

        <section data-slot="card" id="bookings" class="lg:col-span-2" aria-labelledby="bookings-title">
          <div data-slot="card-header">
            <h2 data-slot="card-title" id="bookings-title" class="font-display font-normal text-2xl">Your bookings</h2>
            <p data-slot="card-description" class="text-base" id="bookings-description">This week</p>
          </div>
          <div data-slot="card-content">
            <ul data-slot="item-group" id="booking-list" class="list-none gap-3" aria-labelledby="bookings-title" hidden></ul>
            <div data-slot="empty" id="bookings-empty" hidden>
              <div data-slot="empty-header">
                <div data-slot="empty-icon" data-variant="icon"><span data-slot="icon" data-icon="calendar" aria-hidden="true"></span></div>
                <h3 data-slot="empty-title">No bookings yet</h3>
                <p data-slot="empty-description">Book a visit and it appears here.</p>
              </div>
              <div data-slot="empty-content"><a data-slot="button" data-variant="outline" href="#book" data-go="book">Book a visit</a></div>
            </div>
            <div class="grid gap-3" id="bookings-loading">
              <div data-slot="skeleton" class="h-12 w-full" aria-hidden="true"></div>
              <div data-slot="skeleton" class="h-12 w-full" aria-hidden="true"></div>
            </div>
          </div>
        </section>
      </div>

      <aside data-slot="tip">
        <span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span>
        <strong>Proved</strong>
        <p>No two bookings of one stylist can share a half-hour. Lean's kernel checked the rule; this page only shows what the model answers.</p>
      </aside>
    </main>
  </div>

  <dialog data-slot="dialog" id="cancel-dialog" aria-labelledby="cancel-title">
    <div data-slot="dialog-header">
      <h2 data-slot="dialog-title" id="cancel-title">Cancel this booking?</h2>
      <p data-slot="dialog-description" id="cancel-text"></p>
    </div>
    <div data-slot="dialog-footer">
      <button data-slot="button" data-variant="outline" type="button" data-close>Keep it</button>
      <button data-slot="button" data-variant="destructive" type="button" id="cancel-confirm">Cancel booking</button>
    </div>
  </dialog>
</body>
</html>
```
