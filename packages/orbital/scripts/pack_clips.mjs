// Turns the frames from e2e/clips.spec.ts into the short films on the page about the kit.
// The end of each one melts into its beginning, so it can play round and round.
// usage: node scripts/pack_clips.mjs <folder with one folder of frames per site> <out>
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const [, , from, to] = process.argv
const FPS = 24, MELT = 14
mkdirSync(to, { recursive: true })
for (const name of readdirSync(from).filter((d) => statSync(join(from, d)).isDirectory())) {
  const count = readdirSync(join(from, name)).filter((f) => f.endsWith('.jpg')).length
  if (count < 60) throw new Error(`${name} has only ${count} frames`)
  const s = (frames) => (frames / FPS).toFixed(4)
  const loop = `[0]split[a][b];[a]trim=start_frame=${MELT},setpts=PTS-STARTPTS[long];[b]trim=end_frame=${MELT},setpts=PTS-STARTPTS[start];[long][start]xfade=transition=fade:duration=${s(MELT)}:offset=${s(count - 2 * MELT)}`
  const input = ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(from, name, '%04d.jpg')]
  const colour = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709']
  // The launch films are for posting: one file each, in the kind every network takes, and with more left in.
  const launch = name.startsWith('launch')
  if (!launch) execFileSync('ffmpeg', [...input, '-filter_complex', `${loop},format=yuv420p10le[v]`, '-map', '[v]', '-c:v', 'libsvtav1', '-preset', '4', '-crf', '36', '-g', '96', ...colour, join(to, `${name}.webm`)], { stdio: 'inherit' })
  execFileSync('ffmpeg', [...input, '-filter_complex', `${loop},format=yuv420p[v]`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', launch ? '17' : '26', '-movflags', '+faststart', ...colour, join(to, `${name}.mp4`)], { stdio: 'inherit' })
  console.log(name, count, 'frames', (launch ? ['mp4'] : ['webm', 'mp4']).map((e) => `${e} ${Math.round(statSync(join(to, `${name}.${e}`)).size / 1024)} kB`).join(', '))
}
