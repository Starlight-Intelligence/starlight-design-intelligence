import { useEffect, useState } from 'react';
import { addPropertyControls, ControlType } from 'framer';

export interface StarlightOpticalHeroProps {
  eyebrow: string;
  headline: string;
  subcopy: string;
  imageUrl: string;
  brand: 'starlight' | 'arcanea' | 'gencreator' | 'agentic-income' | 'blue-life-commons';
  ctaLabel: string;
  ctaHref: string;
}

const ACCENTS: Record<StarlightOpticalHeroProps['brand'], { bg: string; accent: string }> = {
  starlight: { bg: '#080a0f', accent: '#9dd4ff' },
  arcanea: { bg: '#0b0914', accent: '#d7b2ff' },
  gencreator: { bg: '#0d0a08', accent: '#f2be79' },
  'agentic-income': { bg: '#080d0b', accent: '#7ce6b3' },
  'blue-life-commons': { bg: '#061014', accent: '#7ae2e6' },
};

export function StarlightOpticalHero({
  eyebrow = 'Optical Intelligence',
  headline = 'Materials built for frontier interfaces.',
  subcopy = 'Drop-in Framer Code Component backed by Starlight DAM WebP masters and reduced-motion discipline.',
  imageUrl = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev/assets/web/optical-glass.webp',
  brand = 'starlight',
  ctaLabel = 'Explore Material Atlas',
  ctaHref = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev',
}: StarlightOpticalHeroProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const palette = ACCENTS[brand] ?? ACCENTS.starlight;

  return (
    <section
      style={{
        background: palette.bg,
        color: '#f6f7f9',
        padding: '48px 32px',
        borderRadius: 20,
        border: '1px solid rgba(255,255,255,0.12)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 32,
        alignItems: 'center',
      }}
    >
      <div>
        <span
          style={{
            fontFamily: 'monospace',
            fontSize: 12,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: palette.accent,
          }}
        >
          {eyebrow}
        </span>
        <h2
          style={{
            fontFamily: 'Instrument Serif, Georgia, serif',
            fontSize: 'clamp(2.2rem, 4vw, 3.6rem)',
            fontWeight: 400,
            lineHeight: 1.05,
            margin: '12px 0 16px',
          }}
        >
          {headline}
        </h2>
        <p style={{ color: '#a8b2c2', fontSize: 16, lineHeight: 1.55, marginBottom: 24 }}>{subcopy}</p>
        <a
          href={ctaHref}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 44,
            padding: '0 20px',
            borderRadius: 999,
            background: palette.accent,
            color: '#080a0f',
            fontWeight: 600,
            fontSize: 14,
            textDecoration: 'none',
            transition: reducedMotion ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {ctaLabel}
        </a>
      </div>

      <div
        style={{
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.12)',
          aspectRatio: '4 / 3',
        }}
      >
        <img
          src={imageUrl}
          alt={headline}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    </section>
  );
}

addPropertyControls(StarlightOpticalHero, {
  eyebrow: { type: ControlType.String, title: 'Eyebrow', defaultValue: 'Optical Intelligence' },
  headline: { type: ControlType.String, title: 'Headline', defaultValue: 'Materials built for frontier interfaces.' },
  subcopy: {
    type: ControlType.String,
    title: 'Subcopy',
    displayTextArea: true,
    defaultValue: 'Drop-in Framer Code Component backed by Starlight DAM WebP masters and reduced-motion discipline.',
  },
  imageUrl: {
    type: ControlType.String,
    title: 'WebP Asset URL',
    defaultValue: 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev/assets/web/optical-glass.webp',
  },
  brand: {
    type: ControlType.Enum,
    title: 'Brand Universe',
    options: ['starlight', 'arcanea', 'gencreator', 'agentic-income', 'blue-life-commons'],
    defaultValue: 'starlight',
  },
  ctaLabel: { type: ControlType.String, title: 'CTA Label', defaultValue: 'Explore Material Atlas' },
  ctaHref: { type: ControlType.String, title: 'CTA URL', defaultValue: 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev' },
});
