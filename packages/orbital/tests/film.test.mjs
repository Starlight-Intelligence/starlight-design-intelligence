import assert from 'node:assert/strict'
import test from 'node:test'
import { openFilm } from '../kit/site/film.ts'

test('scrolling away from a frame and back keeps one picture of it, and closing lets go of all', async (t) => {
  const head = Buffer.from(JSON.stringify({ width: 4, height: 2, type: 'image/avif', sizes: Array(40).fill(3) }))
  const size = Buffer.alloc(4)
  size.writeUInt32LE(head.length)
  const made = []
  const slow = []
  t.mock.method(globalThis, 'fetch', async () => new Response(Buffer.concat([size, head, Buffer.alloc(120, 1)])))
  globalThis.createImageBitmap = () => new Promise((done) => slow.push(() => { const bitmap = { closed: 0, close() { this.closed++ } }; made.push(bitmap); done(bitmap) }))
  t.after(() => { delete globalThis.createImageBitmap })

  const film = openFilm('any.film', () => {})
  await film.ready
  for (const at of [0, 20, 0]) film.frame(at)
  for (const arrive of slow) arrive()
  await new Promise((done) => setTimeout(done))
  assert.equal(made.length, 20)
  assert.equal(made.filter((b) => !b.closed).length, 6)
  assert.equal(film.frame(0).index, 0)
  film.close()
  assert.deepEqual(new Set(made.map((b) => b.closed)), new Set([1]))
})
