import { expect, test } from '@playwright/test'
import { PARTS } from './routes'
import { clean } from './rules'

/** Every part, running, in all three voices: no errors, nothing sticking out, and readable in each. */
for (const name of PARTS) {
  test(`${name} works in all three voices`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the voices are checked once, at desktop size')
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
    await page.goto(`/docs/${name}/`)
    for (const voice of ['Midnight', 'Porcelain', 'First light']) {
      await page.getByRole('radio', { name: voice }).click()
      await page.waitForTimeout(voice === 'Midnight' ? 1500 : 500)
      await clean(page, '.orb-demo')
      await page.locator('.orb-demo').screenshot({ path: `e2e/.shots/part-${name}-${voice.replace(' ', '-').toLowerCase()}.png`, animations: 'disabled' })
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    expect(problems).toEqual([])
  })
}
