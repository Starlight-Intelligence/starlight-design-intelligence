import { useEffect, useState } from 'react';
import { addPropertyControls, ControlType } from 'framer';

export interface SourceTraceBarProps {
  sourceLabel: string;
  shaPreview: string;
  payloadBudget: string;
  accentColor: string;
}

export function SourceTraceBar({
  sourceLabel = 'Starlight DAM v1',
  shaPreview = 'verified sha256',
  payloadBudget = '<= 350 KB WebP',
  accentColor = '#9dd4ff',
}: SourceTraceBarProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <aside
      aria-label="Source provenance trace"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '12px 16px',
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.12)',
        background: 'rgba(13, 17, 25, 0.85)',
        color: '#f6f7f9',
        fontFamily: 'monospace',
        fontSize: 12,
        transition: reducedMotion ? 'none' : 'border-color 180ms ease',
      }}
    >
      <span style={{ color: accentColor }}>{sourceLabel}</span>
      <span style={{ color: '#a8b2c2' }}>{shaPreview}</span>
      <span style={{ color: '#7ce6b3' }}>{payloadBudget}</span>
    </aside>
  );
}

addPropertyControls(SourceTraceBar, {
  sourceLabel: { type: ControlType.String, title: 'Source Label', defaultValue: 'Starlight DAM v1' },
  shaPreview: { type: ControlType.String, title: 'SHA Label', defaultValue: 'verified sha256' },
  payloadBudget: { type: ControlType.String, title: 'Budget', defaultValue: '<= 350 KB WebP' },
  accentColor: { type: ControlType.Color, title: 'Accent', defaultValue: '#9dd4ff' },
});
