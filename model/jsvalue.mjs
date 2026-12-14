// JsValue: a JavaScript value the lift cannot give one static type, as LexLean.
//
// The model writes app/src/JsValue.lex.tex from this file. A value is undefined, null, a boolean, a number (an
// exact integer, JsNum), a string (UTF-16 code units, JsStr), an array (Nil and Cons) or a plain object (ObjEnd
// and Entry, keys in insertion order). Each operation answers as Node does on these values; where JavaScript would
// produce a value the model does not hold (NaN, a fraction), the register says so on each lifted row that uses it.
//
// The definitions are written by code, not by hand: every match over a value names all nine constructors, and a
// helper writes the arms, so a constructor added later cannot be forgotten in one of them.

const CTORS = [
  ['Undefined', []], ['Null', []], ['Bool', ['Bool']], ['Num', ['JsNum::Value']], ['Str', ['(List Nat)']],
  ['Nil', []], ['Cons', ['Value', 'Value']], ['ObjEnd', []], ['Entry', ['(List Nat)', 'Value', 'Value']],
];

/** A string literal as UTF-16 code units. */
function codes(s) {
  let out = '(nil Nat)';
  for (let i = s.length - 1; i >= 0; i -= 1) out = `(cons ${s.charCodeAt(i)} ${out})`;
  return out;
}

const NAMES = { Bool: ['b'], Num: ['n'], Str: ['s'], Cons: ['h', 't'], Entry: ['k', 'x', 'r'] };

/** (match v | Value.C fields => arm ...), every constructor named; arms[C] or fallback, which may be a function of the field names. */
function match(v, arms, fallback, suffix = '') {
  const lines = CTORS.map(([c, fields]) => {
    const names = (NAMES[c] ?? []).map((n) => n + suffix);
    const pattern = fields.length ? `Value.${c} ${names.join(' ')}` : `Value.${c}`;
    const arm = arms[c] ?? fallback;
    return `| ${pattern} => ${typeof arm === 'function' ? arm(...names) : arm}`;
  });
  return `(match ${v}\n    ${lines.join('\n    ')})`;
}

const U = '(ctor Value.Undefined)';
const def = (name, params, result, body, recursive) =>
  `definition{\n  name: ${name},\n  parameters: [${params}],\n  result: ${result},\n  body: ${body}${recursive ? `,\n  recursive_argument: ${recursive}` : ''}\n}\n`;
const theorem = (name, statement) => `theorem{\n  name: ${name},\n  parameters: [],\n  statement: (${statement} = true),\n  proof: decide{},\n  axioms: []\n}\n`;

const num = (n) => (n >= 0 ? `(JsNum::lit ${n})` : `(JsNum::litNeg ${-n})`);
const vNum = (n) => `(ctor Value.Num ${num(n)})`;
const vStr = (s) => `(ctor Value.Str ${codes(s)})`;
const arr = (...xs) => xs.reduceRight((out, x) => `(ctor Value.Cons ${x} ${out})`, '(ctor Value.Nil)');
const obj = (...kv) => kv.reduceRight((out, [k, x]) => `(ctor Value.Entry ${codes(k)} ${x} ${out})`, '(ctor Value.ObjEnd)');

export function jsValueText() {
  const out = [];
  out.push(`inductive{
  name: Value,
  type_parameters: [],
  parameters: [],
  constructors: [
${CTORS.map(([c, f]) => `    {name: ${c}, fields: [${f.join(', ')}]}`).join(',\n')}
  ]
}
`);
  out.push(def('undef', '', 'Value', U));
  out.push(def('null', '', 'Value', '(ctor Value.Null)'));
  out.push(def('ofBool', 'b : Bool', 'Value', '(ctor Value.Bool b)'));
  out.push(def('ofNum', 'n : JsNum::Value', 'Value', '(ctor Value.Num n)'));
  out.push(def('ofStr', 's : (List Nat)', 'Value', '(ctor Value.Str s)'));

  // Truth, kinds and typeof.
  out.push(def('truthy', 'v : Value', 'Bool', match('v', {
    Undefined: 'false', Null: 'false', Bool: (b) => b, Num: (n) => `(not (JsNum::eq ${n} (JsNum::lit 0)))`, Str: (s) => `(JsStr::truthy ${s})`,
  }, 'true')));
  out.push(def('isNullish', 'v : Value', 'Bool', match('v', { Undefined: 'true', Null: 'true' }, 'false')));
  out.push(def('isUndefined', 'v : Value', 'Bool', match('v', { Undefined: 'true' }, 'false')));
  out.push(def('isNull', 'v : Value', 'Bool', match('v', { Null: 'true' }, 'false')));
  out.push(def('isArray', 'v : Value', 'Bool', match('v', { Nil: 'true', Cons: 'true' }, 'false')));
  out.push(def('typeOf', 'v : Value', '(List Nat)', match('v', {
    Undefined: codes('undefined'), Bool: codes('boolean'), Num: codes('number'), Str: codes('string'),
  }, codes('object'))));

  // Projections, used only where the checker has narrowed the value to one kind.
  out.push(def('asNum', 'v : Value', 'JsNum::Value', match('v', { Num: (n) => n }, '(JsNum::lit 0)')));
  out.push(def('asStr', 'v : Value', '(List Nat)', match('v', { Str: (s) => s }, '(nil Nat)')));
  out.push(def('asBool', 'v : Value', 'Bool', match('v', { Bool: (b) => b }, 'false')));

  // Size, the fuel of every walk that may go down two branches.
  out.push(def('size', 'v : Value', 'Nat', match('v', {
    Cons: (h, t) => `(((size ${h}) + (size ${t})) + 1)`, Entry: (k, x, r) => `(((size ${x}) + (size ${r})) + 1)`,
  }, '1'), 'v'));

  // Arrays.
  out.push(def('count', 'v : Value', 'Nat', match('v', { Cons: (h, t) => `((count ${t}) + 1)`, Entry: (k, x, r) => `((count ${r}) + 1)` }, '0'), 'v'));
  out.push(def('at', 'l : Value, i : Nat', 'Value', match('l', { Cons: (h, t) => `(match i | Nat.zero => ${h} | Nat.succ j => (at ${t} j))` }, U), 'l'));
  out.push(def('index', 'l : Value, i : JsNum::Value', 'Value', `(if (project i negative) then ${U} else (at l (project i magnitude)))`));
  // s[i], one UTF-16 code unit as a string, or undefined past either end.
  out.push(def('unitAt', 's : (List Nat), i : Nat', 'Value', `(match s
    | List.nil => ${U}
    | List.cons c r => (match i | Nat.zero => (ctor Value.Str (cons c (nil Nat))) | Nat.succ j => (unitAt r j)))`, 's'));
  out.push(def('append', 'l : Value, v : Value', 'Value', match('l', { Cons: (h, t) => `(ctor Value.Cons ${h} (append ${t} v))` }, '(ctor Value.Cons v (ctor Value.Nil))'), 'l'));

  // Objects.
  out.push(def('get', 'd : Value, key : (List Nat)', 'Value', match('d', { Entry: (k, x, r) => `(if (JsStr::eq ${k} key) then ${x} else (get ${r} key))` }, U), 'd'));
  out.push(def('hasKey', 'd : Value, key : (List Nat)', 'Bool', match('d', { Entry: (k, x, r) => `((JsStr::eq ${k} key) || (hasKey ${r} key))` }, 'false'), 'd'));
  out.push(def('put', 'd : Value, key : (List Nat), v : Value', 'Value', match('d', {
    Entry: (k, x, r) => `(if (JsStr::eq ${k} key) then (ctor Value.Entry ${k} v ${r}) else (ctor Value.Entry ${k} ${x} (put ${r} key v)))`,
  }, '(ctor Value.Entry key v (ctor Value.ObjEnd))'), 'd'));
  out.push(def('keys', 'v : Value', 'Value', match('v', { Entry: (k, x, r) => `(ctor Value.Cons (ctor Value.Str ${k}) (keys ${r}))` }, '(ctor Value.Nil)'), 'v'));
  out.push(def('values', 'v : Value', 'Value', match('v', { Entry: (k, x, r) => `(ctor Value.Cons ${x} (values ${r}))` }, '(ctor Value.Nil)'), 'v'));
  out.push(def('entries', 'v : Value', 'Value', match('v', {
    Entry: (k, x, r) => `(ctor Value.Cons (ctor Value.Cons (ctor Value.Str ${k}) (ctor Value.Cons ${x} (ctor Value.Nil))) (entries ${r}))`,
  }, '(ctor Value.Nil)'), 'v'));

  // A property read, v.key: an object's own key, an array's or a string's length; anything else is undefined.
  const length = codes('length');
  out.push(def('prop', 'v : Value, key : (List Nat)', 'Value', match('v', {
    Str: (s) => `(if (JsStr::eq key ${length}) then (ctor Value.Num (JsStr::len ${s})) else ${U})`,
    Nil: `(if (JsStr::eq key ${length}) then (ctor Value.Num (JsNum::lit 0)) else ${U})`,
    Cons: () => `(if (JsStr::eq key ${length}) then (ctor Value.Num (JsNum::lit (count v))) else ${U})`,
    ObjEnd: U, Entry: () => '(get v key)',
  }, U)));

  // base[key]: an array or a string by a whole number, an object by the text of its key, a length by name.
  out.push(def('subscript', 'base : Value, key : Value', 'Value', match('key', {
    Num: (n) => match('base', {
      Str: (s) => `(if (project ${n} negative) then ${U} else (unitAt ${s} (project ${n} magnitude)))`,
      Nil: () => `(index base ${n})`, Cons: () => `(index base ${n})`, Entry: () => `(get base (JsStr::ofNum ${n}))`,
    }, U, '7'),
    Str: (s) => `(prop base ${s})`,
  }, U)));

  // Equality. same is deep and ordered: what a vector compares. strictEq is ===, exact when one side is a primitive,
  // which the lift makes sure of before it writes one: two arrays or objects are === only when they are one object.
  const inner = (c) => match('b', {
    Undefined: c === 'Undefined' ? 'true' : 'false', Null: c === 'Null' ? 'true' : 'false', Nil: c === 'Nil' ? 'true' : 'false', ObjEnd: c === 'ObjEnd' ? 'true' : 'false',
    Bool: (q) => (c === 'Bool' ? `((p && ${q}) || ((not p) && (not ${q})))` : 'false'),
    Num: (m) => (c === 'Num' ? `(JsNum::eq a1 ${m})` : 'false'),
    Str: (s2) => (c === 'Str' ? `(JsStr::eq a1 ${s2})` : 'false'),
    Cons: (h2, t2) => (c === 'Cons' ? `((sameF f ha ${h2}) && (sameF f ta ${t2}))` : 'false'),
    Entry: (k2, x2, r2) => (c === 'Entry' ? `((JsStr::eq ak ${k2}) && ((sameF f ax ${x2}) && (sameF f ar ${r2})))` : 'false'),
  }, 'false', '2');
  const sameArms = {
    Undefined: inner('Undefined'), Null: inner('Null'), Bool: () => inner('Bool'), Num: () => inner('Num'), Str: () => inner('Str'),
    Nil: inner('Nil'), Cons: () => inner('Cons'), ObjEnd: inner('ObjEnd'), Entry: () => inner('Entry'),
  };
  // The outer match binds a's fields under names the inner arms read.
  const outer = `(match a
    | Value.Undefined => ${sameArms.Undefined}
    | Value.Null => ${sameArms.Null}
    | Value.Bool p => ${inner('Bool')}
    | Value.Num a1 => ${inner('Num')}
    | Value.Str a1 => ${inner('Str')}
    | Value.Nil => ${sameArms.Nil}
    | Value.Cons ha ta => ${inner('Cons')}
    | Value.ObjEnd => ${sameArms.ObjEnd}
    | Value.Entry ak ax ar => ${inner('Entry')})`;
  out.push(def('sameF', 'fuel : Nat, a : Value, b : Value', 'Bool', `(match fuel\n    | Nat.zero => false\n    | Nat.succ f => ${outer})`, 'fuel'));
  out.push(def('same', 'a : Value, b : Value', 'Bool', '(sameF (((size a) + (size b)) + 1) a b)'));
  out.push(def('primitive', 'v : Value', 'Bool', match('v', { Nil: 'false', Cons: 'false', ObjEnd: 'false', Entry: 'false' }, 'true')));
  out.push(def('strictEq', 'a : Value, b : Value', 'Bool', '((primitive a) && ((primitive b) && (same a b)))'));
  // a == b where one side is null or undefined: true for both of them and nothing else.
  out.push(def('includes', 'l : Value, v : Value', 'Bool', match('l', { Cons: (h, t) => `((strictEq ${h} v) || (includes ${t} v))` }, 'false'), 'l'));
  out.push(def('indexFrom', 'l : Value, v : Value, i : Nat', 'JsNum::Value', match('l', {
    Cons: (h, t) => `(if (strictEq ${h} v) then (JsNum::lit i) else (indexFrom ${t} v (i + 1)))`,
  }, '(JsNum::litNeg 1)'), 'l'));
  out.push(def('indexOf', 'l : Value, v : Value', 'JsNum::Value', '(indexFrom l v 0)'));

  // Iteration, for-of: an array its elements, a string its code points (a surrogate pair is one).
  out.push(def('codePointsF', 'fuel : Nat, s : (List Nat)', 'Value', `(match fuel
    | Nat.zero => (ctor Value.Nil)
    | Nat.succ f => (match s
    | List.nil => (ctor Value.Nil)
    | List.cons c r => (match r
      | List.nil => (ctor Value.Cons (ctor Value.Str (cons c (nil Nat))) (ctor Value.Nil))
      | List.cons d rr => (if (((55296 <=? c) && (c <? 56320)) && ((56320 <=? d) && (d <? 57344))) then (ctor Value.Cons (ctor Value.Str (cons c (cons d (nil Nat)))) (codePointsF f rr)) else (ctor Value.Cons (ctor Value.Str (cons c (nil Nat))) (codePointsF f r))))))`, 'fuel'));
  out.push(def('codePoints', 's : (List Nat)', 'Value', '(codePointsF ((prim length s : Nat) + 1) s)'));
  out.push(def('iter', 'v : Value', 'Value', match('v', { Str: (s) => `(codePoints ${s})`, Nil: 'v', Cons: 'v' }, '(ctor Value.Nil)')));

  // Text, as String(v) writes it (mode 0), as join writes an element, null and undefined as nothing (mode 2), and a
  // list joined by sep (mode 1). Numbers are integers here, so JsStr::ofNum writes each.
  out.push(def('textF', 'fuel : Nat, mode : Nat, sep : (List Nat), v : Value', '(List Nat)', `(match fuel
    | Nat.zero => (nil Nat)
    | Nat.succ f => (if (mode =? 1) then ${match('v', {
      Cons: (h, t) => `(JsStr::concat (textF f 2 sep ${h}) (match ${t} | Value.Cons h3 t3 => (JsStr::concat sep (textF f 1 sep ${t})) | Value.Undefined => (nil Nat) | Value.Null => (nil Nat) | Value.Bool b3 => (nil Nat) | Value.Num n3 => (nil Nat) | Value.Str s3 => (nil Nat) | Value.Nil => (nil Nat) | Value.ObjEnd => (nil Nat) | Value.Entry k3 x3 r3 => (nil Nat)))`,
    }, '(nil Nat)')} else ${match('v', {
      Undefined: `(if (mode =? 2) then (nil Nat) else ${codes('undefined')})`, Null: `(if (mode =? 2) then (nil Nat) else ${codes('null')})`,
      Bool: (b) => `(if ${b} then ${codes('true')} else ${codes('false')})`, Num: (n) => `(JsStr::ofNum ${n})`, Str: (s) => s,
      Nil: '(nil Nat)', Cons: () => `(textF f 1 ${codes(',')} v)`, ObjEnd: codes('[object Object]'), Entry: () => codes('[object Object]'),
    }, '(nil Nat)', '4')}))`, 'fuel'));
  out.push(def('text', 'v : Value', '(List Nat)', '(textF ((size v) + 1) 0 (nil Nat) v)'));
  out.push(def('join', 'l : Value, sep : (List Nat)', '(List Nat)', '(textF ((size l) + 1) 1 sep l)'));

  // + over values: text when either side is a string, an array or an object (each turned to its primitive, text);
  // a number otherwise, with true 1, false and null 0. undefined gives NaN in JavaScript, which the model does not
  // hold: it answers undefined there, and a vector Node answered NaN is not a vector.
  const toNumOr = (v) => match(v, { Num: (n) => n, Bool: (b) => `(if ${b} then (JsNum::lit 1) else (JsNum::lit 0))`, Null: '(JsNum::lit 0)' }, '(JsNum::lit 0)', '5');
  out.push(def('numeric', 'v : Value', 'Bool', match('v', { Num: 'true', Bool: 'true', Null: 'true' }, 'false')));
  out.push(def('toNum', 'v : Value', 'JsNum::Value', toNumOr('v')));
  out.push(def('textual', 'v : Value', 'Bool', match('v', { Undefined: 'false', Null: 'false', Bool: 'false', Num: 'false' }, 'true')));
  out.push(def('add', 'a : Value, b : Value', 'Value', '(if ((textual a) || (textual b)) then (ctor Value.Str (JsStr::concat (text a) (text b))) else (if ((numeric a) && (numeric b)) then (ctor Value.Num (JsNum::add (toNum a) (toNum b))) else (ctor Value.Undefined)))'));
  // A string as a number, as ToNumber reads it: white space around it ignored, empty is 0, an optional sign and
  // decimal digits are that integer. Anything else is NaN here (none); JavaScript also reads hex, exponents,
  // fractions and Infinity, which the model does not hold, and the register says so.
  out.push(def('digitsOf', 's : (List Nat), acc : Nat', '(Option Nat)', `(match s
    | List.nil => (ctor Option.some [Nat] acc)
    | List.cons c r => (if ((48 <=? c) && (c <=? 57)) then (digitsOf r ((prim multiply acc 10 : Nat) + (prim subtract c 48 : Nat))) else (ctor Option.none [Nat])))`, 's'));
  out.push(def('unsigned', 's : (List Nat), negative : Bool', '(Option JsNum::Value)', `(match s
    | List.nil => (ctor Option.none [JsNum::Value])
    | List.cons c r => (match (digitsOf s 0)
      | Option.none => (ctor Option.none [JsNum::Value])
      | Option.some n => (ctor Option.some [JsNum::Value] (JsNum::make negative n))))`));
  out.push(def('parse', 's : (List Nat)', '(Option JsNum::Value)', `(let t : (List Nat) := (JsStr::trim s); (match t
    | List.nil => (ctor Option.some [JsNum::Value] (JsNum::lit 0))
    | List.cons c r => (if (c =? 45) then (unsigned r true) else (if (c =? 43) then (unsigned r false) else (unsigned t false)))))`));
  // A value as a number (ToNumber after ToPrimitive), or none for NaN.
  out.push(def('number', 'v : Value', '(Option JsNum::Value)', match('v', {
    Undefined: '(ctor Option.none [JsNum::Value])', Null: '(ctor Option.some [JsNum::Value] (JsNum::lit 0))',
    Bool: (b) => `(ctor Option.some [JsNum::Value] (if ${b} then (JsNum::lit 1) else (JsNum::lit 0)))`, Num: (n) => `(ctor Option.some [JsNum::Value] ${n})`,
    Str: (s) => `(parse ${s})`,
  }, '(parse (text v))')));
  // < and <= over values, as the abstract relational comparison does: when both sides are text after ToPrimitive
  // (a string, an array, an object), code-unit order; otherwise numbers, and false when either is NaN.
  out.push(def('order', 'a : Value, b : Value, orEqual : Bool', 'Bool', `(if ((textual a) && (textual b)) then (if orEqual then (not (JsStr::lt (text b) (text a))) else (JsStr::lt (text a) (text b))) else (match (number a)
    | Option.none => false
    | Option.some x => (match (number b)
      | Option.none => false
      | Option.some y => (if orEqual then (not (JsNum::lt y x)) else (JsNum::lt x y)))))`));
  out.push(def('lt', 'a : Value, b : Value', 'Bool', '(order a b false)'));
  out.push(def('le', 'a : Value, b : Value', 'Bool', '(order a b true)'));

  // What JavaScript does that a reader might not expect, each answered as Node answers it.
  const T = [];
  T.push(theorem('an_empty_array_is_truthy', '(truthy (ctor Value.Nil))'));
  T.push(theorem('an_empty_object_is_truthy', '(truthy (ctor Value.ObjEnd))'));
  T.push(theorem('typeof_null_is_object', `(JsStr::eq (typeOf (ctor Value.Null)) ${codes('object')})`));
  T.push(theorem('typeof_an_array_is_object', `(JsStr::eq (typeOf ${arr(vNum(1))}) ${codes('object')})`));
  T.push(theorem('a_string_iterates_by_code_point', `(same (iter ${vStr('a😀')}) ${arr(vStr('a'), vStr('😀'))})`));
  T.push(theorem('iteration_preserves_isolated_surrogates_and_pairs', `(same (iter ${vStr('\ud800a\udc00😀\ud800')}) ${arr(...Array.from('\ud800a\udc00😀\ud800', vStr))})`));
  T.push(theorem('iteration_empty_string_is_empty', '(same (iter (ctor Value.Str (nil Nat))) (ctor Value.Nil))'));
  T.push(theorem('a_strings_length_counts_code_units', `(same (prop ${vStr('a😀')} ${length}) ${vNum(3)})`));
  T.push(theorem('join_writes_null_and_undefined_as_nothing', `(JsStr::eq (join ${arr(vNum(1), '(ctor Value.Null)', U, vStr('x'))} ${codes('-')}) ${codes('1---x')})`));
  T.push(theorem('string_of_a_nested_array_joins_with_commas', `(JsStr::eq (text ${arr(vNum(1), arr(vNum(2), vNum(3)))}) ${codes('1,2,3')})`));
  T.push(theorem('plus_with_an_array_joins_its_text', `(same (add ${vStr('a')} ${arr(vNum(1), vNum(2))}) ${vStr('a1,2')})`));
  T.push(theorem('plus_of_two_arrays_is_text', `(same (add ${arr(vNum(1))} ${arr(vNum(2))}) ${vStr('12')})`));
  T.push(theorem('true_plus_one_is_two', `(same (add (ctor Value.Bool true) ${vNum(1)}) ${vNum(2)})`));
  T.push(theorem('a_missing_property_is_undefined', `(isUndefined (prop ${obj(['a', vNum(1)])} ${codes('b')}))`));
  T.push(theorem('an_object_keeps_its_keys_in_insertion_order', `(same (keys (put (put ${obj(['b', vNum(1)])} ${codes('a')} ${vNum(2)}) ${codes('b')} ${vNum(3)})) ${arr(vStr('b'), vStr('a'))})`));
  T.push(theorem('a_negative_index_reads_undefined', `(isUndefined (index ${arr(vNum(1), vNum(2))} (JsNum::litNeg 1)))`));
  T.push(theorem('includes_compares_primitives_by_value', `(includes ${arr(vStr('a'), vNum(2))} ${vNum(2)})`));
  T.push(theorem('index_of_a_missing_value_is_minus_one', `(JsNum::eq (indexOf ${arr(vNum(1))} ${vNum(2)}) (JsNum::litNeg 1))`));
  T.push(theorem('a_string_index_reads_one_code_unit', `(same (subscript ${vStr('😀')} ${vNum(1)}) (ctor Value.Str (cons 56832 (nil Nat))))`));
  T.push(theorem('an_object_index_by_number_reads_its_text_key', `(same (subscript ${obj(['1', vStr('one')])} ${vNum(1)}) ${vStr('one')})`));
  T.push(theorem('undefined_is_neither_below_nor_at_least_a_number', `((not (le ${U} ${vNum(1)})) && (not (le ${vNum(1)} ${U})))`));
  T.push(theorem('a_numeric_string_compares_as_its_number', `((lt ${vStr(' 10 ')} ${vNum(20)}) && (le ${vStr('')} ${vNum(0)}))`));
  T.push(theorem('two_strings_compare_as_text', `(lt ${vStr('10')} ${vStr('9')})`));
  T.push(theorem('an_array_compares_as_its_text', `(lt ${arr(vNum(5))} ${vNum(6)})`));
  T.push(theorem('two_arrays_are_never_strictly_equal_here', `(not (strictEq ${arr(vNum(1))} ${arr(vNum(1))}))`));
  const names = T.map((t) => `JsValue.${t.match(/name: (\w+)/)[1]}`);

  const text = ['\\begin{lexlean}{JsValue}', '\\useglossary{lexlean.std.bool@1.2.0}', '\\useglossary{lexlean.std.nat@1.2.0}', '\\useglossary{prism.arch@1.0.0}',
    '\\importmodule{JsNum}', '\\importmodule{JsStr}', '\\title{Text application model}', '\\begin{semanticmodule}', ...out, ...T, '\\end{semanticmodule}', '\\end{lexlean}', ''].join('\n');
  return { text, theorems: names };
}
