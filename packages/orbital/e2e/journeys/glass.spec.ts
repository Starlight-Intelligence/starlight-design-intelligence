import { expect, test } from '@playwright/test'
import { jump } from '../rules'

test('letters that pass behind the bar are blurred', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the title is only wide enough on a desktop')
  await page.goto('/company/pricing/')
  const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!
  await jump(page, title.y + title.height / 4 - 38)
  await expect(page.locator('.orb-masthead')).toHaveAttribute('data-over')
  await page.waitForTimeout(900)
  // Between the name and the places, where only the title can be seen through the bar.
  const clip = { x: 260, y: 4, width: 300, height: 66 }
  const glass = await page.screenshot({ clip, path: 'e2e/.shots/glass-bar.png' })
  await page.addStyleTag({ content: '.orb-masthead::before { -webkit-backdrop-filter: none !important; backdrop-filter: none !important }' })
  const sharp = await page.screenshot({ clip })
  expect(glass.equals(sharp)).toBe(false)
})
