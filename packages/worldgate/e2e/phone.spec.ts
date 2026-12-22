import { expect, test } from '@playwright/test'

test('the phone menu opens, goes to a page and closes behind you', async ({ page }) => {
  await page.goto('/author')
  const link = page.getByRole('link', { name: 'Press', exact: true })
  await expect(link).toBeHidden()
  await page.getByRole('button', { name: 'Menu' }).click()
  await link.click()
  await expect(page).toHaveURL(/\/author\/press$/)
  await expect(link).toBeHidden()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
})
