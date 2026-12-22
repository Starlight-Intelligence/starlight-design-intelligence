import { expect, test } from '@playwright/test'
import { clean } from '../rules'

const GROUND = { Porcelain: ['porcelain', 'rgb(239, 237, 231)', '#efede7'], 'First light': ['first-light', 'rgb(236, 218, 203)', '#ecdacb'], Midnight: ['meridian', 'rgb(4, 7, 14)', '#04070e'] } as const

test('choosing a voice changes the whole page, and it stays readable', async ({ page }, info) => {
  await page.goto('/')
  await page.waitForTimeout(3200)
  for (const [name, [id, ground, bar]] of Object.entries(GROUND)) {
    await page.getByRole('radio', { name }).click()
    const root = page.locator('.orb-page')
    await expect(root).toHaveAttribute('data-expression', id)
    await expect(root).toHaveCSS('background-color', ground)
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', bar)
    await page.waitForTimeout(1700)
    await page.screenshot({ path: `e2e/.shots/store-${id}-${info.project.name}.png` })
    await clean(page)
  }
})

test('a yes holds for exactly the words that were read', async ({ page }, info) => {
  await page.goto('/#yes')
  const seal = page.locator('.orb-seal')
  await seal.getByRole('button', { name: 'Approve this letter' }).click()
  await expect(seal.getByRole('heading', { name: 'Your yes holds, for this text' })).toBeVisible()
  const text = seal.getByRole('textbox')
  const first = await text.inputValue()
  await text.fill(first.replace('€48,000', '€84,000'))
  await expect(seal.getByRole('heading', { name: 'You did not say yes to this text' })).toBeVisible()
  await expect(seal.locator('ins')).toHaveText('€84,000')
  await clean(page, '.orb-seal')
  await seal.screenshot({ path: `e2e/.shots/seal-${info.project.name}.png`, animations: 'disabled' })
  await seal.getByRole('button', { name: 'Put the old words back' }).click()
  await expect(seal.getByRole('heading', { name: 'Your yes holds, for this text' })).toBeVisible()
})

test('the menu closes and takes you to a place on the same page', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the menu only exists on a phone')
  await page.goto('/founder/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').screenshot({ path: 'e2e/.shots/menu-phone.png' })
  await clean(page, '[role=dialog]')
  await page.getByRole('dialog').getByRole('link', { name: 'Writing' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Writing' })).toBeInViewport()
})
