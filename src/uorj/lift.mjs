// Lift JavaScript functions into LexLean: route, admit or refuse.
//
// Every function of a JavaScript or TypeScript tree is routed to exactly one row:
//   lifted    translated into a LexLean definition over the JsNum and JsStr models, with vectors Node answered
//   residue   inside the language, but a construct, type or form the lift does not read yet
//   foreign   uses a package that has no LexLean model (onnxruntime, sharp, ...)
//   effect    touches the outside world (network, files, clocks, logging, randomness, workers, promises)
// A refusal is never a default: each row names its cause, and the ranked causes are the work queue.
//
// The reader is the TypeScript compiler: its parser gives the tree of a .js or .ts file alike, and its checker
// gives each parameter the type its JSDoc or annotation states. The lift reads top-level functions, and methods
// that never touch `this`, with bodies of const and let, assignment to a local, if/else and return over:
//   number   integer literals, + - *, % by a non-zero literal, unary -, comparisons, Math.abs, Math.min and
//            Math.max of two, Math.sign, and Math.floor, ceil, round and trunc (the identity on integers)
//   boolean  && || !, === and !==, conditional expressions, the truth of any value
//   string   literals, +, templates, comparisons, length, startsWith, endsWith, includes, trim, String()
//   value    anything the checker cannot give one of those three types: an untyped or optional parameter, an
//            array or a plain object, null and undefined. It is a JsValue, and reads as JavaScript reads it:
//            x.name, x[i], x?.name, a ?? b, typeof, Array.isArray, Object.keys, values and entries, an array's
//            length, includes, indexOf and join, and push or a property write on an array or object the
//            function made itself and never shares. Where the checker narrows a value (typeof x === 'number'),
//            the lift uses the narrower type.
// and calls of other lifted functions of the same module.
//
// A JavaScript number is an IEEE 754 binary64. This version does not model one: JsNum is an exact integer, and
// the lift refuses every construct that leaves the integers (a fraction literal, /, most of Math). The model and
// JavaScript then agree while every input and intermediate value is a safe integer, and the register says so on
// each lifted row that computes with numbers.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { Replay } from './replay.mjs';
import { jsValueText } from '../../model/jsvalue.mjs';

const RUNTIME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../app/src');
/** A replay holding the runtime models: JsNum and JsStr as the repository has them, JsValue as the model writes it. */
function runtimeReplay() {
  const r = new Replay();
  for (const m of ['JsNum', 'JsStr']) r.load(m, fs.readFileSync(path.join(RUNTIME, `${m}.lex.tex`), 'utf8'));
  r.load('JsValue', jsValueText().text);
  return r;
}

export const NUM = 'Num', BOOL = 'Bool', STR = 'Str', DYN = 'Val';
const LEX_TYPE = { [NUM]: 'JsNum::Value', [BOOL]: 'Bool', [STR]: '(List Nat)', [DYN]: 'JsValue::Value' };
const K = ts.SyntaxKind;

const NODE_BUILTINS = { fs: 'Fs', path: 'Fs', url: 'Fs', os: 'Host', child_process: 'Process', worker_threads: 'Thread', stream: 'Fs',
  http: 'Net', https: 'Net', net: 'Net', crypto: 'Random', module: 'Module', process: 'Process', buffer: 'Host', util: 'Host', events: 'Host',
  zlib: 'Fs', readline: 'Stdin', perf_hooks: 'Clock', timers: 'Clock', vm: 'Module', assert: 'Host' };
const EFFECT_GLOBALS = { fetch: 'Net', XMLHttpRequest: 'Net', WebSocket: 'Net', Response: 'Net', Request: 'Net', Headers: 'Net',
  console: 'Log', process: 'Process', navigator: 'Host', document: 'Dom', window: 'Dom', self: 'Host', globalThis: 'Host',
  caches: 'Cache', indexedDB: 'Cache', localStorage: 'Cache', sessionStorage: 'Cache', setTimeout: 'Clock', setInterval: 'Clock',
  performance: 'Clock', Date: 'Clock', crypto: 'Random', Worker: 'Thread', SharedArrayBuffer: 'Thread', Atomics: 'Thread',
  WebAssembly: 'Wasm', Promise: 'Async', require: 'Module', Blob: 'Fs', File: 'Fs', FileReader: 'Fs', ReadableStream: 'Fs',
  OffscreenCanvas: 'Canvas', createImageBitmap: 'Canvas', ImageData: 'Canvas', HTMLCanvasElement: 'Canvas', Image: 'Canvas',
  AudioContext: 'Audio', OfflineAudioContext: 'Audio', queueMicrotask: 'Async', eval: 'Module', Function: 'Module' };

export class Refuse extends Error {
  constructor(reason, detail) { super(detail); this.reason = reason; this.detail = detail; }
}
const refuse = (reason, detail) => { throw new Refuse(reason, detail); };

const sanitize = (name) => name.replace(/[^A-Za-z0-9]/g, '_');

class Fn {
  constructor(rel, sf, node, qual, name, cls, top) {
    Object.assign(this, { rel, sf, node, qual, name, cls, top });
    // A nested function is keyed by its qualified name: two closures of one name in different functions are two.
    this.key = cls ? `${cls}.${name}` : top ? name : qual;
    this.captures = [];
    this.params = []; this.ptypes = {}; this.rtype = null; this.lex = null; this.body = null;
    this.callees = new Set(); this.vectors = []; this.numeric = false;
  }
}

// ---------------------------------------------------------------- values as LexLean text

export const litNum = (v) => (v >= 0 ? `(JsNum::lit ${v})` : `(JsNum::litNeg ${-v})`);

/** A string literal as UTF-16 code units; a long one as a balanced concatenation, so it nests about 256 + log2(n) deep. */
export function litStr(s) {
  if (s.length > 256) {
    const mid = s.length >> 1;
    return `(JsStr::concat ${litStr(s.slice(0, mid))} ${litStr(s.slice(mid))})`;
  }
  let out = '(nil Nat)';
  for (let i = s.length - 1; i >= 0; i -= 1) out = `(cons ${s.charCodeAt(i)} ${out})`;
  return out;
}

const valueText = (v) => (typeof v === 'boolean' ? String(v) : typeof v === 'number' ? litNum(v) : litStr(v));
const typeOf = (v) => (typeof v === 'boolean' ? BOOL : typeof v === 'number' ? NUM : typeof v === 'string' ? STR : null);

/** A JavaScript value as a JsValue term, or null when the model holds no such value (NaN, a fraction, a function, a class instance). */
export function jsValue(v, plain = Object.prototype) {
  if (v === undefined) return '(JsValue::undef)';
  if (v === null) return '(JsValue::null)';
  if (typeof v === 'boolean') return `(JsValue::ofBool ${v})`;
  if (typeof v === 'number') return Number.isSafeInteger(v) ? `(JsValue::ofNum ${litNum(v)})` : null;
  if (typeof v === 'string') return `(JsValue::ofStr ${litStr(v)})`;
  if (Array.isArray(v)) {
    let out = '(ctor JsValue::Value.Nil)';
    for (let i = v.length - 1; i >= 0; i -= 1) {
      if (!(i in v)) return null;
      const x = jsValue(v[i], plain);
      if (x === null) return null;
      out = `(ctor JsValue::Value.Cons ${x} ${out})`;
    }
    return out;
  }
  if (typeof v === 'object') {
    const proto = Object.getPrototypeOf(v);
    if (proto !== plain && proto !== null) return null;
    if (Object.getOwnPropertySymbols(v).length) return null;
    let out = '(ctor JsValue::Value.ObjEnd)';
    const keys = Object.keys(v);
    for (let i = keys.length - 1; i >= 0; i -= 1) {
      const x = jsValue(v[keys[i]], plain);
      if (x === null) return null;
      out = `(ctor JsValue::Value.Entry ${litStr(keys[i])} ${x} ${out})`;
    }
    return out;
  }
  return null;
}

/** A term of type t as a JsValue. */
function toDyn(text, t) {
  if (t === DYN) return text;
  return `(JsValue::${{ [NUM]: 'ofNum', [STR]: 'ofStr', [BOOL]: 'ofBool' }[t]} ${text})`;
}
/** A JsValue term as type t, where the checker says it holds one. */
function fromDyn(text, t) {
  return t === DYN ? text : `(JsValue::${{ [NUM]: 'asNum', [STR]: 'asStr', [BOOL]: 'asBool' }[t]} ${text})`;
}

function equalText(a, b, t) {
  if (t === NUM) return `(JsNum::eq ${a} ${b})`;
  if (t === STR) return `(JsStr::eq ${a} ${b})`;
  if (t === DYN) return `(JsValue::same ${a} ${b})`;
  return `((${a} && ${b}) || ((not ${a}) && (not ${b})))`;
}

function truth(text, t) {
  if (t === BOOL) return text;
  if (t === DYN) return `(JsValue::truthy ${text})`;
  if (t === STR) return `(JsStr::truthy ${text})`;
  return `(not (JsNum::eq ${text} (JsNum::lit 0)))`;
}

function toStr(text, t) {
  if (t === STR) return text;
  if (t === DYN) return `(JsValue::text ${text})`;
  if (t === NUM) return `(JsStr::ofNum ${text})`;
  return `(if ${text} then ${litStr('true')} else ${litStr('false')})`;
}

// ---------------------------------------------------------------- types

/**
 * Num, Str or Bool for a checker type that is one of them; Val (a JsValue) for one the checker knows nothing of, an
 * array, a plain object, null, undefined or a union; refused for what a JsValue does not hold.
 */
function classify(checker, type, depth = 0) {
  const F = ts.TypeFlags;
  if (type.flags & (F.Any | F.Unknown) || depth > 4) return DYN;
  if (type.flags & F.BooleanLike) return BOOL;
  if (type.flags & F.NumberLike) return NUM;
  if (type.flags & F.StringLike) return STR;
  if (type.flags & F.BigIntLike) refuse('bigint', 'bigint outside the lift: a bigint value');
  if (type.isUnion()) {
    const parts = new Set(type.types.map((t) => classify(checker, t, depth + 1)));
    return parts.size === 1 ? [...parts][0] : DYN;
  }
  if (type.flags & (F.Undefined | F.Null | F.Void)) return DYN;
  if (checker.isArrayType(type) || checker.isTupleType(type)) {
    for (const t of checker.getTypeArguments(type)) classify(checker, t, depth + 1);
    return DYN;
  }
  const name = type.symbol?.name ?? '';
  if (/^(Float|Int|Uint|BigInt|BigUint)\d+(Clamped)?Array$/.test(name)) refuse('typed-array', `typed array outside the lift: a ${name}`);
  if (name === 'Map' || name === 'Set' || name === 'WeakMap') refuse('map', `map outside the lift: a ${name}`);
  if (name === 'Promise') refuse('async', 'async outside the lift: a Promise value');
  if (name === 'RegExp') refuse('regex', 'regex outside the lift: a RegExp value');
  if (type.getCallSignatures().length) refuse('closure', 'closure outside the lift: a function passed as a value');
  if (type.flags & F.TypeParameter) refuse('type', 'type outside the lift: a generic type parameter');
  if (type.isClass() || (type.symbol?.flags ?? 0) & ts.SymbolFlags.Class) refuse('object', 'object outside the lift: a class instance parameter');
  if (type.flags & F.Object) {
    for (const prop of checker.getPropertiesOfType(type)) {
      const decl = prop.valueDeclaration ?? prop.declarations?.[0];
      if (decl && (ts.isMethodSignature(decl) || ts.isMethodDeclaration(decl))) refuse('object', 'object outside the lift: an object with methods');
      if (decl) classify(checker, checker.getTypeOfSymbolAtLocation(prop, decl), depth + 1);
    }
    return DYN;
  }
  refuse('type', 'type outside the lift: a kind of value the model does not hold');
}

/**
 * What a sampled input of a type looks like: the sampler builds inputs of the declared type only, so every place
 * the checker narrows a value holds on every vector. A type the checker knows nothing of is { any: true }.
 */
function shapeOf(checker, type, depth = 0) {
  const F = ts.TypeFlags;
  if (depth > 3 || type.flags & (F.Any | F.Unknown)) return { any: true };
  if (type.isUnion()) {
    const options = type.types.map((t) => shapeOf(checker, t, depth));
    const lits = options.every((o) => 'lit' in o);
    return lits ? { oneOf: options.map((o) => o.lit) } : { union: options };
  }
  if (type.isStringLiteral() || type.isNumberLiteral()) return { lit: type.value };
  if (type.flags & F.BooleanLiteral) return { lit: type.intrinsicName === 'true' };
  if (type.flags & F.BooleanLike) return { bool: true };
  if (type.flags & F.NumberLike) return { num: true };
  if (type.flags & F.StringLike) return { str: true };
  if (type.flags & F.Undefined || type.flags & F.Void) return { lit: undefined };
  if (type.flags & F.Null) return { lit: null };
  if (checker.isTupleType(type)) return { tuple: checker.getTypeArguments(type).map((t) => shapeOf(checker, t, depth + 1)) };
  if (checker.isArrayType(type)) return { array: shapeOf(checker, checker.getTypeArguments(type)[0], depth + 1) };
  if (type.flags & F.Object) {
    const props = {};
    for (const prop of checker.getPropertiesOfType(type)) {
      const decl = prop.valueDeclaration ?? prop.declarations?.[0];
      if (!decl) continue;
      const shape = shapeOf(checker, checker.getTypeOfSymbolAtLocation(prop, decl), depth + 1);
      props[prop.name] = prop.flags & ts.SymbolFlags.Optional ? { union: [shape, { lit: undefined }] } : shape;
    }
    return { object: props };
  }
  return { any: true };
}

/** The static kind of an expression where the checker narrows it to one, else null. */
function narrowed(checker, node) {
  const F = ts.TypeFlags;
  const type = checker.getTypeAtLocation(node);
  if (type.flags & F.BooleanLike) return BOOL;
  if (type.flags & F.NumberLike && !(type.flags & F.Union)) return NUM;
  if (type.flags & F.StringLike && !(type.flags & F.Union)) return STR;
  if (type.isUnion()) {
    const kinds = new Set(type.types.map((t) => (t.flags & F.BooleanLike ? BOOL : t.flags & F.NumberLike ? NUM : t.flags & F.StringLike ? STR : null)));
    if (kinds.size === 1 && !kinds.has(null)) return [...kinds][0];
  }
  return null;
}

const skipParens = (e) => { while (ts.isParenthesizedExpression(e)) e = e.expression; return e; };
const within = (node, ancestor) => { for (let n = node; n; n = n.parent) if (n === ancestor) return true; return false; };
const enclosing = (node) => { for (let n = node.parent; n; n = n.parent) if (FUNCTION_KINDS.has(n.kind)) return n; return null; };

/**
 * The names a nested function reads from the functions around it, with their symbols and declarations. It may read
 * them, never write them: a write would change the outer function's state, which the lifted definition, a function
 * of its arguments, does not hold. A function of the enclosing scope it calls is refused: closures calling closures
 * are not lifted yet.
 */
function capturesOf(fn, checker) {
  if (fn.top) return [];
  const out = new Map();
  const walk = (n) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const property = (ts.isPropertyAccessExpression(p) && p.name === n) || ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p)) && p.name === n)
        || (ts.isBindingElement(p) && p.propertyName === n) || ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p) || ts.isTypeReferenceNode(p) || ts.isQualifiedName(p);
      if (!property) {
        const symbol = ts.isShorthandPropertyAssignment(p) && p.name === n ? checker.getShorthandAssignmentValueSymbol(p) : checker.getSymbolAtLocation(n);
        const decl = symbol?.valueDeclaration ?? symbol?.declarations?.[0];
        if (decl && !within(decl, fn.node)) {
          const home = ts.isParameter(decl) ? decl.parent : enclosing(decl);
          if (home && within(fn.node, home)) {
            const value = ts.isVariableDeclaration(decl) && decl.initializer ? skipParens(decl.initializer) : null;
            if (ts.isFunctionDeclaration(decl) || (value && (ts.isArrowFunction(value) || ts.isFunctionExpression(value)))) refuse('closure', 'closure outside the lift: a call of a function of the enclosing scope');
            if (ts.isClassDeclaration(decl)) refuse('closure', 'closure outside the lift: a class of the enclosing scope');
            if (!out.has(n.text)) out.set(n.text, [n.text, symbol, decl]);
          }
        }
      }
    }
    ts.forEachChild(n, walk);
  };
  walk(fn.node.body);
  for (const p of fn.node.parameters) if (p.initializer) walk(p.initializer);
  return [...out.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

function signature(fn, checker) {
  const node = fn.node;
  if (node.kind === K.Constructor) refuse('class', 'class outside the lift: a constructor builds instance state, which has no record model');
  if (node.kind === K.GetAccessor || node.kind === K.SetAccessor) refuse('class', 'class outside the lift: a getter or setter reads or writes instance state');
  if (usesThis(node)) refuse('class', 'class outside the lift: reads or writes this, instance state with no record model');
  if (node.typeParameters?.length) refuse('type', 'type outside the lift: a generic function');
  fn.params = []; fn.ptypes = {}; fn.defaults = {}; fn.reads = {}; fn.shapes = {}; fn.untyped = false;
  // A nested function's captures come first: the outer names it reads, each a parameter of the lifted definition.
  for (const [name, symbol, decl] of fn.captures) {
    const type = checker.getTypeOfSymbolAtLocation(symbol, decl);
    const t = classify(checker, type);
    fn.params.push(name);
    fn.ptypes[name] = t;
    fn.shapes[name] = shapeOf(checker, type);
    if (fn.shapes[name].any) fn.untyped = true;
    if (t === NUM) fn.numeric = true;
    if (t === DYN) fn.dynamic = true;
  }
  for (const p of node.parameters) {
    if (p.dotDotDotToken) refuse('signature', 'signature outside the lift: a rest parameter');
    if (!ts.isIdentifier(p.name)) refuse('signature', 'signature outside the lift: a destructured parameter');
    const optional = Boolean(p.initializer || p.questionToken || checker.isOptionalParameter(p));
    const type = checker.getTypeAtLocation(p);
    const t = optional ? (classify(checker, type), DYN) : classify(checker, type);
    fn.shapes[p.name.text] = optional ? { union: [shapeOf(checker, type), { lit: undefined }] } : shapeOf(checker, type);
    if (fn.shapes[p.name.text].any) fn.untyped = true;
    fn.params.push(p.name.text);
    fn.ptypes[p.name.text] = t;
    if (p.initializer) fn.defaults[p.name.text] = p.initializer;
    if (t === NUM) fn.numeric = true;
    if (t === DYN) fn.dynamic = true;
  }
  // The property names the body reads of each parameter: what a sampled object holds.
  const walk = (n) => {
    if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && ts.isIdentifier(n.expression) && Object.hasOwn(fn.ptypes, n.expression.text)) {
      const key = ts.isPropertyAccessExpression(n) ? n.name.text : ts.isStringLiteral(n.argumentExpression) ? n.argumentExpression.text : null;
      if (key !== null) (fn.reads[n.expression.text] ??= new Set()).add(key);
    }
    ts.forEachChild(n, walk);
  };
  walk(node.body);
}

function usesThis(node) {
  let found = false;
  const walk = (n) => {
    if (found) return;
    if (n.kind === K.ThisKeyword || n.kind === K.SuperKeyword) { found = true; return; }
    // A nested function or class has its own this, an arrow does not.
    if (n !== node && (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isClassLike(n))) return;
    ts.forEachChild(n, walk);
  };
  walk(node.body);
  return found;
}

// ---------------------------------------------------------------- the lift

const ARITH = { [K.PlusToken]: 'add', [K.MinusToken]: 'sub', [K.AsteriskToken]: 'mul' };
const COMPOUND = { [K.PlusEqualsToken]: K.PlusToken, [K.MinusEqualsToken]: K.MinusToken, [K.AsteriskEqualsToken]: K.AsteriskToken, [K.PercentEqualsToken]: K.PercentToken };
const BITWISE = new Set([K.AmpersandToken, K.BarToken, K.CaretToken, K.LessThanLessThanToken, K.GreaterThanGreaterThanToken, K.GreaterThanGreaterThanGreaterThanToken]);
const INTEGER_IDENTITY = new Set(['floor', 'ceil', 'round', 'trunc']);
const LIMIT = 400000;

/**
 * The local names that hold an array or object the function made itself and never shares: each is declared with a
 * literal, and every other mention of it reads it (x.k, x[i], a method of it), writes one of its properties, or
 * returns it. Only these may be pushed to or written through: a write to any other object changes a value the
 * caller can see, which the model, a function of its arguments, does not hold.
 */
function ownedLocals(fnNode) {
  const literal = (e) => { while (e && ts.isParenthesizedExpression(e)) e = e.expression; return e && (ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e)); };
  const candidates = new Map();
  const declare = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && literal(n.initializer)) candidates.set(n.name.text, (candidates.get(n.name.text) ?? 0) + 1);
    ts.forEachChild(n, declare);
  };
  declare(fnNode.body);
  const owned = new Set([...candidates].filter(([, c]) => c === 1).map(([k]) => k));
  const visit = (n) => {
    if (ts.isIdentifier(n) && owned.has(n.text)) {
      const p = n.parent;
      const safe = (ts.isVariableDeclaration(p) && p.name === n)
        || ((ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) && p.expression === n)
        || (ts.isReturnStatement(p) && p.expression === n)
        || (ts.isBinaryExpression(p) && p.operatorToken.kind === K.EqualsToken && p.left === n && literal(p.right))
        || (ts.isPropertyAccessExpression(p) && p.name === n);
      if (!safe) owned.delete(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(fnNode.body);
  return owned;
}

const LITERAL_NULLISH = (e) => e.kind === K.NullKeyword || (ts.isIdentifier(e) && e.text === 'undefined');
const ARRAY_INDEX_KEY = /^(0|[1-9][0-9]*)$/;

class Lifter {
  constructor(fn, lifted, checker) { this.fn = fn; this.lifted = lifted; this.checker = checker; this.fresh = 0; this.owned = ownedLocals(fn.node); }

  skip(e) {
    while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || ts.isTypeAssertionExpression(e) || ts.isSatisfiesExpression(e)) e = e.expression;
    return e;
  }

  /** Translate e under env (name -> [LexLean text, type]). Returns [text, type]; a value the checker narrows takes that type. */
  expr(node, env) {
    const out = this.raw(node, env);
    if (out[1] === DYN) {
      const k = narrowed(this.checker, this.skip(node));
      if (k) return [fromDyn(out[0], k), k];
    }
    return out;
  }

  raw(node, env) {
    const e = this.skip(node);
    switch (e.kind) {
      case K.NumericLiteral: {
        const v = Number(e.text);
        if (!Number.isSafeInteger(v)) refuse('float', 'float outside the lift: a number literal that is not a safe integer');
        this.fn.numeric = true;
        return [litNum(v), NUM];
      }
      case K.StringLiteral:
      case K.NoSubstitutionTemplateLiteral:
        return [litStr(e.text), STR];
      case K.TrueKeyword: return ['true', BOOL];
      case K.FalseKeyword: return ['false', BOOL];
      case K.NullKeyword: return ['(JsValue::null)', DYN];
      case K.BigIntLiteral: return refuse('bigint', 'bigint outside the lift: a bigint value');
      case K.RegularExpressionLiteral: return refuse('regex', 'regex outside the lift: a regular expression');
      case K.ArrayLiteralExpression: {
        if (e.elements.some((x) => ts.isSpreadElement(x) || ts.isOmittedExpression(x))) return refuse('array', 'array outside the lift: a spread or a hole in an array literal');
        const xs = e.elements.map((x) => toDyn(...this.expr(x, env)));
        return [xs.reduceRight((out, x) => `(ctor JsValue::Value.Cons ${x} ${out})`, '(ctor JsValue::Value.Nil)'), DYN];
      }
      case K.ObjectLiteralExpression: {
        const entries = [];
        for (const prop of e.properties) {
          let key;
          if (ts.isShorthandPropertyAssignment(prop)) key = prop.name.text;
          else if (ts.isPropertyAssignment(prop) && (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name))) key = prop.name.text;
          else return refuse('object', 'object outside the lift: a spread, method, accessor or computed key in an object literal');
          if (ARRAY_INDEX_KEY.test(key)) return refuse('object', 'object outside the lift: a key that is an array index, which JavaScript orders first');
          const value = ts.isShorthandPropertyAssignment(prop) ? this.expr(prop.name, env) : this.expr(prop.initializer, env);
          entries.push([key, toDyn(...value)]);
        }
        const unique = new Set(entries.map(([k]) => k)).size === entries.length;
        if (unique) return [entries.reduceRight((out, [k, x]) => `(ctor JsValue::Value.Entry ${litStr(k)} ${x} ${out})`, '(ctor JsValue::Value.ObjEnd)'), DYN];
        return [entries.reduce((out, [k, x]) => `(JsValue::put ${out} ${litStr(k)} ${x})`, '(ctor JsValue::Value.ObjEnd)'), DYN];
      }
      case K.ElementAccessExpression: {
        const base = toDyn(...this.expr(e.expression, env));
        const key = toDyn(...this.expr(e.argumentExpression, env));
        const read = `(JsValue::subscript ${base} ${key})`;
        return [e.questionDotToken ? `(if (JsValue::isNullish ${base}) then (JsValue::undef) else ${read})` : read, DYN];
      }
      case K.NewExpression: return refuse('object', `object outside the lift: new ${e.expression.getText(this.fn.sf).slice(0, 40)}`);
      case K.ArrowFunction:
      case K.FunctionExpression: return refuse('closure', 'closure outside the lift: a function used as a value');
      case K.SpreadElement: return refuse('array', 'array outside the lift: a spread');
      case K.TypeOfExpression: {
        const [a, ta] = this.expr(e.expression, env);
        if (ta !== DYN) return [litStr({ [NUM]: 'number', [STR]: 'string', [BOOL]: 'boolean' }[ta]), STR];
        return [`(JsValue::typeOf ${a})`, STR];
      }
      case K.Identifier: return this.name(e, env);
      case K.TemplateExpression: {
        const parts = [litStr(e.head.text)];
        for (const span of e.templateSpans) {
          parts.push(toStr(...this.expr(span.expression, env)));
          parts.push(litStr(span.literal.text));
        }
        return [parts.reduceRight((out, p) => `(JsStr::concat ${p} ${out})`), STR];
      }
      case K.PrefixUnaryExpression: {
        if (e.operator === K.PlusPlusToken || e.operator === K.MinusMinusToken) return refuse('form', 'form outside the lift: ++ or -- inside an expression');
        const [a, ta] = this.expr(e.operand, env);
        if (e.operator === K.ExclamationToken) return [`(not ${truth(a, ta)})`, BOOL];
        if (e.operator === K.TildeToken) return refuse('bitwise', 'bitwise outside the lift: an operator over 32-bit integers');
        if (ta !== NUM) return refuse('type', 'type outside the lift: arithmetic on a value that may not be a number converts it');
        return [e.operator === K.MinusToken ? `(JsNum::negate ${a})` : a, NUM];
      }
      case K.PostfixUnaryExpression: return refuse('form', 'form outside the lift: ++ or -- inside an expression');
      case K.BinaryExpression: return this.binary(e, env);
      case K.ConditionalExpression: {
        const c = truth(...this.expr(e.condition, env));
        const [a, ta] = this.expr(e.whenTrue, env);
        const [b, tb] = this.expr(e.whenFalse, env);
        if (ta !== tb) return [`(if ${c} then ${toDyn(a, ta)} else ${toDyn(b, tb)})`, DYN];
        return [`(if ${c} then ${a} else ${b})`, ta];
      }
      case K.PropertyAccessExpression: {
        const owner = this.skip(e.expression);
        const prop = e.name.text;
        if (ts.isIdentifier(owner) && !env.has(owner.text)) {
          if (owner.text === 'Number' && (prop === 'MAX_SAFE_INTEGER' || prop === 'MIN_SAFE_INTEGER')) {
            return [litNum(prop === 'MAX_SAFE_INTEGER' ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER), NUM];
          }
          if (owner.text === 'Math' || owner.text === 'Number') return refuse('float', `float outside the lift: ${owner.text}.${prop}`);
        }
        const [a, ta] = this.expr(owner, env);
        if (ta === STR && prop === 'length') { this.fn.numeric = true; return [`(JsStr::len ${a})`, NUM]; }
        if (ta !== DYN) return refuse('object', `object outside the lift: a property .${prop} of a ${ta === STR ? 'string' : ta === NUM ? 'number' : 'boolean'}`);
        const read = `(JsValue::prop ${a} ${litStr(prop)})`;
        return [e.questionDotToken ? `(if (JsValue::isNullish ${a}) then (JsValue::undef) else ${read})` : read, DYN];
      }
      case K.CallExpression: return this.call(e, env);
      case K.AwaitExpression: return refuse('async', 'async outside the lift: await');
      default: return refuse('form', `form outside the lift: ${K[e.kind]}`);
    }
  }

  name(e, env) {
    if (env.has(e.text)) return env.get(e.text);
    if (e.text === 'undefined') return ['(JsValue::undef)', DYN];
    if (e.text === 'Infinity' || e.text === 'NaN') return refuse('float', `float outside the lift: ${e.text}`);
    return refuse('name', 'name outside the lift: a module-level or global name');
  }

  arith(op, a, ta, b, tb, divisor) {
    if (op === K.PlusToken && (ta === STR || tb === STR)) return [`(JsStr::concat ${toStr(a, ta)} ${toStr(b, tb)})`, STR];
    if (op === K.PlusToken && (ta === DYN || tb === DYN)) { this.fn.coerce = true; return [`(JsValue::add ${toDyn(a, ta)} ${toDyn(b, tb)})`, DYN]; }
    if (op === K.SlashToken) return refuse('float', 'float outside the lift: division /, which leaves the integers');
    if (op === K.AsteriskAsteriskToken) return refuse('float', 'float outside the lift: exponentiation **');
    if (BITWISE.has(op)) return refuse('bitwise', 'bitwise outside the lift: an operator over 32-bit integers');
    if (ta !== NUM || tb !== NUM) return refuse('type', 'type outside the lift: arithmetic on a value that may not be a number converts it');
    this.fn.numeric = true;
    if (op === K.PercentToken) {
      const d = divisor && this.skip(divisor);
      const lit = d && (ts.isNumericLiteral(d) ? d : ts.isPrefixUnaryExpression(d) && d.operator === K.MinusToken && ts.isNumericLiteral(d.operand) ? d.operand : null);
      if (!lit || !Number.isSafeInteger(Number(lit.text)) || Number(lit.text) === 0) return refuse('float', 'float outside the lift: % by a value that may be zero gives NaN');
      return [`(JsNum::rem ${a} ${b})`, NUM];
    }
    if (!ARITH[op]) return refuse('form', `form outside the lift: operator ${K[op]}`);
    return [`(JsNum::${ARITH[op]} ${a} ${b})`, NUM];
  }

  binary(e, env) {
    const op = e.operatorToken.kind;
    if (op === K.EqualsToken || COMPOUND[op] || (op >= K.FirstCompoundAssignment && op <= K.LastCompoundAssignment)) {
      return refuse('form', 'form outside the lift: an assignment inside an expression');
    }
    if (op === K.CommaToken) return refuse('form', 'form outside the lift: the comma operator');
    if (op === K.InstanceOfKeyword || op === K.InKeyword) return refuse('object', 'object outside the lift: instanceof or in');
    const [a, ta] = this.expr(e.left, env);
    const [b, tb] = this.expr(e.right, env);
    if (op === K.QuestionQuestionToken) {
      if (ta !== DYN) return [a, ta];
      return [`(if (JsValue::isNullish ${a}) then ${toDyn(b, tb)} else ${a})`, DYN];
    }
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) {
      if (ta === tb && ta === BOOL) return [`(${a} ${op === K.BarBarToken ? '||' : '&&'} ${b})`, BOOL];
      const t = ta === tb ? ta : DYN;
      const [x, y] = t === DYN ? [toDyn(a, ta), toDyn(b, tb)] : [a, b];
      return [op === K.BarBarToken ? `(if ${truth(a, ta)} then ${x} else ${y})` : `(if ${truth(a, ta)} then ${y} else ${x})`, t];
    }
    const strict = op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken;
    const loose = op === K.EqualsEqualsToken || op === K.ExclamationEqualsToken;
    if (strict || loose) {
      const negate = op === K.ExclamationEqualsEqualsToken || op === K.ExclamationEqualsToken;
      let eq;
      if (ta === tb && ta !== DYN) eq = equalText(a, b, ta);
      else if (loose && (LITERAL_NULLISH(this.skip(e.right)) || LITERAL_NULLISH(this.skip(e.left)))) {
        eq = LITERAL_NULLISH(this.skip(e.right)) ? `(JsValue::isNullish ${toDyn(a, ta)})` : `(JsValue::isNullish ${toDyn(b, tb)})`;
      } else if (loose) return refuse('type', 'type outside the lift: == between values of different kinds converts them');
      else if (ta !== DYN && tb !== DYN) eq = 'false';
      else {
        if (ta === DYN && tb === DYN) this.fn.identity = true;
        eq = `(JsValue::strictEq ${toDyn(a, ta)} ${toDyn(b, tb)})`;
      }
      return [negate ? `(not ${eq})` : eq, BOOL];
    }
    const order = { [K.LessThanToken]: [0, false], [K.GreaterThanToken]: [1, false], [K.LessThanEqualsToken]: [1, true], [K.GreaterThanEqualsToken]: [0, true] }[op];
    if (order) {
      let lt;
      if (ta === tb && (ta === NUM || ta === STR)) lt = ta === NUM ? 'JsNum::lt' : 'JsStr::lt';
      else if (ta === BOOL || tb === BOOL) return refuse('type', 'type outside the lift: an order of booleans converts them to numbers');
      else {
        // Values of no one type: < and <= are each their own comparison, since a NaN makes both false.
        this.fn.coerce = true;
        const [x, y] = [toDyn(a, ta), toDyn(b, tb)];
        // a > b is b < a, and a >= b is b <= a.
        const swap = op === K.GreaterThanToken || op === K.GreaterThanEqualsToken;
        const [l, r] = swap ? [y, x] : [x, y];
        return [`(JsValue::${order[1] ? 'le' : 'lt'} ${l} ${r})`, BOOL];
      }
      const text = order[0] ? `(${lt} ${b} ${a})` : `(${lt} ${a} ${b})`;
      return [order[1] ? `(not ${text})` : text, BOOL];
    }
    return this.arith(op, a, ta, b, tb, e.right);
  }

  call(e, env) {
    if (e.questionDotToken) return refuse('type', 'type outside the lift: a call of a function that may be undefined');
    if (e.arguments.some((a) => ts.isSpreadElement(a))) return refuse('array', 'array outside the lift: a spread');
    const callee = this.skip(e.expression);
    const args = () => e.arguments.map((a) => this.expr(a, env));
    if (ts.isPropertyAccessExpression(callee)) {
      const owner = this.skip(callee.expression);
      const method = callee.name.text;
      if (ts.isIdentifier(owner) && owner.text === 'Math' && !env.has('Math')) {
        const xs = args();
        if (xs.some(([, t]) => t !== NUM)) return refuse('type', 'type outside the lift: arithmetic on a value that may not be a number converts it');
        this.fn.numeric = true;
        const [x, y] = xs.map(([text]) => text);
        if (method === 'abs' && xs.length === 1) return [`(if (JsNum::lt ${x} (JsNum::lit 0)) then (JsNum::negate ${x}) else ${x})`, NUM];
        if (method === 'sign' && xs.length === 1) return [`(if (JsNum::lt ${x} (JsNum::lit 0)) then (JsNum::litNeg 1) else (if (JsNum::eq ${x} (JsNum::lit 0)) then (JsNum::lit 0) else (JsNum::lit 1)))`, NUM];
        if (method === 'min' && xs.length === 2) return [`(if (JsNum::lt ${y} ${x}) then ${y} else ${x})`, NUM];
        if (method === 'max' && xs.length === 2) return [`(if (JsNum::lt ${x} ${y}) then ${y} else ${x})`, NUM];
        if (INTEGER_IDENTITY.has(method) && xs.length === 1) return [x, NUM];
        return refuse('float', `float outside the lift: Math.${method}`);
      }
      if (ts.isIdentifier(owner) && !env.has(owner.text)) {
        const xs = args();
        if (owner.text === 'Array' && method === 'isArray' && xs.length === 1) return [`(JsValue::isArray ${toDyn(...xs[0])})`, BOOL];
        if (owner.text === 'Object' && ['keys', 'values', 'entries'].includes(method) && xs.length === 1) {
          if (xs[0][1] !== DYN) return refuse('object', `object outside the lift: Object.${method} of a primitive`);
          this.fn.objectWalk = true;
          return [`(JsValue::${method} ${xs[0][0]})`, DYN];
        }
        return refuse('call', `call outside the lift: ${owner.text}.${method}`.slice(0, 70));
      }
      const [recv, tr] = this.expr(owner, env);
      const xs = args();
      const one = xs.length === 1 && xs[0][1] === STR;
      if (tr === STR) {
        if (method === 'startsWith' && one) return [`(JsStr::startsWith ${recv} ${xs[0][0]})`, BOOL];
        if (method === 'endsWith' && one) return [`(JsStr::endsWith ${recv} ${xs[0][0]})`, BOOL];
        if (method === 'includes' && one) return [`(JsStr::includes ${recv} ${xs[0][0]})`, BOOL];
        if (method === 'trim' && xs.length === 0) return [`(JsStr::trim ${recv})`, STR];
        if (method === 'toString' && xs.length === 0) return [recv, STR];
        return refuse('call', `call outside the lift: String.prototype.${method}`);
      }
      if (tr === NUM && method === 'toString' && xs.length === 0) return [`(JsStr::ofNum ${recv})`, STR];
      if (tr === DYN) {
        const array = this.checker.isArrayType(this.checker.getTypeAtLocation(owner)) || this.checker.isTupleType(this.checker.getTypeAtLocation(owner));
        if (method === 'includes' && xs.length === 1 && array) {
          if (xs[0][1] === DYN) this.fn.identity = true;
          return [`(JsValue::includes ${recv} ${toDyn(...xs[0])})`, BOOL];
        }
        if (method === 'indexOf' && xs.length === 1 && array) {
          if (xs[0][1] === DYN) this.fn.identity = true;
          this.fn.numeric = true;
          return [`(JsValue::indexOf ${recv} ${toDyn(...xs[0])})`, NUM];
        }
        if (method === 'join' && array && xs.length <= 1 && (xs.length === 0 || xs[0][1] === STR)) return [`(JsValue::join ${recv} ${xs.length ? xs[0][0] : litStr(',')})`, STR];
        if (['includes', 'indexOf', 'join'].includes(method) && !array) return refuse('call', `call outside the lift: .${method}() of a value the checker does not know is an array`);
      }
      return refuse('call', `call outside the lift: a method .${method}()`);
    }
    if (!ts.isIdentifier(callee)) return refuse('call', 'call outside the lift: a computed callee');
    const f = callee.text;
    if (env.has(f)) return refuse('closure', 'closure outside the lift: a call of a function held in a variable');
    if (f === 'String' && e.arguments.length === 1) return [toStr(...this.expr(e.arguments[0], env)), STR];
    if (!this.fn.cls && f === this.fn.key) return refuse('recursion', 'recursion outside the lift: a call of the function itself, whose measure is not derived');
    const g = this.fn.cls ? null : this.lifted.get(f);
    if (!g) return refuse('call', `call outside the lift: ${f}`.slice(0, 70));
    const xs = args();
    if (xs.length > g.params.length) return refuse('call', 'call outside the lift: a call with more arguments than parameters');
    const texts = g.params.map((p, i) => {
      const want = g.ptypes[p];
      if (i >= xs.length) return want === DYN ? '(JsValue::undef)' : refuse('call', 'call outside the lift: a call that leaves out a parameter of one type');
      const [text, t] = xs[i];
      if (t === want) return text;
      if (want === DYN) return toDyn(text, t);
      return refuse('type', 'type outside the lift: an argument of another type than the parameter');
    });
    this.fn.callees.add(f);
    for (const flag of ['numeric', 'dynamic', 'coerce', 'identity', 'objectWalk']) if (g[flag]) this.fn[flag] = true;
    return [texts.length ? `(${g.lex} ${texts.join(' ')})` : `(${g.lex})`, g.rtype];
  }

  bind(name, [text, type], env, rest) {
    this.fresh += 1;
    const v = `l${this.fresh}_${sanitize(name)}`;
    const next = new Map(env);
    next.set(name, [v, type]);
    const [body, t] = rest(next);
    const out = `(let ${v} : ${LEX_TYPE[type]} := ${text}; ${body})`;
    if (out.length > LIMIT) refuse('size', 'size outside the lift: the definition grows past what the lift writes');
    return [out, t];
  }

  /** The value of running stmts under env; after(env) is what follows them when no path has returned. */
  block(stmts, env, after) {
    if (!stmts.length) return after(env);
    const s = stmts[0];
    const rest = (next) => this.block(stmts.slice(1), next, after);
    // What follows a nested block sees the names of this one only, with the values the block left them.
    const leave = (inner) => rest(new Map([...env.keys()].map((k) => [k, inner.get(k)])));
    const list = (st) => (ts.isBlock(st) ? [...st.statements] : [st]);
    switch (s.kind) {
      case K.EmptyStatement: return rest(env);
      case K.ReturnStatement:
        if (!s.expression) return ['(JsValue::undef)', DYN];
        return this.expr(s.expression, env);
      case K.Block: return this.block([...s.statements], env, leave);
      case K.VariableStatement: {
        if (!(s.declarationList.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const))) return refuse('form', 'form outside the lift: var, whose scope is the whole function');
        const declare = (decls, cur) => {
          if (!decls.length) return rest(cur);
          const d = decls[0];
          if (!ts.isIdentifier(d.name)) return refuse(ts.isArrayBindingPattern(d.name) ? 'array' : 'object', `${ts.isArrayBindingPattern(d.name) ? 'array' : 'object'} outside the lift: destructuring`);
          if (cur.has(d.name.text)) return refuse('form', 'form outside the lift: a name declared again in an inner block');
          const value = d.initializer ? this.expr(d.initializer, cur) : ['(JsValue::undef)', DYN];
          return this.bind(d.name.text, value, cur, (next) => declare(decls.slice(1), next));
        };
        return declare([...s.declarationList.declarations], env);
      }
      case K.ExpressionStatement: return this.statement(this.skip(s.expression), env, rest);
      case K.IfStatement: {
        const c = truth(...this.expr(s.expression, env));
        const [a, ta] = this.block(list(s.thenStatement), env, leave);
        const [b, tb] = s.elseStatement ? this.block(list(s.elseStatement), env, leave) : rest(env);
        const out = ta === tb ? `(if ${c} then ${a} else ${b})` : `(if ${c} then ${toDyn(a, ta)} else ${toDyn(b, tb)})`;
        if (out.length > LIMIT) return refuse('size', 'size outside the lift: the definition grows past what the lift writes');
        return [out, ta === tb ? ta : DYN];
      }
      case K.ForStatement: return refuse('loop', 'loop outside the lift: a for loop');
      case K.ForOfStatement: return refuse('loop', 'loop outside the lift: a for-of loop');
      case K.ForInStatement: return refuse('loop', 'loop outside the lift: a for-in loop');
      case K.WhileStatement:
      case K.DoStatement: return refuse('loop', 'loop outside the lift: a while loop');
      case K.ThrowStatement: return refuse('throw', 'throw outside the lift: a path that throws');
      case K.TryStatement: return refuse('throw', 'throw outside the lift: try and catch');
      case K.SwitchStatement: return refuse('form', 'form outside the lift: switch');
      case K.FunctionDeclaration:
      case K.ClassDeclaration: return refuse('closure', 'closure outside the lift: a nested function or class');
      default: return refuse('form', `form outside the lift: ${K[s.kind]}`);
    }
  }

  statement(e, env, rest) {
    const local = (target) => {
      const t = this.skip(target);
      if (ts.isPropertyAccessExpression(t) || ts.isElementAccessExpression(t)) return refuse('mutation', 'mutation outside the lift: a write to a property or an element');
      if (!ts.isIdentifier(t)) return refuse('form', 'form outside the lift: an assignment to a pattern');
      if (!env.has(t.text)) return refuse('mutation', 'mutation outside the lift: a write to a name outside the function');
      if (this.fn.captures.some(([c]) => c === t.text)) return refuse('mutation', 'mutation outside the lift: a write to a name of the enclosing function');
      return t.text;
    };
    const assign = (name, value) => this.bind(name, value, env, rest);
    // A write through a name the function owns: x.k = v and x['k'] = v on its own object.
    const ownedTarget = (t) => {
      const owner = this.skip(t.expression);
      if (!ts.isIdentifier(owner) || !this.owned.has(owner.text) || !env.has(owner.text) || env.get(owner.text)[1] !== DYN) return null;
      const key = ts.isPropertyAccessExpression(t) ? t.name.text : ts.isStringLiteral(this.skip(t.argumentExpression)) ? this.skip(t.argumentExpression).text : null;
      if (key === null || ARRAY_INDEX_KEY.test(key) || key === 'length') return null;
      return [owner.text, key];
    };
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      const target = this.skip(e.left);
      if (op === K.EqualsToken && (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target))) {
        const owned = ownedTarget(target);
        if (!owned) return refuse('mutation', 'mutation outside the lift: a write to a property of an object the function does not own');
        const [name, key] = owned;
        const value = toDyn(...this.expr(e.right, env));
        return assign(name, [`(JsValue::put ${env.get(name)[0]} ${litStr(key)} ${value})`, DYN]);
      }
      if (op === K.EqualsToken) { const name = local(e.left); return assign(name, this.expr(e.right, env)); }
      if (COMPOUND[op]) {
        const name = local(e.left);
        const [a, ta] = env.get(name);
        const [b, tb] = this.expr(e.right, env);
        return assign(name, this.arith(COMPOUND[op], a, ta, b, tb, e.right));
      }
      if (op >= K.FirstCompoundAssignment && op <= K.LastCompoundAssignment) return refuse('form', `form outside the lift: operator ${K[op]}`);
    }
    if ((ts.isPrefixUnaryExpression(e) || ts.isPostfixUnaryExpression(e)) && (e.operator === K.PlusPlusToken || e.operator === K.MinusMinusToken)) {
      const name = local(e.operand);
      const [a, ta] = env.get(name);
      if (ta !== NUM) return refuse('type', 'type outside the lift: arithmetic on a value that may not be a number converts it');
      return assign(name, [`(JsNum::${e.operator === K.PlusPlusToken ? 'add' : 'sub'} ${a} (JsNum::lit 1))`, NUM]);
    }
    if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(this.skip(e.expression)) && this.skip(e.expression).name.text === 'push') {
      const owner = this.skip(this.skip(e.expression).expression);
      if (ts.isIdentifier(owner) && this.owned.has(owner.text) && env.has(owner.text) && env.get(owner.text)[1] === DYN && !e.arguments.some((a) => ts.isSpreadElement(a))) {
        let text = env.get(owner.text)[0];
        for (const a of e.arguments) text = `(JsValue::append ${text} ${toDyn(...this.expr(a, env))})`;
        return assign(owner.text, [text, DYN]);
      }
      return refuse('mutation', 'mutation outside the lift: a push to an array the function does not own');
    }
    if (ts.isCallExpression(e)) return refuse('mutation', 'mutation outside the lift: a call made for what it changes, its value dropped');
    return refuse('form', 'form outside the lift: an expression whose value is dropped');
  }
}

function liftBody(fn, lifted, checker) {
  const lifter = new Lifter(fn, lifted, checker);
  const env = new Map(fn.params.map((p) => [p, [`p_${sanitize(p)}`, fn.ptypes[p]]]));
  const body = fn.node.body;
  const run = (cur) => (ts.isBlock(body) ? lifter.block([...body.statements], cur, () => ['(JsValue::undef)', DYN]) : lifter.expr(body, cur));
  // A default parameter: the value the caller gave, or the default when it gave undefined.
  const withDefaults = (names, cur) => {
    if (!names.length) return run(cur);
    const p = names[0];
    const given = cur.get(p)[0];
    const [d, td] = lifter.expr(fn.defaults[p], cur);
    return lifter.bind(p, [`(if (JsValue::isUndefined ${given}) then ${toDyn(d, td)} else ${given})`, DYN], cur, (next) => withDefaults(names.slice(1), next));
  };
  return withDefaults(fn.params.filter((p) => fn.defaults[p]), env);
}

// ---------------------------------------------------------------- vectors from Node

const SMALL = [-2, -1, 0, 1, 2, 3], WIDE = [7, -7, 10, 100, -100, 1000, 65535, -65536];
const STRINGS = ['', 'a', 'ab', 'b', ' a ', 'hello', 'Hi there', 'é', 'data.json', '\t', '10', 'a.b', '😀', '﻿x', 'A'];

function seedOf(text) {
  let h = 0;
  for (const ch of text) h = (h * 131 + ch.codePointAt(0)) % 2147483648;
  return h;
}

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Boundaries first: every parameter equal, then all-distinct values in every rotation of rising and of falling
 * order, so each parameter is in turn the least, the middle and the greatest, then zero, then small values, then
 * wide ones. A round of equal values alone cannot tell two parameters apart, nor which branch an order takes.
 */
function samples(fn, n) {
  const rnd = random(seedOf(`${fn.rel}::${fn.qual}`));
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const own = [];
  const walk = (node) => { if (ts.isStringLiteralLike(node) && node.text.length < 40) own.push(node.text); ts.forEachChild(node, walk); };
  walk(fn.node);
  const strings = [...new Set([...own, ...own.map((s) => `${s}x`), ...own.map((s) => `x${s}`), ...STRINGS])];
  const k = fn.params.length;
  // A value the checker gives no one type is shaped by what the body reads of it: an object of those keys, each a
  // different value, so a read of the wrong key answers differently; with no keys read, a number.
  const shaped = (p, v) => {
    const keys = [...(fn.reads[p] ?? [])].filter((x) => x !== 'length' && !ARRAY_INDEX_KEY.test(x)).sort();
    if (!keys.length) return null;
    return Object.fromEntries(keys.map((key, j) => [key, typeof v === 'number' ? v + 10 * j : `${v}${j}`]));
  };
  // An input of a shape: leaves of a known kind from of (numbers rising from of[NUM]), a choice by the round.
  const build = (p, shape, of, round, leaf = { n: 0 }) => {
    if (shape.any) return shaped(p, of[NUM] + leaf.n++) ?? of[NUM] + leaf.n++;
    if ('lit' in shape) return shape.lit;
    if (shape.oneOf) return shape.oneOf[round % shape.oneOf.length];
    if (shape.num) return of[NUM] + 10 * leaf.n++;
    if (shape.str) return `${of[STR]}${leaf.n++ || ''}`;
    if (shape.bool) return of[BOOL];
    if (shape.union) return build(p, shape.union[round % shape.union.length], of, round, leaf);
    if (shape.tuple) return shape.tuple.map((s2) => build(p, s2, of, round, leaf));
    if (shape.array) return Array.from({ length: round % 4 }, () => build(p, shape.array, of, round, leaf));
    return Object.fromEntries(Object.entries(shape.object).map(([k2, s2]) => [k2, build(p, s2, of, round, leaf)]));
  };
  let round = 0;
  const typed = (p, of) => (fn.ptypes[p] === DYN ? build(p, fn.shapes[p], of, round) : of[fn.ptypes[p]]);
  const ranked = (p, rank) => typed(p, { [NUM]: rank + 2, [STR]: `s${rank + 1}`, [BOOL]: rank % 2 === 0 });
  const base = { [NUM]: 3, [STR]: own[0] ?? 'ab', [BOOL]: true };
  const rounds = [fn.params.map((p) => typed(p, base))];
  for (let shift = 0; shift < k; shift += 1) {
    round = shift + 1;
    rounds.push(fn.params.map((p, i) => ranked(p, (i + shift) % k)));
    round = shift + 2;
    rounds.push(fn.params.map((p, i) => ranked(p, (2 * k - 1 - i - shift) % k)));
  }
  round = 0;
  rounds.splice(7, rounds.length, fn.params.map((p) => typed(p, { [NUM]: 0, [STR]: '', [BOOL]: false })));
  // For a value of no one type, each kind a JsValue may be, in turn; for one of a shape, each choice the shape has.
  const BOUNDS = [undefined, null, '', [], {}, 'a', [1, 2], ['a', 'b', 'a'], true, -1];
  fn.params.forEach((p, i) => {
    if (fn.ptypes[p] !== DYN) return;
    const others = (b) => fn.params.map((q, j) => (j === i ? b : typed(q, base)));
    if (fn.shapes[p].any) for (const b of BOUNDS) rounds.push(others(b));
    else for (round = 1; round < 5; round += 1) rounds.push(others(build(p, fn.shapes[p], base, round)));
    round = 0;
  });
  const dyn = (p, i) => {
    const small = pick(SMALL);
    return pick([undefined, null, small, pick(strings), rnd() < 0.5, [small, small + 1], [pick(strings)], [], {}, shaped(p, small) ?? small, shaped(p, pick(strings)) ?? pick(strings), shaped(p, small + 1) ?? [small]]);
  };
  // A random input of a shape, leaves drawn like those of the parameters of one type.
  const draw = (p, shape, i, depth = 0) => {
    if (shape.any) return depth ? pick([undefined, null, pick(SMALL), pick(strings), rnd() < 0.5]) : dyn(p, i);
    if ('lit' in shape) return shape.lit;
    if (shape.oneOf) return pick(shape.oneOf);
    if (shape.num) return pick(i < n * 3 ? SMALL : [...SMALL, ...WIDE]);
    if (shape.str) return pick(strings);
    if (shape.bool) return rnd() < 0.5;
    if (shape.union) return draw(p, pick(shape.union), i, depth);
    if (shape.tuple) return shape.tuple.map((s2) => draw(p, s2, i, depth + 1));
    if (shape.array) return Array.from({ length: Math.floor(rnd() * 4) }, () => draw(p, shape.array, i, depth + 1));
    return Object.fromEntries(Object.entries(shape.object).map(([k2, s2]) => [k2, draw(p, s2, i, depth + 1)]));
  };
  const one = (p, i) => {
    const t = fn.ptypes[p];
    return t === BOOL ? rnd() < 0.5 : t === STR ? pick(strings) : t === DYN ? draw(p, fn.shapes[p], i) : pick(i < n * 3 ? SMALL : [...SMALL, ...WIDE]);
  };
  const out = [], seen = new Set();
  for (let i = 0; i < n * 8 && out.length < n; i += 1) {
    const args = i < rounds.length ? rounds[i] : fn.params.map((p) => one(p, i));
    const key = literal(args);
    if (!seen.has(key)) { seen.add(key); out.push(args); }
  }
  return out;
}

/** A value as JavaScript source, so the realm that runs the original builds its own copy. */
function literal(v) {
  if (v === undefined) return 'undefined';
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`;
  if (v !== null && typeof v === 'object') return `{${Object.keys(v).map((k) => `${JSON.stringify(k)}: ${literal(v[k])}`).join(', ')}}`;
  return JSON.stringify(v);
}

/** The name a function has in the realm that runs it: its own, or one made for a nested or anonymous function. */
const realmName = (fn) => (fn.top && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fn.name) ? fn.name : `__lifted_${sanitize(fn.qual)}`);

function sourceOf(fn) {
  // The parameters as written, defaults and types included; the types go when a TypeScript source is transpiled.
  const params = [...fn.captures.map(([c]) => c), ...fn.node.parameters.map((p) => p.getText(fn.sf))].join(', ');
  const body = ts.isBlock(fn.node.body) ? fn.node.body.getText(fn.sf) : `{ return (${fn.node.body.getText(fn.sf)}); }`;
  const text = `function ${realmName(fn)}(${params}) ${body}`;
  if (!/\.[cm]?ts$/.test(fn.rel)) return text;
  return ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext } }).outputText;
}

/** The original function, in a fresh realm that holds only it, the lifted functions it calls and the language's own objects. */
function original(fn, lifted) {
  const order = [], seen = new Set();
  const need = (f) => {
    if (seen.has(f.key)) return;
    seen.add(f.key);
    for (const c of f.callees) need(lifted.get(c));
    order.push(f);
  };
  need(fn);
  const context = vm.createContext({});
  new vm.Script(order.map(sourceOf).join('\n')).runInContext(context);
  const run = (args) => new vm.Script(`${realmName(fn)}(...${literal(args)})`).runInContext(context, { timeout: 500 });
  run.plain = vm.runInContext('Object.prototype', context);
  return run;
}

// ---------------------------------------------------------------- driver

const SOURCE = /\.(js|mjs|cjs|ts|mts|cts)$/;
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.prism', '.lexlean', '.lake']);

function filesUnder(root) {
  if (fs.statSync(root).isFile()) return [path.resolve(root)];
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (entry.isDirectory()) { if (!SKIP.has(entry.name)) walk(path.join(dir, entry.name)); } else if (SOURCE.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(path.resolve(dir, entry.name));
    }
  };
  walk(root);
  return out;
}

const FUNCTION_KINDS = new Set([K.FunctionDeclaration, K.FunctionExpression, K.ArrowFunction, K.MethodDeclaration, K.Constructor, K.GetAccessor, K.SetAccessor]);
// Between the top of a module and a function it declares, only these stand; anything else makes the function nested.
const TRANSPARENT = new Set([K.VariableStatement, K.VariableDeclarationList, K.VariableDeclaration, K.ExportAssignment, K.ParenthesizedExpression, K.PropertyDeclaration]);

function nameOf(node, sf) {
  if (node.kind === K.Constructor) return 'constructor';
  if (node.name) return (node.kind === K.GetAccessor ? 'get ' : node.kind === K.SetAccessor ? 'set ' : '') + node.name.getText(sf);
  let p = node.parent;
  while (p && ts.isParenthesizedExpression(p)) p = p.parent;
  if (p && (ts.isVariableDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isPropertyAssignment(p)) && p.name) return p.name.getText(sf);
  // A callback is named by the call it is passed to, which stays when lines above it move: <some callback>.
  if (p && ts.isCallExpression(p) && p.arguments.includes(node)) {
    const callee = p.expression;
    const name = ts.isPropertyAccessExpression(callee) ? callee.name.text : ts.isIdentifier(callee) ? callee.text : 'call';
    return `<${name} callback>`;
  }
  return '<function>';
}

/** Every function-like node of a file, with its qualified name, and whether the module or a top-level class declares it. */
function functionsOf(rel, sf) {
  const fns = [], quals = new Map();
  const visit = (node, prefix, top, cls) => {
    ts.forEachChild(node, (child) => {
      if (FUNCTION_KINDS.has(child.kind) && child.body) {
        const name = nameOf(child, sf);
        let qual = prefix + name;
        const count = (quals.get(qual) ?? 0) + 1;
        quals.set(qual, count);
        if (count > 1) qual = `${qual}#${count}`;
        fns.push(new Fn(rel, sf, child, qual, name, top ? cls : null, top));
        visit(child, `${qual}.<locals>.`, false, null);
      } else if (ts.isClassLike(child)) {
        const p = child.parent;
        const name = child.name?.text ?? (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) ? p.name.text : '<class>');
        visit(child, `${prefix}${name}.`, top, top ? name : null);
      } else {
        const keep = top && TRANSPARENT.has(child.kind);
        visit(child, prefix, keep, keep ? cls : null);
      }
    });
  };
  visit(sf, '', true, null);
  return fns;
}

/** The module each imported name comes from. */
function importsOf(sf) {
  const out = new Map();
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !st.importClause || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    const from = st.moduleSpecifier.text, c = st.importClause;
    if (c.name) out.set(c.name.text, from);
    if (c.namedBindings && ts.isNamespaceImport(c.namedBindings)) out.set(c.namedBindings.name.text, from);
    if (c.namedBindings && ts.isNamedImports(c.namedBindings)) for (const el of c.namedBindings.elements) out.set(el.name.text, from);
  }
  return out;
}

/** The names a function reads that it does not bind itself, and the forms that make it asynchronous. */
function reach(node) {
  const bound = new Set(), read = new Set(), flags = new Set();
  const walk = (n) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const binds = (ts.isParameter(p) || ts.isVariableDeclaration(p) || ts.isBindingElement(p) || ts.isFunctionDeclaration(p) || ts.isFunctionExpression(p) || ts.isClassDeclaration(p)) && p.name === n;
      const property = (ts.isPropertyAccessExpression(p) && p.name === n) || ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) && p.name === n)
        || (ts.isBindingElement(p) && p.propertyName === n) || ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p);
      if (binds) bound.add(n.text); else if (!property) read.add(n.text);
      if (ts.isPropertyAccessExpression(p) && p.name === n && n.text === 'random' && ts.isIdentifier(p.expression) && p.expression.text === 'Math') flags.add('Random effect: Math.random');
      return;
    }
    if (n.kind === K.AwaitExpression || (ts.isForOfStatement(n) && n.awaitModifier)) flags.add('Async effect: async function or await');
    if (n.kind === K.YieldExpression) flags.add('Async effect: generator');
    if (ts.isCallExpression(n) && n.expression.kind === K.ImportKeyword) flags.add('Module effect: import()');
    if (FUNCTION_KINDS.has(n.kind)) {
      if (n.modifiers?.some((m) => m.kind === K.AsyncKeyword)) flags.add('Async effect: async function or await');
      if (n.asteriskToken) flags.add('Async effect: generator');
    }
    if (n.kind === K.JSDoc) return;
    ts.forEachChild(n, walk);
  };
  walk(node);
  return { free: [...read].filter((name) => !bound.has(name)), flags: [...flags].sort() };
}

/**
 * The packages the nearest package.json above dir declares, or null when there is none. A bare import that names
 * none of them is an alias of the project's own files (a tsconfig path), not a foreign package.
 */
function declaredPackages(dir) {
  for (let at = dir; ; at = path.dirname(at)) {
    const file = path.join(at, 'package.json');
    if (fs.existsSync(file)) {
      const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
      return new Set(['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'].flatMap((k) => Object.keys(pkg[k] ?? {})));
    }
    if (path.dirname(at) === at) return null;
  }
}

function route(fn, imports, declared) {
  const { free, flags } = reach(fn.node);
  const foreign = new Set(), effect = new Set(flags);
  for (const name of free) {
    const from = imports.get(name);
    if (from !== undefined) {
      const bare = from.replace(/^node:/, '').split('/')[0];
      if (from.startsWith('node:') || bare in NODE_BUILTINS) effect.add(`${NODE_BUILTINS[bare] ?? 'Host'} effect: node:${bare}`);
      else if (!/^[./#]/.test(from)) {
        const pkg = from.startsWith('@') ? from.split('/').slice(0, 2).join('/') : bare;
        if (declared === null || declared.has(pkg)) foreign.add(pkg);
      }
    } else if (Object.hasOwn(EFFECT_GLOBALS, name)) effect.add(`${EFFECT_GLOBALS[name]} effect: ${name}`);
  }
  if (foreign.size) return { kind: 'foreign', detail: `uses ${[...foreign].sort()[0]}, a package with no LexLean model` };
  if (effect.size) return { kind: 'effect', effect: [...effect].sort()[0] };
  return null;
}

/** The tree of a node without its comments or layout: what the kappa of a function is taken over. */
function dump(node, sf) {
  const kids = [];
  ts.forEachChild(node, (c) => { kids.push(dump(c, sf)); });
  const kind = K[node.kind];
  if (kids.length) return `${kind}(${kids.join(',')})`;
  return ts.isIdentifier(node) || ts.isLiteralExpression(node) || ts.isTemplateLiteralToken(node) || ts.isPrivateIdentifier(node) ? `${kind}:${JSON.stringify(node.text)}` : kind;
}

function topo(lifted) {
  const done = new Set(), order = [];
  const go = (fn) => {
    if (done.has(fn)) return;
    done.add(fn);
    for (const c of [...fn.callees].sort()) go(lifted.get(c));
    order.push(fn);
  };
  for (const key of [...lifted.keys()].sort()) go(lifted.get(key));
  return order;
}

// noUncheckedIndexedAccess: an element read may be undefined, as it is at run time, so the checker never narrows one.
const OPTIONS = { allowJs: true, checkJs: true, noEmit: true, strict: true, noUncheckedIndexedAccess: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, skipLibCheck: true, types: [], noLib: false };

/** Route and lift every function under root. Returns { rows, fns }: the register rows and the lifted functions in definition order. */
export function liftTree(root, vectors = 12) {
  const files = filesUnder(root);
  const base = fs.statSync(root).isFile() ? path.dirname(path.resolve(root)) : path.resolve(root);
  const declared = declaredPackages(base);
  const program = ts.createProgram(files, OPTIONS);
  const checker = program.getTypeChecker();
  const rows = [], all = [], used = new Set(), replayed = { checked: 0, wrong: 0 };
  const ident = (rel, qual) => {
    const stem = `js_${rel}_${qual}`.replace(/[^A-Za-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    let name = stem;
    for (let i = 2; used.has(name); i += 1) name = `${stem}_${i}`;
    used.add(name);
    return name;
  };
  for (const file of files) {
    const sf = program.getSourceFile(file);
    const rel = path.relative(base, file).split(path.sep).join('/');
    const fns = functionsOf(rel, sf), imports = importsOf(sf);
    const verdict = new Map(), lifted = new Map();
    let pending = [];
    for (const fn of fns) {
      const routed = route(fn, imports, declared);
      if (routed) verdict.set(fn, routed); else pending.push(fn);
    }
    for (let progress = true; progress;) {
      progress = false;
      for (const fn of [...pending]) {
        try {
          fn.captures = capturesOf(fn, checker);
          signature(fn, checker);
          fn.callees = new Set();
          const [body, type] = liftBody(fn, lifted, checker);
          fn.lex ??= ident(rel, fn.qual);
          fn.body = body; fn.rtype = type;
          lifted.set(fn.key, fn);
          pending = pending.filter((f) => f !== fn);
          verdict.delete(fn);
          progress = true;
        } catch (r) {
          if (!(r instanceof Refuse)) throw r;
          verdict.set(fn, { kind: 'residue', reason: r.reason, detail: r.detail });
        }
      }
    }
    for (const [key, fn] of [...lifted]) {
      const vecs = [];
      let bad = null, run = null;
      try { run = original(fn, lifted); } catch { bad = 'vectors: Node could not load the function outside its module'; }
      let unheld = 0;
      for (const args of run ? samples(fn, vectors + (fn.dynamic ? 4 : 0)) : []) {
        let r;
        try { r = run(args); } catch { continue; }
        // A value the model does not hold, met on an input of no one type, is outside what the lift claims: that input
        // is not a vector. On inputs of known types, the same answer refuses the function.
        const held = fn.rtype === DYN ? jsValue(r, run.plain) !== null : typeOf(r) === fn.rtype && (typeof r !== 'number' || Number.isSafeInteger(r));
        if (!held && fn.untyped) { unheld += 1; continue; }
        if (typeOf(r) !== fn.rtype && fn.rtype !== DYN) { bad = `type outside the lift: Node returned a ${r === null ? 'null' : typeof r} where the lift infers ${fn.rtype}`; break; }
        if (!held) { bad = 'float outside the lift: Node returned a number that is not a safe integer'; break; }
        vecs.push([args, r]);
      }
      fn.plain = run?.plain;
      fn.unheld = unheld;
      if (bad || !vecs.length) {
        verdict.set(fn, { kind: 'residue', reason: bad ? bad.split(' ')[0].replace(':', '') : 'vectors', detail: bad ?? 'vectors: Node threw on every sampled input' });
        lifted.delete(key);
      } else {
        fn.vectors = vecs;
        verdict.set(fn, { kind: 'lifted', definition: `Lifted::${fn.lex}` });
        const notes = [];
        if (fn.numeric) notes.push('numbers are exact integers in the model: it and JavaScript agree while every input and intermediate value is a safe integer, and negative zero is zero');
        if (fn.coerce) notes.push('+ or an order over values of no one type: where JavaScript would convert a value the model does not (undefined to NaN, a string to a number), the model answers undefined or false');
        if (fn.identity) notes.push('=== or includes over two values that may be objects: the model holds no object identity and answers false where JavaScript compares one object with itself');
        if (fn.objectWalk) notes.push('Object.keys, values or entries: the model reads a plain object; of an array or a string it answers an empty list');
        if (fn.unheld) notes.push(`${fn.unheld} sampled input${fn.unheld === 1 ? '' : 's'} gave a value the model does not hold (NaN, a fraction, an instance) and ${fn.unheld === 1 ? 'is' : 'are'} not a vector`);
        if (notes.length) verdict.get(fn).divergence = `${notes.join('; ')}; the vectors cover only inputs Node answered`;
      }
    }
    // Each lifted function, run here on its own vectors: one the model answers otherwise than Node is refused now,
    // not left as a theorem the kernel will refuse.
    const replay = runtimeReplay();
    for (const fn of topo(lifted)) {
      if (!lifted.has(fn.key)) continue;
      const theorems = replay.load('Lifted', render([fn]).text);
      const wrong = theorems.map((t) => replay.holds(t)).filter((h) => h !== true);
      if (wrong.length) {
        const why = wrong.find((h) => h instanceof Error);
        if (process.env.UORJ_REPLAY_DEBUG) fn.vectors.forEach(([a, res], i) => { if (replay.holds(theorems[i]) !== true) console.error("replay", fn.qual, literal(a), literal(res)); });
        verdict.set(fn, { kind: 'residue', reason: 'replay', detail: `replay: the model answers otherwise than Node on ${wrong.length} of ${theorems.length} vectors${why ? ` (${why.message.slice(0, 60)})` : ''}` });
        lifted.delete(fn.key);
        replayed.wrong += 1;
      }
      replayed.checked += 1;
    }
    for (let changed = true; changed;) {
      changed = false;
      for (const [key, fn] of [...lifted]) {
        if ([...fn.callees].some((c) => !lifted.has(c))) {
          verdict.set(fn, { kind: 'residue', reason: 'call', detail: 'call outside the lift: a callee was refused' });
          lifted.delete(key);
          changed = true;
        }
      }
    }
    for (const fn of fns) {
      const line = sf.getLineAndCharacterOfPosition(fn.node.getStart(sf)).line + 1;
      const types = fn.params.length === fn.node.parameters.length ? fn.params.map((p) => fn.ptypes[p]).join(',') : '';
      rows.push({ function: `${rel}::${fn.qual}`, source: `${rel}:${line}`, question: `${rel}::${fn.qual}\n${types}\n${dump(fn.node, sf)}`, top: fn.top, ...verdict.get(fn) });
    }
    all.push(...topo(lifted));
  }
  return { rows, fns: all, files: files.length, replayed };
}

/** The LexLean module of the lifted functions, with one theorem per Node vector. */
export function render(fns, module = 'Lifted', title = 'Text application model') {
  const head = [`\\begin{lexlean}{${module}}`, '\\useglossary{lexlean.std.bool@1.2.0}', '\\useglossary{lexlean.std.nat@1.2.0}', '\\useglossary{prism.arch@1.0.0}',
    '\\importmodule{JsNum}', '\\importmodule{JsStr}', '\\importmodule{JsValue}', `\\title{${title}}`, '\\begin{semanticmodule}'];
  const body = [], theorems = [];
  for (const fn of fns) {
    const params = fn.params.map((p) => `p_${sanitize(p)} : ${LEX_TYPE[fn.ptypes[p]]}`).join(', ');
    body.push(`definition{\n  name: ${fn.lex},\n  parameters: [${params}],\n  result: ${LEX_TYPE[fn.rtype]},\n  body: ${fn.body}\n}\n`);
    fn.vectors.forEach(([args, r], i) => {
      const arg = (v, i2) => (fn.ptypes[fn.params[i2]] === DYN ? jsValue(v) : valueText(v));
      const call = args.length ? `(${fn.lex} ${args.map(arg).join(' ')})` : `(${fn.lex})`;
      const answer = fn.rtype === DYN ? jsValue(r, fn.plain) : valueText(r);
      const statement = fn.rtype === BOOL ? `(${call} = ${answer})` : `(${equalText(call, answer, fn.rtype)} = true)`;
      const name = `v_${fn.lex}_${i + 1}`;
      theorems.push(`${module}.${name}`);
      body.push(`theorem{\n  name: ${name},\n  parameters: [],\n  statement: ${statement},\n  proof: decide{},\n  axioms: []\n}\n`);
    });
  }
  return { text: [...head, ...body, '\\end{semanticmodule}', '\\end{lexlean}', ''].join('\n'), theorems };
}

// ---------------------------------------------------------------- census

const TRANSCENDENTAL = new Set(['exp', 'expm1', 'log', 'log2', 'log10', 'log1p', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'pow', 'cbrt', 'hypot']);

/** For each function, every family of construct its own body holds, not only the first the lift meets. */
export function census(root) {
  const files = filesUnder(root);
  const counts = new Map(), kinds = new Map();
  let functions = 0, classes = 0, lines = 0;
  const add = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    lines += text.split('\n').length;
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true, /\.[cm]?ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JS);
    const imports = importsOf(sf);
    const each = (node) => {
      if (ts.isClassLike(node)) classes += 1;
      if (FUNCTION_KINDS.has(node.kind) && node.body) {
        functions += 1;
        add(kinds, K[node.kind]);
        const seen = new Set();
        if (node.modifiers?.some((m) => m.kind === K.AsyncKeyword)) seen.add('async or await');
        if (node.asteriskToken) seen.add('generator');
        const own = (n) => {
          if (n !== node && FUNCTION_KINDS.has(n.kind)) { seen.add('closure or callback'); return; }
          if (n.kind === K.ThisKeyword || n.kind === K.SuperKeyword) seen.add('this or super');
          else if (n.kind === K.AwaitExpression) seen.add('async or await');
          else if (n.kind === K.YieldExpression) seen.add('generator');
          else if (ts.isIterationStatement(n, false)) seen.add('loop');
          else if (n.kind === K.RegularExpressionLiteral) seen.add('regular expression');
          else if (n.kind === K.ThrowStatement || n.kind === K.TryStatement) seen.add('throw or try');
          else if (n.kind === K.ObjectLiteralExpression || n.kind === K.ObjectBindingPattern) seen.add('object literal or destructuring');
          else if (n.kind === K.ArrayLiteralExpression || n.kind === K.ElementAccessExpression || n.kind === K.ArrayBindingPattern || n.kind === K.SpreadElement) seen.add('array');
          else if (n.kind === K.BigIntLiteral) seen.add('bigint');
          else if (ts.isNumericLiteral(n) && !Number.isSafeInteger(Number(n.text))) seen.add('float');
          else if (ts.isBinaryExpression(n) && (n.operatorToken.kind === K.SlashToken || n.operatorToken.kind === K.SlashEqualsToken || n.operatorToken.kind === K.AsteriskAsteriskToken)) seen.add('float');
          else if (ts.isBinaryExpression(n) && BITWISE.has(n.operatorToken.kind)) seen.add('bitwise');
          else if (ts.isIdentifier(n)) {
            const p = n.parent, member = ts.isPropertyAccessExpression(p) && p.name === n;
            if (member && ts.isIdentifier(p.expression) && p.expression.text === 'Math') {
              if (TRANSCENDENTAL.has(n.text)) { seen.add('transcendental Math'); seen.add('float'); } else if (n.text === 'sqrt' || n.text === 'PI' || n.text === 'E') seen.add('float');
            }
            if (!member) {
              if (/^(Float|Int|Uint|BigInt|BigUint)\d+(Clamped)?Array$|^ArrayBuffer$|^DataView$/.test(n.text)) seen.add('typed array');
              if (n.text === 'Map' || n.text === 'Set' || n.text === 'WeakMap') seen.add('Map or Set');
              if (n.text === 'Tensor') seen.add('Tensor');
              if (n.text === 'RegExp') seen.add('regular expression');
              if (n.text === 'Promise') seen.add('async or await');
              if (Object.hasOwn(EFFECT_GLOBALS, n.text) && n.text !== 'Promise') seen.add('effect global');
              const from = imports.get(n.text);
              if (from !== undefined && !/^[./#]/.test(from)) seen.add(from.startsWith('node:') || from.split('/')[0] in NODE_BUILTINS ? 'effect global' : 'foreign package');
            }
          }
          ts.forEachChild(n, own);
        };
        own(node);
        if (!seen.size) seen.add('none of these');
        for (const s of seen) add(counts, s);
      }
      ts.forEachChild(node, each);
    };
    each(sf);
  }
  const sorted = (map) => [...map].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return { files: files.length, lines, classes, functions, kinds: sorted(kinds), families: sorted(counts) };
}
