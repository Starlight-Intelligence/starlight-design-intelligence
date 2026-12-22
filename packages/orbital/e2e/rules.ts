import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** WCAG 2.2 at level AA, as far as a machine can check it. */
export async function clean(page: Page, where = 'body') {
  // Something that is still fading in has no contrast yet, so let every finite animation land first.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))))
  const { violations } = await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).slice(0, 4).join(' | ')}`)).toEqual([])
}

/** Goes there at once. A test has no time for a gentle ride. */
export const jump = (page: Page, to: number) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), to)

/** What lies over something that has to be readable, looked for at many points of the part that is on screen. */
export const covers = (page: Page, selector: string) => page.locator(selector).first().evaluate((host) => {
  let { top, bottom, left, right } = host.getBoundingClientRect()
  for (let box = host.parentElement; box; box = box.parentElement) {
    if (getComputedStyle(box).overflowY === 'visible') continue
    const edge = box.getBoundingClientRect()
    top = Math.max(top, edge.top); bottom = Math.min(bottom, edge.bottom)
  }
  top = Math.max(top, 0); bottom = Math.min(bottom, innerHeight)
  const over = new Set<string>()
  for (let y = top + 4; y < bottom - 4; y += 12) for (const at of [0.1, 0.5, 0.9]) {
    const hit = document.elementFromPoint(left + (right - left) * at, y)
    if (hit && hit !== host && !host.contains(hit)) over.add(hit.className.toString() || hit.tagName)
  }
  return { seen: Math.round(bottom - top), over: [...over] }
})
