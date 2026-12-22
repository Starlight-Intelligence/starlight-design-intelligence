import { expect, test } from '@playwright/test'
import { clean, jump } from '../rules'

test('the day passes with the scroll and ends at the page that needs a signature', async ({ page }, info) => {
  await page.goto('/private/')
  await expect(page.locator('.orb-film')).toHaveAttribute('data-ready', '')
  await page.waitForTimeout(3000)
  const track = await page.evaluate(() => document.querySelector<HTMLElement>('.orb-film-end')!.offsetTop - innerHeight)
  for (const [at, says] of [[0, 'Everything you own'], [0.26, 'Two quotes'], [0.5, 'A newspaper called'], [0.74, 'The farmhouse tenant'], [1, '']] as const) {
    await jump(page, track * at)
    await page.waitForTimeout(900)
    if (says) await expect(page.getByText(says)).toBeInViewport()
    await page.screenshot({ path: `e2e/.shots/day-${String(Math.round(at * 100)).padStart(3, '0')}-${info.project.name}.png` })
  }
  await page.getByRole('heading', { name: 'One page is left for you' }).evaluate((h) => h.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(900)
  await expect(page.locator('.orb-masthead')).toHaveAttribute('data-expression', 'meridian')
  await page.screenshot({ path: `e2e/.shots/day-night-${info.project.name}.png` })
  const release = page.getByRole('button', { name: 'Release' })
  await release.scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await page.screenshot({ path: `e2e/.shots/day-hand-${info.project.name}.png` })
  await clean(page, '.orb-film-end')
  await release.click()
  await expect(page.getByText('this sheet would become the receipt')).toBeVisible()
})

test('a film that plays by itself can be stopped, and stays stopped', async ({ page }) => {
  await page.goto('/company/')
  const playing = () => page.evaluate(() => { const v = document.querySelector('video')!; return !v.paused && v.currentTime > 0 })
  await expect.poll(playing, { timeout: 10_000 }).toBe(true)
  await page.getByRole('button', { name: 'Pause the film' }).click()
  await expect.poll(playing).toBe(false)
  await jump(page, 2000)
  await page.waitForTimeout(300)
  await jump(page, 0)
  await page.waitForTimeout(500)
  expect(await playing()).toBe(false)
  await page.getByRole('button', { name: 'Play the film' }).click()
  await expect.poll(playing).toBe(true)
})
