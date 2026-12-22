'use client'
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react'
import { Codex } from './codex'
import { Lineage } from './lineage'
import { WorldMap } from './map'
import type { WorldSlice } from './slice'
import { useProgress } from './spoiler'

const Ctx = createContext<{ world: WorldSlice; peek: (id: string, after: number) => Promise<string> } | null>(null)

const cache = new Map<string, Promise<WorldSlice>>()
function load(endpoint: string, level: number): Promise<WorldSlice> {
  const url = `${endpoint}?level=${level}`
  const hit = cache.get(url)
  if (hit) return hit
  const next = fetch(url).then((r) => {
    if (!r.ok) throw new Error('The world did not load')
    return r.json() as Promise<WorldSlice>
  })
  next.catch(() => cache.delete(url))
  cache.set(url, next)
  return next
}

/** Starts with what a newcomer may know, and fetches the next part when the reader says they are ready. */
export function WorldSource({ first, endpoint, children }: { first: WorldSlice; endpoint: string; children: ReactNode }) {
  const { level } = useProgress()
  const [world, setWorld] = useState(first)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    setFailed(false)
    if (level === first.level) {
      setWorld(first)
      return
    }
    load(endpoint, level).then((w) => { if (live) setWorld(w) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [level, endpoint, first, tries])
  // A lower step is always safe to show while the next one loads. A higher one never is.
  const shown = world.level <= level ? world : first
  const peek = useCallback(async (id: string, after: number) => {
    const later = await load(endpoint, after)
    return later.codex.find((e) => e.id === id)?.layers.find((l) => l.after === after)?.text ?? ''
  }, [endpoint])
  return (
    <Ctx value={{ world: shown, peek }}>
      {failed ? <p role="alert">The next part of the world did not load. <button type="button" className="wg-link" onClick={() => setTries((n) => n + 1)}>Try again</button></p> : null}
      {children}
    </Ctx>
  )
}

function useWorld() {
  const value = use(Ctx)
  if (!value) throw new Error('Put this inside <WorldSource>.')
  return value
}

export function SourcedMap({ title }: { title: string }) {
  const { world } = useWorld()
  return <WorldMap title={title} places={world.places} routes={world.routes} missing={world.missing} />
}
export function SourcedCodex() {
  const { world, peek } = useWorld()
  return <Codex entries={world.codex} peek={peek} />
}
export function SourcedLineage({ title }: { title: string }) {
  const { world } = useWorld()
  return <Lineage title={title} people={world.family} />
}
