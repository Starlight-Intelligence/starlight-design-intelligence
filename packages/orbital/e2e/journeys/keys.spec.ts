import { expect, test } from '@playwright/test'

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'desktop', 'keyboards are tested at desktop size') })

test('the first Tab offers a way past the menu', async ({ page }) => {
  await page.goto('/company/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to the content' })).toBeFocused()
  await expect(page.getByRole('link', { name: 'Skip to the content' })).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('arrow keys change the voice', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Midnight' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Porcelain' })).toBeFocused()
  await expect(page.locator('.orb-page')).toHaveAttribute('data-expression', 'porcelain')
})

test('a letter can be approved without a mouse, and the focus is always visible', async ({ page }) => {
  await page.goto('/workspace/')
  await expect(page.getByRole('button', { name: /^Send it/ })).toBeVisible()
  let found = false
  for (let i = 0; i < 40 && !found; i++) {
    await page.keyboard.press('Tab')
    const now = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement
      const style = getComputedStyle(e)
      return { text: e.textContent?.trim() ?? '', ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2 }
    })
    expect(now.ring, `no focus ring on "${now.text.slice(0, 40)}"`).toBe(true)
    found = now.text.startsWith('Send it')
  }
  expect(found, 'the button that agrees is reachable with Tab').toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('region', { name: /^Receipt/ })).toBeVisible({ timeout: 10_000 })
})

test('every press that sends, pays or raises a limit is marked for a person', async ({ page }) => {
  for (const path of ['/workspace/', '/private/', '/company/contact/', '/founder/', '/docs/approval/', '/docs/write/']) {
    await page.goto(path)
    await page.waitForTimeout(900)
    const loose = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => (b.type === 'submit' || /^(Send|Release|Approve|Pay|Raise)\b/.test(b.textContent ?? '')) && !b.dataset.agentConfirm).map((b) => b.textContent))
    expect(loose, path).toEqual([])
  }
})
