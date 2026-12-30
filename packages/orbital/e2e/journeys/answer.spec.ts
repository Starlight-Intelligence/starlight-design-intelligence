import { expect, test, type Page } from '@playwright/test'
import { clean } from '../rules'

/** What becomes of an answer on its way to the server: there, failed, or lost. Played by the sample runtime in the docs. */
const open = async (page: Page, fate: string) => {
  await page.goto('/docs/approval/')
  const demo = page.locator('.orb-demo')
  await demo.getByRole('button', { name: fate, exact: true }).click()
  const sheet = demo.locator('.orb-approval')
  return { demo, sheet, yes: sheet.getByRole('button', { name: /^Send it/ }), no: sheet.getByRole('button', { name: 'Not now' }), acts: (n: number) => expect(demo.getByText(`Letters posted so far: ${n}`)).toBeVisible(), receipts: demo.getByRole('region', { name: /^Receipt/ }) }
}

test('while a yes is on its way its button says so and keeps its width, and nothing else can be pressed', async ({ page }, info) => {
  const { demo, sheet, yes, no, acts, receipts } = await open(page, 'It arrives')
  await expect(yes).toBeEnabled()
  const before = (await yes.boundingBox())!
  await yes.click()
  const going = sheet.getByRole('button', { name: 'Sending' })
  await expect(going).toBeDisabled()
  await expect(going).toBeFocused()
  await expect(no).toBeDisabled()
  await expect(sheet.getByRole('status')).toHaveText('Sending your yes')
  const now = (await going.boundingBox())!
  expect([Math.round(now.width), Math.round(now.height)]).toEqual([Math.round(before.width), Math.round(before.height)])
  await demo.screenshot({ path: `e2e/.shots/answer-going-${info.project.name}.png`, animations: 'disabled' })
  await expect(demo.locator('.orb-outcome')).toBeFocused()
  await expect(demo.locator('.orb-outcome')).toHaveText(/^You said yes to version [0-9a-f]{8}\. It is under way\.$/)
  await expect(receipts).toBeFocused({ timeout: 10_000 })
  await acts(1)
})

test('a yes that failed says that nothing was done, and asks again', async ({ page }, info) => {
  const { demo, sheet, yes, acts, receipts } = await open(page, 'It fails')
  await yes.click()
  const says = sheet.getByText('Your yes did not get through. Nothing was done. You can answer again.')
  await expect(says).toBeFocused()
  await acts(0)
  await clean(page, '.orb-demo')
  await demo.screenshot({ path: `e2e/.shots/answer-failed-${info.project.name}.png`, animations: 'disabled' })
  await demo.getByRole('button', { name: 'It arrives' }).click()
  await yes.click()
  await expect(receipts).toHaveCount(1, { timeout: 10_000 })
  await acts(1)
})

test('a lost yes is looked up under the same request, and leads to one action only', async ({ page }, info) => {
  const { demo, sheet, yes, no, acts, receipts } = await open(page, 'It gets lost')
  await yes.click()
  await expect(sheet.getByRole('heading', { name: 'Nobody knows yet whether your yes arrived' })).toBeFocused()
  await acts(1)
  await expect(yes).toHaveCount(0)
  await expect(no).toHaveCount(0)
  await clean(page, '.orb-demo')
  await demo.screenshot({ path: `e2e/.shots/answer-lost-${info.project.name}.png`, animations: 'disabled' })
  await sheet.getByRole('button', { name: 'Find out what happened' }).dblclick()
  await expect(receipts).toHaveCount(1, { timeout: 10_000 })
  await expect(sheet).toHaveCount(0)
  await acts(1)
})

test('a no travels the same way, and the focus goes to what became of it', async ({ page }) => {
  const { demo, sheet, no, acts } = await open(page, 'It arrives')
  await no.click()
  await expect(sheet.getByRole('status')).toHaveText('Sending your no')
  await expect(demo.locator('.orb-outcome')).toBeFocused()
  await expect(demo.locator('.orb-outcome')).toHaveText('You said not now. Nothing is sent.')
  await acts(0)
})

test('a key that is held down and a double press decide once', async ({ page }, info) => {
  const { yes, demo, acts, receipts } = await open(page, 'It fails')
  await expect(yes).toBeEnabled()
  // Two presses at once. The second one may not land on the answer, nor on the button that comes back.
  await yes.dblclick()
  await expect(demo.locator('p').filter({ hasText: 'did not get through' })).toBeFocused()
  if (info.project.name !== 'desktop') return
  await demo.getByRole('button', { name: 'It arrives' }).click()
  await expect(yes).toBeEnabled()
  await demo.getByRole('button', { name: 'Not now' }).focus()
  await page.keyboard.press('Tab')
  await expect(yes).toBeFocused()
  for (let i = 0; i < 12; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(120) }
  await page.keyboard.up('Enter')
  await expect(receipts).toHaveCount(1, { timeout: 10_000 })
  await acts(1)
})

test('a key held down since before the button had the focus never says yes', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'keyboards are tested at desktop size')
  const { yes, demo, acts } = await open(page, 'It arrives')
  await expect(yes).toBeEnabled()
  await demo.getByRole('button', { name: 'It arrives' }).focus()
  await page.keyboard.down('Enter')
  await yes.focus()
  for (let i = 0; i < 6; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(80) }
  await page.keyboard.up('Enter')
  await page.waitForTimeout(1200)
  await expect(yes).toBeEnabled()
  await acts(0)
})

test('the head of a run names the version that waits, and says when the check is of an older one', async ({ page }, info) => {
  await page.goto('/workspace/')
  const says = page.locator('.orb-run-version')
  await expect(says).toHaveText(/^Version [0-9a-f]{8} waits for you\.\s*$/)
  const before = await says.locator('code').textContent()
  await expect(page.locator('.orb-approval code')).toHaveText(before!)
  await page.getByRole('button', { name: 'Change the text' }).click()
  const text = page.getByRole('textbox', { name: /^Text of/ })
  await text.fill((await text.inputValue()).replace('five years', 'four years'))
  await page.getByRole('button', { name: 'Keep this version' }).click()
  await expect(says).toContainText('The check belongs to an older version.')
  await expect(says.locator('code')).not.toHaveText(before!)
  await expect(page.locator('.orb-approval code')).toHaveText((await says.locator('code').textContent())!)
  await page.locator('.orb-run-head').first().screenshot({ path: `e2e/.shots/run-version-${info.project.name}.png` })
})
