import type { FC } from 'react';

export interface RoutingCandidateView {
  id: string;
  provider: string;
  runtimeType: string;
  provenance: 'verified' | 'stale' | 'estimated';
  available: boolean;
  zeroRetention: boolean;
  acceptanceRate: number | null;
  expectedCostUsd: number | null;
  wilsonLow?: number | null;
  wilsonHigh?: number | null;
  note?: string;
}

export interface RoutingInspectorProps {
  activePolicy: string;
  workload: string;
  selectedModelId: string | null;
  candidates: RoutingCandidateView[];
  onPolicyChange?: (nextPolicy: string) => void;
  policies?: string[];
}

export const RoutingInspector: FC<RoutingInspectorProps> = ({
  activePolicy,
  workload,
  selectedModelId,
  candidates,
  onPolicyChange,
  policies = ['free-only', 'local-only', 'economy', 'balanced', 'frontier', 'privacy-sensitive', 'independent-review'],
}) => {
  return (
    <section className="sl-aui-card" aria-label="Model routing inspector">
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">Starlight Router · workload {workload}</p>
          <h3 className="sl-aui-title">Expected cost per accepted task</h3>
        </div>
        {onPolicyChange ? (
          <label className="sl-aui-select-label">
            <span>Policy</span>
            <select
              className="sl-aui-select"
              value={activePolicy}
              onChange={(e) => onPolicyChange(e.target.value)}
            >
              {policies.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
        ) : (
          <span className="sl-aui-badge" data-tone="signal">{activePolicy}</span>
        )}
      </header>

      {candidates.length === 0 ? (
        <p className="sl-aui-empty">Unavailable: no routing telemetry loaded for this policy.</p>
      ) : (
        <div className="sl-aui-table-wrap">
          <table className="sl-aui-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Provenance</th>
                <th>Availability</th>
                <th>Acceptance (95% CI)</th>
                <th>Expected / accepted</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((row) => {
                const isSelected = row.id === selectedModelId;
                return (
                  <tr key={row.id} data-selected={isSelected ? 'true' : 'false'}>
                    <td>
                      <span className="sl-aui-mono">{row.id}</span>
                      <span className="sl-aui-sub">{row.provider} · {row.zeroRetention ? '0d retention' : 'retained'}</span>
                    </td>
                    <td>
                      <span className="sl-aui-badge" data-tone={row.provenance === 'verified' ? 'signal' : row.provenance === 'stale' ? 'error' : 'accent'}>
                        {row.provenance}
                      </span>
                    </td>
                    <td className="sl-aui-mono">{row.available ? 'ready' : 'unavailable'}</td>
                    <td className="sl-aui-mono">
                      {row.acceptanceRate === null
                        ? 'unmeasured'
                        : row.wilsonLow != null && row.wilsonHigh != null
                          ? `${Math.round(row.acceptanceRate * 100)}% (${Math.round(row.wilsonLow * 100)}-${Math.round(row.wilsonHigh * 100)}%)`
                          : `${Math.round(row.acceptanceRate * 100)}%`}
                    </td>
                    <td className="sl-aui-mono">
                      {row.expectedCostUsd === null ? 'unavailable' : `$${row.expectedCostUsd.toFixed(4)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
