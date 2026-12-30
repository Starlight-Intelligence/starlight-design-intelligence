const TONES: Record<string, [string, string, string]> = {
  brass: ['#ffe9b3', '#c8964a', '#5e3b12'],
  smoke: ['#aab6cd', '#56637f', '#1d2539'],
  pearl: ['#ffffff', '#d6dce8', '#8d99b2'],
}

/** Drawn in code, so it recolours with the finish. Replace it with your own product photos. */
export function LampPicture({ finish }: { finish: string }) {
  const [light, mid, dark] = TONES[finish] ?? TONES.pearl!
  return (
    <svg className="lamp" viewBox="0 0 440 480" role="img" aria-label={`Table lamp in ${finish}`}>
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={dark} /><stop offset=".2" stopColor={mid} /><stop offset=".36" stopColor={light} /><stop offset=".6" stopColor={mid} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffdf9e" stopOpacity=".75" /><stop offset=".55" stopColor="#ffcf7d" stopOpacity=".2" /><stop offset="1" stopColor="#ffcf7d" stopOpacity="0" /></radialGradient>
        <radialGradient id="bulb"><stop offset="0" stopColor="#fffdf5" /><stop offset=".6" stopColor="#ffeec4" /><stop offset="1" stopColor="#f7ca78" /></radialGradient>
        <radialGradient id="pool"><stop offset="0" stopColor="#ffe7b5" stopOpacity=".85" /><stop offset="1" stopColor="#ffe7b5" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="220" cy="268" rx="220" ry="196" fill="url(#glow)" />
      <ellipse cx="220" cy="440" rx="200" ry="26" fill="url(#pool)" />
      <ellipse cx="220" cy="446" rx="118" ry="11" fill="#000" opacity=".35" />
      <rect x="213" y="226" width="14" height="196" fill="url(#shade)" />
      <path d="M112 436c0-13 48-22 108-22s108 9 108 22v5c0 7-48 11-108 11s-108-4-108-11z" fill="url(#shade)" />
      <ellipse cx="220" cy="435" rx="108" ry="20" fill="url(#shade)" />
      <ellipse cx="220" cy="430" rx="92" ry="14" fill="#fff" opacity=".22" />
      <ellipse cx="220" cy="232" rx="162" ry="20" fill={dark} />
      <ellipse cx="220" cy="233" rx="152" ry="16" fill="url(#bulb)" />
      <path d="M58 232C58 128 128 62 220 62s162 66 162 170c0-11-72-20-162-20s-162 9-162 20z" fill="url(#shade)" />
      <path d="M58 232C58 128 128 62 220 62s162 66 162 170c0-11-72-20-162-20s-162 9-162 20z" fill="url(#fall)" />
      <path d="M212 62c0-8 3-13 8-13s8 5 8 13z" fill="url(#shade)" />
    </svg>
  )
}
