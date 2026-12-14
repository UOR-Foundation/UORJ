// Replay agrees with the kernel on what the model itself states: every theorem of the runtime models and of the
// first lift holds when run in Node. A wrong answer planted in a model is found.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Replay } from '../src/uorj/replay.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (m) => fs.readFileSync(path.join(ROOT, 'app/src', `${m}.lex.tex`), 'utf8');

test('every theorem of JsNum, JsStr, JsValue and the first lift holds in replay', () => {
  const r = new Replay();
  const theorems = ['JsNum', 'JsStr', 'JsValue', 'Lifted'].flatMap((m) => r.load(m, read(m)));
  const failed = theorems.filter((t) => r.holds(t) !== true).map((t) => `${t.name}: ${r.holds(t)}`);
  assert.deepEqual(failed, []);
  assert.ok(theorems.length > 100);
});

test('a wrong answer planted in JsValue is found', () => {
  const r = new Replay();
  r.load('JsNum', read('JsNum'));
  r.load('JsStr', read('JsStr'));
  const planted = read('JsValue').replace('| Value.Nil => true\n    | Value.Cons h t => true', '| Value.Nil => false\n    | Value.Cons h t => true');
  assert.notEqual(planted, read('JsValue'));
  const theorems = r.load('JsValue', planted);
  const failed = theorems.filter((t) => r.holds(t) !== true).map((t) => t.name);
  assert.ok(failed.includes('JsValue.typeof_an_array_is_object') || failed.length > 0, `nothing failed: ${failed}`);
});

test('a planted defect in a dynamic-value lift is refused by its own vectors', () => {
  // displayName with ?? read as a test for null only: a token with no name answers its missing name, not its id.
  const lifted = read('Lifted');
  const from = '(if (JsValue::isNullish (JsValue::prop p_token';
  assert.ok(lifted.includes(from), 'the plant site is in the lift');
  const r = new Replay();
  for (const m of ['JsNum', 'JsStr', 'JsValue']) r.load(m, read(m));
  const theorems = r.load('Lifted', lifted.replace(from, '(if (JsValue::isNull (JsValue::prop p_token')).filter((t) => t.name.includes('displayName'));
  const failed = theorems.filter((t) => r.holds(t) !== true);
  assert.ok(failed.length >= 2, `${failed.length} of ${theorems.length} refused`);
});

test('surrogate iteration vectors reject splitting valid pairs', () => {
  const r = new Replay();
  r.load('JsNum', read('JsNum'));
  r.load('JsStr', read('JsStr'));
  const original = read('JsValue');
  const from = '((56320 <=? d) && (d <? 57344))';
  assert.equal(original.split(from).length, 2, 'unique plant site');
  const theorems = r.load('JsValue', original.replace(from, 'false'));
  const failed = theorems.filter((t) => r.holds(t) !== true).map((t) => t.name);
  assert.ok(failed.includes('JsValue.a_string_iterates_by_code_point'), String(failed));
  assert.ok(failed.includes('JsValue.iteration_preserves_isolated_surrogates_and_pairs'), String(failed));
});
