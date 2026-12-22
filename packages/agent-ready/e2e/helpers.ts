import type { Page } from '@playwright/test'
import { times, venue } from '../app/catalog'

export type Step = { ref: string; action: string; args?: unknown[] }
type Result = { ok: boolean; error?: { message: string } }

function openDay(guests: number) {
  const v = venue()
  for (let t = Date.parse(`${v.from}T12:00:00Z`); ; t += 86_400_000) {
    const date = new Date(t).toISOString().slice(0, 10)
    const open = v.closed.includes(new Date(t).getUTCDay()) ? [] : times(date, guests)
    if (open.length > 1) return { date, open }
  }
}
const slot = openDay(2)

export type Case = { name: string; path: string; action: string; done: string; fill: Step[]; change: Step; hand: (page: Page) => Promise<void>; undo: (page: Page) => Promise<void> }

/** One entry per journey, so every test below runs on all three. */
export const CASES: Case[] = [
  {
    name: 'buy', path: '/buy', action: 'Place order', done: 'Order placed',
    fill: [{ ref: 'Quantity', action: 'setValue', args: [2] }, { ref: 'Finish', action: 'setValue', args: ['smoke'] }, { ref: 'Gift wrap', action: 'setChecked', args: [true] }],
    change: { ref: 'Quantity', action: 'setValue', args: [9] },
    hand: (p) => p.getByRole('button', { name: 'One more' }).click(), undo: (p) => p.getByRole('button', { name: 'One fewer' }).click(),
  },
  {
    name: 'book', path: '/book', action: 'Book table', done: 'Table booked',
    fill: [{ ref: 'Guests', action: 'setValue', args: [2] }, { ref: 'Day', action: 'setValue', args: [slot.date] }, { ref: 'Time', action: 'setValue', args: [slot.open[0]] }],
    change: { ref: 'Time', action: 'setValue', args: [slot.open[1]] },
    hand: (p) => p.getByRole('radio', { name: slot.open[1]! }).click(), undo: (p) => p.getByRole('radio', { name: slot.open[0]! }).click(),
  },
  {
    name: 'account', path: '/account', action: 'Save changes', done: 'Changes saved',
    fill: [{ ref: 'Plan', action: 'setValue', args: ['studio'] }, { ref: 'Seats', action: 'setValue', args: [4] }],
    change: { ref: 'Seats', action: 'setValue', args: [50] },
    hand: (p) => p.getByRole('button', { name: 'One more' }).click(), undo: (p) => p.getByRole('button', { name: 'One fewer' }).click(),
  },
]

export async function open(page: Page, path: string) {
  const sent: { idempotencyKey: string; data: Record<string, unknown>; total?: number }[] = []
  page.on('request', (r) => { if (r.url().endsWith('/api/complete')) sent.push(r.postDataJSON()) })
  await page.goto(path)
  await page.waitForFunction(() => (window.starlightAgent?.snapshot().length ?? 0) > 0)
  return { sent }
}

export const act = (page: Page, steps: Step[]): Promise<Result> =>
  page.evaluate(async (s) => {
    const r = await window.starlightAgent!.act({ steps: s } as never)
    return { ok: r.ok, error: r.ok ? undefined : { message: String((r as { error?: { message?: string } }).error?.message) } }
  }, steps)

/** Fills the page and presses the final button, without waiting for the person. */
export async function agentAsks(page: Page, c: Case) {
  const filled = await act(page, c.fill)
  if (!filled.ok) throw new Error(`The agent could not fill ${c.name}: ${filled.error?.message}`)
  // Some tests end with the question still open, which closes the page under this call.
  const asked = act(page, [{ ref: c.action, action: 'press' }]).catch((): Result => ({ ok: false, error: { message: 'page closed' } }))
  await question(page).waitFor()
  return { asked }
}

export const question = (page: Page) => page.getByRole('group', { name: 'Your agent needs an answer' })
export const approve = (page: Page) => question(page).getByRole('button', { name: /^Approve/ })
/** Long enough for a wrongly sent request to show up. */
export const quiet = (page: Page) => page.waitForTimeout(250)
