'use client';

import * as React from 'react';
import { createLiquidField } from '../lib/liquid/core/field.js';

export interface LiquidHeroCanvasProps {
  tints?: [string, string, string];
  intensity?: number;
  blobCount?: number;
  className?: string;
}

export function LiquidHeroCanvas({
  tints = ['#1b3b70', '#a7b3c4', '#c8b993'],
  intensity = 0.62,
  blobCount = 7,
  className = '',
}: LiquidHeroCanvasProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const tintKey = tints.join(',');

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const handle = createLiquidField(el, {
      tints: tintKey.split(','),
      intensity,
      blobCount,
      pointer: true,
      scrollResponse: true,
      grain: 0.016,
    });

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          handle.resume?.();
        } else {
          handle.pause?.();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      handle.destroy?.();
    };
  }, [tintKey, intensity, blobCount]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      className={`liquid-field pointer-events-none z-0 overflow-hidden ${className}`}
    />
  );
}
