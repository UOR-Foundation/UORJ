# Reference app: messenger

Written by scripts/design-reference.mjs from examples/design/ in the PrismPM repository. Imitate its structure; take the model's protocol from your own model.

A reference app for Prism's design system (DK-54). The product is called Hearth. It shows how to build a conversation app: three conversations with
unread counts, message validation, a slash command and a demo contact who replies, all decided by a LexLean model.
The page is built only from the catalogue, and the model works without a network.

Rebuild it from nothing but prism-code:

```bash
node examples/design/build.mjs messenger <out-dir>
```

This folder holds only the files that differ from a fresh `prism-code init`: the model (`app/src/App.lex.tex`), the
page (`app/view/`), its look (`app/design/theme.json` and the words in `app/DESIGN.md`), the register (`model/ids.toml`), its scenarios (`features/suites/app.feature`) and the
`CONFORMANCE.md` that `build` generates from them. `lexlean.toml` and `lexlean.lock` are the template's, unchanged.

## app/DESIGN.md

```markdown
# Hearth, the look

Hearth is a warm messenger, set on paper rather than white, with one accent.

- Theme: the `terracotta` preset (`app/design/theme.json`), unchanged. That is warm paper, a terracotta accent (#a2462a in light, #f0a487 in dark) and larger radii on surfaces.
- Type: the display face is the preset's serif, a stack that every system has: Iowan Old Style, Palatino Linotype, Palatino, URW Palladio L, P052, Book Antiqua, Georgia, then the generic serif. It sets the wordmark, the conversation's name and the empty state's title at regular weight. Everything else is the brand's sans.
- One accent: terracotta marks the send button, the wordmark's mark, unread counts, my own bubbles and the tint behind contacts' initials. Everything else is ink and paper.
- Icons: few, each with a job. They are the wordmark's mark (message-circle), search, send, the proof mark (shield-check) and the empty conversation.
- Rhythm: 16 px of space around the sidebar, 24 px of padding in the conversation's header, tinted avatars (`data-tone="tint"`) in shadcn `item` rows, and a centred column for the thread and the composer.
- Modes: light, dark and immersive, all from the preset and the catalogue. The page has no colour of its own.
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
definition{name: maximumText, parameters: [], result: Nat, body: 280}

definition{name: maximumCount, parameters: [], result: Nat, body: 99}

definition{name: maximumUnread, parameters: [], result: Nat, body: 9}

definition{name: verdictOk, parameters: [], result: Nat, body: 0}

definition{name: verdictEmpty, parameters: [], result: Nat, body: 1}

definition{name: verdictTooLong, parameters: [], result: Nat, body: 2}

definition{name: verdictFull, parameters: [], result: Nat, body: 3}

definition{name: noConversation, parameters: [], result: Nat, body: 3}

definition{name: verbInit, parameters: [], result: Nat, body: 1768843636}

definition{name: verbOpen, parameters: [], result: Nat, body: 1869636974}

definition{name: verbSend, parameters: [], result: Nat, body: 1936027236}

definition{name: verbPoll, parameters: [], result: Nat, body: 1886350444}

definition{name: commandShrug, parameters: [], result: Nat, body: 52172720076135}

structure{
  name: Conversation,
  type_parameters: [],
  parameters: [],
  fields: [{name: unread, type: Nat}, {name: count, type: Nat}, {name: due, type: Nat}]
}

structure{
  name: State,
  type_parameters: [],
  parameters: [],
  fields: [{name: open, type: Nat}, {name: first, type: Conversation}, {name: second, type: Conversation}, {name: third, type: Conversation}]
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
  name: remainderFrom,
  parameters: [value : Nat, divisor : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => value
    | Nat.succ rest => (if (value <? divisor) then value else (remainderFrom (subtract value divisor) divisor rest))),
  recursive_argument: fuel
}

definition{
  name: remainder,
  parameters: [value : Nat, divisor : Nat],
  result: Nat,
  body: (remainderFrom value divisor value)
}

definition{
  name: tensFrom,
  parameters: [value : Nat, fuel : Nat],
  result: Nat,
  body: (match fuel
    | Nat.zero => 0
    | Nat.succ rest => (if (value <? 10) then 0 else (1 + (tensFrom (subtract value 10) rest)))),
  recursive_argument: fuel
}

definition{
  name: valid,
  parameters: [conversation : Conversation],
  result: Bool,
  body: (((project conversation unread) <=? (project conversation count)) && (((project conversation unread) <=? (maximumUnread)) && (((project conversation count) <=? (project conversation due)) && ((project conversation due) <=? (maximumCount)))))
}

definition{
  name: verdict,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Nat,
  body: (if ((length =? 0) || (blank =? 1)) then (verdictEmpty) else (if ((maximumText) <? length) then (verdictTooLong) else (if ((maximumCount) <? ((project conversation count) + 2)) then (verdictFull) else (verdictOk))))
}

definition{
  name: sendTo,
  parameters: [conversation : Conversation, outcome : Nat],
  result: Conversation,
  body: (record Conversation {unread := (project conversation unread), count := (if (outcome =? (verdictOk)) then ((project conversation count) + 1) else (project conversation count)), due := (if ((outcome =? (verdictOk)) && ((project conversation due) <? ((project conversation count) + 2))) then ((project conversation count) + 2) else (project conversation due))})
}

definition{
  name: openIt,
  parameters: [conversation : Conversation],
  result: Conversation,
  body: (record Conversation {unread := 0, count := (project conversation count), due := (project conversation due)})
}

definition{
  name: bump,
  parameters: [unread : Nat],
  result: Nat,
  body: (if (unread <? (maximumUnread)) then (unread + 1) else (maximumUnread))
}

definition{
  name: deliverTo,
  parameters: [conversation : Conversation, isOpen : Nat],
  result: Conversation,
  body: (record Conversation {unread := (if (((project conversation count) <? (project conversation due)) && (not (isOpen =? 1))) then (bump (project conversation unread)) else (project conversation unread)), count := (if ((project conversation count) <? (project conversation due)) then ((project conversation count) + 1) else (project conversation count)), due := (project conversation due)})
}

definition{
  name: same,
  parameters: [left : Conversation, right : Conversation],
  result: Bool,
  body: (((project left unread) =? (project right unread)) && (((project left count) =? (project right count)) && ((project left due) =? (project right due))))
}

definition{
  name: conversationOf,
  parameters: [state : State, index : Nat],
  result: Conversation,
  body: (if (index =? 0) then (project state first) else (if (index =? 1) then (project state second) else (project state third)))
}

definition{
  name: withConversation,
  parameters: [state : State, index : Nat, conversation : Conversation],
  result: State,
  body: (record State {open := (project state open), first := (if (index =? 0) then conversation else (project state first)), second := (if (index =? 1) then conversation else (project state second)), third := (if (index =? 2) then conversation else (project state third))})
}

definition{
  name: withOpen,
  parameters: [state : State, index : Nat],
  result: State,
  body: (record State {open := index, first := (project state first), second := (project state second), third := (project state third)})
}

definition{
  name: validState,
  parameters: [state : State],
  result: Bool,
  body: (((project state open) <=? 2) && ((valid (project state first)) && ((valid (project state second)) && (valid (project state third)))))
}

definition{
  name: initialState,
  parameters: [],
  result: State,
  body: (record State {open := 2, first := (record Conversation {unread := 0, count := 0, due := 2}), second := (record Conversation {unread := 0, count := 0, due := 1}), third := (record Conversation {unread := 0, count := 0, due := 0})})
}

definition{
  name: openState,
  parameters: [state : State, index : Nat],
  result: State,
  body: (withConversation (withOpen state index) index (openIt (conversationOf state index)))
}

definition{
  name: sendState,
  parameters: [state : State, outcome : Nat],
  result: State,
  body: (withConversation state (project state open) (sendTo (conversationOf state (project state open)) outcome))
}

definition{
  name: pollTarget,
  parameters: [state : State],
  result: Nat,
  body: (if ((project (project state first) count) <? (project (project state first) due)) then 0 else (if ((project (project state second) count) <? (project (project state second) due)) then 1 else (if ((project (project state third) count) <? (project (project state third) due)) then 2 else (noConversation))))
}

definition{
  name: pollState,
  parameters: [state : State, index : Nat],
  result: State,
  body: (withConversation state index (deliverTo (conversationOf state index) (if (index =? (project state open)) then 1 else 0)))
}

definition{
  name: mayaLine,
  parameters: [serial : Nat],
  result: Bytes,
  body: (if (serial =? 1) then (prim utf8_encode "Are we still on for dinner tonight?" : Bytes) else (if (serial =? 2) then (prim utf8_encode "I booked a table by the window at Nori, 7:30." : Bytes) else (if ((remainder serial 3) =? 1) then (prim utf8_encode "Perfect, see you there." : Bytes) else (if ((remainder serial 3) =? 0) then (prim utf8_encode "On my way!" : Bytes) else (prim utf8_encode "Ha, fair point." : Bytes)))))
}

definition{
  name: theoLine,
  parameters: [serial : Nat],
  result: Bytes,
  body: (if (serial =? 1) then (prim utf8_encode "The launch deck is ready for your review." : Bytes) else (if (serial =? 2) then (prim utf8_encode "I moved the notes into the shared folder." : Bytes) else (if ((remainder serial 3) =? 1) then (prim utf8_encode "Talk tomorrow at standup?" : Bytes) else (if ((remainder serial 3) =? 0) then (prim utf8_encode "Thanks, I will send the numbers by Friday." : Bytes) else (prim utf8_encode "Good call, I will update the deck." : Bytes)))))
}

definition{
  name: adaLine,
  parameters: [serial : Nat],
  result: Bytes,
  body: (if (serial =? 1) then (prim utf8_encode "Hey, are you around this week?" : Bytes) else (if (serial =? 2) then (prim utf8_encode "Hi! It has been a while. How are you?" : Bytes) else (if ((remainder serial 3) =? 1) then (prim utf8_encode "Ha, that sounds like you." : Bytes) else (if ((remainder serial 3) =? 0) then (prim utf8_encode "Let us catch up properly this weekend." : Bytes) else (prim utf8_encode "Agreed, keep it simple." : Bytes)))))
}

definition{
  name: contactLine,
  parameters: [index : Nat, serial : Nat],
  result: Bytes,
  body: (if (index =? 0) then (mayaLine serial) else (if (index =? 1) then (theoLine serial) else (adaLine serial)))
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
  name: keyFrom,
  parameters: [value : Bytes, offset : Nat, remaining : Nat, accumulated : Nat],
  result: Nat,
  body: (match remaining
    | Nat.zero => accumulated
    | Nat.succ rest => (keyFrom value (offset + 1) rest ((prim multiply accumulated 256 : Nat) + (byteOr value offset)))),
  axioms: [Quot.sound, propext],
  recursive_argument: remaining
}

definition{
  name: isDigit,
  parameters: [byte : Nat],
  result: Bool,
  body: ((48 <=? byte) && (byte <=? 57))
}

definition{
  name: isSpace,
  parameters: [byte : Nat],
  result: Bool,
  body: ((byte =? 32) || ((byte =? 9) || ((byte =? 10) || (byte =? 13))))
}

definition{
  name: digitAt,
  parameters: [value : Bytes, offset : Nat],
  result: Nat,
  body: (subtract (byteOr value offset) 48),
  axioms: [Quot.sound, propext]
}

definition{
  name: digitsFrom,
  parameters: [value : Bytes, offset : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => true
    | Nat.succ rest => (if (isDigit (byteOr value offset)) then (digitsFrom value (offset + 1) rest) else false)),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: blankFrom,
  parameters: [value : Bytes, offset : Nat, fuel : Nat],
  result: Bool,
  body: (match fuel
    | Nat.zero => true
    | Nat.succ rest => (if (isSpace (byteOr value offset)) then (blankFrom value (offset + 1) rest) else false)),
  axioms: [Quot.sound, propext],
  recursive_argument: fuel
}

definition{
  name: conversationAt,
  parameters: [value : Bytes, offset : Nat],
  result: Conversation,
  body: (record Conversation {unread := (digitAt value offset), count := ((prim multiply (digitAt value (offset + 1)) 10 : Nat) + (digitAt value (offset + 2))), due := ((prim multiply (digitAt value (offset + 3)) 10 : Nat) + (digitAt value (offset + 4)))}),
  axioms: [Quot.sound, propext]
}

definition{
  name: stateAt,
  parameters: [value : Bytes],
  result: State,
  body: (record State {open := (digitAt value 5), first := (conversationAt value 6), second := (conversationAt value 11), third := (conversationAt value 16)}),
  axioms: [Quot.sound, propext]
}

definition{
  name: verbOf,
  parameters: [value : Bytes],
  result: Nat,
  body: (keyFrom value 0 4 0),
  axioms: [Quot.sound, propext]
}

definition{
  name: textLength,
  parameters: [value : Bytes],
  result: Nat,
  body: (subtract (Foundation.Bytes::byteLength value) 22)
}

definition{
  name: blankCode,
  parameters: [value : Bytes],
  result: Nat,
  body: (if (blankFrom value 22 (textLength value)) then 1 else 0),
  axioms: [Quot.sound, propext]
}

definition{
  name: isShrug,
  parameters: [value : Bytes],
  result: Bool,
  body: (((textLength value) =? 6) && ((keyFrom value 22 6 0) =? (commandShrug))),
  axioms: [Quot.sound, propext]
}

definition{
  name: storedText,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (isShrug value) then 0xc2af5c5f28e38384295f2fc2af else (match (Foundation.Bytes::sliceBytes value 22 (textLength value))
    | Option.none => 0x
    | Option.some text => text)),
  axioms: [Quot.sound, propext]
}

definition{
  name: digitText,
  parameters: [digit : Nat],
  result: Bytes,
  body: (if (digit =? 0) then (prim utf8_encode "0" : Bytes) else (if (digit =? 1) then (prim utf8_encode "1" : Bytes) else (if (digit =? 2) then (prim utf8_encode "2" : Bytes) else (if (digit =? 3) then (prim utf8_encode "3" : Bytes) else (if (digit =? 4) then (prim utf8_encode "4" : Bytes) else (if (digit =? 5) then (prim utf8_encode "5" : Bytes) else (if (digit =? 6) then (prim utf8_encode "6" : Bytes) else (if (digit =? 7) then (prim utf8_encode "7" : Bytes) else (if (digit =? 8) then (prim utf8_encode "8" : Bytes) else (prim utf8_encode "9" : Bytes))))))))))
}

definition{
  name: twoDigits,
  parameters: [value : Nat],
  result: Bytes,
  body: (prim append (digitText (tensFrom value 10)) (digitText (remainder value 10)) : Bytes)
}

definition{
  name: number,
  parameters: [value : Nat],
  result: Bytes,
  body: (if (value <? 10) then (digitText value) else (twoDigits value))
}

definition{
  name: conversationText,
  parameters: [conversation : Conversation],
  result: Bytes,
  body: (prim append (digitText (project conversation unread)) (prim append (twoDigits (project conversation count)) (twoDigits (project conversation due)) : Bytes) : Bytes)
}

definition{
  name: stateText,
  parameters: [state : State],
  result: Bytes,
  body: (prim append (digitText (project state open)) (prim append (conversationText (project state first)) (prim append (conversationText (project state second)) (conversationText (project state third)) : Bytes) : Bytes) : Bytes)
}

definition{
  name: okState,
  parameters: [state : State],
  result: Bytes,
  body: (prim append (prim utf8_encode "ok " : Bytes) (stateText state) : Bytes)
}

definition{
  name: messageLine,
  parameters: [index : Nat, serial : Nat, author : Bytes, text : Bytes],
  result: Bytes,
  body: (prim append 0x0a (prim append (number index) (prim append (prim utf8_encode " " : Bytes) (prim append (number serial) (prim append (prim utf8_encode " " : Bytes) (prim append author (prim append (prim utf8_encode " " : Bytes) text : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes) : Bytes)
}

definition{
  name: invalidRequest,
  parameters: [],
  result: Bytes,
  body: (prim utf8_encode "invalid request" : Bytes)
}

definition{
  name: refusal,
  parameters: [outcome : Nat],
  result: Bytes,
  body: (if (outcome =? (verdictEmpty)) then (prim utf8_encode "empty message" : Bytes) else (if (outcome =? (verdictTooLong)) then (prim utf8_encode "message too long" : Bytes) else (prim utf8_encode "conversation full" : Bytes)))
}

definition{
  name: initAnswer,
  parameters: [],
  result: Bytes,
  body: (prim append (okState (initialState)) 0x0a4d617961204c696e640a5468656f204772616e740a416461204f6b61666f72 : Bytes)
}

definition{
  name: sendOutcome,
  parameters: [value : Bytes, state : State],
  result: Nat,
  body: (verdict (textLength value) (blankCode value) (conversationOf state (project state open))),
  axioms: [Quot.sound, propext]
}

definition{
  name: sendAnswer,
  parameters: [value : Bytes, state : State],
  result: Bytes,
  body: (if ((sendOutcome value state) =? (verdictOk)) then (prim append (okState (sendState state (verdictOk))) (messageLine (project state open) ((project (conversationOf state (project state open)) count) + 1) (prim utf8_encode "me" : Bytes) (storedText value)) : Bytes) else (refusal (sendOutcome value state))),
  axioms: [Quot.sound, propext]
}

definition{
  name: pollAnswer,
  parameters: [state : State],
  result: Bytes,
  body: (if ((pollTarget state) =? (noConversation)) then (okState state) else (prim append (okState (pollState state (pollTarget state))) (messageLine (pollTarget state) ((project (conversationOf state (pollTarget state)) count) + 1) (prim utf8_encode "them" : Bytes) (contactLine (pollTarget state) ((project (conversationOf state (pollTarget state)) count) + 1))) : Bytes))
}

definition{
  name: openAnswer,
  parameters: [value : Bytes, state : State],
  result: Bytes,
  body: (okState (openState state (digitAt value 22))),
  axioms: [Quot.sound, propext]
}

definition{
  name: accepts,
  parameters: [length : Nat],
  result: Bool,
  body: (length <=? 1024)
}

definition{
  name: wellFormed,
  parameters: [value : Bytes],
  result: Bool,
  body: ((21 <=? (Foundation.Bytes::byteLength value)) && (((byteOr value 4) =? 32) && ((digitsFrom value 5 16) && (validState (stateAt value))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: isOpenRequest,
  parameters: [value : Bytes],
  result: Bool,
  body: (((verbOf value) =? (verbOpen)) && (((Foundation.Bytes::byteLength value) =? 23) && (((byteOr value 21) =? 32) && ((isDigit (byteOr value 22)) && ((digitAt value 22) <=? 2))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: isSendRequest,
  parameters: [value : Bytes],
  result: Bool,
  body: (((verbOf value) =? (verbSend)) && (((Foundation.Bytes::byteLength value) =? 21) || ((byteOr value 21) =? 32))),
  axioms: [Quot.sound, propext]
}

definition{
  name: isPollRequest,
  parameters: [value : Bytes],
  result: Bool,
  body: (((verbOf value) =? (verbPoll)) && ((Foundation.Bytes::byteLength value) =? 21)),
  axioms: [Quot.sound, propext]
}

definition{
  name: dispatch,
  parameters: [value : Bytes],
  result: Bytes,
  body: (if (not (accepts (Foundation.Bytes::byteLength value))) then (invalidRequest) else (if (((Foundation.Bytes::byteLength value) =? 4) && ((verbOf value) =? (verbInit))) then (initAnswer) else (if (not (wellFormed value)) then (invalidRequest) else (if (isPollRequest value) then (pollAnswer (stateAt value)) else (if (isOpenRequest value) then (openAnswer value (stateAt value)) else (if (isSendRequest value) then (sendAnswer value (stateAt value)) else (invalidRequest))))))),
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksEmptyRefused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Bool,
  body: (((length =? 0) || (blank =? 1)) && (not ((verdict length blank conversation) =? (verdictEmpty))))
}

theorem{
  name: empty_is_refused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  statement: ((breaksEmptyRefused length blank conversation) = false),
  proof: linear_arithmetic{definitions: [breaksEmptyRefused, maximumCount, maximumText, verdict, verdictEmpty, verdictFull, verdictOk, verdictTooLong]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksTooLongRefused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Bool,
  body: (((not (blank =? 1)) && ((maximumText) <? length)) && (not ((verdict length blank conversation) =? (verdictTooLong))))
}

theorem{
  name: too_long_is_refused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  statement: ((breaksTooLongRefused length blank conversation) = false),
  proof: linear_arithmetic{definitions: [breaksTooLongRefused, maximumCount, maximumText, verdict, verdictEmpty, verdictFull, verdictOk, verdictTooLong]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksFullRefused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Bool,
  body: (((1 <=? length) && ((length <=? (maximumText)) && ((not (blank =? 1)) && ((maximumCount) <? ((project conversation count) + 2))))) && (not ((verdict length blank conversation) =? (verdictFull))))
}

theorem{
  name: full_is_refused,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  statement: ((breaksFullRefused length blank conversation) = false),
  proof: linear_arithmetic{definitions: [breaksFullRefused, maximumCount, maximumText, verdict, verdictEmpty, verdictFull, verdictOk, verdictTooLong]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAcceptedValid,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Bool,
  body: (((verdict length blank conversation) =? (verdictOk)) && (not ((1 <=? length) && ((length <=? (maximumText)) && ((not (blank =? 1)) && (((project conversation count) + 2) <=? (maximumCount)))))))
}

theorem{
  name: accepted_send_is_valid,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  statement: ((breaksAcceptedValid length blank conversation) = false),
  proof: linear_arithmetic{definitions: [breaksAcceptedValid, maximumCount, maximumText, verdict, verdictEmpty, verdictFull, verdictOk, verdictTooLong]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksRefusedSend,
  parameters: [conversation : Conversation, outcome : Nat],
  result: Bool,
  body: ((not (outcome =? (verdictOk))) && (not (same (sendTo conversation outcome) conversation)))
}

theorem{
  name: refused_send_changes_nothing,
  parameters: [conversation : Conversation, outcome : Nat],
  statement: ((breaksRefusedSend conversation outcome) = false),
  proof: linear_arithmetic{definitions: [breaksRefusedSend, same, sendTo, verdictOk]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksAppendedOnce,
  parameters: [conversation : Conversation, outcome : Nat],
  result: Bool,
  body: ((outcome =? (verdictOk)) && (not (((project (sendTo conversation outcome) count) =? ((project conversation count) + 1)) && ((project (sendTo conversation outcome) unread) =? (project conversation unread)))))
}

theorem{
  name: sent_message_is_appended_once,
  parameters: [conversation : Conversation, outcome : Nat],
  statement: ((breaksAppendedOnce conversation outcome) = false),
  proof: linear_arithmetic{definitions: [breaksAppendedOnce, sendTo, verdictOk]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOpenMarksRead,
  parameters: [conversation : Conversation],
  result: Bool,
  body: (not (((project (openIt conversation) unread) =? 0) && (((project (openIt conversation) count) =? (project conversation count)) && ((project (openIt conversation) due) =? (project conversation due)))))
}

theorem{
  name: opening_marks_read,
  parameters: [conversation : Conversation],
  statement: ((breaksOpenMarksRead conversation) = false),
  proof: linear_arithmetic{definitions: [breaksOpenMarksRead, openIt]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksReplyAppended,
  parameters: [conversation : Conversation, isOpen : Nat],
  result: Bool,
  body: (((project conversation count) <? (project conversation due)) && (not ((project (deliverTo conversation isOpen) count) =? ((project conversation count) + 1))))
}

theorem{
  name: reply_follows_every_message,
  parameters: [conversation : Conversation, isOpen : Nat],
  statement: ((breaksReplyAppended conversation isOpen) = false),
  proof: linear_arithmetic{definitions: [breaksReplyAppended, bump, deliverTo, maximumUnread]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOpenStaysRead,
  parameters: [conversation : Conversation],
  result: Bool,
  body: (((project conversation unread) =? 0) && (not ((project (deliverTo conversation 1) unread) =? 0)))
}

theorem{
  name: reply_to_open_stays_read,
  parameters: [conversation : Conversation],
  statement: ((breaksOpenStaysRead conversation) = false),
  proof: linear_arithmetic{definitions: [breaksOpenStaysRead, bump, deliverTo, maximumUnread]},
  axioms: [Quot.sound, propext]
}

theorem{
  name: initial_state_is_valid,
  parameters: [],
  statement: ((validState (initialState)) = true),
  proof: decide{},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksSendInvariant,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  result: Bool,
  body: ((valid conversation) && (not (valid (sendTo conversation (verdict length blank conversation)))))
}

theorem{
  name: send_keeps_invariant,
  parameters: [length : Nat, blank : Nat, conversation : Conversation],
  statement: ((breaksSendInvariant length blank conversation) = false),
  proof: linear_arithmetic{definitions: [breaksSendInvariant, maximumCount, maximumText, maximumUnread, sendTo, valid, verdict, verdictEmpty, verdictFull, verdictOk, verdictTooLong]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksReplyInvariant,
  parameters: [conversation : Conversation, isOpen : Nat],
  result: Bool,
  body: ((valid conversation) && (not (valid (deliverTo conversation isOpen))))
}

theorem{
  name: reply_keeps_invariant,
  parameters: [conversation : Conversation, isOpen : Nat],
  statement: ((breaksReplyInvariant conversation isOpen) = false),
  proof: linear_arithmetic{definitions: [breaksReplyInvariant, bump, deliverTo, maximumCount, maximumUnread, valid]},
  axioms: [Quot.sound, propext]
}

definition{
  name: breaksOpenInvariant,
  parameters: [conversation : Conversation],
  result: Bool,
  body: ((valid conversation) && (not (valid (openIt conversation))))
}

theorem{
  name: open_keeps_invariant,
  parameters: [conversation : Conversation],
  statement: ((breaksOpenInvariant conversation) = false),
  proof: linear_arithmetic{definitions: [breaksOpenInvariant, maximumCount, maximumUnread, openIt, valid]},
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
  proof: linear_arithmetic{definitions: [accepts, breaksAcceptance]},
  axioms: [Quot.sound, propext]
}

definition{
  name: application,
  parameters: [],
  result: Foundation.View.Text.V1.Model::TextApplication,
  body: (record Foundation.View.Text.V1.Model::TextApplication {profile := "prismpm/text-application/1", name := "Messenger", cargoName := "prism-messenger", cargoVersion := "0.1.0", cargoDescription := "Keeps three conversations: validates each sent message, counts unread replies, marks a conversation read when it is opened and answers each demo contact's reply.", cargoRepository := "https://github.com/UOR-Foundation/template", cargoHomepage := "https://github.com/UOR-Foundation/template", libraryRoots := (cons "PrismTemplateContract.Contract.dispatch" (nil String)), acceptanceVectors := (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "init" : Bytes), response := 0x6f6b20323030303032303030303130303030300a4d617961204c696e640a5468656f204772616e740a416461204f6b61666f72}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2000020000100000" : Bytes), response := 0x6f6b20323130313032303030303130303030300a302031207468656d20417265207765207374696c6c206f6e20666f722064696e6e657220746f6e696768743f}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2101020000100000" : Bytes), response := 0x6f6b20323230323032303030303130303030300a302032207468656d204920626f6f6b65642061207461626c65206279207468652077696e646f77206174204e6f72692c20373a33302e}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2202020000100000" : Bytes), response := 0x6f6b20323230323032313031303130303030300a312031207468656d20546865206c61756e6368206465636b20697320726561647920666f7220796f7572207265766965772e}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2202021010100000" : Bytes), response := (prim utf8_encode "ok 2202021010100000" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "open 2202021010100000 0" : Bytes), response := (prim utf8_encode "ok 0002021010100000" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "open 2202021010100000 2" : Bytes), response := (prim utf8_encode "ok 2202021010100000" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0002021010100000 See you there" : Bytes), response := 0x6f6b20303030333034313031303130303030300a302033206d652053656520796f75207468657265}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 0003041010100000" : Bytes), response := 0x6f6b20303030343034313031303130303030300a302034207468656d20506572666563742c2073656520796f752074686572652e}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000 /shrug" : Bytes), response := 0x6f6b20303030353036313031303130303030300a302035206d6520c2af5c5f28e38384295f2fc2af}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000 /shrug please" : Bytes), response := 0x6f6b20303030353036313031303130303030300a302035206d65202f736872756720706c65617365}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" : Bytes), response := 0x6f6b20303030353036313031303130303030300a302035206d652061616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161616161}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73656e6420323230323032313031303130303030302048656c6c6f204164610a54776f206c696e6573, response := 0x6f6b20323230323032313031303130303130320a322031206d652048656c6c6f204164610a54776f206c696e6573}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2202021010100102" : Bytes), response := 0x6f6b20323230323032313031303130303230320a322032207468656d2048692120497420686173206265656e2061207768696c652e20486f772061726520796f753f}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 1202020010100000 Got it" : Bytes), response := 0x6f6b20313230323032303032303330303030300a312032206d6520476f74206974}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 1202020020300000" : Bytes), response := 0x6f6b20313230323032303033303330303030300a312033207468656d205468616e6b732c20492077696c6c2073656e6420746865206e756d62657273206279204672696461792e}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0097970000000000 hi" : Bytes), response := 0x6f6b20303039383939303030303030303030300a30203938206d65206869}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 0098990000000000" : Bytes), response := 0x6f6b20303039393939303030303030303030300a30203939207468656d204f6e206d792077617921}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 0000009091000000" : Bytes), response := 0x6f6b20303030303030393130313030303030300a31203130207468656d2054616c6b20746f6d6f72726f77206174207374616e6475703f}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000" : Bytes), response := (prim utf8_encode "empty message" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000 " : Bytes), response := (prim utf8_encode "empty message" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := 0x73656e6420303030343034313031303130303030302020090a20, response := (prim utf8_encode "empty message" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0004041010100000 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" : Bytes), response := (prim utf8_encode "message too long" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0098980000000000 hi" : Bytes), response := (prim utf8_encode "conversation full" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 0098990000000000 hi" : Bytes), response := (prim utf8_encode "conversation full" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "hello" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "INIT" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "init " : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "open 2000020000100000 3" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "open 2000020000100000" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2000020000100000 " : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2100000000000000" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 2003020000000000" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 3000000000000000" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "poll 20000200001000x0" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := (prim utf8_encode "send 2000020000100000x" : Bytes), response := (prim utf8_encode "invalid request" : Bytes)}) (nil Foundation.View.Text.V1.Model::AcceptanceVector)))))))))))))))))))))))))))))))))))))), entryRoot := "PrismTemplateContract.Contract.dispatch", coreContract := "hologram:guest/core-wasm@1", requestMaximum := (1024 : UInt32), responseMaximum := (512 : UInt32), guestAllocationMaximum := (4096 : UInt32), capabilitiesEmpty := true, fatArchive := true, primaryLayer := (0 : UInt8), viewLayer := (1 : UInt8), view := (record Foundation.View.Text.V1.Model::TextView {title := "Messenger", heading := "Messenger", inputLabel := "A request: init, open, send or poll with the state", submitLabel := "Send", outputLabel := "Answer: ok and the next state, a message, or a refusal", inputError := "Invalid request", responseError := "Invalid response"})})
}
\end{semanticmodule}
\end{lexlean}
```

## app/design/theme.json

```json
{
  "schema": "prism/theme/1",
  "preset": "terracotta"
}
```

## app/view/app.js

```js
// The messenger's page. The model (app/src/App.lex.tex) decides every answer: whether a message is sent, its id,
// the unread counts, which conversation is read and what each contact replies. This file holds what the model
// answered and draws it. prism.js gives globalThis.prism and prism-ui.js gives globalThis.ui; scripts never import.
//
// The protocol, one line each way:
//   init                       -> ok <state>\n<name>\n<name>\n<name>
//   open <state> <k>           -> ok <state>
//   send <state> <text>        -> ok <state>\n<k> <id> me <text>     or a refusal: empty message, message too long, ...
//   poll <state>               -> ok <state>[\n<k> <id> them <text>]
// <state> is 16 digits: the open conversation, then for each conversation its unread count (one digit), its last
// message id (two) and the id its contact is due to reach (two). A conversation whose last id is below its due id is
// waiting for the contact's reply, which a poll delivers.
const { invoke } = globalThis.prism;
const { h } = globalThis.ui;

// How long the page waits before it asks for a reply: pacing for people to read, never a rule.
const PACE = 900;

const $ = (id) => document.getElementById(id);
const list = $('conversations');
const thread = $('thread');
const form = $('composer');
const input = $('message');
const send = $('send');

let state = null; // the model's last state: { raw, open, conversations: [{ unread, count, due }] }
let names = [];
const messages = []; // per conversation: [{ id, from, text, pending, failed }], as the model answered them

/** The state the model answered, read at the fixed places the protocol gives each number. */
function readState(raw) {
  const conversations = [0, 1, 2].map((k) => {
    const at = 1 + k * 5;
    return { unread: Number(raw[at]), count: Number(raw.slice(at + 1, at + 3)), due: Number(raw.slice(at + 3, at + 5)) };
  });
  return { raw, open: Number(raw[0]), conversations };
}

/** One answer: ok with the next state and what follows it, or the model's refusal in its own words. */
function readAnswer(answer) {
  if (!answer.startsWith('ok ')) return { ok: false, refusal: answer };
  const line = answer.indexOf('\n');
  const head = line < 0 ? answer : answer.slice(0, line);
  return { ok: true, state: readState(head.slice(3)), rest: line < 0 ? '' : answer.slice(line + 1) };
}

/** A message line: `<k> <id> <me|them> <text>`, the text last and whole, line breaks and all. */
function readMessage(rest) {
  const [k, id, from] = rest.split(' ', 3);
  const text = rest.slice(k.length + id.length + from.length + 3);
  return { k: Number(k), id: Number(id), from, text };
}

// Every request waits for the one before it and carries the state that one answered, so no answer is lost.
let queue = Promise.resolve();
function ask(request) {
  const run = queue.then(async () => {
    const answer = readAnswer(await invoke(request(state && state.raw)));
    if (answer.ok) state = answer.state;
    return answer;
  });
  queue = run.catch(() => {});
  return run;
}

const waiting = (k) => state.conversations[k].count < state.conversations[k].due;
const firstName = (k) => names[k].split(' ')[0];

function lastLine(k) {
  if (waiting(k)) return `${firstName(k)} is typing…`;
  const last = messages[k].filter((m) => !m.failed && !m.pending).at(-1);
  if (!last) return 'No messages yet';
  return last.from === 'me' ? `You: ${last.text}` : last.text;
}

// The search box narrows the list the page draws; it changes nothing in the model.
const search = $('search');
const matches = (name) => name.toLowerCase().includes(search.value.trim().toLowerCase());

function drawList() {
  const shown = names.map((name, k) => [name, k]).filter(([name]) => matches(name));
  $('no-match').hidden = shown.length > 0;
  list.replaceChildren(...shown.map(([name, k]) => {
    const { unread } = state.conversations[k];
    const open = state.open === k;
    return h('li', null, h('button', {
      slot: 'item', size: 'sm', type: 'button', 'aria-current': open ? 'true' : false, onclick: () => choose(k),
    },
    h('span', { slot: 'item-media' }, h('span', { slot: 'avatar', size: 'lg', tone: 'tint', 'data-name': name, 'aria-hidden': 'true' })),
    h('span', { slot: 'item-content', class: 'min-w-0' },
      h('span', { slot: 'item-title', class: unread ? 'font-semibold' : '' }, name),
      h('span', { slot: 'item-description', class: waiting(k) ? 'italic truncate' : 'truncate' }, lastLine(k))),
    unread ? h('span', { slot: 'item-actions' }, h('span', { slot: 'badge' }, h('span', { 'aria-hidden': 'true' }, String(unread)), h('span', { class: 'sr-only' }, `${unread} unread`))) : null));
  }));
}

function bubble(m, k) {
  const who = h('span', { class: 'sr-only' }, m.from === 'me' ? 'You: ' : `${names[k]}: `);
  // The refusal, in the model's words.
  const note = m.failed ? h('small', null, `Not sent: ${m.failed}`) : m.pending ? h('span', { class: 'sr-only' }, 'Sending') : null;
  return h('li', { slot: 'bubble', from: m.from, 'data-pending': Boolean(m.pending), 'data-failed': Boolean(m.failed) }, who, m.text, note);
}

function drawThread() {
  const k = state.open;
  const shown = messages[k].map((m) => bubble(m, k));
  if (waiting(k)) shown.push(h('li', { slot: 'bubble', from: 'them', 'data-pending': true }, h('span', { class: 'sr-only' }, `${names[k]} is typing`), h('span', { 'aria-hidden': 'true' }, '•••')));
  thread.replaceChildren(...shown);
  thread.setAttribute('aria-label', `Messages with ${names[k]}`);
  $('messages').setAttribute('aria-label', `Conversation with ${names[k]}`);
  const empty = messages[k].length === 0 && !waiting(k);
  $('empty').hidden = !empty;
  thread.hidden = empty;
  if (empty) {
    $('empty-title').textContent = `No messages with ${firstName(k)} yet`;
  }
}

function drawHeader() {
  const k = state.open;
  $('pane-title').textContent = names[k];
  $('pane-avatar').textContent = names[k].split(' ').map((w) => w[0]).join('');
  $('pane-status').textContent = waiting(k) ? 'typing…' : 'Demo contact · replies come from the model';
  input.placeholder = `Message ${firstName(k)}`;
}

function draw() {
  drawList();
  drawHeader();
  drawThread();
}

function fail(error) {
  $('error-text').textContent = error.message;
  $('error').hidden = false;
}

async function choose(k) {
  if (!state || state.open === k) return;
  try {
    const answer = await ask((raw) => `open ${raw} ${k}`);
    if (!answer.ok) throw new Error(answer.refusal);
    draw();
  } catch (error) { fail(error); }
}

// Ask for replies while the model's state says a contact owes one; the model picks whose and what.
let polling = false;
async function drain() {
  if (polling) return;
  polling = true;
  try {
    while (state.conversations.some((c) => c.count < c.due)) {
      await new Promise((done) => setTimeout(done, PACE));
      const answer = await ask((raw) => `poll ${raw}`);
      if (!answer.ok) throw new Error(answer.refusal);
      if (answer.rest) {
        const m = readMessage(answer.rest);
        messages[m.k].push({ id: m.id, from: m.from, text: m.text });
      }
      draw();
    }
  } catch (error) { fail(error); } finally { polling = false; }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state || send.disabled) return;
  const text = input.value;
  const k = state.open;
  const mine = { from: 'me', text, pending: true };
  messages[k].push(mine);
  input.value = '';
  input.dispatchEvent(new Event('input'));
  send.disabled = true;
  draw();
  try {
    const answer = await ask((raw) => `send ${raw} ${text}`);
    if (answer.ok) {
      const m = readMessage(answer.rest);
      Object.assign(mine, { id: m.id, text: m.text });
    } else mine.failed = answer.refusal;
  } catch (error) {
    mine.failed = error.message;
  }
  mine.pending = false;
  send.disabled = false;
  draw();
  drain();
});

$('empty-action').addEventListener('click', () => input.focus());

async function start() {
  try {
    const answer = readAnswer(await invoke('init'));
    if (!answer.ok) throw new Error(answer.refusal);
    state = answer.state;
    names = answer.rest.split('\n');
    names.forEach(() => messages.push([]));
    $('sidebar').removeAttribute('aria-busy');
    $('loading').remove();
    input.disabled = false;
    search.disabled = false;
    search.addEventListener('input', drawList);
    send.disabled = false;
    draw();
    drain();
  } catch (error) {
    $('pane-status').textContent = 'Not connected';
    fail(error);
  }
}

start();
```

## app/view/index.html

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Hearth</title>
  <!--
    The messenger's page, built from the Prism design system: components named with data-slot and utilities with
    Tailwind's names, bound to the theme's tokens (prism-code design lists them all; check refuses anything else).
    Every rule is the model's (app/src/App.lex.tex). The build writes prism.css, prism-ui.js and prism.js beside
    these files; the page asks the model with
    const { invoke } = globalThis.prism;  const answer = await invoke(text);
  -->
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="prism.css">
  <script src="prism-ui.js"></script>
  <script type="module" src="prism.js"></script>
  <script type="module" src="app.js"></script>
</head>
<body>
  <div data-slot="app" class="h-screen">
    <div data-slot="split">
      <aside data-slot="sidebar" aria-label="Conversations" id="sidebar" aria-busy="true">
        <div data-slot="sidebar-header" class="gap-4">
          <div data-slot="brand" class="px-2 pt-1">
            <span data-slot="brand-mark" aria-hidden="true"><span data-slot="icon" data-icon="message-circle"></span></span>
            <h1 data-slot="brand-name">Hearth</h1>
          </div>
          <label class="sr-only" for="search">Search conversations</label>
          <div data-slot="input-group">
            <input data-slot="input-group-control" id="search" type="search" placeholder="Search" autocomplete="off" disabled>
            <div data-slot="input-group-addon"><span data-slot="icon" data-icon="search" aria-hidden="true"></span></div>
          </div>
        </div>

        <div data-slot="sidebar-content" class="gap-1">
          <p data-slot="eyebrow" class="px-3">Chats</p>
          <ul data-slot="item-group" class="gap-1" id="conversations">
            <li class="flex items-center gap-3 px-3 py-3" aria-hidden="true"><span data-slot="skeleton" class="size-10 rounded-full"></span><span class="grid flex-1 gap-2"><span data-slot="skeleton" class="h-3 w-16"></span><span data-slot="skeleton" class="h-3 w-full"></span></span></li>
            <li class="flex items-center gap-3 px-3 py-3" aria-hidden="true"><span data-slot="skeleton" class="size-10 rounded-full"></span><span class="grid flex-1 gap-2"><span data-slot="skeleton" class="h-3 w-16"></span><span data-slot="skeleton" class="h-3 w-full"></span></span></li>
            <li class="flex items-center gap-3 px-3 py-3" aria-hidden="true"><span data-slot="skeleton" class="size-10 rounded-full"></span><span class="grid flex-1 gap-2"><span data-slot="skeleton" class="h-3 w-16"></span><span data-slot="skeleton" class="h-3 w-full"></span></span></li>
          </ul>
          <p class="px-3 py-2 text-sm text-muted-foreground" id="no-match" hidden>No conversation matches.</p>
          <p class="sr-only" id="loading">Loading conversations</p>
        </div>

        <div data-slot="sidebar-footer" class="hidden md:flex">
          <p class="flex items-center gap-2 px-2 text-xs text-muted-foreground"><span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span>Every rule and reply is the app's proved model.</p>
        </div>
      </aside>

      <main class="flex flex-col min-h-0 min-w-0">
        <div data-slot="toolbar" class="px-6" id="pane-header">
          <div class="flex items-center gap-3 min-w-0">
            <span data-slot="avatar" data-tone="tint" id="pane-avatar" aria-hidden="true"></span>
            <div class="grid min-w-0">
              <h2 class="font-display text-xl font-normal leading-tight truncate" id="pane-title">Conversation</h2>
              <p class="text-xs text-muted-foreground truncate" id="pane-status">Loading</p>
            </div>
          </div>
          <span data-slot="badge" data-variant="outline" data-tooltip="Every answer is computed by the app's model, whose rules Lean's kernel proved"><span data-slot="icon" data-icon="shield-check" aria-hidden="true"></span>Proved</span>
        </div>

        <div data-slot="scroll-area" data-stick="bottom" class="flex-1" tabindex="0" aria-label="Messages" id="messages">
          <div class="flex flex-col w-full max-w-3xl mx-auto px-2 py-4">
            <div data-slot="alert" data-variant="destructive" role="alert" class="m-4" id="error" hidden>
              <p data-slot="alert-title">The model did not answer</p>
              <p data-slot="alert-description" id="error-text"></p>
            </div>
            <div data-slot="empty" class="m-4" id="empty" hidden>
              <div data-slot="empty-header">
                <div data-slot="empty-icon" data-variant="icon"><span data-slot="icon" data-icon="message-circle" aria-hidden="true"></span></div>
                <h3 data-slot="empty-title" class="font-display text-2xl font-normal" id="empty-title">No messages yet</h3>
                <p data-slot="empty-description">Say hello. Every reply comes from the app's model, on this machine.</p>
              </div>
              <div data-slot="empty-content">
                <button data-slot="button" type="button" id="empty-action">Write the first message</button>
              </div>
            </div>
            <ol data-slot="thread" aria-live="polite" aria-label="Messages" id="thread"></ol>
          </div>
        </div>

        <div class="w-full max-w-3xl mx-auto px-2">
          <form data-slot="composer" id="composer" autocomplete="off">
            <label class="sr-only" for="message">Message</label>
            <textarea data-slot="textarea" data-autosize id="message" rows="1" placeholder="Write a message" disabled></textarea>
            <button data-slot="button" data-size="icon" id="send" type="submit" aria-label="Send" disabled><span data-slot="icon" data-icon="send" aria-hidden="true"></span></button>
          </form>
          <p class="px-4 pb-4 text-center text-xs text-muted-foreground">Enter sends, Shift+Enter starts a line. Try /shrug.</p>
        </div>
      </main>
    </div>
  </div>
</body>
</html>
```
