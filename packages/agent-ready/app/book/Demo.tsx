'use client'
import { AgentDock } from '@/app/AgentDock'
import { times } from '@/app/catalog'
import { complete } from '@/app/complete'
import { Book, type Venue } from '@/kit/index'

function firstOpen(venue: Venue, guests: number) {
  for (let t = Date.parse(`${venue.from}T12:00:00Z`); t <= Date.parse(`${venue.to}T12:00:00Z`); t += 86_400_000) {
    const date = new Date(t).toISOString().slice(0, 10)
    const open = venue.closed.includes(new Date(t).getUTCDay()) ? [] : times(date, guests)
    if (open.length) return { date, time: open[open.length - 1] }
  }
  throw new Error('No open day in the sample data')
}

export function Demo({ venue }: { venue: Venue }) {
  return (
    <>
      <Book venue={venue} times={times} onComplete={complete} picture={<img className="view" src="/terrace.webp" alt="White terraces and waterfalls above a blue bay" width={1600} height={900} />} />
      <AgentDock request="A table for four, the first evening you can, as late as possible." moves={() => {
        const { date, time } = firstOpen(venue, 4)
        return [
          { say: 'Sets the party to 4.', step: { ref: 'Guests', action: 'setValue', args: [4] } },
          { say: `Picks ${date}.`, step: { ref: 'Day', action: 'setValue', args: [date] } },
          { say: `Picks ${time}.`, step: { ref: 'Time', action: 'setValue', args: [time] } },
          { say: 'Presses Book table, and has to wait for you.', step: { ref: 'Book table', action: 'press' } },
        ]
      }} />
    </>
  )
}
