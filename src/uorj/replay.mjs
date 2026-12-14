// Replay: evaluate UORJ's own LexLean in Node, before Lean's kernel does.
//
// The lift writes each vector as a theorem the kernel proves by decide: the model, run on Node's input, gives Node's
// answer. Replay runs the same definitions here, on the same inputs, so a vector the model answers otherwise is
// found in milliseconds and the function refused at lift time, not as a failed theorem minutes into a check. It
// reads only the forms UORJ writes (JsNum, JsStr, JsValue and lifted modules). It is a filter, not a proof: the
// kernel stays the judge of every theorem.

/** The tokens of a LexLean expression. */
function tokenize(text) {
  const out = [];
  const re = /\s+|(<=\?|=\?|<\?|&&|\|\||:=|=>|::|[()[\]{},;:|+=])|([A-Za-z_][A-Za-z0-9_'.]*(?:::[A-Za-z_][A-Za-z0-9_'.]*)*)|(\d+)|(.)/gy;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[0].trim() === '') continue;
    if (m[4] !== undefined) throw new Error(`replay: unexpected character ${JSON.stringify(m[4])}`);
    out.push(m[1] ?? m[2] ?? m[3]);
  }
  return out;
}

const BINARY = new Set(['&&', '||', '=?', '<?', '<=?', '+', '=']);

/** Parse one expression from tokens at position i: returns [node, next]. */
function parse(tokens, i) {
  const t = tokens[i];
  if (t === '(') {
    const head = tokens[i + 1];
    const expect = (j, tok) => { if (tokens[j] !== tok) throw new Error(`replay: expected ${tok} at ${tokens.slice(j, j + 6).join(' ')}`); return j + 1; };
    if (head === 'if') {
      const [c, a1] = parse(tokens, i + 2);
      const [x, a2] = parse(tokens, expect(a1, 'then'));
      const [y, a3] = parse(tokens, expect(a2, 'else'));
      return [{ k: 'if', c, x, y }, expect(a3, ')')];
    }
    if (head === 'let') {
      const name = tokens[i + 2];
      let j = i + 3;
      while (tokens[j] !== ':=') j += 1;
      const [value, a1] = parse(tokens, j + 1);
      const [body, a2] = parse(tokens, expect(a1, ';'));
      return [{ k: 'let', name, value, body }, expect(a2, ')')];
    }
    if (head === 'match') {
      const [scrut, a1] = parse(tokens, i + 2);
      const arms = [];
      let j = a1;
      while (tokens[j] === '|') {
        const pat = [];
        j += 1;
        while (tokens[j] !== '=>') pat.push(tokens[j++]);
        const [body, a2] = parse(tokens, j + 1);
        arms.push({ ctor: pat[0].split('.').pop(), vars: pat.slice(1), body });
        j = a2;
      }
      return [{ k: 'match', scrut, arms }, expect(j, ')')];
    }
    if (head === 'ctor') {
      const ctor = tokens[i + 2].split('.').pop();
      let j = i + 3;
      if (tokens[j] === '[') { while (tokens[j] !== ']') j += 1; j += 1; }
      const args = [];
      while (tokens[j] !== ')') { const [a, n] = parse(tokens, j); args.push(a); j = n; }
      return [{ k: 'ctor', ctor, args }, j + 1];
    }
    if (head === 'record') {
      let j = i + 3;
      j = expect(j, '{');
      const fields = [];
      while (tokens[j] !== '}') {
        const name = tokens[j];
        const [value, n] = parse(tokens, expect(j + 1, ':='));
        fields.push([name, value]);
        j = tokens[n] === ',' ? n + 1 : n;
      }
      return [{ k: 'record', fields }, expect(j + 1, ')')];
    }
    if (head === 'project') {
      const [value, a1] = parse(tokens, i + 2);
      return [{ k: 'project', value, field: tokens[a1] }, expect(a1 + 1, ')')];
    }
    if (head === 'prim') {
      const op = tokens[i + 2];
      let j = i + 3;
      const args = [];
      while (tokens[j] !== ':') { const [a, n] = parse(tokens, j); args.push(a); j = n; }
      let depth = 0;
      for (j += 1; ; j += 1) { if (tokens[j] === '(') depth += 1; else if (tokens[j] === ')') { if (depth === 0) break; depth -= 1; } }
      return [{ k: 'prim', op, args }, j + 1];
    }
    if (head === 'nil') {
      let j = i + 2, depth = 0;
      for (; ; j += 1) { if (tokens[j] === '(') depth += 1; else if (tokens[j] === ')') { if (depth === 0) break; depth -= 1; } }
      return [{ k: 'nil' }, j + 1];
    }
    if (head === 'cons') {
      const [h, a1] = parse(tokens, i + 2);
      const [tl, a2] = parse(tokens, a1);
      return [{ k: 'cons', h, t: tl }, expect(a2, ')')];
    }
    if (head === 'not') {
      const [x, a1] = parse(tokens, i + 2);
      return [{ k: 'not', x }, expect(a1, ')')];
    }
    const [first, a1] = parse(tokens, i + 1);
    if (BINARY.has(tokens[a1])) {
      const op = tokens[a1];
      const [second, a2] = parse(tokens, a1 + 1);
      return [{ k: 'bin', op, a: first, b: second }, expect(a2, ')')];
    }
    if (first.k !== 'name') throw new Error(`replay: a call of a ${first.k}`);
    const args = [];
    let j = a1;
    while (tokens[j] !== ')') { const [a, n] = parse(tokens, j); args.push(a); j = n; }
    return [{ k: 'call', f: first.name, args }, j + 1];
  }
  if (/^\d+$/.test(t)) return [{ k: 'nat', v: BigInt(t) }, i + 1];
  if (t === 'true' || t === 'false') return [{ k: 'bool', v: t === 'true' }, i + 1];
  return [{ k: 'name', name: t }, i + 1];
}

/** The definitions and theorem statements of one module's text. */
function blocks(text) {
  const out = [];
  const re = /^(definition|theorem)\{\n/gm;
  let m;
  while ((m = re.exec(text)) !== null) {
    let depth = 1, j = m.index + m[0].length;
    for (; depth > 0; j += 1) { if (text[j] === '{') depth += 1; else if (text[j] === '}') depth -= 1; }
    const block = text.slice(m.index + m[0].length, j - 1);
    const field = (name) => {
      const at = block.indexOf(`\n  ${name}: `) >= 0 ? block.indexOf(`\n  ${name}: `) + 1 : block.startsWith(`  ${name}: `) ? 0 : -1;
      if (at < 0) return null;
      const start = at + name.length + 4;
      const next = block.slice(start).search(/,\n {2}[a-z_]+: /);
      return (next < 0 ? block.slice(start) : block.slice(start, start + next)).trim();
    };
    out.push({ kind: m[1], name: field('name'), params: (field('parameters') ?? '[]').slice(1, -1).split(',').map((p) => p.trim().split(' ')[0]).filter(Boolean), body: field(m[1] === 'theorem' ? 'statement' : 'body') });
  }
  return out;
}

export class Replay {
  constructor() { this.defs = new Map(); }

  /** Load a module's text: its definitions become callable as Module::name, and by name inside it. */
  load(module, text) {
    const theorems = [];
    for (const b of blocks(text)) {
      if (b.kind === 'theorem') { theorems.push(b); continue; }
      const tokens = tokenize(b.body);
      const [body, end] = parse(tokens, 0);
      if (end !== tokens.length) throw new Error(`replay: ${module}::${b.name} has text after its body`);
      this.defs.set(`${module}::${b.name}`, { module, params: b.params, body });
    }
    return theorems.map((t) => ({ name: `${module}.${t.name}`, module, expr: parse(tokenize(t.body), 0)[0] }));
  }

  /** The value of an expression of a module under env. */
  eval(node, env, module) {
    switch (node.k) {
      case 'nat': return node.v;
      case 'bool': return node.v;
      case 'name': {
        if (env.has(node.name)) return env.get(node.name);
        return this.call(node.name, [], module);
      }
      case 'if': return this.eval(node.c, env, module) ? this.eval(node.x, env, module) : this.eval(node.y, env, module);
      case 'let': { const next = new Map(env); next.set(node.name, this.eval(node.value, env, module)); return this.eval(node.body, next, module); }
      case 'not': return !this.eval(node.x, env, module);
      case 'nil': return null;
      case 'cons': return { h: this.eval(node.h, env, module), t: this.eval(node.t, env, module) };
      case 'ctor': return { c: node.ctor, args: node.args.map((a) => this.eval(a, env, module)) };
      case 'record': return Object.fromEntries(node.fields.map(([f, v]) => [f, this.eval(v, env, module)]));
      case 'project': return this.eval(node.value, env, module)[node.field];
      case 'bin': {
        if (node.op === '&&') return this.eval(node.a, env, module) && this.eval(node.b, env, module);
        if (node.op === '||') return this.eval(node.a, env, module) || this.eval(node.b, env, module);
        const a = this.eval(node.a, env, module), b = this.eval(node.b, env, module);
        if (node.op === '=?') return a === b;
        if (node.op === '<?') return a < b;
        if (node.op === '<=?') return a <= b;
        if (node.op === '+') return a + b;
        return equal(a, b);
      }
      case 'prim': {
        const xs = node.args.map((a) => this.eval(a, env, module));
        switch (node.op) {
          case 'subtract': return xs[0] > xs[1] ? xs[0] - xs[1] : 0n;
          case 'multiply': return xs[0] * xs[1];
          case 'quotient': return xs[1] === 0n ? xs[2] : xs[0] / xs[1];
          case 'remainder': return xs[1] === 0n ? xs[2] : xs[0] % xs[1];
          case 'length': { let n = 0n; for (let l = xs[0]; l; l = l.t) n += 1n; return n; }
          case 'append': { const items = []; for (let l = xs[0]; l; l = l.t) items.push(l.h); return items.reduceRight((t, h) => ({ h, t }), xs[1]); }
          default: throw new Error(`replay: prim ${node.op}`);
        }
      }
      case 'match': {
        const v = this.eval(node.scrut, env, module);
        for (const arm of node.arms) {
          const fields = matches(arm.ctor, v);
          if (fields) {
            const next = new Map(env);
            arm.vars.forEach((name, i) => next.set(name, fields[i]));
            return this.eval(arm.body, next, module);
          }
        }
        throw new Error(`replay: no arm matches in ${module}`);
      }
      case 'call': return this.call(node.f, node.args.map((a) => this.eval(a, env, module)), module);
      default: throw new Error(`replay: ${node.k}`);
    }
  }

  call(name, args, module) {
    const key = name.includes('::') ? name : `${module}::${name}`;
    const d = this.defs.get(key);
    if (!d) throw new Error(`replay: no definition ${key}`);
    return this.eval(d.body, new Map(d.params.map((p, i) => [p, args[i]])), d.module);
  }

  /** Whether a theorem statement holds here: true, false, or an Error. */
  holds(theorem) {
    try { return this.eval(theorem.expr, new Map(), theorem.module) === true; } catch (e) { return e; }
  }
}

function matches(ctor, v) {
  if (ctor === 'zero') return v === 0n ? [] : null;
  if (ctor === 'succ') return typeof v === 'bigint' && v > 0n ? [v - 1n] : null;
  if (ctor === 'nil') return v === null ? [] : null;
  if (ctor === 'cons') return v && 'h' in v ? [v.h, v.t] : null;
  return v && v.c === ctor ? v.args : null;
}

function equal(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => equal(a[k], b[k]));
}
