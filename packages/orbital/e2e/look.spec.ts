import { expect, test } from '@playwright/test'
import { ROUTES } from './routes'
import { jump } from './rules'

/** The pages people judge the kit by. They are photographed screen by screen, the way they are met. */
const WALKS = ['store', 'company', 'workspace', 'private', 'founder']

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
    const walk = WALKS.includes(name) && info.project.name !== 'tablet'
    const step = walk ? Math.round(info.project.use.viewport!.height * 0.8) : 700
    for (let y = 0, i = 0; y < height; y += step, i++) {
      await jump(page, y)
      await page.waitForTimeout(walk ? 700 : 90)
      if (walk) await page.screenshot({ path: `e2e/.shots/walk-${name}-${info.project.name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 84 })
    }
    await jump(page, 0)
    await page.waitForTimeout(400)
    await page.screenshot({ path: `e2e/.shots/${name}-${info.project.name}-full.png`, fullPage: true })
    expect(problems).toEqual([])
  })
}
