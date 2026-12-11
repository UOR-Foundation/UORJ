// The part of TOML the registers of this repository use, and nothing else: comments, `key = value`, `[table]`,
// `[[array of tables]]`, basic strings, whole numbers, and one-line arrays of those. Anything else is refused by
// line, never skipped, so a register this reader cannot hold is not half read.
function value(text, line) {
  let at = 0;
  const fail = (what) => { throw new Error(`toml line ${line}: ${what}`); };
  const space = () => { while (text[at] === ' ' || text[at] === '\t') at += 1; };
  const one = () => {
    space();
    if (text[at] === '"') {
      let out = '';
      for (at += 1; text[at] !== '"'; at += 1) {
        if (at >= text.length) fail('a string that does not end');
        if (text[at] !== '\\') { out += text[at]; continue; }
        at += 1;
        const escape = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\' }[text[at]];
        if (escape === undefined) fail(`the escape \\${text[at]}`);
        out += escape;
      }
      at += 1;
      return out;
    }
    if (text[at] === '[') {
      const out = [];
      at += 1;
      for (space(); text[at] !== ']'; space()) {
        out.push(one());
        space();
        if (text[at] === ',') at += 1;
        else if (text[at] !== ']') fail('an array that does not close on its line');
      }
      at += 1;
      return out;
    }
    const number = /^-?[0-9]+/.exec(text.slice(at));
    if (!number) fail(`a value this reader does not hold: ${text.slice(at, at + 20)}`);
    at += number[0].length;
    return Number(number[0]);
  };
  const out = one();
  space();
  if (at < text.length && text[at] !== '#') fail(`text after a value: ${text.slice(at, at + 20)}`);
  return out;
}

export function parse(source) {
  const root = {};
  let table = root;
  source.split('\n').forEach((raw, index) => {
    const line = raw.replace(/\r$/, '').trim();
    if (line === '' || line.startsWith('#')) return;
    const many = /^\[\[([A-Za-z_][A-Za-z0-9_-]*)\]\]$/.exec(line);
    const single = /^\[([A-Za-z_][A-Za-z0-9_-]*)\]$/.exec(line);
    const pair = /^([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(.*)$/.exec(line);
    if (many) {
      table = {};
      (root[many[1]] ??= []).push(table);
    } else if (single) {
      table = root[single[1]] = {};
    } else if (pair) {
      table[pair[1]] = value(pair[2], index + 1);
    } else {
      throw new Error(`toml line ${index + 1}: not a table or a key`);
    }
  });
  return root;
}
