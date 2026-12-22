'use client'
import { Calendar, CalendarDay, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks } from '@ui-sdk/react/calendar'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@ui-sdk/react/number-input'
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio'
import { type ReactNode, useState } from 'react'
import type { Intent } from '../core/intent'
import { ActionBar } from '../react/ActionBar'
import { ReceiptCard } from '../react/ReceiptCard'
import { type Complete, useJourney } from '../react/use-journey'

export type Venue = {
  id: string
  name: string
  about: string
  /** First and last bookable day, as YYYY-MM-DD. */
  from: string
  to: string
  /** Weekdays the venue is closed. Sunday is 0. */
  closed: number[]
  maxGuests: number
}

export type Times = (date: string, guests: number) => string[]

const long = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

export function Book({ venue, times, onComplete, picture }: { venue: Venue; times: Times; onComplete: Complete; picture?: ReactNode }) {
  const [date, setDate] = useState<string | null>(null)
  const [guests, setGuests] = useState(2)
  const [chosen, setTime] = useState<string | null>(null)
  const open = date ? times(date, guests) : []
  // A time that vanished with a new day or party size is no longer chosen.
  const time = chosen && open.includes(chosen) ? chosen : null
  const ready = Boolean(date && time)
  const intent: Intent = {
    journey: 'book',
    action: 'Book table',
    lines: [
      { label: 'Where', value: venue.name },
      { label: 'When', value: date && time ? `${long(date)} at ${time}` : 'Not chosen yet' },
      { label: 'Guests', value: String(guests) },
    ],
    data: { venue: venue.id, date, time, guests },
  }
  const journey = useJourney(intent, onComplete, ready)

  return (
    <section className="ar" aria-label={`Book ${venue.name}`}>
      {picture ? <div className="ar-stage">{picture}</div> : null}
      <div className="ar-panel">
        {journey.receipt ? (
          <ReceiptCard receipt={journey.receipt} title="Table booked" again="Book another" onAgain={journey.reset} />
        ) : (
          <>
            <header><h1>{venue.name}</h1><p>{venue.about}</p></header>
            <div className="ar-row">
              <span>Guests</span>
              <NumberInput value={guests} min={1} max={venue.maxGuests} onValueChange={(v) => setGuests(v ?? 1)}>
                <NumberInputGroup className="ar-stepper">
                  <NumberInputDecrement aria-label="One fewer">−</NumberInputDecrement>
                  <NumberInputControl aria-label="Guests" />
                  <NumberInputIncrement aria-label="One more">+</NumberInputIncrement>
                </NumberInputGroup>
              </NumberInput>
            </div>
            <Calendar className="ar-calendar" aria-label="Day" value={date} defaultMonth={venue.from.slice(0, 7)} min={venue.from} max={venue.to} today={venue.from} weekStartsOn={1} unavailable={{ weekday: venue.closed }} onValueChange={(v) => setDate((v as string | null) ?? null)}>
              <div className="ar-month"><CalendarPrevious aria-label="Previous month">‹</CalendarPrevious><CalendarHeading /><CalendarNext aria-label="Next month">›</CalendarNext></div>
              <CalendarGrid>
                <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
                <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
              </CalendarGrid>
            </Calendar>
            {date && open.length === 0 ? <p className="ar-notice">No tables for {guests} on {long(date)}. Try another day or a smaller party.</p> : null}
            {open.length ? (
              <RadioGroup className="ar-times" aria-label="Time" value={time} onValueChange={(v) => setTime(v ?? null)}>
                {open.map((t) => <label key={t}><Radio value={t}><RadioIndicator /></Radio>{t}</label>)}
              </RadioGroup>
            ) : null}
            <ActionBar journey={journey} intent={intent} ask="book this table" ready={ready} blocked={date ? 'Choose a time to continue.' : 'Choose a day to see the times.'} />
          </>
        )}
      </div>
    </section>
  )
}
