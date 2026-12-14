import * as React from 'react';
import { cn } from 'cn';

export interface ProvenanceRibbonProps {
  assetId: string;
  r2Bucket: string;
  r2Key: string;
  sha256: string;
  rightsStatus: string;
  tier?: string;
  className?: string;
}

export function ProvenanceRibbon({
  assetId,
  r2Bucket,
  r2Key,
  sha256,
  rightsStatus,
  tier = 'Tier B',
  className,
}: ProvenanceRibbonProps) {
  return (
    <aside
      aria-label={`Provenance metadata for ${assetId}`}
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-glass-opaque/80 px-4 py-2.5 font-mono text-xs text-on-surface/80',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-accent-bright">{assetId}</span>
        <span className="text-on-surface/50">{tier}</span>
        <span className="break-all text-signal">{r2Bucket}/{r2Key}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-on-surface/70">sha256: {sha256.slice(0, 12)}...</span>
        <span className="rounded-full border border-hairline px-2 py-0.5 text-[11px] text-on-surface/85">
          {rightsStatus}
        </span>
      </div>
    </aside>
  );
}
