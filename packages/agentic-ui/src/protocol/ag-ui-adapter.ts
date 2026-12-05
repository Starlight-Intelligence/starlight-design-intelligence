export type ProtocolSource = 'ag-ui' | 'a2ui' | 'mcp-apps' | 'vercel-ai-sdk';

export type AllowedA2UiIntent =
  | 'mission-card'
  | 'approval-gate'
  | 'routing-table'
  | 'quota-meter'
  | 'workflow-steps'
  | 'artifact-preview';

export interface AgenticUiEvent {
  id: string;
  source: ProtocolSource;
  kind: 'mission' | 'approval' | 'routing' | 'quota' | 'workflow' | 'artifact' | 'text';
  intent: AllowedA2UiIntent | 'text';
  timestamp: string;
  payload: Record<string, unknown>;
}

const ALLOWLISTED_INTENTS = new Set<AllowedA2UiIntent>([
  'mission-card',
  'approval-gate',
  'routing-table',
  'quota-meter',
  'workflow-steps',
  'artifact-preview',
]);

/**
 * Normalize AG-UI, A2UI, MCP Apps (`ui://`), or Vercel AI SDK data stream chunks
 * into a bounded Starlight UI event. Never evaluates scripts or allows arbitrary HTML tags.
 */
export function normalizeAgenticEvent(raw: Record<string, unknown>): AgenticUiEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const ts = typeof raw.timestamp === 'string' ? raw.timestamp : new Date().toISOString();
  const id = typeof raw.id === 'string' && raw.id ? raw.id : `evt-${Math.random().toString(36).slice(2, 10)}`;

  // AG-UI standard event types
  if (typeof raw.type === 'string') {
    const t = raw.type.toUpperCase();
    if (t === 'RUN_STARTED' || t === 'RUN_FINISHED' || t === 'STATE_SNAPSHOT') {
      return { id, source: 'ag-ui', kind: 'mission', intent: 'mission-card', timestamp: ts, payload: raw };
    }
    if (t === 'INTERRUPT' || t === 'HUMAN_APPROVAL_REQUIRED') {
      return { id, source: 'ag-ui', kind: 'approval', intent: 'approval-gate', timestamp: ts, payload: raw };
    }
    if (t === 'TEXT_MESSAGE_CONTENT') {
      return {
        id,
        source: 'ag-ui',
        kind: 'text',
        intent: 'text',
        timestamp: ts,
        payload: { delta: String(raw.delta ?? '') },
      };
    }
  }

  // A2UI declarative component intents (strict allowlist)
  if (typeof raw.a2uiIntent === 'string') {
    if (!ALLOWLISTED_INTENTS.has(raw.a2uiIntent as AllowedA2UiIntent)) {
      return null;
    }
    const intent = raw.a2uiIntent as AllowedA2UiIntent;
    const kindMap: Record<AllowedA2UiIntent, AgenticUiEvent['kind']> = {
      'mission-card': 'mission',
      'approval-gate': 'approval',
      'routing-table': 'routing',
      'quota-meter': 'quota',
      'workflow-steps': 'workflow',
      'artifact-preview': 'artifact',
    };
    return { id, source: 'a2ui', kind: kindMap[intent], intent, timestamp: ts, payload: (raw.props as Record<string, unknown>) || {} };
  }

  // MCP Apps (`ui://` resource or structured toolResult)
  if (typeof raw.resourceUri === 'string' && raw.resourceUri.startsWith('ui://')) {
    return {
      id,
      source: 'mcp-apps',
      kind: 'artifact',
      intent: 'artifact-preview',
      timestamp: ts,
      payload: { resourceUri: raw.resourceUri, mimeType: raw.mimeType || 'text/plain', content: String(raw.content || '') },
    };
  }

  // Vercel AI SDK data part
  if (typeof raw.dataPartType === 'string') {
    return {
      id,
      source: 'vercel-ai-sdk',
      kind: 'workflow',
      intent: 'workflow-steps',
      timestamp: ts,
      payload: raw,
    };
  }

  return null;
}
