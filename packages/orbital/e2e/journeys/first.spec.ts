import { expect, test, type Locator, type Page } from '@playwright/test'
import { clean, covers } from '../rules'

/** The first screen: read, say yes, change one word, see the yes end. All of it without scrolling. */
const parts = (page: Page) => {
  const seal = page.locator('.orb-seal')
  return {
    seal, text: seal.getByRole('textbox'), yes: seal.getByRole('button', { name: /^Sign off/ }), no: seal.getByRole('button', { name: 'Not now' }),
    change: seal.getByRole('button', { name: 'Change “once” to “twice”' }), back: seal.getByRole('button', { name: 'Put “once” back' }), ask: seal.getByRole('button', { name: 'Ask me about the new version' }),
    receipt: seal.getByRole('region', { name: /^Receipt/ }), counts: seal.getByText('Your yes counts', { exact: true }), ended: seal.getByText('Your yes no longer counts', { exact: true }),
    says: seal.locator('> [role=status]'), now: seal.locator('.orb-seal-head code'), honest: seal.getByText('You are trying the part, and nothing is sent.'),
  }
}
/** Whole, below the bar, above the edge of the window, with nothing on top of it, and the page has not moved. */
async function seen(page: Page, ...what: Locator[]) {
  expect(await page.evaluate(() => scrollY), 'the page did not move').toBe(0)
  const bar = (await page.locator('.orb-masthead').boundingBox())!
  for (const one of what) {
    const box = (await one.boundingBox())!
    expect(box.y, `${one} is below the bar`).toBeGreaterThanOrEqual(bar.y + bar.height)
    expect(box.y + box.height, `${one} is inside the window`).toBeLessThanOrEqual(page.viewportSize()!.height)
  }
  expect((await covers(page, '.orb-seal')).over).toEqual([])
}

async function four(page: Page, press: (button: Locator) => Promise<void>, shot = async (_: number) => {}) {
  const p = parts(page)
  await expect(p.yes).toBeEnabled()
  await seen(page, page.getByRole('heading', { level: 1 }), p.text, p.change, p.no, p.yes, p.honest)
  const covered = (await p.now.textContent())!
  await shot(1)

  await press(p.yes)
  await expect(p.receipt).toBeFocused()
  await expect(p.counts).toBeVisible()
  await expect(p.receipt.locator('.orb-versions code')).toHaveText(covered)
  await seen(page, p.text, p.change, p.receipt, p.honest)
  await shot(2)

  await press(p.change)
  await expect(p.text).toHaveValue(/counts twice,/)
  await expect(p.ended).toBeVisible()
  await expect(p.now).toHaveText(/^[0-9a-f]{8}$/)
  const next = (await p.now.textContent())!
  expect(next).not.toBe(covered)
  await expect(p.receipt.locator('.orb-versions code')).toHaveText([covered, next])
  await expect(p.receipt.locator('[data-unknown] dd')).toHaveText(/\d\d:\d\d\. “once” became “twice”\.$/)
  await expect(p.receipt.getByRole('link')).toHaveCount(2)
  await seen(page, p.text, p.back, p.receipt, p.ask, p.honest)
  await shot(3)

  await press(p.ask)
  await expect(p.seal.getByRole('heading', { name: 'Sign off this version' })).toBeFocused()
  await expect(p.seal.locator('details')).toContainText(`Receipt for ${covered}. No longer counts`)
  await seen(page, p.text, p.back, p.yes, p.seal.locator('details'), p.honest)
  await shot(4)
}
const point = (button: Locator) => button.click()
/** Only Tab and Enter, from wherever the focus is, and only onto things that can be seen. */
const keys = (page: Page) => async (button: Locator) => {
  await expect(button).toBeEnabled()
  // Backwards when it lies before the focus, the way a person would go.
  const way = await button.evaluate((b) => (document.activeElement!.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 'Shift+Tab' : 'Tab'))
  for (let i = 0; i < 14; i++) {
    if (await button.evaluate((b) => b === document.activeElement)) { await page.keyboard.press('Enter'); return }
    await page.keyboard.press(way)
  }
  throw new Error(`${button} cannot be reached with Tab`)
}

test('the four steps fit in the first screen, by pointer or by finger', async ({ page }) => { await page.goto('/'); await four(page, point) })
test('the four steps fit in the first screen, by keyboard alone', async ({ page }) => { await page.goto('/'); await four(page, keys(page)) })
test('the four steps work with motion turned off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await four(page, point)
  // A button may still change its colour. Nothing travels, and nothing plays.
  expect(await page.locator('.orb-first').evaluate((e) => e.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).length)).toBe(0)
})
test('the four steps work when the film never comes', async ({ page }) => {
  await page.route(/\.(film|webm|mp4)$|\/film\//, (route) => route.abort())
  await page.goto('/')
  await four(page, point)
})

for (const look of ['meridian', 'porcelain', 'first-light']) {
  test(`the four steps in ${look}, photographed`, async ({ page }, info) => {
    await page.goto('/')
    await page.evaluate((l) => { document.documentElement.dataset.expression = l }, look)
    await four(page, point, async (step) => {
      await clean(page, '.orb-first')
      await page.screenshot({ path: `e2e/.shots/first-${look}-${step}-${info.project.name}.png`, animations: 'disabled' })
    })
  })
}

test('one tap changes the word and one tap puts it back, and the yes follows', async ({ page }) => {
  await page.goto('/')
  const p = parts(page)
  const first = await p.text.inputValue()
  await p.yes.click()
  await p.change.click()
  await expect(p.ended).toBeVisible()
  await expect(p.says).toHaveText('Your yes no longer counts. “once” became “twice”.')
  await expect(p.back, 'the focus stays under the finger').toBeFocused()
  await p.back.click()
  await expect(p.text).toHaveValue(first)
  await expect(p.counts).toBeVisible()
  await expect(p.says).toHaveText('Your yes counts again. The words you read are back.')
  await expect(p.receipt.locator('[data-unknown]')).toHaveCount(0)
})

test('typing keeps the cursor where it is, and a no says that nothing happened', async ({ page }) => {
  await page.goto('/')
  const p = parts(page)
  await p.no.click()
  const no = p.seal.getByRole('region', { name: 'You said not now' })
  await expect(no).toBeFocused()
  await expect(p.receipt).toHaveCount(0)
  await no.getByRole('button', { name: 'Show it to me again' }).click()
  await expect(p.seal.getByRole('heading', { name: 'Sign off this version' })).toBeFocused()
  await p.yes.click()
  await p.text.focus()
  await page.keyboard.press('End')
  await page.keyboard.type(' Now')
  await expect(p.ended).toBeVisible()
  await expect(p.text).toBeFocused()
})

test('every yes is kept, each with its own version', async ({ page }) => {
  await page.goto('/')
  const p = parts(page)
  await p.yes.click()
  await p.change.click()
  await p.ask.click()
  await p.yes.click()
  await expect(p.counts).toBeVisible()
  const covered = await p.receipt.locator('.orb-versions code').textContent()
  expect(covered).toBe(await p.now.textContent())
  const old = p.seal.locator('details')
  await expect(old).toContainText('No longer counts')
  await old.locator('summary').click()
  await expect(old.getByText('“once” became “twice”.')).toBeVisible()
  await expect(old.locator('.orb-versions code').first()).not.toHaveText(covered!)
})

test('nobody can think they signed the real thing, and nothing invented is left', async ({ page }) => {
  const sent: string[] = []
  await page.goto('/')
  await page.waitForLoadState('load')
  page.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()) })
  const p = parts(page)
  await expect(p.honest).toContainText('An AI reviewer gave the real sign-off')
  await p.yes.click()
  await p.change.click()
  await expect(p.receipt).toContainText('It happened here on 24 December 2026. An AI reviewer signed off 6bb50bd at 03:10 UTC. Version 857aff8 came at 14:14 UTC, and that sign-off no longer counted.')
  await expect(p.receipt.getByRole('link', { name: 'signed off 6bb50bd' })).toHaveAttribute('href', /pull\/183#issuecomment-8018653873$/)
  await expect(p.receipt.getByRole('link', { name: 'Version 857aff8' })).toHaveAttribute('href', /commit\/857aff8$/)
  await expect(page.locator('main')).not.toContainText(/de Vries|48,000|east unit/)
  expect(sent).toEqual([])
})
