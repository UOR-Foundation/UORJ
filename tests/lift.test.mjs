// The lifted model and the register are the generation of model/first.js, and each cause planted there is refused
// by its own name (UJ-09).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { liftTree, render } from '../src/uorj/lift.mjs';
import { frontier } from '../src/uorj/register.mjs';
import { ROOT } from '../src/uorj/routes.mjs';

const { rows, fns } = liftTree(path.join(ROOT, 'model/first.js'));
const row = (name) => rows.find((r) => r.function === `first.js::${name}`);

test('the lifted model and the register are the generation of model/first.js', () => {
  assert.equal(fs.readFileSync(path.join(ROOT, 'app/src/Lifted.lex.tex'), 'utf8'), render(fns).text);
  assert.equal(fs.readFileSync(path.join(ROOT, 'frontier.toml'), 'utf8'), frontier(rows, 'first.js'));
});

test('every theorem the lift states is named by UJ-09', () => {
  const ids = fs.readFileSync(path.join(ROOT, 'model/ids.toml'), 'utf8');
  const named = /id = "UJ-09"[^]*?theorems = \[([^\]]*)\]/.exec(ids)[1].split(', ').map((t) => t.slice(1, -1));
  assert.deepEqual(named, render(fns).theorems);
});

test('what the lift does not read is refused by name, never guessed', () => {
  assert.equal(row('mean').reason, 'float');
  assert.equal(row('triangle').reason, 'loop');
  assert.equal(row('close').reason, 'mutation');
  assert.equal(row('same').reason, 'type');
  assert.equal(row('load').kind, 'effect');
  for (const name of ['clamp', 'safeIndex', 'distance', 'parity', 'pluralize', 'isSpecialToken', 'tokenLabel', 'Padding.needed']) assert.equal(row(name).kind, 'lifted');
});

test('a value the checker gives no one type is a JsValue, read as JavaScript reads it', () => {
  for (const name of ['displayName', 'first', 'untyped', 'summary', 'kind', 'orders']) assert.equal(row(name).kind, 'lifted', `${name}: ${row(name).detail}`);
  const at = (name) => fns.find((f) => f.name === name);
  // The sampler reaches what each body reads: a token with and without a name, an empty list and a closed one.
  const inputs = (name) => at(name).vectors.map(([args]) => JSON.stringify(args));
  assert.ok(inputs('displayName').some((a) => a.includes('"name"')) && inputs('displayName').some((a) => !a.includes('"name"')));
  assert.ok(inputs('summary').some((a) => a === '[[]]') && inputs('summary').some((a) => a.includes('</s>')));
  assert.ok(new Set(at('kind').vectors.map(([, r]) => r)).size >= 5);
});

test('a lifted function is run outside its module, in a realm with no host', () => {
  assert.ok(fns.every((fn) => fn.vectors.length >= 8));
});
