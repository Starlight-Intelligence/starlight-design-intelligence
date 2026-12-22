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
    expect(await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused || v.readyState > 0).length), 'no film plays or is even fetched').toBe(0)
    expect(await page.getByRole('button', { name: 'Pause the film' }).count(), 'no button for a film that does not play').toBe(0)
    await page.screenshot({ path: `e2e/.shots/still-${name}.png` })
  })
}

test('without motion the product is simply the next thing on the page', async ({ page }, info) => {
  test.skip(info.project.name !== 'still', 'needs the reduced-motion setting')
  await page.goto('/')
  await page.locator('.orb-live').scrollIntoViewIfNeeded()
  await expect(page.locator('.orb-live .orb-run-head')).toBeInViewport()
  await expect(page.locator('.orb-gate')).not.toHaveAttribute('data-live', '')
  await page.screenshot({ path: 'e2e/.shots/still-beyond.png' })
})
