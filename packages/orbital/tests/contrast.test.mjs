import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const t = JSON.parse(readFileSync(new URL('../kit/tokens.json', import.meta.url), 'utf8'))
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (light + 0.05) / (dark + 0.05)
}

for (const [name, e] of Object.entries(t.expression)) {
  for (const [kind, floor] of [['text', 4.5], ['mark', 3]]) {
    test(`${name}: every ${kind} pair reaches ${floor} to 1`, () => {
      const low = t.contrast[kind].map(([a, b]) => [a, b, ratio(e.color[a], e.color[b])]).filter(([, , r]) => r < floor)
      assert.deepEqual(low.map(([a, b, r]) => `${a} on ${b} is ${r.toFixed(2)}`), [])
    })
  }
  test(`${name}: has the same names as the other expressions`, () => {
    assert.deepEqual(Object.keys(e.color), Object.keys(t.expression.meridian.color))
  })
}

test('the written CSS matches the token file', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-tokens.mjs', import.meta.url)), '--check'])
})
