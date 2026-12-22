import { expect, test } from '@playwright/test'
import { act, agentAsks, approve, CASES, open, question } from './helpers'

/** Pictures for the shop listings, taken from the real pages. 2560 by 1440, which is twice the usual cover size. */
test.use({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.6 })
const shot = (name: string) => ({ path: `test-results/listing/${name}.png`, animations: 'disabled' as const })
const [buy, book, account] = CASES as [(typeof CASES)[0], (typeof CASES)[0], (typeof CASES)[0]]

test('cover, receipt and thumbnail', async ({ page }) => {
  await open(page, buy.path)
  const { asked } = await agentAsks(page, buy)
  await expect(question(page)).toBeInViewport({ ratio: 1 })
  await expect(approve(page)).toBeEnabled()
  await page.screenshot(shot('cover'))
  await page.locator('.ar').screenshot(shot('thumbnail-source'))
  await approve(page).click()
  await asked
  await expect(page.getByRole('heading', { name: buy.done })).toBeVisible()
  await page.screenshot(shot('receipt'))
})

test('booking', async ({ page }) => {
  await open(page, book.path)
  await agentAsks(page, book)
  await expect(approve(page)).toBeEnabled()
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot(shot('book'))
})

test('your own colours', async ({ page }) => {
  await open(page, `${account.path}?look=brand`)
  await act(page, account.fill)
  await page.screenshot(shot('your-colours'))
})
