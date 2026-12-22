import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * Films the five sites for the page about the kit, one frame at a time. The page's clock stands
 * still between frames, so a slow machine and a fast one make the same film. scripts/pack_clips.mjs
 * turns the frames into the files the page plays.
 */
const FPS = 24
const STEP = 1000 / FPS
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** Runs in the page: moves everything that has a clock of its own forward by one step, and draws the hand. */
function setup() {
  let now = 0
  const begun = new Map<Animation, number>()
  Object.assign(window, {
    async tick(step: number, x: number, y: number, down: boolean) {
      now += step
      for (const a of document.getAnimations()) {
        if (!begun.has(a)) { begun.set(a, now); a.pause() }
        const at = now - begun.get(a)!
        const end = Number(a.effect?.getComputedTiming().endTime ?? 0)
        if (at >= end) { begun.delete(a); a.finish() } else a.currentTime = at
      }
      for (const v of document.querySelectorAll('video')) {
        const { top, bottom } = v.getBoundingClientRect()
        if (v.readyState < 2 || bottom < 0 || top > innerHeight) continue
        v.pause()
        const seeked = new Promise((done) => v.addEventListener('seeked', done, { once: true }))
        v.currentTime = (now / 1000) % v.duration
        await seeked
        for (const canvas of v.closest('.orb-crossing')?.querySelectorAll('canvas') ?? []) canvas.getContext('2d')?.drawImage(v, 0, 0, canvas.width, canvas.height)
      }
      let hand = document.getElementById('film-cursor')
      if (!hand && x >= 0) {
        hand = Object.assign(document.createElement('div'), { id: 'film-cursor', innerHTML: '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2v21l5.6-5 3.6 8.4 4.2-1.8-3.6-8.2h7.6z" fill="#fff" stroke="#0b0d12" stroke-width="1.6" stroke-linejoin="round"/></svg>' })
        hand.style.cssText = 'position:fixed;left:0;top:0;z-index:999;pointer-events:none;transform-origin:3px 2px;filter:drop-shadow(0 3px 6px rgb(0 0 0 / .35))'
        document.body.append(hand)
      }
      if (hand) { hand.style.translate = `${x}px ${y}px`; hand.style.scale = down ? '0.86' : '1' }
    },
  })
}

class Camera {
  private n = 0
  private top = 0
  private x = -1
  private y = -1
  private down = false
  constructor(readonly page: Page, readonly name: string) { mkdirSync(`e2e/.clips/${name}`, { recursive: true }) }

  async open(path: string) {
    await this.page.addInitScript(setup)
    await this.page.clock.install({ time: new Date('2026-12-22T09:00:00') })
    await this.page.goto(path)
    await this.page.evaluate(() => document.fonts.ready)
    await this.page.addStyleTag({ content: '.orb-hold { visibility: hidden } html { scrollbar-width: none }' })
    // Lets the page arrive, fetch its films and finish its entrance before the first frame.
    for (let i = 0; i < 40; i++) { await this.page.clock.runFor(100); await this.page.waitForTimeout(40) }
  }
  private async frame(speed: number) {
    await this.page.clock.runFor(STEP * speed)
    await this.page.evaluate(([step, x, y, down]) => (window as unknown as { tick: (...a: unknown[]) => Promise<void> }).tick(step, x, y, down), [STEP * speed, this.x, this.y, this.down])
    await this.page.screenshot({ path: `e2e/.clips/${this.name}/${String(this.n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 })
  }
  async hold(seconds: number, speed = 1) { for (let i = 0; i < seconds * FPS; i++) await this.frame(speed) }
  async ride(to: number, seconds: number, speed = 1, curve = ease) {
    const from = this.top, frames = Math.round(seconds * FPS)
    for (let i = 1; i <= frames; i++) {
      this.top = from + (to - from) * curve(i / frames)
      await this.page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), this.top)
      await this.frame(speed)
    }
  }
  /** The same ride inside a column that scrolls by itself, down to its end. */
  async slide(inside: Locator, seconds: number) {
    const column = await inside.evaluateHandle((el) => {
      let at: Element = el
      while (at.parentElement && !(at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY))) at = at.parentElement
      return at
    })
    const [from, to] = await column.evaluate((el) => [el.scrollTop, el.scrollHeight - el.clientHeight] as const)
    const frames = Math.round(seconds * FPS)
    for (let i = 1; i <= frames; i++) { await column.evaluate((el, top) => { el.scrollTop = top }, from + (to - from) * ease(i / frames)); await this.frame(1) }
  }
  async place(target: Locator, above = 110) { const box = await target.boundingBox(); return this.top + (box?.y ?? 0) - above }
  async press(target: Locator, seconds = 0.7) {
    const box = (await target.boundingBox())!
    const to = { x: box.x + Math.min(box.width / 2, 150), y: box.y + box.height / 2 }
    if (this.x < 0) { this.x = to.x + 260; this.y = to.y + 170 }
    const from = { x: this.x, y: this.y }, frames = Math.round(seconds * FPS)
    for (let i = 1; i <= frames; i++) {
      const t = ease(i / frames)
      this.x = from.x + (to.x - from.x) * t
      this.y = from.y + (to.y - from.y) * t
      await this.page.mouse.move(this.x, this.y)
      await this.frame(1)
    }
    this.down = true
    await this.page.mouse.down()
    await this.frame(1); await this.frame(1)
    this.down = false
    await this.page.mouse.up()
    await this.frame(1)
  }
}

test.beforeEach(({}, info) => { test.skip(info.project.name !== 'desktop', 'one set is enough'); test.setTimeout(420_000) })

test('company', async ({ page }) => {
  const c = new Camera(page, 'company')
  await c.open('/company/')
  await c.hold(1.8)
  await c.ride(await c.place(page.locator('#run')), 1.7)
  await c.hold(6, 2.6)
  const claim = page.locator('.orb-live').getByRole('button', { name: /You were billed/ })
  await c.ride(await c.place(claim, 430), 0.9)
  await c.press(claim)
  await c.hold(1.8)
})

test('workspace', async ({ page }) => {
  const c = new Camera(page, 'workspace')
  await c.open('/workspace/')
  await c.hold(0.7)
  await c.press(page.getByRole('button', { name: /You were billed/ }), 0.9)
  await c.hold(1.3)
  await c.press(page.getByRole('button', { name: 'Change the text' }), 0.9)
  const text = page.getByRole('textbox', { name: /^Text of/ })
  await expect(text).toBeVisible()
  await text.evaluate((e: HTMLTextAreaElement) => { const at = e.value.indexOf('five years'); e.focus(); e.setSelectionRange(at, at + 4) })
  await c.hold(0.5)
  for (const letter of 'four') { await page.keyboard.type(letter); await c.hold(0.12) }
  await c.hold(0.4)
  await c.press(page.getByRole('button', { name: 'Keep this version' }), 0.8)
  await c.hold(0.7)
  await c.slide(page.locator('#yes'), 1.3)
  await c.hold(2.4)
})

test('private', async ({ page }) => {
  const c = new Camera(page, 'private')
  await c.open('/private/')
  await c.hold(0.9)
  const end = await page.evaluate(() => { const m = document.querySelector<HTMLElement>('.orb-film-moments')!; return m.offsetTop + m.offsetHeight - innerHeight })
  await c.ride(end, 7.8, 1, (t) => t + Math.sin(t * Math.PI * 2) * -0.06)
  await c.hold(0.9)
  const release = page.getByRole('button', { name: 'Release' })
  await c.ride(await c.place(release, 620), 1.5)
  await c.press(release, 0.9)
  await c.hold(1.6)
})

test('founder', async ({ page }) => {
  const c = new Camera(page, 'founder')
  await c.open('/founder/')
  await c.hold(1.9)
  await c.ride(await c.place(page.locator('.orb-passage'), 130), 1.6)
  await c.press(page.getByRole('button', { name: /What should an agent never decide/ }), 0.8)
  await c.hold(1.5)
  await c.press(page.getByRole('button', { name: /Who are you looking for/ }), 0.7)
  await c.hold(1.7)
})

test('docs', async ({ page }) => {
  const c = new Camera(page, 'docs')
  await c.open('/docs/approval/')
  await c.hold(0.8)
  await c.press(page.locator('.orb-demo label, .orb-demo [role=radio]').filter({ hasText: 'Porcelain' }).first(), 0.9)
  await c.hold(1.4)
  await c.press(page.locator('.orb-demo label, .orb-demo [role=radio]').filter({ hasText: 'First light' }).first(), 0.7)
  await c.hold(1.4)
  await c.ride(await c.place(page.locator('#code'), 120), 1.7)
  await c.hold(1.2)
})
