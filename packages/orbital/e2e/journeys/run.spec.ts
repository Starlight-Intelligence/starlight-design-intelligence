import { expect, test, type Page } from '@playwright/test'
import { clean } from '../rules'

/** The live run on the company page, driven the way a visitor would. Each step is photographed. */
const desk = (page: Page) => page.locator('.orb-live')
const shot = async (page: Page, name: string, project: string) => desk(page).screenshot({ path: `e2e/.shots/run-${name}-${project}.png`, animations: 'disabled' })
const open = async (page: Page) => {
  await page.goto('/company/')
  await desk(page).scrollIntoViewIfNeeded()
}
const waiting = (page: Page) => expect(page.getByRole('button', { name: /^Send it/ })).toBeVisible({ timeout: 25_000 })

test('a person says yes to the exact letter and gets a receipt', async ({ page }, info) => {
  await open(page)
  await waiting(page)
  await shot(page, 'needs-you', info.project.name)
  await clean(page, '.orb-live')
  await page.getByRole('button', { name: /You were billed/ }).click()
  await expect(page.getByText('€62.70 a month')).toBeVisible()
  await shot(page, 'evidence', info.project.name)
  await page.getByRole('button', { name: /^Send it/ }).click()
  await expect(page.getByRole('region', { name: /^Receipt/ })).toBeVisible()
  await expect(page.getByRole('status').first()).toContainText('checked by a second reader')
  await shot(page, 'receipt', info.project.name)
})

test('cutting the connection while sending says what nobody knows, and never sends twice', async ({ page }, info) => {
  await open(page)
  await waiting(page)
  await page.getByRole('button', { name: /^Send it/ }).click()
  await page.getByRole('button', { name: 'Pull the plug' }).click()
  await expect(desk(page).getByRole('alert')).toContainText('Not known yet')
  await shot(page, 'cut', info.project.name)
  await clean(page, '.orb-live')
  await page.getByRole('button', { name: 'Find out what happened' }).click()
  await expect(page.getByRole('region', { name: /^Receipt/ })).toHaveCount(1)
})

test('saying not now sends nothing', async ({ page }) => {
  await open(page)
  await waiting(page)
  await page.getByRole('button', { name: 'Not now' }).click()
  await expect(page.getByText('You said not now. Nothing is sent.')).toBeVisible()
  await expect(page.getByRole('region', { name: /^Receipt/ })).toHaveCount(0)
})
