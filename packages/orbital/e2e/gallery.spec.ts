import { test } from '@playwright/test'

/** The pictures the storefront shows of its own sites, the share pictures and the app icons. scripts/derive_shots.mjs turns them into files. */
test.beforeEach(({}, info) => { test.skip(info.project.name !== 'desktop', 'one set is enough') })

for (const [name, path] of Object.entries({ company: '/company/', workspace: '/workspace/', private: '/private/', founder: '/founder/', docs: '/docs/approval/' })) {
  test(`large picture of ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
    await page.goto(path)
    await page.addStyleTag({ content: '.orb-hold { visibility: hidden }' })
    await page.waitForTimeout(3600)
    await page.screenshot({ path: `e2e/.shots/large-${name}.png` })
  })
}

for (const [name, path] of Object.entries({ company: '/company/', workspace: '/workspace/', private: '/private/', founder: '/founder/', docs: '/docs/approval/' })) {
  test(`phone picture of ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true })
    await page.goto(path)
    await page.addStyleTag({ content: '.orb-hold { visibility: hidden }' })
    await page.waitForTimeout(3600)
    await page.screenshot({ path: `e2e/.shots/large-${name}-phone.png` })
  })
}

for (const [name, path] of Object.entries({ store: '/', company: '/company/', private: '/private/', founder: '/founder/', product: '/company/product/', workspace: '/workspace/' })) {
  test(`share picture of ${name}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
    await page.goto(path)
    await page.addStyleTag({ content: '.orb-masthead-end, .orb-row, .orb-hold, .orb-crossing-foot, :is(.orb-film-words, .orb-stage) .orb-button { visibility: hidden }' })
    await page.waitForTimeout(3600)
    await page.screenshot({ path: `e2e/.shots/share-${name}.png` })
  })
}

for (const [name, file] of Object.entries({ starlight: '/icon.svg', caldane: '/company/icon.svg' })) {
  for (const size of [180, 192, 512]) {
    test(`${name} icon at ${size}`, async ({ browser, request }) => {
      const svg = await (await request.get(file)).text()
      const page = await browser.newPage({ viewport: { width: size, height: size } })
      await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
      await page.screenshot({ path: `e2e/.shots/icon-${name}-${size}.png` })
    })
  }
}
