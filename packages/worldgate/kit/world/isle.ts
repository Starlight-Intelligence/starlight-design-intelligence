/** Draws a coastline from a number. The same number always gives the same island. */
function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => n.toFixed(1)

export function isle(seed: number, cx: number, cy: number, rx: number, ry: number, scale = 1): string {
  const r = random(seed)
  const n = 18
  const wobble = Array.from({ length: n }, () => 0.78 + r() * 0.42)
  const pts = wobble.map((w, i) => {
    const near = (wobble[(i + n - 1) % n]! + w * 2 + wobble[(i + 1) % n]!) / 4
    const a = (i / n) * Math.PI * 2
    const k = (w * 0.65 + near * 0.35) * scale
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const
  })
  const at = (i: number) => pts[(i + n) % n]!
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return `${d}Z`
}
