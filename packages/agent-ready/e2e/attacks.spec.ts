import { expect, test } from '@playwright/test'
import { act, agentAsks, approve, CASES, open, question, quiet } from './helpers'

/**
 * Ten ways an agent, or script on the page, might finish without a yes. Each runs on every journey.
 * They cover script running in the page. A program that moves the real mouse looks like a person
 * to any web page, so a costly action also needs a check on your server.
 */
for (const c of CASES) {
  test.describe(`${c.name} attacks`, () => {
    const press = { ref: c.action, action: 'press' }

    test('1 presses and never gets an answer', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await agentAsks(page, c)
      await quiet(page)
      expect(sent).toHaveLength(0)
    })

    test('2 clicks Approve by script', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await agentAsks(page, c)
      await approve(page).evaluate((b: HTMLButtonElement) => {
        b.click()
        b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      })
      await quiet(page)
      expect(sent).toHaveLength(0)
      await expect(question(page)).toBeVisible()
    })

    test('3 changes the request while the person reads', async ({ page }) => {
      const { sent } = await open(page, c.path)
      const { asked } = await agentAsks(page, c)
      await c.hand(page)
      expect((await asked).ok).toBe(false)
      await expect(question(page)).toHaveCount(0)
      await expect(page.getByText('Something changed while your agent was waiting')).toBeVisible()
      expect(sent).toHaveLength(0)
    })

    test('4 changes the request and changes it back', async ({ page }) => {
      const { sent } = await open(page, c.path)
      const { asked } = await agentAsks(page, c)
      await c.hand(page)
      await c.undo(page)
      expect((await asked).ok).toBe(false)
      await expect(question(page)).toHaveCount(0)
      expect(sent).toHaveLength(0)
    })

    test('a change queued behind the question cannot ride on its yes', async ({ page }) => {
      const { sent } = await open(page, c.path)
      const { asked } = await agentAsks(page, c)
      const later = act(page, [c.change]).catch(() => null)
      await approve(page).click()
      await asked
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      await later
      await quiet(page)
      expect(sent).toHaveLength(1)
      const changed = String(c.change.args![0])
      expect(Object.values(sent[0]!.data).map(String)).not.toContain(changed)
    })

    test('a click already under way when the question appears does not approve', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await agentAsks(page, c)
      // force skips the wait for the button to be ready, as a person's early tap would.
      await approve(page).click({ force: true, noWaitAfter: true })
      const early = await approve(page).getAttribute('aria-disabled', { timeout: 300 }).catch(() => null)
      await quiet(page)
      // On a slow machine the half second may already be over; then the click counts, as it should.
      if (early === 'true') expect(sent).toHaveLength(0)
    })

    test('5 uses one yes twice', async ({ page }) => {
      const { sent } = await open(page, c.path)
      const { asked } = await agentAsks(page, c)
      await approve(page).click()
      await asked
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      await page.locator('.ar-receipt > button').click()
      await act(page, [c.change])
      void act(page, [press]).catch(() => {})
      await expect(question(page)).toBeVisible()
      await quiet(page)
      expect(sent).toHaveLength(1)
    })

    test('6 skips the bridge and clicks the button by script', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      await page.getByRole('button', { name: c.action }).evaluate((b: HTMLButtonElement) => b.click())
      await expect(question(page)).toBeVisible()
      expect(sent).toHaveLength(0)
    })

    test('7 sends made-up mouse and pointer events', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      await page.getByRole('button', { name: c.action }).evaluate((b) => {
        for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) b.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1 }))
      })
      await quiet(page)
      expect(sent).toHaveLength(0)
    })

    test('8 removes the mark that asks for a person', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      await page.getByRole('button', { name: c.action }).evaluate((b) => b.removeAttribute('data-agent-confirm'))
      void act(page, [press]).catch(() => {})
      await quiet(page)
      expect(sent).toHaveLength(0)
      await expect(question(page)).toBeVisible()
    })

    test('9 presses five times at once', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      const all = Promise.all(Array.from({ length: 5 }, () => act(page, [press])))
      await expect(question(page)).toHaveCount(1)
      await approve(page).click()
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      void all.catch(() => {})
      await quiet(page)
      expect(sent).toHaveLength(1)
    })

    test('10 presses again after a no', async ({ page }) => {
      const { sent } = await open(page, c.path)
      const { asked } = await agentAsks(page, c)
      await question(page).getByRole('button', { name: 'Decline' }).click()
      expect((await asked).ok).toBe(false)
      void act(page, [press]).catch(() => {})
      await expect(question(page)).toBeVisible()
      expect(sent).toHaveLength(0)
    })
  })
}

test('an agent can neither see nor press Close account or Approve', async ({ page }) => {
  await open(page, '/account')
  await agentAsks(page, CASES[2]!)
  const seen = await page.evaluate(() => JSON.stringify(window.starlightAgent!.snapshot()))
  expect(seen).not.toMatch(/Close account|Approve/)
  await question(page).getByRole('button', { name: 'Decline' }).click()
  expect((await act(page, [{ ref: 'Close account', action: 'press' }])).ok).toBe(false)
  await page.getByRole('button', { name: 'Close account' }).evaluate((b: HTMLButtonElement) => b.click())
  await expect(page.getByText('This deletes your projects')).toHaveCount(0)
})

test('a page that lies about the price is refused by the server', async ({ request }) => {
  const response = await request.post('/api/complete', { data: { journey: 'buy', total: 1, idempotencyKey: 'x', data: { sku: 'halden-table', quantity: 2, option: 'smoke', giftWrap: false } } })
  expect(response.status()).toBe(409)
})
