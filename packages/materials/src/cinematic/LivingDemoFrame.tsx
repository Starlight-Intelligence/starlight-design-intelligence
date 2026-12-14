'use client';

import * as React from 'react';
import { cn } from 'cn';
import { materialClasses } from '../primitives/material.ts';

export interface LivingDemoTab {
  id: string;
  label: string;
  badge?: string;
  headline: string;
  summary: string;
  artifactCode: string;
  metrics: readonly { label: string; value: string }[];
  actionSlot?: React.ReactNode;
}

export interface LivingDemoFrameProps {
  title: string;
  subtitle: string;
  tabs: readonly LivingDemoTab[];
  className?: string;
}

export function LivingDemoFrame({ title, subtitle, tabs, className }: LivingDemoFrameProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const safeIndex = Math.min(selectedIndex, Math.max(0, tabs.length - 1));
  const activeTab = tabs[safeIndex];

  const onTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (tabs.length === 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSelectedIndex((idx + 1) % tabs.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedIndex((idx - 1 + tabs.length) % tabs.length);
    }
  };

  if (!activeTab) return null;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-hairline bg-primary text-on-surface',
        className
      )}
    >
      <div className="flex flex-col gap-4 border-b border-hairline px-6 py-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-headline-md font-semibold tracking-headline-md">{title}</h2>
          <p className="mt-1 text-body-sm text-on-surface/70">{subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={title}
          className="flex flex-wrap gap-2"
        >
          {tabs.map((tab, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`living-tab-${tab.id}`}
                aria-selected={active}
                aria-controls={`living-panel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelectedIndex(idx)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={cn(
                  'min-h-11 rounded-full px-4 py-1.5 text-label-sm font-medium md:min-h-9',
                  active ? materialClasses('paper', true) : materialClasses('ink', true)
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`living-panel-${activeTab.id}`}
        aria-labelledby={`living-tab-${activeTab.id}`}
        className="grid gap-6 p-6 lg:grid-cols-[0.95fr_1.05fr]"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            {activeTab.badge && (
              <span className="inline-block rounded-full border border-hairline px-2.5 py-0.5 font-mono text-xs text-signal">
                {activeTab.badge}
              </span>
            )}
            <h3 className="text-headline-md font-semibold">{activeTab.headline}</h3>
            <p className="text-body-sm text-on-surface/80">{activeTab.summary}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {activeTab.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-lg border border-hairline bg-glass-opaque/75 p-3"
              >
                <dt className="font-mono text-xs text-on-surface/65">{m.label}</dt>
                <dd className="mt-1 text-body-md font-semibold text-accent-bright tabular-nums">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>

          {activeTab.actionSlot && <div className="pt-1">{activeTab.actionSlot}</div>}
        </div>

        <div className="overflow-hidden rounded-lg border border-hairline bg-glass-opaque">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-2 font-mono text-xs text-on-surface/65">
            <span>Verifiable artifact specification</span>
            <span>{activeTab.id}</span>
          </div>
          <pre className="max-h-[340px] overflow-auto p-4 font-mono text-xs leading-relaxed text-on-surface/90">
            {activeTab.artifactCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
