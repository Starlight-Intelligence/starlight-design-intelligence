#!/usr/bin/env node
// tokens.json -> tokens.css, and the token table inside DESIGN.md.
// Usage: node scripts/build-tokens.mjs           write both
//        node scripts/build-tokens.mjs --check   exit 1 if either is stale
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadTokens, flatten, cssName, cssValue, isAlias } from './tokens-lib.mjs';

const check = process.argv.includes('--check');
const tokens = flatten(loadTokens());

const names = new Map();
for (const t of tokens) {
  const n = cssName(t.path);
  if (names.has(n)) throw new Error(`Name collision ${n}: ${names.get(n)} and ${t.path.join('.')}`);
  names.set(n, t.path.join('.'));
}

const groups = new Map();
for (const t of tokens) {
  const g = t.path[0] === 'color' ? `color.${t.path[1]}` : t.path[0];
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(t);
}

let css = `/* Orbital Glass v1 tokens. GENERATED from tokens.json by scripts/build-tokens.mjs.
 * Do not edit by hand: change tokens.json and run \`npm run build\`. */
:root {
`;
for (const [g, list] of groups) {
  css += `  /* ${g} */\n`;
  for (const t of list) css += `  ${cssName(t.path)}: ${cssValue(t, tokens)};\n`;
}
css += `}\n`;

let table = '| Token | CSS | Value | Job |\n|---|---|---|---|\n';
for (const t of tokens) {
  const shown = isAlias(t.value) ? t.value.replace(/[{}]/g, '') : cssValue(t, tokens);
  table += `| \`${t.path.join('.')}\` | \`${cssName(t.path)}\` | \`${shown}\` | ${t.description} |\n`;
}

const cssPath = join(ROOT, 'tokens.css');
const mdPath = join(ROOT, 'DESIGN.md');
const START = '<!-- tokens:start -->', END = '<!-- tokens:end -->';
const md = existsSync(mdPath) ? readFileSync(mdPath, 'utf8') : '';
const i = md.indexOf(START), j = md.indexOf(END);
const nextMd = i >= 0 && j > i ? md.slice(0, i + START.length) + '\n' + table + md.slice(j) : md;

const stale = [];
if (!existsSync(cssPath) || readFileSync(cssPath, 'utf8') !== css) stale.push('tokens.css');
if (nextMd !== md) stale.push('DESIGN.md token table');

if (check) {
  if (stale.length) { console.error(`stale: ${stale.join(', ')}. Run npm run build.`); process.exit(1); }
  console.log(`tokens up to date (${tokens.length} tokens)`);
} else {
  writeFileSync(cssPath, css);
  if (nextMd !== md) writeFileSync(mdPath, nextMd);
  console.log(`wrote tokens.css (${tokens.length} tokens)${nextMd !== md ? ' and DESIGN.md table' : ''}`);
}
