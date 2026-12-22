const TONES: Record<string, [string, string]> = { brass: ['#f4d592', '#9a6a26'], smoke: ['#93a1bd', '#333e58'], pearl: ['#ffffff', '#b4bfd4'] }

export function LampPicture({ finish }: { finish: string }) {
  const [light, dark] = TONES[finish] ?? ['#ffffff', '#b4bfd4']
  return (
    <svg className="lamp" viewBox="0 0 440 470" role="img" aria-label={`Table lamp in ${finish}`}>
      <defs>
        <linearGradient id="tone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffdf9e" stopOpacity=".8" /><stop offset="1" stopColor="#ffdf9e" stopOpacity="0" /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9bd" stopOpacity=".55" /><stop offset="1" stopColor="#ffe9bd" stopOpacity="0" /></linearGradient>
      </defs>
      <ellipse cx="220" cy="250" rx="218" ry="170" fill="url(#glow)" />
      <path d="M78 226h284l58 204H20z" fill="url(#beam)" />
      <ellipse cx="220" cy="432" rx="128" ry="13" fill="#000" opacity=".28" />
      <rect x="211" y="214" width="18" height="200" rx="9" fill="url(#tone)" />
      <path d="M128 430c0-17 38-28 92-28s92 11 92 28z" fill="url(#tone)" />
      <path d="M66 228C66 122 132 54 220 54s154 68 154 174z" fill="url(#tone)" />
      <path d="M98 204c5-62 42-108 96-122" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="220" cy="228" rx="154" ry="17" fill="#fff3d2" />
      <path d="M229 414c60 0 90 26 180 18" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
