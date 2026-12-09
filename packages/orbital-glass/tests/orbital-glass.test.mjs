import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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
};

test('every lint rule has a failing fixture', () => {
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(RULES).sort());
});
for (const [rule, file] of Object.entries(cases)) {
  test(`lint rule ${rule} fires on ${file}`, () => {
    const rules = lintFile(join(FX, file)).map(p => p.rule);
    assert.ok(rules.includes(rule), `expected ${rule}, got ${JSON.stringify(rules)}`);
  });
}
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
