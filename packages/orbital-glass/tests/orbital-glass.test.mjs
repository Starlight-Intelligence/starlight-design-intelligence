import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintFile, lint, RULES } from '../scripts/lint.mjs';
import { palette, loadTokens, flatten } from '../scripts/tokens-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const FX = join(HERE, 'fixtures');
const run = (script, args = []) => execFileSync(process.execPath, [join(PKG, 'scripts', script), ...args], { encoding: 'utf8' });

const cases = {
  'banned-font': 'banned-font.css', 'font-family': 'font-family.css', 'hex-palette': 'hex-palette.css',
  'rgb-palette': 'rgb-palette.css', 'glass-count': 'glass-count.html', 'glass-nested': 'glass-nested.html',
  'glass-outside': 'glass-outside.css', 'reduced-motion': 'reduced-motion.css', 'idle-loop': 'idle-loop.css', emoji: 'emoji.html',
  'colour-function': 'colour-function.css', radius: 'radius.css', uppercase: 'uppercase.css', 'motion-job': 'motion-job.css',
};
// Regressions found by the independent verifier: each slipped through the first lint.
const regressions = [
  ['colour-function', 'colour-named-mix.css'], ['colour-function', 'colour-named.css'],
  ['font-family', 'font-shorthand.css'], ['glass-count', 'glass-single-quote.html'], ['glass-nested', 'glass-single-quote.html'],
  ['glass-outside', 'glass-lookalike.css'], ['reduced-motion', 'reduced-comment-only.css'],
  ['idle-loop', 'idle-count.css'], ['idle-loop', 'idle-smil.svg'],
];

test('every lint rule has a failing fixture', () => {
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(RULES).sort());
});
for (const [rule, file] of Object.entries(cases)) {
  test(`lint rule ${rule} fires on ${file}`, () => {
    const rules = lintFile(join(FX, file)).map(p => p.rule);
    assert.ok(rules.includes(rule), `expected ${rule}, got ${JSON.stringify(rules)}`);
  });
}
for (const [rule, file] of regressions) {
  test(`regression: ${rule} fires on ${file}`, () => {
    assert.ok(lintFile(join(FX, file)).map(p => p.rule).includes(rule));
  });
}
test('a plain check mark is typography, not emoji', () => {
  assert.deepEqual(lintFile(join(FX, 'check-mark-ok.html')), []);
});
test('lint CLI runs from a path containing a space', () => {
  const dir = mkdtempSync(join(tmpdir(), 'og lint '));
  const script = join(dir, 'scripts with space');
  cpSync(join(PKG, 'scripts'), script, { recursive: true });
  cpSync(join(PKG, 'tokens.json'), join(dir, 'tokens.json'));
  let code = 0;
  try { execFileSync(process.execPath, [join(script, 'lint.mjs'), join(FX, 'banned-font.css')], { encoding: 'utf8' }); } catch (e) { code = e.status; }
  assert.equal(code, 1, 'lint must fail, not silently exit 0');
});
test('every shipped script parses', () => {
  for (const f of ['orbital-glass.js', 'specimen.js']) execFileSync(process.execPath, ['--check', join(PKG, f)]);
});
test('clean fixture passes (palette colours, id links, two glass surfaces)', () => {
  assert.deepEqual(lintFile(join(FX, 'clean.html')), []);
});
test('the package passes its own lint', () => {
  const { files, problems } = lint([PKG]);
  assert.ok(files.length >= 8, `scanned ${files.length} files`);
  assert.deepEqual(problems, []);
});
test('palette is exactly the twelve locked colours', () => {
  assert.deepEqual(palette().map(p => p.hex), ['#070a10', '#0d1119', '#efede7', '#ede6d8', '#c9a15c', '#f0c87e', '#765a31', '#82d8e6', '#1f6a77', '#d86b63', '#fbf6eb', '#e8c98c']);
});
test('glass and motion tokens match the lock', () => {
  const t = Object.fromEntries(flatten(loadTokens()).map(x => [x.path.join('.'), x.value]));
  assert.deepEqual(t['color.glass.fill'].hex, '#0d1119'); assert.equal(t['color.glass.fill'].alpha, 0.72);
  assert.equal(t['color.glass.rim'].hex, '#fbf6eb'); assert.equal(t['color.glass.rim'].alpha, 0.34);
  assert.equal(t['glass.blur'].value, 18); assert.equal(t['glass.saturate'], 1.15);
  assert.equal(t['radius.glass'].value, 24); assert.equal(t['radius.on-glass'].value, 12);
  assert.equal(t['grain.face'], 0.025); assert.equal(t['grain.scene'], 0.2);
  assert.deepEqual(['instant', 'quick', 'settle', 'reveal', 'orbit'].map(k => t[`duration.${k}`].value), [120, 220, 360, 640, 1800]);
  const [x1, y1, x2, y2] = t['easing.enter'];
  assert.ok(y1 >= 0 && y1 <= 1 && y2 >= 0 && y2 <= 1, 'enter easing must not overshoot');
});
test('every token states its job', () => {
  for (const tk of flatten(loadTokens())) assert.ok(tk.description.length > 8, `${tk.path.join('.')} has no job`);
});
test('tokens.css and the DESIGN.md table are generated and current', () => {
  assert.match(run('build-tokens.mjs', ['--check']), /tokens up to date/);
});
test('contrast: every gated pairing passes WCAG AA', () => {
  assert.match(run('contrast.mjs'), /0 fail/);
});
