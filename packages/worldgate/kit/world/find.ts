import type { CodexEntry } from './codex'

const STOP = new Set('the a an of to in is are was who what where when why how does do did and or it its for with about tell me on at by from'.split(' '))
export const words = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ings?|ers?|ies|es|s)$/, ''))

export type Passage = { id: string; name: string; text: string }

/** Everything a reader at this step may know. Later text never leaves this function. */
export function allowed(entries: CodexEntry[], level: number): Passage[] {
  return entries.filter((e) => (e.after ?? 0) <= level).map((e) => ({ id: e.id, name: e.name, text: e.layers.filter((l) => l.after <= level).map((l) => l.text).join(' ') }))
}

export function search(passages: Passage[], question: string, limit = 3): Passage[] {
  const q = words(question)
  return passages
    .map((p) => {
      const name = new Set(words(p.name))
      const body = words(p.text)
      return { p, score: q.reduce((s, w) => s + (name.has(w) ? 5 : 0) + Math.min(body.filter((b) => b === w).length, 3), 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.p)
}
