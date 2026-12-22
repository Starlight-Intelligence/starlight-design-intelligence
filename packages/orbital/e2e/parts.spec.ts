import { expect, test } from '@playwright/test'
import { ALONE, PARTS } from './routes'
import { clean, jump } from './rules'

/** Every part, running, in all three looks: no errors, nothing sticking out, and readable in each. */
for (const name of PARTS) {
  test(`${name} works in all three looks`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the looks are checked once, at desktop size')
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
    await page.goto(`/docs/${name}/`)
    for (const look of ['Midnight', 'Porcelain', 'First light']) {
      await page.getByRole('radio', { name: look }).click()
      await page.waitForTimeout(look === 'Midnight' ? 1500 : 500)
      await clean(page, '.orb-demo')
      await page.locator('.orb-demo').screenshot({ path: `e2e/.shots/part-${name}-${look.replace(' ', '-').toLowerCase()}.png`, animations: 'disabled' })
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}

for (const name of ALONE) {
  test(`${name} works in a window of its own`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one size is enough here, the pages that use it are tested on all')
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
    await page.goto(`/alone/${name}/`)
    await page.waitForTimeout(3000)
    await clean(page)
    await page.screenshot({ path: `e2e/.shots/part-${name}-first.png` })
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (const at of [0.35, 0.7, 1]) {
      await jump(page, height * at)
      await page.waitForTimeout(900)
      await page.screenshot({ path: `e2e/.shots/part-${name}-${at * 100}.png` })
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    await page.goto(`/docs/${name}/`)
    await page.locator('.orb-demo-window').scrollIntoViewIfNeeded()
    await expect(page.frameLocator('.orb-demo-window').getByRole('heading', { level: 1 })).toBeAttached()
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `e2e/.shots/part-${name}-docs.png` })
    expect(problems).toEqual([])
  })
}
