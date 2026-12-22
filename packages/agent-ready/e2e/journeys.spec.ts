import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { act, agentAsks, approve, CASES, open, question } from './helpers'

for (const c of CASES) {
  test.describe(c.name, () => {
    test('an agent fills it in, a person approves, and a receipt follows', async ({ page }, info) => {
      const { sent } = await open(page, c.path)
      await page.screenshot({ path: `test-results/shots/${c.name}-${info.project.name}-start.png`, fullPage: true })
      const { asked } = await agentAsks(page, c)
      expect(sent).toHaveLength(0)
      await page.screenshot({ path: `test-results/shots/${c.name}-${info.project.name}-question.png`, fullPage: true })
      await approve(page).click()
      expect((await asked).ok).toBe(true)
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      await expect(page.getByText('You approved it, and your agent pressed the button.')).toBeVisible()
      expect(sent).toHaveLength(1)
      await page.screenshot({ path: `test-results/shots/${c.name}-${info.project.name}-receipt.png`, fullPage: true })
    })

    test('a person can press the button without an agent', async ({ page }) => {
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      await page.getByRole('button', { name: c.action }).click()
      await expect(page.getByText('You pressed the button yourself.')).toBeVisible()
      expect(sent).toHaveLength(1)
    })

    test('a failed send says so, and a retry reuses the same id', async ({ page }) => {
      let fail = true
      await page.route('**/api/complete', (route) => (fail ? route.fulfill({ status: 500 }) : route.continue()))
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      await page.getByRole('button', { name: c.action }).click()
      await expect(page.getByText('We could not confirm that this went through')).toBeVisible()
      fail = false
      await page.getByRole('button', { name: c.action }).click()
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      expect(sent).toHaveLength(2)
      expect(sent[1]!.idempotencyKey).toBe(sent[0]!.idempotencyKey)
    })

    test('while it sends, the page says so and a second press does nothing', async ({ page }) => {
      let answer = () => {}
      const held = new Promise<void>((resolve) => { answer = resolve })
      await page.route('**/api/complete', async (route) => { await held; await route.continue() })
      const { sent } = await open(page, c.path)
      await act(page, c.fill)
      const button = page.getByRole('button', { name: c.action })
      await button.click()
      await expect(page.getByText('Sending…')).toBeVisible()
      await expect(button).toHaveAttribute('aria-busy', 'true')
      await button.click({ force: true })
      expect(sent).toHaveLength(1)
      answer()
      await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
      expect(sent).toHaveLength(1)
    })

    test('nothing is wider than the screen and nothing is broken', async ({ page }) => {
      const problems: string[] = []
      page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
      page.on('pageerror', (e) => problems.push(e.message))
      await open(page, c.path)
      await agentAsks(page, c)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      const small = await page.locator('.ar button:visible').evaluateAll((all) =>
        all.filter((b) => !b.matches('[role=radio], [role=switch], .ar-calendar *')).filter((b) => b.getBoundingClientRect().height < 44).map((b) => b.outerHTML.slice(0, 90)))
      expect(small).toEqual([])
      expect(problems).toEqual([])
    })

    for (const look of ['glass', 'brand']) {
      test(`${look} look passes the accessibility scan, before and during the question`, async ({ page }, info) => {
        await open(page, `${c.path}?look=${look}`)
        await expect(page.locator(`[data-look=${look}]`)).toBeVisible()
        const scan = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)
        expect(await scan()).toEqual([])
        await agentAsks(page, c)
        expect(await scan()).toEqual([])
        const day = page.locator('.ar-calendar [data-selected]').first()
      if (await day.count()) expect(await day.evaluate((d) => getComputedStyle(d).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
      if (look === 'brand') await page.screenshot({ path: `test-results/shots/${c.name}-${info.project.name}-brand.png`, fullPage: true })
      })
    }
  })
}

test('buying works by keyboard alone', async ({ page }) => {
  await open(page, '/buy')
  await page.getByLabel('Quantity').focus()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByLabel('Quantity')).toHaveValue('2')
  await page.getByRole('radio', { name: 'Brass' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Smoke' })).toBeChecked()
  await page.getByRole('switch', { name: 'Gift wrap' }).focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Place order' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeFocused()
  await expect(page.getByText('€372.00')).toBeVisible()
})

const FIRST_FIELD: Record<string, string> = { buy: 'Quantity', book: 'Guests', account: 'Seats' }
for (const c of CASES) {
  test(`a person can answer the agent by keyboard on ${c.name}, and focus is never taken`, async ({ page }) => {
    await open(page, c.path)
    const field = page.getByRole('textbox', { name: FIRST_FIELD[c.name]! }).or(page.getByRole('spinbutton', { name: FIRST_FIELD[c.name]! }))
    await field.focus()
    const { asked } = await agentAsks(page, c)
    await expect(field).toBeFocused()
    await approve(page).focus()
    await expect(approve(page)).toBeEnabled()
    await page.keyboard.press('Enter')
    expect((await asked).ok).toBe(true)
    await expect(page.getByRole('heading', { name: c.done })).toBeVisible()
  })
}

test('sold out, too many guests and no changes all block the button and say why', async ({ page }) => {
  await open(page, '/buy?stock=0')
  await expect(page.getByRole('button', { name: 'Place order' })).toBeDisabled()
  await expect(page.getByText('Sold out for now.')).toBeVisible()
  await open(page, '/account')
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  await expect(page.getByText('No changes to save.')).toBeVisible()
  const book = CASES[1]!
  await open(page, book.path)
  await act(page, [book.fill[1]!, { ref: 'Guests', action: 'setValue', args: [7] }])
  await expect(page.getByText('No tables for 7')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Book table' })).toBeDisabled()
})

test('the home page has three doors, in both looks', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(3)
  await page.screenshot({ path: `test-results/shots/home-${info.project.name}.png`, fullPage: true })
  await page.getByRole('button', { name: 'Plain look' }).click()
  await expect(page.locator('[data-look=brand]')).toBeVisible()
})

test('the demonstration agent stops for the person', async ({ page }) => {
  await open(page, '/buy')
  await page.getByRole('button', { name: 'Let the agent do it' }).click()
  await expect(question(page)).toBeVisible({ timeout: 10_000 })
  await question(page).getByRole('button', { name: 'Decline' }).click()
  await expect(page.getByText('You said no. Nothing was sent.')).toBeVisible()
  await expect(page.getByText('Stops here')).toBeVisible()
})
