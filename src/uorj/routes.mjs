// The route table: the JavaScript router, and the LexLean model written from the same register.
//
// `model/routes.toml` is the one source. `answer` is the JavaScript router; `modelText` writes
// `app/src/Routes.lex.tex`, whose `dispatch` must answer every vector exactly as `answer` does.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from './toml.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const bytes = (text) => Buffer.from(text, 'utf8');

export function load(file = path.join(ROOT, 'model', 'routes.toml')) {
  const data = parse(fs.readFileSync(file, 'utf8'));
  if (data.spec !== 'uorj/routes/1') throw new Error('model/routes.toml: spec is not uorj/routes/1');
  return { routes: data.route, requests: data.vector.map(vectorRequest) };
}

export function vectorRequest(v) {
  if ('request_hex' in v) return Buffer.from(v.request_hex, 'hex');
  if ('request_repeat' in v) return bytes(v.request_repeat[0].repeat(v.request_repeat[1]));
  return bytes(v.request);
}

/** The length of the request that names every kind once: derived, never chosen. */
export const limit = (routes) => bytes(routes.map((r) => r.js_fact).join('\n')).length;

export const routed = (r) => bytes(`route ${r.id}\nfact ${r.js_fact}\nrecord ${r.prism_record}\nfacet ${r.facet}`);

export function answer(routes, request) {
  if (request.length === 0) return bytes('error empty');
  if (request.length > limit(routes)) return bytes('error too-large');
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(request);
  } catch {
    return bytes('error invalid-utf8');
  }
  const byFact = new Map(routes.map((r) => [r.js_fact, r]));
  let lead = null;
  for (const tag of text.split('\n')) {
    if (tag === '') return bytes('error blank-fact');
    const route = byFact.get(tag);
    if (route === undefined) return bytes(`refused unknown-fact\nfact ${tag}`);
    if (lead === null) lead = route;
    else if (route.id !== lead.id) return bytes(`refused ambiguous\nfact ${lead.js_fact}\nfact ${tag}`);
  }
  return routed(lead);
}

// ---------------------------------------------------------------- the LexLean model

export const codes = (s) => [...bytes(s)].reduceRight((out, b) => `(cons ${b} ${out})`, '(nil Nat)');
export const hexlit = (b) => `0x${Buffer.from(b).toString('hex')}`;

/** Well-formed UTF-8 (Unicode 15, table 3-7) as a state machine over the bytes. */
function utf8Valid() {
  const lead = [['(b <? 128)', 0, 128, 191], ['((194 <=? b) && (b <=? 223))', 1, 128, 191], ['(b =? 224)', 2, 160, 191],
    ['(((225 <=? b) && (b <=? 236)) || ((238 <=? b) && (b <=? 239)))', 2, 128, 191], ['(b =? 237)', 2, 128, 159],
    ['(b =? 240)', 3, 144, 191], ['((241 <=? b) && (b <=? 243))', 3, 128, 191], ['(b =? 244)', 3, 128, 143]];
  return lead.reduceRight((chain, [cond, need, lo, hi]) => `(if ${cond} then (utf8From rest ${need} ${lo} ${hi}) else ${chain})`, 'false');
}

const TEMPLATE = String.raw`\begin{lexlean}{Routes}
\useglossary{lexlean.std.bool@1.2.0}
\useglossary{lexlean.std.nat@1.2.0}
\useglossary{prism.arch@1.0.0}
\importmodule{Foundation.Bytes}
\importmodule{JsStr}
\title{Text application model}
\begin{semanticmodule}
structure{
  name: Route,
  type_parameters: [],
  parameters: [],
  fields: [
    {name: index, type: Nat},
    {name: fact, type: (List Nat)},
    {name: answer, type: Bytes},
    {name: factLine, type: Bytes}
  ]
}

structure{
  name: Tag,
  type_parameters: [],
  parameters: [],
  fields: [{name: start, type: Nat}, {name: count, type: Nat}, {name: codes, type: (List Nat)}]
}

inductive{
  name: Verdict,
  type_parameters: [],
  parameters: [],
  constructors: [
    {name: Routed, fields: [Route]},
    {name: Empty, fields: []},
    {name: TooLarge, fields: []},
    {name: InvalidUtf8, fields: []},
    {name: BlankFact, fields: []},
    {name: UnknownFact, fields: [Tag]},
    {name: Ambiguous, fields: [Route, Route]}
  ]
}

definition{
  name: routes,
  parameters: [],
  result: (List Route),
  body: TABLE
}

definition{
  name: nthFrom,
  parameters: [table : (List Route), k : Nat],
  result: Route,
  body: (match table
    | List.nil => (record Route {index := 0, fact := (nil Nat), answer := 0x, factLine := 0x})
    | List.cons head rest => (match k | Nat.zero => head | Nat.succ j => (nthFrom rest j))),
  recursive_argument: table
}

definition{
  name: nth,
  parameters: [k : Nat],
  result: Route,
  body: (nthFrom (routes) k)
}

definition{
  name: routeOf,
  parameters: [tag : (List Nat)],
  result: (Option Route),
  body: LOOKUP
}

definition{name: requestLimit, parameters: [], result: Nat, body: LIMIT}

definition{
  name: codesFrom,
  parameters: [value : Bytes, offset : Nat, remaining : Nat],
  result: (List Nat),
  body: (match remaining
    | Nat.zero => (nil Nat)
    | Nat.succ rest => (match (Foundation.Bytes::byteAt value offset)
      | Option.none => (nil Nat)
      | Option.some byte => (cons (prim to_nat byte : Nat) (codesFrom value (offset + 1) rest)))),
  recursive_argument: remaining
}

definition{
  name: utf8From,
  parameters: [bs : (List Nat), need : Nat, lo : Nat, hi : Nat],
  result: Bool,
  body: (match bs
    | List.nil => (need =? 0)
    | List.cons b rest => (match need
      | Nat.zero => UTF8
      | Nat.succ more => (((lo <=? b) && (b <=? hi)) && (utf8From rest more 128 191)))),
  recursive_argument: bs
}

definition{
  name: splitFrom,
  parameters: [bs : (List Nat), pos : Nat, start : Nat, current : (List Nat)],
  result: (List Tag),
  body: (match bs
    | List.nil => (cons (record Tag {start := start, count := (prim subtract pos start : Nat), codes := (JsStr::rev current)}) (nil Tag))
    | List.cons b rest => (if (b =? 10) then (cons (record Tag {start := start, count := (prim subtract pos start : Nat), codes := (JsStr::rev current)}) (splitFrom rest (pos + 1) (pos + 1) (nil Nat))) else (splitFrom rest (pos + 1) start (cons b current)))),
  recursive_argument: bs
}

definition{
  name: agree,
  parameters: [lead : Route, rest : (List Tag)],
  result: Verdict,
  body: (match rest
    | List.nil => (ctor Verdict.Routed lead)
    | List.cons tag more => (match (project tag codes)
      | List.nil => (ctor Verdict.BlankFact)
      | List.cons c cs => (match (routeOf (project tag codes))
        | Option.none => (ctor Verdict.UnknownFact tag)
        | Option.some route => (if ((project route index) =? (project lead index)) then (agree lead more) else (ctor Verdict.Ambiguous lead route))))),
  recursive_argument: rest
}

definition{
  name: classify,
  parameters: [tags : (List Tag)],
  result: Verdict,
  body: (match tags
    | List.nil => (ctor Verdict.Empty)
    | List.cons tag rest => (match (project tag codes)
      | List.nil => (ctor Verdict.BlankFact)
      | List.cons c cs => (match (routeOf (project tag codes))
        | Option.none => (ctor Verdict.UnknownFact tag)
        | Option.some route => (agree route rest))))
}

definition{
  name: verdictOf,
  parameters: [request : Bytes],
  result: Verdict,
  body: (if ((Foundation.Bytes::byteLength request) =? 0) then (ctor Verdict.Empty) else (if ((requestLimit) <? (Foundation.Bytes::byteLength request)) then (ctor Verdict.TooLarge) else (if (utf8From (codesFrom request 0 (Foundation.Bytes::byteLength request)) 0 128 191) then (classify (splitFrom (codesFrom request 0 (Foundation.Bytes::byteLength request)) 0 0 (nil Nat))) else (ctor Verdict.InvalidUtf8))))
}

definition{
  name: render,
  parameters: [request : Bytes, verdict : Verdict],
  result: Bytes,
  body: (match verdict
    | Verdict.Routed route => (project route answer)
    | Verdict.Empty => EMPTY
    | Verdict.TooLarge => TOOLARGE
    | Verdict.InvalidUtf8 => INVALID
    | Verdict.BlankFact => BLANK
    | Verdict.UnknownFact tag => (match (Foundation.Bytes::sliceBytes request (project tag start) (project tag count))
      | Option.none => UNKNOWN
      | Option.some echoed => (Foundation.Bytes::appendBytes UNKNOWN echoed))
    | Verdict.Ambiguous lead other => (Foundation.Bytes::appendBytes (Foundation.Bytes::appendBytes AMBIGUOUS (project lead factLine)) (Foundation.Bytes::appendBytes 0x0a (project other factLine))))
}

definition{
  name: dispatch,
  parameters: [request : Bytes],
  result: Bytes,
  body: (render request (verdictOf request))
}

definition{
  name: homeFrom,
  parameters: [table : (List Route)],
  result: Bool,
  body: (match table
    | List.nil => true
    | List.cons head rest => ((match (routeOf (project head fact)) | Option.none => false | Option.some found => ((project found index) =? (project head index))) && (homeFrom rest))),
  recursive_argument: table
}

definition{
  name: refusedAgainst,
  parameters: [lead : Route, table : (List Route)],
  result: Bool,
  body: (match table
    | List.nil => true
    | List.cons other rest => ((if ((project other index) =? (project lead index)) then true else (match (classify (cons (record Tag {start := 0, count := 0, codes := (project lead fact)}) (cons (record Tag {start := 0, count := 0, codes := (project other fact)}) (nil Tag))))
      | Verdict.Ambiguous a b => (((project a index) =? (project lead index)) && ((project b index) =? (project other index)))
      | Verdict.Routed r => false
      | Verdict.Empty => false
      | Verdict.TooLarge => false
      | Verdict.InvalidUtf8 => false
      | Verdict.BlankFact => false
      | Verdict.UnknownFact t => false)) && (refusedAgainst lead rest))),
  recursive_argument: table
}

definition{
  name: pairsFrom,
  parameters: [table : (List Route)],
  result: Bool,
  body: (match table
    | List.nil => true
    | List.cons head rest => ((refusedAgainst head (routes)) && (pairsFrom rest))),
  recursive_argument: table
}

definition{
  name: indexedFrom,
  parameters: [table : (List Route), k : Nat],
  result: Bool,
  body: (match table
    | List.nil => (k =? COUNT)
    | List.cons head rest => (((project head index) =? k) && (indexedFrom rest (k + 1)))),
  recursive_argument: table
}

theorem{
  name: every_fact_routes_home,
  parameters: [],
  statement: ((homeFrom (routes)) = true),
  proof: decide{},
  axioms: []
}

theorem{
  name: route_indexes_are_positions,
  parameters: [],
  statement: ((indexedFrom (routes) 0) = true),
  proof: decide{},
  axioms: []
}

theorem{
  name: every_pair_of_routes_is_refused_as_ambiguous,
  parameters: [],
  statement: ((pairsFrom (routes)) = true),
  proof: decide{},
  axioms: []
}
VECTORS\end{semanticmodule}
\end{lexlean}
`;

export function modelText(routes) {
  const rows = routes.map((r, i) => `(record Route {index := ${i}, fact := ${codes(r.js_fact)}, answer := ${hexlit(routed(r))}, factLine := ${hexlit(bytes(`fact ${r.js_fact}`))}})`);
  const table = rows.reduceRight((out, row) => `(cons ${row} ${out})`, '(nil Route)');
  const lookup = routes.reduceRight((out, r, i) => `(if (JsStr::eq tag ${codes(r.js_fact)}) then (ctor Option.some [Route] (nth ${i})) else ${out})`, '(ctor Option.none [Route])');
  const fill = { TABLE: table, LOOKUP: lookup, LIMIT: String(limit(routes)), UTF8: utf8Valid(), EMPTY: hexlit(bytes('error empty')),
    TOOLARGE: hexlit(bytes('error too-large')), INVALID: hexlit(bytes('error invalid-utf8')), BLANK: hexlit(bytes('error blank-fact')),
    UNKNOWN: hexlit(bytes('refused unknown-fact\nfact ')), AMBIGUOUS: hexlit(bytes('refused ambiguous\n')), COUNT: String(routes.length) };
  return TEMPLATE.replace(/\b(TABLE|LOOKUP|LIMIT|UTF8|EMPTY|TOOLARGE|INVALID|BLANK|UNKNOWN|AMBIGUOUS|COUNT)\b/g, (word) => fill[word]);
}

export function vectorTheorems(routes, requests) {
  const names = [];
  const out = requests.map((request, i) => {
    names.push(`Routes.answers_vector_${i + 1}`);
    return `theorem{\n  name: answers_vector_${i + 1},\n  parameters: [],\n  statement: ((dispatch ${hexlit(request)}) = ${hexlit(answer(routes, request))}),\n  proof: decide{},\n  axioms: []\n}\n`;
  });
  return { text: `\n${out.join('\n')}`, names };
}

/** The App's acceptanceVectors: every route's own fact, then every register vector. */
export function acceptanceVectors(routes, requests) {
  const all = [...routes.map((r) => bytes(r.js_fact)), ...requests];
  const text = all.reduceRight((out, q) => `(cons (record Foundation.View.Text.V1.Model::AcceptanceVector {request := ${hexlit(q)}, response := ${hexlit(answer(routes, q))}}) ${out})`,
    '(nil Foundation.View.Text.V1.Model::AcceptanceVector)');
  const facts = routes.map((r) => r.js_fact).sort((a, b) => a.length - b.length);
  const longest = Math.max(...routes.map((r) => routed(r).length), bytes('refused unknown-fact\nfact ').length + limit(routes),
    bytes(`refused ambiguous\nfact ${facts.at(-1)}\nfact ${facts.at(-2)}`).length, bytes('error invalid-utf8').length);
  return { text, longest };
}
