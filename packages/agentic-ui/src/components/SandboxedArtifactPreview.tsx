import type { FC } from 'react';

export interface SandboxedArtifactPreviewProps {
  title: string;
  mimeType: 'text/html' | 'application/json' | 'text/markdown' | 'text/plain';
  content: string;
  digestSha256?: string | null;
}

/**
 * Isolated artifact preview complying with MCP Apps & A2UI safety rules:
 * HTML renders inside `iframe sandbox=""` (no scripts, no same-origin, no popups);
 * never injects unescaped HTML into the parent document DOM.
 */
export const SandboxedArtifactPreview: FC<SandboxedArtifactPreviewProps> = ({
  title,
  mimeType,
  content,
  digestSha256,
}) => {
  return (
    <section className="sl-aui-card" aria-label={`Artifact preview: ${title}`}>
      <header className="sl-aui-head">
        <div>
          <p className="sl-aui-kicker">Isolated artifact · {mimeType}</p>
          <h3 className="sl-aui-title">{title}</h3>
        </div>
        {digestSha256 ? <span className="sl-aui-mono sl-aui-sub">{digestSha256.slice(0, 18)}</span> : null}
      </header>

      {mimeType === 'text/html' ? (
        <div className="sl-aui-sandbox-frame">
          <iframe
            sandbox=""
            title={`Sandboxed preview: ${title}`}
            srcDoc={content}
            referrerPolicy="no-referrer"
            className="sl-aui-iframe"
          />
        </div>
      ) : (
        <pre className="sl-aui-pre"><code>{content}</code></pre>
      )}
    </section>
  );
};
