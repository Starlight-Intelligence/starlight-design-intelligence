/**
 * Writes the origin record beside every picture that was cut from an approved board, and the
 * machine-readable manifest of every asset in the package.
 *
 * Usage: node scripts/record_art.mjs [--check]
 *
 * The rendered pictures get their records from derive_renders.py. This script covers the rest, and
 * reads only what is already written down: derived.json, the records themselves and the files.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const root = join(import.meta.dirname, '..')
const art = join(root, 'public/orbital/art')
const check = process.argv.includes('--check')
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')

/** What the six boards are. The model comes from the signature OpenAI puts inside the file. */
const BOARDS = {
  '01607e003cb270da0d626af087bb32a0ce9793b57dc3099e170a882331e70c69': { name: 'Starlight Orbital Glass Identity Board.png', size: '1672 x 941', shows: 'The full mark system: signature, companion, micro, lockups', use: 'Reference for the vectors. Not shipped' },
  '53cd9502576156c453401c1b98c7326f03d49b5d8f09f17d99fb675782ff15e9': { name: 'Luminous Glass Orbital Emblem Board.png', size: '1536 x 1024', shows: 'The emblem on several grounds and materials', use: 'Reference for material and light. Not shipped' },
  '98541324423b1fc1d7572759fc6fd1da254d137a775c2a65a3b965e358d543f8': { name: 'Blue orbital glass emblem.png', size: '1254 x 1254', shows: 'One emblem in cobalt on black', use: 'Cut out as emblem-alpha' },
  f6b55f42eba3396f88ce47bae783d1a0d98d8675c365e3394b64c0191bdc3c63: { name: 'Orbital Glass - Porcelain Eclipse.png', size: '1122 x 1402', shows: 'Clear glass star with two orbits on champagne paper', use: 'First light as it is, Porcelain after a colour grade' },
  d6caff6d0edb41dc371621d25cd515e778e2535d27f7a2d24890925488e6ec5e: { name: 'Orbital Glass - Midnight Meridian.png', size: '1254 x 1254', shows: 'Cobalt and copper star on a black floor', use: 'Midnight' },
  '44950f0c7be24a74bbb5b879a94096251a09ef2e53083246f3a5d7b3feb14169': { name: 'Orbital Glass - First Light.png', size: '1672 x 941', shows: 'The star on a dark stage', use: 'Wide dark stage' },
}

const wrong = []
const put = (file, value) => {
  const text = JSON.stringify(value, null, 2) + '\n'
  if (existsSync(file) && readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === text) return
  if (check) return wrong.push(file)
  writeFileSync(file, text)
}

for (const made of JSON.parse(readFileSync(join(art, 'derived.json'), 'utf8')).made) {
  if (!BOARDS[made.sourceSha256]) throw new Error(`${made.file} comes from a board that is not on the list`)
  put(join(art, `${made.file}.vis.provenance.json`), {
    asset: made.file,
    provider: 'OpenAI, through ChatGPT',
    model: 'gpt-image, version not stated in the file',
    prompt: null,
    promptNote: 'Not stored in the board. It is in the ChatGPT history of the person who made it.',
    generativeModel: 'gpt-image',
    evidence: 'Signed content credentials (C2PA) inside the source board',
    source: made.source,
    sourceSha256: made.sourceSha256,
    derivation: made.method,
    script: 'packages/orbital/scripts/derive_art.py',
    agent: { coding_agent: 'Claude Code', did: 'the crop and the colour, not the picture' },
    rights_status: 'supplied-by-founder',
  })
}

/** Where each family of files may go. The first match wins. */
const PLACES = [
  { test: /^brand\/(companion|micro|lockup|wordmark|orbit|signature)/, kind: 'Starlight mark, vector', goesOut: false, why: 'It is Starlight’s signature' },
  { test: /^brand\/icon-/, kind: 'Starlight app icon', goesOut: false, why: 'It is Starlight’s signature' },
  { test: /^art\/(emblem|midnight|paper|porcelain|stage)/, kind: 'Glass star, cut from an approved board', goesOut: false, why: 'It shows Starlight’s mark' },
  { test: /^art\/(meridian|eclipse|lens|ribbon|ring)/, kind: 'Glass scene, rendered from our own Blender file', goesOut: true, why: 'No mark in it, and the scene file goes with it' },
  { test: /^film\//, kind: 'Film, rendered from our own Blender scene', goesOut: true, why: 'No mark in it, and the scene file goes with it' },
  { test: /^clips\//, kind: 'Recording of a page in this package', goesOut: false, why: 'Only the page about the kit uses it' },
  { test: /^shots\//, kind: 'Screenshot of a page in this package', goesOut: false, why: 'Only the page about the kit uses it' },
]

const list = (d) => existsSync(join(root, 'public/orbital', d)) ? readdirSync(join(root, 'public/orbital', d)).map((f) => `${d}/${f}`) : []
const files = ['brand', 'art', 'film', 'clips', 'shots'].flatMap(list).filter((f) => ['.svg', '.png', '.webp', '.avif', '.film', '.webm', '.mp4'].includes(extname(f)))
/** One film is several files, so its record names them. */
const films = list('film').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(root, 'public/orbital', f), 'utf8')))
const assets = files.map((file) => {
  const place = PLACES.find((p) => p.test.test(file))
  if (!place) throw new Error(`${file} has no entry in PLACES`)
  const record = join(root, 'public/orbital', `${file}.vis.provenance.json`)
  const origin = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : films.find((f) => file.startsWith('film/') && file.slice(5) in f.files) ?? null
  return { file: `public/orbital/${file}`, sha256: sha(join(root, 'public/orbital', file)), kind: place.kind, goesOutWithTheKit: place.goesOut, because: place.why, from: origin?.scene ?? origin?.source ?? null, sourceSha256: origin?.sourceSha256 ?? null }
})
put(join(root, 'docs/assets.json'), {
  about: 'Every mark and picture in this package. Written by scripts/record_art.mjs, so do not edit it by hand.',
  boards: Object.entries(BOARDS).map(([sha256, b]) => ({ ...b, sha256, madeWith: 'ChatGPT image model, by its signed content credentials', status: 'approved by Frank as the identity, 22 December 2026' })),
  assets,
})

if (wrong.length) {
  console.error(`Out of date, run node scripts/record_art.mjs:\n${wrong.join('\n')}`)
  process.exit(1)
}
console.log(`${assets.length} assets, ${assets.filter((a) => a.goesOutWithTheKit).length} of them go out with the kit`)
