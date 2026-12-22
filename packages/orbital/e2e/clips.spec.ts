import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * Films the five sites for the page about the kit, one frame at a time. The page's clock stands
 * still between frames, so a slow machine and a fast one make the same film. scripts/pack_clips.mjs
 * turns the frames into the files the page plays. The two launch films are made the same way and are
 * not part of the page.
 */
const FPS = 24
const STEP = 1000 / FPS
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** Runs in the page: moves everything that has a clock of its own forward by one step, and draws the hand. */
function setup() {
  let now = 0
  const begun = new Map<Animation, number>()
  // An animation that keeps its last picture stays in the list after its end. It has had its turn.
  const over = new WeakSet<Animation>()
  Object.assign(window, {
    async tick(step: number, x: number, y: number, down: boolean) {
      now += step
      for (const a of document.getAnimations()) {
        if (over.has(a)) continue
        if (!begun.has(a)) { begun.set(a, now); a.pause() }
        const at = now - begun.get(a)!
        const end = Number(a.effect?.getComputedTiming().endTime ?? 0)
        if (at >= end) { begun.delete(a); over.add(a); a.finish() } else a.currentTime = at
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
      const touch = matchMedia('(pointer: coarse)').matches
      if (!hand && x >= 0) {
        hand = Object.assign(document.createElement('div'), { id: 'film-cursor', innerHTML: touch ? '<i style="display:block;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgb(255 255 255 / .38);border:1.5px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0 / .25)"></i>' : '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2v21l5.6-5 3.6 8.4 4.2-1.8-3.6-8.2h7.6z" fill="#fff" stroke="#0b0d12" stroke-width="1.6" stroke-linejoin="round"/></svg>' })
        hand.style.cssText = 'position:fixed;left:0;top:0;z-index:999;pointer-events:none;transform-origin:3px 2px;filter:drop-shadow(0 3px 6px rgb(0 0 0 / .35))'
        document.body.append(hand)
      }
      if (hand) { hand.style.translate = `${x}px ${y}px`; hand.style.scale = down ? '0.86' : '1'; hand.style.opacity = x < 0 || (touch && !down) ? '0' : '1' }
    },
  })
}

class Camera {
  private n = 0
  private top = 0
  private x = -1
  private y = -1
  private down = false
  constructor(readonly page: Page, readonly name: string, private touch = false) { mkdirSync(`e2e/.clips/${name}`, { recursive: true }) }

  async open(path: string) {
    await this.page.addInitScript(setup)
    await this.page.clock.install({ time: new Date('2026-12-22T09:00:00') })
    await this.page.goto(path)
    await this.page.evaluate(() => document.fonts.ready)
    // From here on time only passes when a frame is taken. Without this the page's own timers run on between two frames.
    await this.page.clock.pauseAt(new Date('2026-12-22T09:01:00'))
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
  /** Goes somewhere else at once, and lets the pictures there arrive before the next frame. */
  async cut(to: number) {
    this.top = to
    this.x = this.y = -1
    await this.page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), to)
    for (let i = 0; i < 14; i++) { await this.page.clock.runFor(100); await this.page.waitForTimeout(60) }
  }
  /** Takes hold of something at one part of its width and leads it along the others. */
  async drag(target: Locator, stops: number[], seconds: number) {
    const box = (await target.boundingBox())!
    const y = box.y + box.height / 2, at = (part: number) => box.x + box.width * part
    this.x = at(stops[0]!); this.y = y
    await this.page.mouse.move(this.x, this.y)
    await this.hold(0.3)
    this.down = true
    await this.page.mouse.down()
    const frames = Math.round((seconds * FPS) / (stops.length - 1))
    for (let s = 1; s < stops.length; s++) for (let i = 1; i <= frames; i++) {
      this.x = at(stops[s - 1]! + (stops[s]! - stops[s - 1]!) * ease(i / frames))
      await this.page.mouse.move(this.x, this.y)
      await this.frame(1)
    }
    await this.page.mouse.up()
    this.down = false
    await this.frame(1)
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
    await this.hold(this.touch ? 0.25 : 0.08)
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

/** What people see before they see the page: through the ring, a yes that falls away, three looks, the sites, and their own name. */
for (const [name, tall, device] of [
  ['launch-wide', false, { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }],
  ['launch-tall', true, { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true }],
] as const) {
  test(name, async ({ browser }) => {
    test.setTimeout(2_400_000)
    const page = await (await browser.newContext(device)).newPage()
    const c = new Camera(page, name, tall)
    await c.open('/')
    await c.hold(1.4)
    await c.ride(await c.place(page.locator('.orb-gate-mark'), 104), 4.8, 1, (t) => (1 - Math.cos(t * Math.PI)) / 2)
    await c.hold(2.6, 1.7)

    const seal = page.locator('.orb-seal')
    const yes = page.getByRole('button', { name: 'Approve this letter' })
    await c.ride(await c.place(seal, tall ? 92 : 104), 1.3)
    if (tall) { await c.hold(0.5); await c.ride(await c.place(yes, 520), 0.8) }
    await c.press(yes, 0.8)
    if (tall) await c.ride(await c.place(seal, 92), 0.8)
    await c.hold(0.9)
    const text = page.getByRole('textbox', { name: /^The letter/ })
    await text.evaluate((e: HTMLTextAreaElement) => { const at = e.value.indexOf('48,000'); e.focus({ preventScroll: true }); e.setSelectionRange(at, at + 2) })
    await c.hold(0.45)
    for (const digit of '84') { await page.keyboard.type(digit); await c.hold(0.2) }
    await c.hold(1.7)

    const stage = page.locator('.orb-looks-stage')
    await c.ride(await c.place(stage, tall ? 96 : 84), 1.2)
    await c.drag(stage, [0.36, 0.54, 0.16, 0.36], 2.6)
    await c.hold(0.3)

    const rooms = page.locator('.orb-room')
    for (const i of [0, 1, 2, 3]) {
      await c.cut(await c.place(rooms.nth(i), 10))
      await c.ride(await c.place(rooms.nth(i), -46), 1.25, 1, (t) => t)
    }
    await c.cut(await c.place(page.locator('#name'), 0))
    await c.hold(0.9)
    await page.getByRole('textbox', { name: 'What is your company called?' }).evaluate((e: HTMLInputElement) => e.focus({ preventScroll: true }))
    await c.hold(0.3)
    for (const letter of 'Starlight') { await page.keyboard.type(letter); await c.hold(0.12) }
    await c.hold(2.6)
  })
}
