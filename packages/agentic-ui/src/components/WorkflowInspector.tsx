import type { FC } from 'react';

export interface WorkflowStageView {
  id: string;
  label: string;
  status: 'done' | 'active' | 'pending' | 'blocked';
  detail?: string;
}

export interface QuarantinedSkillView {
  skillId: string;
  status: string;
  securityVerdict: 'PASS' | 'FAIL';
  autoPromoted: boolean;
  verificationValid: boolean;
}

export interface WorkflowInspectorProps {
  workflowName: string;
  stages: WorkflowStageView[];
  skillCandidates?: QuarantinedSkillView[];
}

export const WorkflowInspector: FC<WorkflowInspectorProps> = ({
  workflowName,
  stages,
  skillCandidates = [],
}) => {
  return (
    <section className="sl-aui-card" aria-label="Workflow and evolution inspector">
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">Execution DAG &amp; skill governance</p>
          <h3 className="sl-aui-title">{workflowName}</h3>
        </div>
        <span className="sl-aui-badge" data-tone="signal">{stages.length} stages</span>
      </header>

      <ol className="sl-aui-stages">
        {stages.map((st, idx) => (
          <li key={st.id} data-state={st.status}>
            <span className="sl-aui-mono">{String(idx + 1).padStart(2, '0')}</span>
            <div>
              <strong>{st.label}</strong>
              {st.detail ? <p className="sl-aui-sub">{st.detail}</p> : null}
            </div>
            <span className="sl-aui-badge" data-tone={st.status === 'done' ? 'signal' : st.status === 'blocked' ? 'error' : 'accent'}>
              {st.status}
            </span>
          </li>
        ))}
      </ol>

      <div className="sl-aui-subpanel">
        <h4 className="sl-aui-kicker">Quarantined skill opportunities (human gate required)</h4>
        {skillCandidates.length === 0 ? (
          <p className="sl-aui-empty">Unavailable: no candidate skills extracted yet.</p>
        ) : (
          <ul className="sl-aui-list">
            {skillCandidates.map((c) => (
              <li key={c.skillId} className="sl-aui-list-row">
                <span className="sl-aui-mono">{c.skillId}</span>
                <span className="sl-aui-mono">
                  sec {c.securityVerdict} · signed {c.verificationValid ? 'yes' : 'no'} · {c.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
