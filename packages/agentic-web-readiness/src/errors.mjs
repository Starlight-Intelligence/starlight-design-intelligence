/**
 * Error types for the agentic web readiness audit.
 *
 * UsageError       — bad CLI input (exit 2). Never reaches the network.
 * RuntimeAuditError — a check-level resource fetch failed after retries, or an
 *                     internal error escaped a check (exit 3; stderr names the
 *                     failing target and check id).
 * HtmlRenderError  — --html could not produce a report because the renderer
 *                     module is missing or threw (exit 3, stage "html-render").
 */
export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

export class RuntimeAuditError extends Error {
  constructor(checkId, message) {
    super(message);
    this.name = 'RuntimeAuditError';
    this.checkId = checkId;
  }
}

export class HtmlRenderError extends Error {
  constructor(message) {
    super(message);
    this.name = 'HtmlRenderError';
  }
}
