import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const PAGES = ['/', '/parts', '/crest', '/blueprint', '/author', '/author/books/the-falling-country', '/author/books/a-debt-of-rivers', '/author/books/the-last-dry-season', '/author/world', '/author/about', '/author/press', '/game', '/game/devlog', '/game/studio', '/game/press', '/product', '/product/pricing', '/product/about']

for (const url of PAGES) {
  test(`${url} loads clean, fits the screen and is accessible`, async ({ page }, info) => {
    const problems: string[] = []
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))
    const res = await page.goto(url)
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    // Walk down the page so lazy pictures load before the picture is taken.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)) }
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForLoadState('networkidle')
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide, 'sideways scroll').toBeLessThanOrEqual(0)
    const name = url === '/' ? 'home' : url.slice(1).replaceAll('/', '-')
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${name}-top.png` })
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${name}.jpg`, fullPage: true, type: 'jpeg', quality: 60 })
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
    expect(problems).toEqual([])
  })
}
