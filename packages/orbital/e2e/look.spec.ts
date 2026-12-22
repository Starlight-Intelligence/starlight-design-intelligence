import { expect, test } from '@playwright/test'
import { ROUTES } from './routes'

/** Photographs every page the way a visitor sees it, and fails on anything that sticks out sideways or breaks. */
for (const [name, path] of Object.entries(ROUTES)) {
  test(`${name} renders whole`, async ({ page }, info) => {
    const problems: string[] = []
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`) })
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(3600)
    await page.screenshot({ path: `e2e/.shots/${name}-${info.project.name}.png` })

    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide, 'the page scrolls sideways').toBeLessThanOrEqual(0)

    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += 700) { await page.evaluate((to) => scrollTo(0, to), y); await page.waitForTimeout(90) }
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForTimeout(400)
    await page.screenshot({ path: `e2e/.shots/${name}-${info.project.name}-full.png`, fullPage: true })
    expect(problems).toEqual([])
  })
}
