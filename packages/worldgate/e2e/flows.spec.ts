import { expect, test } from '@playwright/test'

test('the world stops where the reader stopped', async ({ page }) => {
  await page.goto('/author/world')
  await expect(page.getByRole('button', { name: 'Saltless' })).toHaveCount(0)
  await page.getByRole('radio', { name: 'The Falling Country' }).or(page.getByRole('button', { name: 'The Falling Country' })).first().click()
  await expect(page.getByRole('button', { name: 'Saltless' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'The Brine Gate' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Saltless' }).first()).toBeVisible()
})

test('the page source holds no later chapter', async ({ request, page }) => {
  for (const url of ['/', '/parts', '/author', '/author/world']) {
    const html = await (await request.get(url)).text()
    for (const later of ['It was the first repayment', 'clerk who hid the contract', 'Ysolde', 'The Brine Gate', 'The Lender']) expect(html, `${url}: ${later}`).not.toContain(later)
  }
  await page.goto('/author/world')
  await page.getByRole('button', { name: 'Show it anyway' }).first().click()
  await expect(page.getByText('She held the seam alone for one night')).toBeVisible()
  expect((await request.get('/api/world?level=9')).status()).toBe(400)
})

test('going back a book takes the answer away', async ({ page }) => {
  await page.goto('/author/world')
  const step = (name: string) => page.getByRole('radio', { name }).or(page.getByRole('button', { name })).first()
  await step('A Debt of Rivers').click()
  await page.getByRole('button', { name: 'What happened at the lifting?' }).click()
  await expect(page.locator('.wg-answer')).toBeFocused()
  await expect(page.locator('.wg-answer')).toContainText('It was lent')
  await step('New here').click()
  await expect(page.locator('.wg-answer')).toHaveCount(0)
})

test('an agent can use the world page through the bridge', async ({ page }) => {
  await page.goto('/author/world')
  await page.getByRole('button', { name: 'What is the Stair?' }).click()
  await expect(page.locator('.wg-answer')).toContainText('nine thousand steps')
  await page.getByRole('button', { name: 'Watch it use this page' }).click()
  await expect(page.getByText('Opens Saltless, which has just appeared on the map.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Saltless' }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Put it back' }).click()
  await expect(page.getByText('Your settings are back as they were.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Saltless' })).toHaveCount(0)
  await expect(page.locator('.wg-answer')).toContainText('nine thousand steps')
})

test('putting it back also closes what the agent opened', async ({ page }) => {
  await page.goto('/author/world')
  await page.getByRole('radio', { name: 'The Falling Country' }).or(page.getByRole('button', { name: 'The Falling Country' })).first().click()
  await page.getByRole('button', { name: 'Hallowmere' }).click()
  await page.getByRole('button', { name: 'Watch it use this page' }).click()
  await expect(page.getByRole('heading', { name: 'Saltless' }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Put it back' }).click()
  await expect(page.getByText('Your settings are back as they were.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hallowmere', pressed: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Saltless', pressed: false }).first()).toBeVisible()
})

test('an agent can prepare a mandate, and the page reads it back', async ({ page }) => {
  await page.goto('/product')
  await page.getByRole('button', { name: 'Watch it use this page' }).click()
  await expect(page.getByText('Sets Roll back a release to Go ahead.')).toBeVisible()
  await expect(page.getByText(/It will never .*add more machines/)).toBeVisible()
  await expect(page.getByText(/may .*roll back a release.* without waking you/)).toBeVisible()
})

test('answers never run ahead of the reader', async ({ page, request }) => {
  const at = async (question: string, level: number) => (await request.post('/api/ask', { data: { question, level } })).text()
  expect(await at('What was the first repayment, and what is the contract security?', 0)).not.toMatch(/repayment|security|lent/)
  expect(await at('What is the lifting?', 0)).not.toContain('receipt')
  expect(await at('What is the lifting?', 2)).toContain('lent')
  expect((await request.post('/api/ask', { data: { level: 99 } })).status()).toBe(400)
  await page.goto('/author/world')
  await page.getByRole('button', { name: 'What is the Stair?' }).click()
  await expect(page.getByText(/nine thousand steps under the lowest part/)).toBeVisible()
})

test('one setting moves the game from announcement to launch', async ({ page }) => {
  await page.goto('/game')
  await expect(page.getByRole('link', { name: 'Wishlist on Steam' })).toBeVisible()
  await page.getByRole('radio', { name: 'Launch', exact: true }).or(page.getByRole('button', { name: 'Launch', exact: true })).first().click()
  await expect(page.getByRole('link', { name: 'Buy on Steam' })).toBeVisible()
  await expect(page.getByText('The doors are open.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'News from the wood' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Help us break the doors' })).toHaveCount(0)
})

test('the quiz gives a result and can be taken again', async ({ page }) => {
  await page.goto('/game#quiz')
  for (const a of ['Put it out and listen', 'Knock', 'A seed', 'Bless you, I say, to both']) await page.getByRole('button', { name: a }).click()
  await expect(page.getByRole('heading', { name: 'The Rootbound' })).toBeVisible()
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(page.getByText('One lantern left, two paths. What do you do?')).toBeVisible()
})

test('a crest can be made and downloaded', async ({ page }) => {
  await page.goto('/crest')
  await page.getByLabel('Name of your world, series or studio').fill('Ember & Ash')
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download SVG' }).click()
  expect((await wait).suggestedFilename()).toBe('ember-ash-crest.svg')
})

test('a gate opens its site', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'A fantasy author' }).first().click()
  await expect(page).toHaveURL(/\/author$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('They hung the sea in the sky.')
})

test('the waiting list says so when it is closed', async ({ request }) => {
  const res = await request.post('/api/waitlist', { data: { productId: 'worldgate', email: 'a@example.com', consent: true } })
  expect(res.status()).toBe(503)
  expect((await res.json()).error).toContain('nothing was saved')
})

test('demo forms never pretend to send', async ({ page }) => {
  await page.goto('/author#letter')
  const form = page.locator('#letter form')
  await expect(form.getByText('Nothing you type here is sent.')).toBeVisible()
  await form.getByLabel('Email').fill('reader@example.com')
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: 'Send me the story' }).click()
  await expect(page.getByText('Nothing was sent or saved.')).toBeVisible()
})
