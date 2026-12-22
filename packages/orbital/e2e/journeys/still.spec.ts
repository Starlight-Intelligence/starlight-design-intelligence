import { expect, test } from '@playwright/test'
import { ROUTES } from '../routes'

/** Someone who asked their device for less motion gets every page whole and standing still. */
for (const [name, path] of Object.entries(ROUTES)) {
  test(`${name} stands still when motion is turned down`, async ({ page }, info) => {
    test.skip(info.project.name !== 'still', 'needs the reduced-motion setting')
    await page.goto(path)
    await page.waitForTimeout(700)
    const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.effect as KeyframeEffect | null)?.target?.className?.toString() ?? 'something'))
    expect(moving).toEqual([])
    await page.screenshot({ path: `e2e/.shots/still-${name}.png` })
  })
}

test('the voice changes at once when motion is turned down', async ({ page }, info) => {
  test.skip(info.project.name !== 'still', 'needs the reduced-motion setting')
  await page.goto('/')
  await page.getByRole('radio', { name: 'Porcelain' }).click()
  await expect(page.locator('.orb-page')).toHaveAttribute('data-expression', 'porcelain')
  expect(await page.evaluate(() => document.documentElement.dataset.sweep)).toBeUndefined()
})
