import { expect, test } from '@playwright/test'
import { clean, jump } from '../rules'

test('the day passes with the scroll and ends at the page that needs a signature', async ({ page }, info) => {
  await page.goto('/private/')
  await expect(page.locator('.orb-film')).toHaveAttribute('data-ready', '')
  await page.waitForTimeout(3000)
  const track = await page.evaluate(() => { const m = document.querySelector<HTMLElement>('.orb-film-moments')!; return m.offsetTop + m.offsetHeight - innerHeight })
  for (const [at, says] of [[0, 'Everything you own'], [0.26, 'Two quotes'], [0.5, 'A newspaper called'], [0.74, 'The farmhouse tenant'], [1, 'One page is left']] as const) {
    await jump(page, track * at)
    await page.waitForTimeout(900)
    if (says) await expect(page.getByText(says)).toBeInViewport()
    await page.screenshot({ path: `e2e/.shots/day-${String(Math.round(at * 100)).padStart(3, '0')}-${info.project.name}.png` })
  }
  // The link in the bar stops where the words and the sheet share the window.
  await page.evaluate(() => { location.hash = 'hand' })
  await page.waitForTimeout(1600)
  await expect(page.locator('.orb-masthead')).toHaveAttribute('data-expression', 'meridian')
  const words = page.getByRole('heading', { name: 'One page is left for you' })
  const [above, sheet] = [await words.boundingBox(), await page.locator('.orb-leaf').boundingBox()]
  expect(above!.y + above!.height).toBeLessThan(sheet!.y)
  await page.screenshot({ path: `e2e/.shots/day-night-${info.project.name}.png` })
  const release = page.getByRole('button', { name: 'Release' })
  await release.scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  await page.screenshot({ path: `e2e/.shots/day-hand-${info.project.name}.png` })
  // Once covered, the words stay covered: they never come out again below the sheet.
  for (const more of [0.25, 0.5, 0.75]) {
    await page.evaluate((by) => { const end = document.querySelector<HTMLElement>('.orb-film-end')!; scrollTo({ top: end.getBoundingClientRect().bottom + scrollY - innerHeight * by, behavior: 'instant' }) }, more)
    await page.waitForTimeout(200)
    const [w, s] = [await words.boundingBox(), await page.locator('.orb-leaf').boundingBox()]
    expect(w!.y + w!.height).toBeLessThanOrEqual(s!.y + s!.height + 1)
  }
  await release.scrollIntoViewIfNeeded()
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

test('the closing words can be read when the film never comes', async ({ page }) => {
  await page.route('**/*.film', () => {})
  await page.goto('/private/')
  await expect(page.locator('.orb-film')).toHaveAttribute('data-ready', '')
  await page.evaluate(() => { location.hash = 'hand' })
  await expect(page.locator('.orb-film-close > div')).toHaveCSS('opacity', '1')
  await expect(page.locator('.orb-film-stage img')).toBeHidden()
  await clean(page, '.orb-film-close')
})

test('the closing words can be read when the film stops arriving half way', async ({ page }) => {
  await page.addInitScript(() => {
    const get = window.fetch
    window.fetch = async (...ask) => {
      const answer = await get(...ask)
      if (!String(ask[0]).endsWith('.film')) return answer
      const all = new Uint8Array(await answer.arrayBuffer())
      return new Response(new ReadableStream({ start(out) { out.enqueue(all.slice(0, all.length * 0.3)) } }))
    }
  })
  await page.goto('/private/')
  const picture = page.locator('.orb-film-stage > canvas')
  await expect(picture).toHaveAttribute('data-on', '', { timeout: 10_000 })
  await page.evaluate(() => { location.hash = 'hand' })
  await expect(page.locator('.orb-film-close > div')).toHaveCSS('opacity', '1')
  await expect(picture).not.toHaveAttribute('data-on')
  await expect(page.locator('.orb-film-stage img')).toBeHidden()
  await clean(page, '.orb-film-close')
  await jump(page, 0)
  await expect(picture).toHaveAttribute('data-on', '')
})

test('a film for wide windows stops in a narrow one, and every film stops for people who want less motion', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'this film only plays in wide windows')
  await page.goto('/founder/')
  const film = page.locator('video').first()
  const plays = () => film.evaluate((v: HTMLVideoElement) => !v.paused)
  await expect.poll(plays, { timeout: 10_000 }).toBe(true)
  await page.setViewportSize({ width: 700, height: 900 })
  await expect.poll(plays).toBe(false)
  await expect(film).not.toHaveAttribute('data-on')
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(plays, { timeout: 10_000 }).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(plays).toBe(false)
  await expect(page.getByRole('button', { name: 'Pause the film' })).toHaveCount(0)
})
