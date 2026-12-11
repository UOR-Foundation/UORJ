#!/usr/bin/env node
// uorj: route, lift and register.
//
//   uorj route              answer one request read from stdin, as the model does
//   uorj lift PATH [OUT]    lift every function under PATH; write OUT/Lifted.lex.tex and OUT/frontier.toml
//   uorj census PATH        count, for every function under PATH, each family of construct it holds
//   uorj model              write UORJ's own model in app/src from model/routes.toml and model/first.js
import fs from 'node:fs';
import path from 'node:path';
import { census, liftTree, render } from './lift.mjs';
import { frontier } from './register.mjs';
import * as routes from './routes.mjs';

const { ROOT } = routes;
const USAGE = 'uorj route | lift PATH [OUT] | census PATH | model';

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
}

function liftTo(source, out, registerFile) {
  const { rows, fns, files } = liftTree(source);
  const { text, theorems } = render(fns);
  write(path.join(out, 'Lifted.lex.tex'), text);
  write(registerFile ?? path.join(out, 'frontier.toml'), frontier(rows, path.basename(path.resolve(source))));
  return { rows, theorems, files };
}

const count = (rows) => Object.fromEntries(['lifted', 'residue', 'foreign', 'effect'].map((k) => [k, rows.filter((r) => r.kind === k).length]));

/** The register with one row's theorems list rewritten: the one line of an authored row the lift owns. */
function nameTheorems(ids, row, theorems) {
  const at = ids.indexOf(`id = "${row}"`);
  if (at < 0) throw new Error(`model/ids.toml has no row ${row}`);
  const tail = ids.slice(at).replace(/theorems = \[[^\]]*\]/, `theorems = [${theorems.map((t) => `"${t}"`).join(', ')}]`);
  return ids.slice(0, at) + tail;
}

function model() {
  const { routes: table, requests } = routes.load();
  const vectors = routes.vectorTheorems(table, requests);
  write(path.join(ROOT, 'app/src/Routes.lex.tex'), routes.modelText(table).replace('VECTORS', vectors.text));
  const acceptance = routes.acceptanceVectors(table, requests);
  const app = fs.readFileSync(path.join(ROOT, 'model/App.lex.tex.in'), 'utf8')
    .replace('ACCEPTANCE', acceptance.text).replace('REQUEST_MAX', String(routes.limit(table))).replace('RESPONSE_MAX', String(acceptance.longest));
  write(path.join(ROOT, 'app/src/App.lex.tex'), app);
  const { rows, theorems } = liftTo(path.join(ROOT, 'model/first.js'), path.join(ROOT, 'app/src'), path.join(ROOT, 'frontier.toml'));
  const ids = path.join(ROOT, 'model/ids.toml');
  write(ids, nameTheorems(fs.readFileSync(ids, 'utf8'), 'UJ-09', theorems));
  console.log(`routes: ${table.length} routes, ${vectors.names.length} vector theorems, request limit ${routes.limit(table)}`);
  console.log(`first lift: ${count(rows).lifted} of ${rows.length} functions lifted, ${theorems.length} vector theorems`);
}

function main(argv) {
  const [cmd, a, b] = argv;
  if (cmd === 'route' && argv.length === 1) {
    process.stdout.write(routes.answer(routes.load().routes, fs.readFileSync(0)));
    return 0;
  }
  if (cmd === 'lift' && (argv.length === 2 || argv.length === 3)) {
    const { rows, theorems, files } = liftTo(a, b ?? 'out');
    const c = count(rows);
    console.log(`${files} files, ${rows.length} functions: ${Object.entries(c).map(([k, v]) => `${v} ${k}`).join(', ')}; ${theorems.length} vector theorems`);
    return 0;
  }
  if (cmd === 'census' && argv.length === 2) {
    const c = census(a);
    console.log(`${c.files} files, ${c.lines} lines, ${c.classes} classes, ${c.functions} functions`);
    for (const [k, v] of c.kinds) console.log(`  ${String(v).padStart(6)}  ${k}`);
    console.log('functions holding each family of construct in their own body:');
    for (const [k, v] of c.families) console.log(`  ${String(v).padStart(6)}  ${k}`);
    return 0;
  }
  if (cmd === 'model' && argv.length === 1) {
    model();
    return 0;
  }
  (cmd === undefined || cmd === '-h' || cmd === '--help' ? console.log : console.error)(USAGE);
  return cmd === undefined || cmd === '-h' || cmd === '--help' ? 0 : 64;
}

process.exitCode = main(process.argv.slice(2));
