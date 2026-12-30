import { expect, test, type Page } from '@playwright/test'
import { clean, jump } from '../rules'

/** Where the way through the ring begins on the page, and how long it is. */
const way = (page: Page) => page.evaluate(() => {
  const gate = document.querySelector<HTMLElement>('.orb-gate')!
  return { from: gate.getBoundingClientRect().top + scrollY, track: gate.offsetHeight - document.querySelector<HTMLElement>('.orb-gate-beyond')!.offsetHeight }
})

/** The ring wakes up when it comes near the window. This goes to the words in front of it and waits for that. */
const near = async (page: Page) => {
  await jump(page, (await way(page)).from)
  await expect(page.locator('.orb-gate')).toHaveAttribute('data-ready', '')
}

test('scrolling goes through the ring and arrives at a product that is already working', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await near(page)
  await expect(page.getByRole('heading', { name: 'Watch an agent work' })).toBeInViewport()
  await page.waitForTimeout(3000)
  const { from, track } = await way(page)
  for (const at of [0, 0.12, 0.25, 0.4, 0.55, 0.75, 1]) {
    await jump(page, from + track * at)
    await page.waitForTimeout(700)
    await page.screenshot({ path: `e2e/.shots/gate-${String(Math.round(at * 100)).padStart(3, '0')}-${info.project.name}.png` })
  }
  await expect(page.locator('.orb-live').getByRole('status').first()).toBeInViewport()
  await expect(page.locator('.orb-gate-beyond')).toHaveCSS('filter', 'none')
  await expect(page.getByRole('button', { name: /^Send it/ }).first()).toBeVisible({ timeout: 25_000 })
  await clean(page, '.orb-gate-beyond')
})

test('the page holds still while the work behind the ring grows', async ({ page }) => {
  await page.goto('/')
  await near(page)
  const { from, track } = await way(page)
  await jump(page, from + track + 4)
  await expect(page.locator('.orb-gate')).toHaveAttribute('data-through', '')
  await page.waitForTimeout(300)
  const top = async () => (await page.locator('.orb-working .orb-run-head').boundingBox())!.y
  const before = await top()
  await expect(page.getByRole('button', { name: /^Send it/ }).first()).toBeVisible({ timeout: 25_000 })
  await page.waitForTimeout(400)
  expect(Math.abs(await top() - before)).toBeLessThanOrEqual(1)
})

test('a link on the first screen takes you through the ring', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Watch it work' }).first().click()
  await expect(page).toHaveURL(/#working$/)
  await expect(page.locator('.orb-live .orb-run-head')).toBeInViewport({ timeout: 8000 })
})

test('if the film breaks off on the way, the words before the ring come back whole', async ({ page }) => {
  let breakOff = () => {}
  const waiting = new Promise<void>((done) => { breakOff = done })
  await page.route('**/through*.film', async (route) => { await waiting; await route.abort() })
  await page.goto('/')
  await near(page)
  const { from } = await way(page)
  await jump(page, from + 900)
  await page.waitForTimeout(500)
  breakOff()
  await expect(page.locator('.orb-gate')).toHaveAttribute('data-still', '')
  await jump(page, from)
  await expect(page.locator('.orb-gate-words')).toHaveCSS('opacity', '1')
  await expect(page.getByRole('heading', { name: 'Watch an agent work' })).toBeInViewport()
  await clean(page, '.orb-gate-words')
})

test('someone who turns motion off on the way gets the still page at once', async ({ page }) => {
  await page.goto('/')
  await near(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.orb-gate')).toHaveAttribute('data-still', '')
  await expect(page.locator('.orb-gate-words')).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('.orb-gate')).not.toHaveAttribute('data-still')
})

test('the edges between the looks move, and never cross', async ({ page }, info) => {
  await page.goto('/')
  const stage = page.locator('.orb-looks-stage')
  await stage.scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await stage.screenshot({ path: `e2e/.shots/looks-${info.project.name}.png` })
  await clean(page, '.orb-looks')
  if (info.project.name === 'phone') return
  const first = page.getByRole('slider', { name: 'Edge between Midnight and Porcelain' })
  const second = page.getByRole('slider', { name: 'Edge between Porcelain and First light' })
  await first.focus()
  for (let i = 0; i < 60; i++) await page.keyboard.press('ArrowRight')
  expect(Number(await second.inputValue()) - Number(await first.inputValue())).toBeGreaterThanOrEqual(13)
  const box = (await stage.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  expect(Math.abs(Number(await first.inputValue()) - 20)).toBeLessThanOrEqual(6)
  await stage.screenshot({ path: `e2e/.shots/looks-moved-${info.project.name}.png` })
})

for (const [say, name] of Object.entries({ short: 'Noor', middle: 'Halden Works', long: 'Van der Meer Aerospace' })) {
  test(`a ${say} company name fits through the ring`, async ({ page }, info) => {
    await page.goto('/')
    const part = page.locator('.orb-name')
    await part.scrollIntoViewIfNeeded()
    await part.getByRole('textbox').fill(name)
    await expect(part.locator('.orb-crossing-title')).toContainText(name)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    const words = await part.locator('.orb-crossing-title span').last().evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { left: b.left, right: b.right, lines: r.getClientRects().length } })
    expect(words.left).toBeGreaterThanOrEqual(0)
    expect(words.right).toBeLessThanOrEqual(info.project.use.viewport!.width)
    await page.waitForTimeout(1200)
    await part.screenshot({ path: `e2e/.shots/name-${say}-${info.project.name}.png` })
    await clean(page, '.orb-name')
  })
}

test('a yes holds for exactly the words that were read', async ({ page }, info) => {
  await page.goto('/#yes')
  const seal = page.locator('.orb-seal')
  await seal.getByRole('button', { name: /^Sign off/ }).click()
  await expect(seal.getByText('Your yes counts', { exact: true })).toBeVisible()
  const text = seal.getByRole('textbox')
  const first = await text.inputValue()
  await text.fill(first.replace('this exact order', 'every order'))
  await expect(seal.getByText('Your yes no longer counts', { exact: true })).toBeVisible()
  await expect(seal.locator('ins')).toHaveText('every')
  await clean(page, '.orb-seal')
  await seal.screenshot({ path: `e2e/.shots/seal-${info.project.name}.png`, animations: 'disabled' })
  await seal.getByRole('button', { name: 'Put the old words back' }).click()
  await expect(seal.getByText('Your yes counts', { exact: true })).toBeVisible()
  await expect(text).toHaveValue(first)
})

test('a yes ignores a script, and a click on words nobody can have read yet', async ({ page }) => {
  await page.clock.install()
  await page.goto('/#yes')
  const seal = page.locator('.orb-seal')
  const yes = seal.getByRole('button', { name: /^Sign off/ })
  const counts = seal.getByText('Your yes counts', { exact: true })
  await expect(yes).toBeEnabled()
  await yes.evaluate((button: HTMLElement) => button.click())
  await expect(counts).toHaveCount(0)

  await page.clock.pauseAt(Date.now() + 60_000)
  await seal.getByRole('textbox').fill('An order goes out without asking.')
  await expect(yes).toBeDisabled()
  await page.clock.runFor(400)
  await expect(yes).toBeDisabled()
  await page.clock.runFor(1000)
  await expect(yes).toBeEnabled()
  await yes.click()
  await expect(counts).toBeVisible()
})

test('the menu closes and takes you to a place on the same page', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the menu only exists on a phone')
  await page.goto('/founder/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').screenshot({ path: 'e2e/.shots/menu-phone.png' })
  await clean(page, '[role=dialog]')
  await page.getByRole('dialog').getByRole('link', { name: 'Writing' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Writing' })).toBeInViewport()
  // Every place chosen in the menu is a step back, as it is with the links on a wide screen.
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Now' }).click()
  await expect(page).toHaveURL(/#now$/)
  await page.goBack()
  await expect(page).toHaveURL(/#writing$/)
})
