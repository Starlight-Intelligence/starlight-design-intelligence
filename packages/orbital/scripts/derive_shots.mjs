// Turns the photographs taken by e2e/gallery.spec.ts into the pictures the site uses.
// usage: node scripts/derive_shots.mjs <folder with large-*.png, share-*.png and icon-*.png>
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const from = process.argv[2]
const root = join(import.meta.dirname, '..')
const shots = join(root, 'public/orbital/shots')
mkdirSync(shots, { recursive: true })
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
const have = (name) => existsSync(join(from, name))

const make = (source, name, width) => {
  const size = `scale=${width}:-2:flags=lanczos`
  ffmpeg('-i', join(from, source), '-vf', `${size},format=yuv444p10le`, '-frames:v', '1', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '24', '-cpu-used', '6', join(shots, `${name}-${width}.avif`))
  ffmpeg('-i', join(from, source), '-vf', size, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '86', '-compression_level', '6', join(shots, `${name}-${width}.webp`))
}
for (const name of ['company', 'workspace', 'private', 'founder', 'docs']) if (have(`large-${name}.png`)) for (const w of [1200, 2400]) make(`large-${name}.png`, name, w)

for (const name of ['company', 'workspace', 'private', 'founder', 'docs']) if (have(`large-${name}-phone.png`)) for (const w of [480, 960]) make(`large-${name}-phone.png`, `${name}-phone`, w)

const places = { store: 'app', company: 'app/company', product: 'app/company/product', workspace: 'app/workspace', private: 'app/private', founder: 'app/founder' }
for (const [name, dir] of Object.entries(places)) if (have(`share-${name}.png`)) ffmpeg('-i', join(from, `share-${name}.png`), '-frames:v', '1', '-q:v', '3', join(root, dir, 'opengraph-image.jpg'))
for (const [name, dir] of Object.entries({ starlight: 'app', caldane: 'app/company' })) if (have(`icon-${name}-180.png`)) copyFileSync(join(from, `icon-${name}-180.png`), join(root, dir, 'apple-icon.png'))
for (const size of [192, 512]) if (have(`icon-starlight-${size}.png`)) copyFileSync(join(from, `icon-starlight-${size}.png`), join(root, `public/orbital/brand/icon-${size}.png`))
