import { steps, world } from '@/content/author'
import { sliceWorld } from '@/kit/world/slice'

/** Sends one step of the story world. The page only asks for a later step when the reader does. */
export function GET(req: Request) {
  const asked = Number(new URL(req.url).searchParams.get('level'))
  if (!Number.isInteger(asked) || asked < 0 || asked >= steps.length) return Response.json({ error: 'There is no such step.' }, { status: 400 })
  return Response.json(sliceWorld(world, asked), { headers: { 'cache-control': 'public, max-age=300' } })
}
