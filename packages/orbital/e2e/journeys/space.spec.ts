import { expect, test } from '@playwright/test'
import { clean } from '../rules'

const phone = (name: string) => name === 'phone'

test('an edit after the check makes the check out of date and asks for a new yes', async ({ page }, info) => {
  await page.goto('/workspace/')
  const sheet = page.locator('.orb-approval')
  const print = sheet.locator('code')
  await expect(print).toBeVisible()
  const before = await print.textContent()
  await page.getByRole('button', { name: 'Change the text' }).click()
  const text = page.getByRole('textbox', { name: /^Text of/ })
  await text.fill((await text.inputValue()).replace('five years', 'four years'))
  await page.getByRole('button', { name: 'Keep this version' }).click()
  await expect(page.getByText('Changed since it was checked')).toBeVisible()
  await expect(sheet.getByText('The second reader has not seen this version')).toBeVisible()
  await expect(print).not.toHaveText(before!)
  await clean(page)
  await page.screenshot({ path: `e2e/.shots/space-edited-${info.project.name}.png` })
})

test('raising the limit lets the stopped question finish, and it gets checked', async ({ page }, info) => {
  await page.goto('/workspace/')
  if (phone(info.project.name)) await page.getByRole('button', { name: 'Questions' }).click()
  await page.getByRole('button', { name: /^Can we hire in Lisbon/ }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  const raise = page.getByRole('button', { name: /^Raise the limit/ })
  await expect(raise).toBeVisible()
  await expect(raise).toHaveAttribute('data-agent-confirm', /Raise the limit/)
  await page.screenshot({ path: `e2e/.shots/space-limit-${info.project.name}.png` })
  await raise.click()
  await expect(page.locator('.orb-run-now [role=status]')).toHaveText('Finished, and checked by a second reader', { timeout: 15_000 })
})

test('a new question says what it may open and what it may cost before it starts', async ({ page }, info) => {
  await page.goto('/workspace/')
  if (phone(info.project.name)) await page.getByRole('button', { name: 'Questions' }).click()
  await page.getByRole('button', { name: 'New question' }).click()
  await expect(page.getByRole('heading', { name: 'Ask the desk something' })).toBeVisible()
  await expect(page.getByText('Expected: €3.40')).toBeVisible()
  await clean(page)
  await page.screenshot({ path: `e2e/.shots/space-ask-${info.project.name}.png` })
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.locator('.orb-run-now [role=status]')).toContainText('Reading the lease')
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.locator('.orb-run-now [role=status]')).toHaveText('Paused by you')
})

test('on a phone the decision is one press away', async ({ page }, info) => {
  test.skip(!phone(info.project.name), 'wide screens show it beside the answer')
  await page.goto('/workspace/')
  await page.getByRole('link', { name: 'Read the letter and decide' }).click()
  await expect(page.locator('.orb-letter')).toBeInViewport()
  await page.waitForTimeout(700)
  await page.screenshot({ path: 'e2e/.shots/space-decide-phone.png' })
})
