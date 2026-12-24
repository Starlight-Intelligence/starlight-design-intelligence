// Turns rendered frames into films a page can carry.
// A loop becomes a video. A film that scrolling moves becomes one file: a short header, then its frames,
// so the first frames can be shown while the last ones are still on their way.
// usage: node scripts/pack_films.mjs <folder with frames and receipts> <out folder>
import { execFile, execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

/**
 * `every` is how many rendered frames make a second. A slow light needs few, and the gaps are blended.
 * `grain` keeps the fine grain of the render as a recipe the browser follows. Without it, compression
 * smooths large plain walls into visible steps.
 */
const LOOPS = { orbit: { every: 24, how: ['-crf', '32'] }, sun: { every: 8, how: ['-crf', '27', '-svtav1-params', 'film-grain=4:film-grain-denoise=0'] } }
const SCRUBBED = {
  through: ['image/webp', 'webp', ['-c:v', 'libwebp', '-quality', '74', '-compression_level', '6']],
  day: ['image/avif', 'avif', ['-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '12', '-cpu-used', '4', '-denoise-noise-level', '3', '-pix_fmt', 'yuv420p10le']],
}

const [, , from, out] = process.argv
const run = promisify(execFile)
/** libaom before 3.9 can crash while it measures the grain. The picture is then saved without it. */
const save = async (input, how, file) => {
  const go = (args) => run('ffmpeg', ['-v', 'error', '-y', ...input, ...args, '-frames:v', '1', file])
  const at = how.indexOf('-denoise-noise-level')
  try { await go(how) } catch (error) {
    if (at < 0) throw error
    console.warn(`${file}: no grain, this ffmpeg cannot measure it`)
    await go(how.toSpliced(at, 2))
  }
}
const work = join(out, '.frames')
mkdirSync(work, { recursive: true })

const films = Map.groupBy(readdirSync(from).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(from, f), 'utf8'))), (r) => r.film)
for (const [name, parts] of films) {
  const { width, height, count, samples, renderer, lightAngle } = parts[0]
  const frames = parts.flatMap((p) => p.frames).sort()
  if (frames.length !== count) throw new Error(`${name} has ${frames.length} of its ${count} frames`)
  const made = []
  const loop = LOOPS[name]
  if (loop) {
    // Laid over black, because the page adds this light to whatever is behind it.
    const smooth = loop.every < 24 ? `,minterpolate=fps=24:mi_mode=blend,trim=duration=${count / loop.every}` : ''
    const graph = `color=black:s=${width}x${height}:r=${loop.every}[g];[g][0:v]overlay=shortest=1:format=gbrp${smooth},setpts=PTS-STARTPTS`
    const input = ['-stream_loop', loop.every < 24 ? '1' : '0', '-framerate', String(loop.every), '-i', join(from, `${name}-%04d.png`)]
    const film = (file, ...how) => { execFileSync('ffmpeg', ['-v', 'error', '-y', ...input, '-filter_complex', graph, '-an', ...how, join(out, file)], { stdio: 'inherit' }); made.push(file) }
    film(`${name}.webm`, '-c:v', 'libsvtav1', '-preset', '4', '-g', '240', '-pix_fmt', 'yuv420p10le', ...loop.how)
    film(`${name}.mp4`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart')
  } else {
    const [type, ext, how] = SCRUBBED[name.replace('-tall', '')]
    const queue = [...frames]
    await Promise.all(Array.from({ length: Number(process.env.JOBS) || availableParallelism() }, async () => {
      for (let f; (f = queue.shift());) await save(['-i', join(from, `${name}-${f}.png`)], how, join(work, `${name}-${f}.${ext}`))
    }))
    const bytes = frames.map((f) => readFileSync(join(work, `${name}-${f}.${ext}`)))
    const rims = Object.assign({}, ...parts.map((p) => p.edge))
    // Rims are kept in thousandths of the picture: x, y, x, y and so on.
    const edge = Object.keys(rims).length ? frames.map((f) => rims[f].flat().map((v) => Math.round(v * 1000))) : undefined
    const head = Buffer.from(JSON.stringify({ width, height, type, sizes: bytes.map((b) => b.length), edge }))
    const size = Buffer.alloc(4)
    size.writeUInt32LE(head.length)
    writeFileSync(join(out, `${name}.film`), Buffer.concat([size, head, ...bytes]))
    made.push(`${name}.film`)
  }
  // The first frame is what people see before, or instead of, the film.
  const first = join(from, `${name}-${frames[0]}.png`)
  for (const [ext, how] of [['webp', ['-c:v', 'libwebp', '-quality', '86', '-compression_level', '6']], ['avif', ['-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '14', '-cpu-used', '4', '-denoise-noise-level', '3', '-pix_fmt', 'yuv420p10le']]]) {
    await save(['-i', first, '-filter_complex', `color=black:s=${width}x${height}[g];[g][0:v]overlay=format=gbrp:shortest=1`], how, join(out, `${name}-first.${ext}`))
    made.push(`${name}-first.${ext}`)
  }
  const seconds = Math.round(parts.reduce((s, p) => s + p.seconds, 0))
  const [film, tall] = name.split('-')
  writeFileSync(join(out, `${name}.vis.provenance.json`), `${JSON.stringify({
    asset: name,
    provider: 'Blender',
    model: renderer,
    prompt: null,
    generativeModel: null,
    scene: `packages/orbital/art/films.py --film ${film} --frame ${tall ?? 'wide'}`,
    render: { width, height, frames: count, samples, lightAngle, seconds },
    files: Object.fromEntries(made.map((f) => [f, statSync(join(out, f)).size])),
    derivation: 'Frames compressed and joined by packages/orbital/scripts/pack_films.mjs',
    agent: { coding_agent: 'Claude Code' },
    rights_status: 'generated-owned',
  }, null, 2)}\n`)
  console.log(name, made.map((f) => `${f} ${Math.round(statSync(join(out, f)).size / 1024)} kB`).join(', '))
}
rmSync(work, { recursive: true })
