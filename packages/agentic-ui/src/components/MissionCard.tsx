import type { FC } from 'react';

export interface MissionCardProps {
  missionId: string;
  title: string;
  status: 'queued' | 'running' | 'completed' | 'blocked' | 'unavailable';
  policy: string;
  makerModel?: string | null;
  checkerModel?: string | null;
  receiptId?: string | null;
  receiptVerified?: boolean | null;
  summary?: string;
}

export const MissionCard: FC<MissionCardProps> = ({
  missionId,
  title,
  status,
  policy,
  makerModel,
  checkerModel,
  receiptId,
  receiptVerified,
  summary,
}) => {
  const verifiedLabel =
    receiptVerified === true
      ? 'Ed25519 verified'
      : receiptVerified === false
        ? 'Unverified receipt'
        : 'Verification unavailable';

  return (
    <article className="sl-aui-card" data-status={status} aria-labelledby={`mission-${missionId}`}>
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">Mission · {policy}</p>
          <h3 id={`mission-${missionId}`} className="sl-aui-title">{title}</h3>
        </div>
        <span className="sl-aui-badge" data-tone={status === 'completed' ? 'signal' : status === 'blocked' ? 'error' : 'accent'}>
          {status}
        </span>
      </header>

      {summary ? <p className="sl-aui-body">{summary}</p> : null}

      <dl className="sl-aui-meta">
        <div>
          <dt>Maker model</dt>
          <dd className="sl-aui-mono">{makerModel || 'Unavailable'}</dd>
        </div>
        <div>
          <dt>Independent checker</dt>
          <dd className="sl-aui-mono">{checkerModel || 'Unavailable'}</dd>
        </div>
        <div>
          <dt>Receipt status</dt>
          <dd className="sl-aui-mono">
            {receiptId ? `${receiptId.slice(0, 14)} · ${verifiedLabel}` : 'No receipt emitted'}
          </dd>
        </div>
      </dl>
    </article>
  );
};
