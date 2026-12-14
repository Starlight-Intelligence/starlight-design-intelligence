'use client';

import * as React from 'react';
import { cn } from 'cn';
import { materialClasses } from '../primitives/material.ts';

export interface AtmosphereOption {
  id: string;
  label: string;
  detail?: string;
}

export interface BrandAtmosphereRailProps {
  label: string;
  options: readonly AtmosphereOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

export function BrandAtmosphereRail({
  label,
  options,
  value,
  onChange,
  className,
}: BrandAtmosphereRailProps) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-primary/90 p-2',
        className
      )}
    >
      <span className="px-2 font-mono text-xs text-on-surface/65">{label}</span>
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            title={opt.detail}
            onClick={() => onChange(opt.id)}
            className={cn(
              'min-h-11 rounded-full px-3.5 py-1.5 text-label-sm font-medium md:min-h-9',
              active ? materialClasses('paper', true) : materialClasses('ink', true)
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
