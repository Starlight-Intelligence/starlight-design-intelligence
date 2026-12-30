import { test } from '@playwright/test'
import { ROUTES } from './routes'
import { clean } from './rules'

/** What a machine can check, on every page. What a person has to judge is in docs/REVIEW.md. */
for (const [name, path] of Object.entries(ROUTES)) {
  test(`${name} passes the accessibility rules`, async ({ page }) => {
    await page.goto(path)
    await page.waitForTimeout(3600)
    await clean(page)
  })
}
