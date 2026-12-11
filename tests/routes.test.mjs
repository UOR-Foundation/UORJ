// The JavaScript router and the LexLean model answer every vector of model/routes.toml alike (UJ-01..UJ-08).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as routes from '../src/uorj/routes.mjs';

const { routes: table, requests } = routes.load();
const model = fs.readFileSync(path.join(routes.ROOT, 'app/src/Routes.lex.tex'), 'utf8');

test('the model is the generation of the register', () => {
  assert.equal(model, routes.modelText(table).replace('VECTORS', routes.vectorTheorems(table, requests).text));
});

test('each vector theorem states what the router answers', () => {
  const stated = [...model.matchAll(/statement: \(\(dispatch 0x([0-9a-f]*)\) = 0x([0-9a-f]*)\)/g)];
  assert.equal(stated.length, requests.length);
  stated.forEach(([, request, response], i) => {
    assert.deepEqual(Buffer.from(request, 'hex'), requests[i]);
    assert.deepEqual(Buffer.from(response, 'hex'), routes.answer(table, requests[i]));
  });
});

test('every fact routes home and every pair of routes is refused', () => {
  for (const r of table) {
    assert.ok(routes.answer(table, Buffer.from(r.js_fact)).toString().startsWith(`route ${r.id}\n`));
    for (const o of table) {
      if (o.id !== r.id) assert.ok(routes.answer(table, Buffer.from(`${r.js_fact}\n${o.js_fact}`)).toString().startsWith('refused ambiguous\n'));
    }
  }
});
