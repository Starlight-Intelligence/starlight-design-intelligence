import type { FC } from 'react';

export interface ProviderQuotaItem {
  provider: string;
  requests: number;
  failures: number;
  neurons: number;
  costUsd: number;
  circuit: 'closed' | 'half-open' | 'open';
}

export interface QuotaCostDashboardProps {
  day: string | null;
  spentUsd: number | null;
  dailyUsdCap: number;
  neuronsUsed: number | null;
  freeNeuronCap: number;
  reserveFloorRatio: number;
  freeOnlyCompliant: boolean;
  providers: ProviderQuotaItem[];
}

export const QuotaCostDashboard: FC<QuotaCostDashboardProps> = ({
  day,
  spentUsd,
  dailyUsdCap,
  neuronsUsed,
  freeNeuronCap,
  reserveFloorRatio,
  freeOnlyCompliant,
  providers,
}) => {
  const neuronPct =
    neuronsUsed !== null && freeNeuronCap > 0 ? Math.min(100, (neuronsUsed / freeNeuronCap) * 100) : 0;
  const spendPct =
    spentUsd !== null && dailyUsdCap > 0 ? Math.min(100, (spentUsd / dailyUsdCap) * 100) : 0;

  return (
    <section className="sl-aui-card" aria-label="Quota and treasury guard">
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">TokenPass + Router Ledger · {day || 'No active day'}</p>
          <h3 className="sl-aui-title">Atomic budget &amp; reserve floor</h3>
        </div>
        <span className="sl-aui-badge" data-tone={freeOnlyCompliant ? 'signal' : 'accent'}>
          {freeOnlyCompliant ? 'Free-only ($0.00)' : 'Metered active'}
        </span>
      </header>

      <div className="sl-aui-meters">
        <div>
          <div className="sl-aui-meter-row">
            <span>Free Workers AI neurons</span>
            <span className="sl-aui-mono">
              {neuronsUsed === null ? 'Unavailable' : `${neuronsUsed.toFixed(1)} / ${freeNeuronCap}`}
            </span>
          </div>
          <div className="sl-aui-bar" aria-hidden="true">
            <span style={{ width: `${neuronPct}%` }} />
          </div>
        </div>
        <div>
          <div className="sl-aui-meter-row">
            <span>Paid USD burn (floor {Math.round(reserveFloorRatio * 100)}%)</span>
            <span className="sl-aui-mono">
              {spentUsd === null ? 'Unavailable' : `$${spentUsd.toFixed(4)} / $${dailyUsdCap.toFixed(2)}`}
            </span>
          </div>
          <div className="sl-aui-bar" aria-hidden="true">
            <span style={{ width: `${spendPct}%` }} />
          </div>
        </div>
      </div>

      {providers.length === 0 ? (
        <p className="sl-aui-empty">No provider usage events recorded for this day.</p>
      ) : (
        <ul className="sl-aui-list">
          {providers.map((p) => (
            <li key={p.provider} className="sl-aui-list-row">
              <span className="sl-aui-mono">{p.provider}</span>
              <span className="sl-aui-mono">
                {p.requests} req · {p.neurons.toFixed(1)}n · circuit {p.circuit}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
