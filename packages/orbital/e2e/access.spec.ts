import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ROUTES } from './routes'

/** The rules a machine can check, on every page. What a person has to judge is in docs/REVIEW.md. */
for (const [name, path] of Object.entries(ROUTES)) {
  test(`${name} passes the accessibility rules`, async ({ page }) => {
    await page.goto(path)
    await page.waitForTimeout(3600)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).slice(0, 4).join(' | ')}`)).toEqual([])
  })
}
