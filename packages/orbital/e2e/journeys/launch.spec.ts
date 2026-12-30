import { expect, test } from '@playwright/test'
import { clean, jump } from '../rules'

const OPEN = !!process.env.ORBITAL_OPEN

test('joining takes one field, and the price question comes after', async ({ page }, info) => {
  await page.goto('/docs/waitlist/')
  const list = page.locator('.orb-list')
  await list.getByRole('textbox', { name: 'Your email' }).fill('ada@example.com')
  await list.getByRole('button', { name: 'Join the list' }).click()
  await expect(list.getByRole('alert')).toHaveText('Tick the box, so we know that we may write to you.')
  await list.getByRole('checkbox').click()
  await list.getByRole('button', { name: 'Join the list' }).click()
  await expect(list.getByRole('heading', { name: 'You are on the list' })).toBeFocused()
  await list.getByRole('radio', { name: '€100 to €299' }).click()
  await clean(page, '.orb-demo')
  await page.locator('.orb-demo').screenshot({ path: `e2e/.shots/list-answers-${info.project.name}.png` })
  await list.getByRole('button', { name: 'Send my answers' }).click()
  await expect(list.getByRole('heading', { name: 'Thank you. That helps' })).toBeFocused()
})

test('the counts name steps and nothing else, once each', async ({ page }) => {
  await page.goto('/docs/funnel/')
  const list = page.locator('.orb-demo ol')
  await expect(list.locator('li').first()).toHaveText('Opened the page')
  const use = page.getByRole('button', { name: 'Use something' })
  await use.evaluate((b: HTMLElement) => b.click())
  await expect(list).not.toContainText('Used a button')
  await use.click(); await use.click()
  await expect(list.getByText('Used a button')).toHaveCount(1)
})

test('nobody is counted who asked not to be', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage()
  await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
  await page.goto('/docs/funnel/')
  await page.getByRole('button', { name: 'Use something' }).click()
  await page.waitForTimeout(400)
  await expect(page.locator('.orb-demo ol li')).toHaveCount(0)
})

test('the first line has two versions, and only one is ever read', async ({ page }) => {
  await page.goto('/')
  const line = page.getByRole('heading', { level: 1 })
  if (!OPEN) await expect(line).toHaveAccessibleName('The interface kit for AI agents that ask first')
  await page.goto('/?split-first-line=b')
  await expect(line).toHaveAccessibleName('Build AI that people trust at first sight')
  await page.goto('/?split-first-line=a')
  await expect(line).toHaveAccessibleName('The interface kit for AI agents that ask first')
})

test('the first screen holds an approval you can press, and links to it still arrive there', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Say yes. Then change one word.' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: /^Sign off/ }).click()
  await expect(page.getByText('Your yes counts', { exact: true })).toBeVisible()
  await page.goto('/docs/')
  await page.goto('/#yes')
  await expect(page.getByRole('button', { name: /^Sign off/ })).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#yes')).toHaveCount(1)
})

test('the picker says what arrives, and leaves out what you leave out', async ({ page }, info) => {
  await page.goto('/')
  const fit = page.locator('#fit')
  await fit.scrollIntoViewIfNeeded()
  await fit.getByRole('radio', { name: 'Recover when something goes wrong' }).click()
  await expect(fit.locator('pre').first()).toHaveText(/r\/styles\.json \S+r\/halted\.json \S+r\/handoff\.json$/)
  const files = async () => Number(/^(\d+) files/.exec((await fit.getByRole('status').textContent())!)![1])
  const both = await files()
  await fit.getByRole('checkbox', { name: /Handoff to an agent or a person/ }).click()
  await expect(fit.locator('pre').first()).not.toHaveText(/handoff/)
  expect(await files()).toBeLessThan(both)
  await clean(page, '#fit')
  await fit.screenshot({ path: `e2e/.shots/fit-${info.project.name}.png` })
})

test('people find a part by the words they use', async ({ page }, info) => {
  await page.goto('/docs/')
  const find = page.locator('.orb-find')
  await find.screenshot({ path: `e2e/.shots/find-${info.project.name}.png` })
  for (const [words, part] of [['human in the loop', 'Human approval'], ['tool call', 'Tool calls'], ['citation', 'Answer with citations'], ['ab test', 'A/B test']]) {
    await find.getByRole('searchbox').fill(words!)
    await expect(find.getByRole('link', { name: new RegExp(part!) }).first()).toBeVisible()
  }
  await find.getByRole('searchbox').fill('chart')
  await expect(find.getByText(/Nothing here does that/)).toBeVisible()
})

test.describe('with the list open', () => {
  test.skip(!OPEN, 'needs a build with an address for the list')

  test('an address that could not be stored is never called joined', async ({ page }) => {
    await page.route('**/api/list', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'That did not work, and nothing was stored. Please try again.' }) }))
    await page.goto('/#list')
    const list = page.locator('#list')
    await list.getByRole('textbox', { name: 'Your email' }).fill('ada@example.com')
    await list.getByRole('checkbox').click()
    await list.getByRole('button', { name: 'Join the list' }).click()
    await expect(list.getByRole('alert')).toHaveText('That did not work, and nothing was stored. Please try again.')
    await expect(list.getByRole('textbox', { name: 'Your email' })).toHaveValue('ada@example.com')
  })

  test('the whole way, from the first screen to a price, is counted without a name', async ({ page }, info) => {
    const joins: Record<string, unknown>[] = [], counts: string[] = []
    await page.route('**/api/list', async (route) => { joins.push(route.request().postDataJSON()); await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }) })
    await page.route('**/api/counts', async (route) => { counts.push(route.request().postData()!); await route.fulfill({ status: 204 }) })
    await page.goto('/')
    if (info.project.name === 'desktop') await page.getByRole('link', { name: 'Join the list' }).first().click()
    else await jump(page, await page.locator('#list').evaluate((e) => e.getBoundingClientRect().top + scrollY - 90))
    const list = page.locator('#list')
    await expect(list.getByRole('link', { name: 'What we do with your address' })).toBeVisible()
    await list.getByRole('textbox', { name: 'Your email' }).fill('ada@example.com')
    await list.getByRole('checkbox').click()
    await clean(page, '#list')
    await list.screenshot({ path: `e2e/.shots/list-open-${info.project.name}.png` })
    await list.getByRole('button', { name: 'Join the list' }).click()
    await list.getByRole('radio', { name: '€100 to €299' }).click()
    await list.getByRole('button', { name: 'Send my answers' }).click()
    await expect(list.getByRole('heading', { name: 'Thank you. That helps' })).toBeVisible()
    expect(joins).toHaveLength(2)
    expect(joins[1]).toMatchObject({ productId: 'orbital', email: 'ada@example.com', consent: true, priceBand: '100-299' })
    await expect.poll(() => counts.length).toBeGreaterThan(0)
    const first = JSON.parse(counts[0]!)
    expect(first.said).toContainEqual({ name: 'joined', place: 'orbital' })
    expect(['a', 'b']).toContain(first.arms['first-line'])
    expect(counts.join()).not.toContain('ada')
    expect(await page.context().cookies()).toEqual([])
  })
})
