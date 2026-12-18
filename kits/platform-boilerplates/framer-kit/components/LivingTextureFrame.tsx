import { useEffect, useState } from 'react';
import { addPropertyControls, ControlType } from 'framer';

export interface LivingTextureFrameProps {
  title: string;
  imageUrl: string;
  grainOpacity: number;
  caption: string;
  conceptOnly: boolean;
}

export function LivingTextureFrame({
  title = 'Dragonsteel Forged Surface',
  imageUrl = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev/assets/web/dragonsteel.webp',
  grainOpacity = 0.05,
  caption = '2K PBR + 286 KB WebP',
  conceptOnly = false,
}: LivingTextureFrameProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <figure
      style={{
        position: 'relative',
        margin: 0,
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.14)',
        background: '#0b0914',
      }}
    >
      <img
        src={imageUrl}
        alt={title}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          transition: reducedMotion ? 'none' : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: grainOpacity,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.4) 0.5px, transparent 0.5px)',
          backgroundSize: '3px 3px',
        }}
      />
      <figcaption
        style={{
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          borderRadius: 10,
          background: 'rgba(10, 12, 18, 0.72)',
          backdropFilter: 'blur(14px)',
          color: '#f6f7f9',
          fontFamily: 'monospace',
          fontSize: 11,
        }}
      >
        <span>{title}</span>
        <span>{conceptOnly ? `Concept-only | ${caption}` : caption}</span>
      </figcaption>
    </figure>
  );
}

addPropertyControls(LivingTextureFrame, {
  title: { type: ControlType.String, title: 'Title', defaultValue: 'Dragonsteel Forged Surface' },
  imageUrl: {
    type: ControlType.String,
    title: 'WebP Asset URL',
    defaultValue: 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev/assets/web/dragonsteel.webp',
  },
  grainOpacity: { type: ControlType.Number, title: 'Grain Opacity', min: 0, max: 0.2, step: 0.01, defaultValue: 0.05 },
  caption: { type: ControlType.String, title: 'Caption', defaultValue: '2K PBR + 286 KB WebP' },
  conceptOnly: { type: ControlType.Boolean, title: 'Concept Only Badge', defaultValue: false },
});
