import type { FC } from 'react';

export interface ApprovalGateProps {
  gateId: string;
  actionTitle: string;
  reason: string;
  policyMode: string;
  estimatedCostUsd: number | null;
  permissionDelta?: string[];
  onApprove?: (gateId: string) => void;
  onReject?: (gateId: string) => void;
  disabled?: boolean;
}

export const ApprovalGate: FC<ApprovalGateProps> = ({
  gateId,
  actionTitle,
  reason,
  policyMode,
  estimatedCostUsd,
  permissionDelta = [],
  onApprove,
  onReject,
  disabled = false,
}) => {
  return (
    <section
      className="sl-aui-card sl-aui-gate"
      role="region"
      aria-labelledby={`gate-${gateId}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !disabled && onReject) {
          onReject(gateId);
        }
      }}
    >
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">Human approval gate · {policyMode}</p>
          <h3 id={`gate-${gateId}`} className="sl-aui-title">{actionTitle}</h3>
        </div>
        <span className="sl-aui-badge" data-tone="accent">Fail-closed</span>
      </header>

      <p className="sl-aui-body">{reason}</p>

      <dl className="sl-aui-meta">
        <div>
          <dt>Estimated spend</dt>
          <dd className="sl-aui-mono">
            {estimatedCostUsd === null ? 'Unknown (blocked)' : `$${estimatedCostUsd.toFixed(4)}`}
          </dd>
        </div>
        <div>
          <dt>Permission delta</dt>
          <dd className="sl-aui-mono">
            {permissionDelta.length ? permissionDelta.join(', ') : 'None (read/sandbox only)'}
          </dd>
        </div>
      </dl>

      <div className="sl-aui-actions">
        <button
          type="button"
          className="sl-aui-btn sl-aui-btn-ghost"
          disabled={disabled}
          onClick={() => onReject?.(gateId)}
        >
          Keep blocked
        </button>
        <button
          type="button"
          className="sl-aui-btn sl-aui-btn-primary"
          disabled={disabled}
          onClick={() => onApprove?.(gateId)}
        >
          Approve explicitly
        </button>
      </div>
    </section>
  );
};
