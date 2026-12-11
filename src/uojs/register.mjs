// The lift register, frontier.toml: every function by the kappa of its question, and the work queue.
import { blake3Hex } from './blake3.mjs';

const q = (s) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;

function cause(row) {
  if (row.kind === 'residue') return [row.reason, row.detail];
  if (row.kind === 'foreign') return ['foreign', row.detail];
  return [row.effect.split(':')[0], row.effect];
}

const tally = (items) => {
  const out = new Map();
  for (const item of items) out.set(item, (out.get(item) ?? 0) + 1);
  return out;
};
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function frontier(rows, source) {
  const kinds = tally(rows.map((r) => r.kind));
  const n = (k) => kinds.get(k) ?? 0;
  const stops = tally(rows.filter((r) => r.kind !== 'lifted').map((r) => cause(r).join('\u0000')));
  const reasons = tally(rows.filter((r) => r.kind === 'residue').map((r) => r.reason));
  const top = rows.filter((r) => r.top);
  const out = [`# The lift register, written by uojs from ${source}: every function by the`,
    '# kappa of its question (module path, qualified name, parameter types and its',
    "# syntax tree). A lifted kappa is a claim Lean's kernel checked against Node's",
    '# answers; a later run that decides it unlifted is a regression. [lift] counts',
    '# the functions by table, and each [[construct]] row is what stops the',
    '# functions it counts, the one that stops the most first: the work queue.', '',
    `# Honesty report: ${n('lifted')} of ${rows.length} functions are lifted; ${n('residue')}`,
    `# are residue, ${n('foreign')} foreign and ${n('effect')} effect rows. ${top.length} of the ${rows.length} are`,
    '# declared by a module or a top-level class; the rest are nested.', '# Residue by cause:',
    ...[...reasons].sort((a, b) => byName(a[0], b[0])).map(([k, v]) => `#   ${k}: ${v}`),
    '', 'spec = "uojs/register/1"', '', '[lift]', `functions = ${rows.length}`, `declared = ${top.length}`,
    ...['lifted', 'residue', 'foreign', 'effect'].map((k) => `${k} = ${n(k)}`)];
  for (const [key, count] of [...stops].sort((a, b) => b[1] - a[1] || byName(a[0], b[0]))) {
    const [c, detail] = key.split('\u0000');
    out.push('', '[[construct]]', `construct = ${q(detail)}`, `cause = ${q(c)}`, `functions = ${count}`);
  }
  for (const kind of ['residue', 'foreign', 'effect', 'lifted']) {
    for (const r of rows.filter((x) => x.kind === kind).sort((a, b) => byName(a.function, b.function))) {
      out.push('', `[[${kind}]]`, `kappa = ${q(blake3Hex(r.question))}`, `function = ${q(r.function)}`, `source = ${q(r.source)}`);
      if (kind === 'residue') out.push(`reason = ${q(r.reason)}`, `detail = ${q(r.detail)}`);
      else if (kind === 'foreign') out.push(`detail = ${q(r.detail)}`);
      else if (kind === 'effect') out.push(`effect = ${q(r.effect)}`);
      else {
        out.push(`definition = ${q(r.definition)}`);
        if (r.divergence) out.push(`divergence = ${q(r.divergence)}`);
      }
    }
  }
  return `${out.join('\n')}\n`;
}
