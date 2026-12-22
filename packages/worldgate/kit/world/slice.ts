import type { CodexEntry } from './codex'
import type { Person } from './lineage'
import type { Place, Route } from './map'

export type World = { codex: CodexEntry[]; places: Place[]; routes: Route[]; family: Person[] }
/** `missing` is how many places the reader has not reached. Nothing else about them is included. */
export type WorldSlice = World & { level: number; missing: number }

/**
 * Cuts a world down to what a reader at this step may know. Run it on the server, so later
 * chapters are never in the page. A hidden passage keeps its step and loses its words.
 */
export function sliceWorld(world: World, level: number): WorldSlice {
  const reached = (x: { after?: number }) => (x.after ?? 0) <= level
  const codex = world.codex.filter(reached)
  const places = world.places.filter(reached)
  const family = world.family.filter(reached)
  const entryIds = new Set(codex.map((e) => e.id))
  const placeIds = new Set(places.map((p) => p.id))
  const personIds = new Set(family.map((p) => p.id))
  return {
    level,
    missing: world.places.length - places.length,
    places,
    routes: world.routes.filter((r) => reached(r) && placeIds.has(r.from) && placeIds.has(r.to)),
    codex: codex.map((e) => ({ ...e, see: e.see?.filter((id) => entryIds.has(id)), layers: e.layers.map((l) => (l.after <= level ? l : { after: l.after, text: '' })) })),
    family: family.map(({ parents, ...p }) => ((p.parentsAfter ?? 0) > level ? { ...p, note: '' } : { ...p, parents: parents?.filter((id) => personIds.has(id)) })),
  }
}
