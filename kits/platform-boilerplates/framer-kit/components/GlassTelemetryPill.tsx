import { useEffect, useState } from 'react';
import { addPropertyControls, ControlType } from 'framer';

export interface GlassTelemetryPillProps {
  metricLabel: string;
  metricValue: string;
  tone: string;
}

export function GlassTelemetryPill({
  metricLabel = 'LCP (p75)',
  metricValue = '1.8s edge',
  tone = '#7ce6b3',
}: GlassTelemetryPillProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 44,
        padding: '0 16px',
        borderRadius: 999,
        background: 'linear-gradient(155deg, rgba(255,255,255,0.11), rgba(255,255,255,0.03))',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.16)',
        color: '#f6f7f9',
        fontFamily: 'monospace',
        fontSize: 12,
        transition: reducedMotion ? 'none' : 'opacity 180ms ease',
      }}
    >
      <span
        aria-hidden="true"
        style={{ width: 8, height: 8, borderRadius: 999, background: tone }}
      />
      <span style={{ color: '#a8b2c2' }}>{metricLabel}</span>
      <strong>{metricValue}</strong>
    </div>
  );
}

addPropertyControls(GlassTelemetryPill, {
  metricLabel: { type: ControlType.String, title: 'Metric Label', defaultValue: 'LCP (p75)' },
  metricValue: { type: ControlType.String, title: 'Metric Value', defaultValue: '1.8s edge' },
  tone: { type: ControlType.Color, title: 'Indicator Color', defaultValue: '#7ce6b3' },
});
