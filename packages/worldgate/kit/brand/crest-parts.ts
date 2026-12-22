/**
 * A crest is built from half shapes. The right half is drawn here, the left half is its mirror
 * in a lighter tone, which is what makes flat shapes read as cut stone.
 */
export const HEARTS = {
  blade: ['M100 26 112 52 107 126 100 134Z', 'M100 132 134 124 138 134 107 145 100 147Z', 'M100 151 106 149 107 168 100 178Z'],
  tower: ['M100 38 109 56 109 74 118 74 118 60 128 60 128 86 121 94 126 164 107 164 107 142 100 130Z'],
  flame: ['M100 28C112 56 140 74 136 114 133 142 114 158 100 164L100 142C113 135 118 120 111 105 108 98 102 92 100 80Z'],
  tree: ['M100 98 105 102 109 146 128 166 100 158Z', 'M100 28 119 56 100 74Z', 'M104 80 140 56 131 88 106 97Z', 'M108 106 150 94 136 122 109 121Z'],
  eye: ['M100 68C126 68 146 84 158 100 146 116 126 132 100 132L100 122C117 122 130 112 137 100 130 88 117 78 100 78Z', 'M100 83 113 100 100 117Z', 'M100 34 106 50 100 62Z', 'M100 138 106 150 100 166Z'],
  key: ['M100 34C119 34 130 47 130 62 130 77 119 86 109 89L109 146 127 146 127 157 109 157 109 166 100 176 100 79C111 79 119 72 119 62 119 52 111 45 100 45Z'],
  crown: ['M100 46 113 88 130 68 128 100 154 80 141 132 100 139Z', 'M100 145 141 138 139 151 100 158Z'],
  star: ['M100 30 110 80 134 66 120 90 170 100 120 110 134 134 110 120 100 170Z'],
} as const

const polar = (a: number, r: number) => [100 + Math.sin(a) * r, 100 - Math.cos(a) * r] as const
const p = (n: number) => Math.round(n * 10) / 10

const rays = Array.from({ length: 9 }, (_, i) => {
  const a = ((i * 20 + 10) * Math.PI) / 180
  const [x1, y1] = polar(a - 0.07, 78)
  const [x2, y2] = polar(a + 0.07, 78)
  const [x3, y3] = polar(a, i % 2 ? 90 : 98)
  return `M${p(x1)} ${p(y1)} ${p(x3)} ${p(y3)} ${p(x2)} ${p(y2)}Z`
})
const laurel = Array.from({ length: 7 }, (_, i) => {
  const a = ((28 + i * 20) * Math.PI) / 180
  const [x1, y1] = polar(a + 0.2, 80)
  const [x2, y2] = polar(a - 0.16, 95)
  const [cx, cy] = polar(a + 0.14, 98)
  const [dx, dy] = polar(a - 0.06, 78)
  return `M${p(x1)} ${p(y1)}Q${p(cx)} ${p(cy)} ${p(x2)} ${p(y2)}Q${p(dx)} ${p(dy)} ${p(x1)} ${p(y1)}Z`
})

export const FRAMES: Record<string, readonly string[]> = {
  ring: ['M105 12A88 88 0 0 1 187.9 95L177.9 95.5A78 78 0 0 0 105 22.2Z', 'M187.9 105A88 88 0 0 1 105 188L105 177.8A78 78 0 0 0 177.9 104.5Z'],
  gate: ['M100 6 111 26C152 31 176 63 176 106L176 192 160 192 160 106C160 73 142 47 111 42L100 58Z'],
  shield: ['M100 8 178 30 174 112C170 150 138 178 100 194L100 181C130 167 157 143 161 110L164 41 100 23Z'],
  wings: ['M142 62 194 30 178 78 148 94Z', 'M147 100 186 84 171 121 145 128Z', 'M143 134 173 127 156 157 136 156Z'],
  rays,
  laurel,
}

export const BASES: Record<string, readonly string[]> = {
  none: [],
  chevron: ['M100 184 128 174 128 181 100 192Z'],
  wave: ['M100 180C112 180 116 172 130 172 124 178 124 188 100 190Z'],
  stars: ['M100 178 103 184 100 191Z', 'M120 175 124 181 120 187 116 181Z'],
}

export type HeartName = keyof typeof HEARTS
export type CrestSpec = { heart: HeartName; frame: string; base: string }
export type Material = 'champagne' | 'ivory' | 'crystal' | 'obsidian' | 'line'

export const MATERIALS: Record<Material, { light: string[]; dark: string[]; edge: string }> = {
  champagne: { light: ['#fbeecb', '#d9bb82'], dark: ['#b48d50', '#7f5f2f'], edge: '#fff3d6' },
  ivory: { light: ['#fffdf8', '#e9e2d4'], dark: ['#cfc6b5', '#a89e8b'], edge: '#ffffff' },
  crystal: { light: ['#f2fbff', '#8fb8ff', '#c9a9ff'], dark: ['#5a7cf0', '#6a45c9', '#1f2f7a'], edge: '#e6f3ff' },
  obsidian: { light: ['#525a74', '#272c3e'], dark: ['#1a1e2c', '#090b12'], edge: '#d8bd8a' },
  line: { light: [], dark: [], edge: 'currentColor' },
}

/** The same name always gives the same crest. */
export function crestFor(name: string): CrestSpec {
  let h = 2166136261
  for (const ch of name.trim().toLowerCase()) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619)
  const pick = <T,>(list: readonly T[], shift: number) => list[((h >>> shift) & 255) % list.length]!
  return { heart: pick(Object.keys(HEARTS) as HeartName[], 3), frame: pick(Object.keys(FRAMES), 11), base: pick(Object.keys(BASES), 19) }
}
