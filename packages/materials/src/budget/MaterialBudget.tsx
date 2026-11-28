import type { MaterialBudgetResult } from './material-budget.ts';

/**
 * What a view spends on glass and metal, against what its doctrine allows.
 *
 * Render it in a design review or a lab, not on a public marketing page: it is
 * an instrument for the maker, and it is `role="status"` so a violation is
 * announced when a live control changes it.
 */
export interface MaterialBudgetProps {
  result: MaterialBudgetResult;
  className?: string;
}

function Row({ label, used, max, over }: { label: string; used: number; max: number; over: number }) {
  const width = max === 0 ? 100 : Math.min(100, Math.round((used / max) * 100));
  return (
    <span style={{ display: 'grid', gridTemplateColumns: '3.5rem 1fr 2.5rem', alignItems: 'center', gap: 8 }}>
      <span style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.7 }}>
        {label}
      </span>
      <span style={{ position: 'relative', height: 6, borderRadius: 3, background: 'currentColor', display: 'block' }}>
        <span
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            borderRadius: 3,
            background: 'currentColor',
            opacity: 0.15,
          }}
        />
        <span
          style={{
            position: 'absolute',
            inset: 0,
            width: `${width}%`,
            borderRadius: 3,
            background: 'currentColor',
            opacity: over > 0 ? 0.95 : 0.55,
          }}
        />
      </span>
      <span style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '10px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
        {used}/{max}
      </span>
    </span>
  );
}

export function MaterialBudget({ result, className }: MaterialBudgetProps) {
  return (
    <div
      className={className}
      role="status"
      aria-label={
        result.ok
          ? `Material budget within limits: glass ${result.glass.used} of ${result.glass.max}, metal ${result.metal.used} of ${result.metal.max}`
          : `Material budget exceeded: ${result.violations.join(', ')}`
      }
      data-material-budget={result.ok ? 'ok' : 'over'}
      style={{ display: 'grid', gap: 6, color: 'inherit' }}
    >
      <Row label="Glass" used={result.glass.used} max={result.glass.max} over={result.glass.over} />
      <Row label="Metal" used={result.metal.used} max={result.metal.max} over={result.metal.over} />
    </div>
  );
}
