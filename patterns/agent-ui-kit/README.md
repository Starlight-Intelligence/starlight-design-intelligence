# Agent UI kit

Lead author: Claude Code (`claude-fable-5-2`), 2 January 2027, revision 2. Review state: revision 1 (`2cc1b98`) was blocked by an independent Codex review on approval gating, single use, the cancelled run ending and catalog order; revision 2 answers those four points and waits for re-verification. Sources are linked where each claim is made; live measurements carry their date.

This folder is the cross-brand design specification for every surface where a visitor watches an agent work, approves what it does, connects their tools, teaches it, or sends their own agent to read the site. It covers five brands (`sis`, `frankx`, `agentic-income`, `arcanea`, `gencreator`) with one component grammar and five skins.

It is a specification. It ships no runtime code, installs no package and changes no site. The runtime counterpart is the web agent kit adapter in `starlight-kernel` (`adapters/web-agent-kit/`), owned by a separate lane. Where the two disagree on a wire field, the adapter's schema wins and this folder is corrected.

## What a visitor gets

A person opens a workbench, sees a real run stream in, reads exactly which tool is about to act on which arguments, says yes or no, and leaves with a receipt they can check. Their own agent can find the same product through one discovery file and connect in one command.

## The five layers and the one grammar

Each layer speaks its own protocol. The kit gives every protocol event one component, so a run looks the same on a Starlight operator page and inside Arcanea Studio, with different tokens.

| Layer | Protocol or product | What it carries | Kit component |
| --- | --- | --- | --- |
| Stream | [AG-UI 1.0](https://docs.ag-ui.com/spec/1.0/events) over server-sent events | 31 event types in eight families: runs and steps, text, tool calls, state, reasoning, activity, subagents, passthrough | `RunFrame`, `Transcript`, `ToolCallCard`, `EventInspector` |
| Client adapter (optional) | [CopilotKit](https://github.com/CopilotKit/CopilotKit) `@copilotkit/react-core/v2` | Provider, `useAgent`, `useFrontendTool`, `useHumanInTheLoop` | Wraps the same components; adds none |
| Tools | [Composio sessions](https://docs.composio.dev/docs/sessions-vs-direct-execution) (the Tool Router) | Meta tools `COMPOSIO_SEARCH_TOOLS`, `COMPOSIO_MANAGE_CONNECTIONS`, `COMPOSIO_MULTI_EXECUTE_TOOL`, `COMPOSIO_REMOTE_WORKBENCH` | `IntegrationCard`, `ApprovalGate` |
| Learning | [Letta Learning SDK](https://github.com/letta-ai/learning-sdk) (`agentic-learning`, Apache 2.0) plus a Starlight skill-candidate step | Conversation memory; trajectory feedback; a proposed `SKILL.md` | `FeedbackControl`, `LearningDrawer` |
| Discovery | [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [Server Cards (SEP-2127)](https://modelcontextprotocol.io/seps/2127-mcp-server-cards), `llms.txt`, JSON-LD | Where an agent connects, which versions it may speak, what the product is | `ConnectPanel` plus the static files in the AX spec |
| Edge and data | Cloudflare Workers, Supabase | The streaming endpoint, the MCP endpoint, persisted receipts, approvals and candidates | `ReceiptDrawer`, `ProvenanceStamp` |

### Run loop

```text
visitor prompt
  -> Worker opens an AG-UI stream            RUN_STARTED
  -> CUSTOM starlight.model                  ModeBadge + model chip resolve
  -> TEXT_MESSAGE_START/CONTENT/END          Transcript streams
  -> TOOL_CALL_START/ARGS/END                ToolCallCard fills with arguments
       -> toolkit has no connection          IntegrationCard (Composio connect link)
       -> action is consequential            ApprovalGate (run pauses, fails closed)
  -> TOOL_CALL_RESULT                        ToolCallCard settles
  -> CUSTOM starlight.effect                 EffectNotice: what changed outside the run
  -> CUSTOM starlight.provenance             ProvenanceStamp on sourced claims
  -> CUSTOM starlight.receipt                ReceiptDrawer becomes available
  -> RUN_FINISHED | RUN_ERROR                RunFrame settles, focus returns to composer
  -> feedback on the trajectory              FeedbackControl -> LearningDrawer
```

### Component grammar

Thirteen components. A brand may restyle any of them through tokens. A brand may not rename a state, drop a state, or change which event drives it.

| Component | Driven by | States | Spec |
| --- | --- | --- | --- |
| `RunFrame` | `RUN_STARTED`, `RUN_FINISHED` and its outcome, `RUN_ERROR`, stream close | idle, connecting, streaming, paused, finished, failed, cancelled, cut off | [workbench](agui-workbench-spec.md#2-run-states) |
| `ModeBadge` | `CUSTOM starlight.model` | sample, live, byok, unconfirmed | [workbench](agui-workbench-spec.md#3-mode-badges) |
| `Transcript` | `TEXT_MESSAGE_*` | streaming, complete, incomplete | [workbench](agui-workbench-spec.md#4-event-to-component-map) |
| `ToolCallCard` | `TOOL_CALL_*` | proposed, awaiting connection, awaiting approval, running, succeeded, failed, rejected | [workbench](agui-workbench-spec.md#4-event-to-component-map) |
| `EffectNotice` | `CUSTOM starlight.effect` | none, staged, applied, reverted | [workbench](agui-workbench-spec.md#5-custom-events) |
| `ProvenanceStamp` | `CUSTOM starlight.provenance` | fresh, stale, unknown | [workbench](agui-workbench-spec.md#5-custom-events) |
| `ReceiptDrawer` | `CUSTOM starlight.receipt` | unavailable, sample, preview, persisted, failed to persist | [workbench](agui-workbench-spec.md#6-receipt-drawer) |
| `EventInspector` | every event | collapsed, open | [workbench](agui-workbench-spec.md#4-event-to-component-map) |
| `IntegrationCard` | Composio connection status | discovered, needs connection, connecting, connected, stale, failed | [Composio and HITL](composio-hitl-and-learning-spec.md#1-integration-cards) |
| `ApprovalGate` | tool call in a gated risk class | pending, approved, consumed, rejected, expired, voided, staged | [Composio and HITL](composio-hitl-and-learning-spec.md#2-approval-gates) |
| `FeedbackControl` | finished or failed run | empty, drafting, sent, persisted, failed | [learning](composio-hitl-and-learning-spec.md#3-trajectory-feedback) |
| `LearningDrawer` | skill candidate | preview, saved as candidate, rejected, superseded, blocked by redaction | [learning](composio-hitl-and-learning-spec.md#4-skill-candidate-diff-drawer) |
| `ConnectPanel` | static, from the server card | ready, copied, endpoint unreachable | [AX](mcp-quick-connect-and-ax-spec.md#3-quick-connect) |

`ProvenanceStamp` already exists as code in `@starlight/materials` (`packages/materials/src/provenance`); the kit reuses it and its fresh, stale and unknown arithmetic unchanged.

## Four rules that hold on every brand

1. **The badge comes from the stream.** `ModeBadge` reads the mode the server reports in `starlight.model`. A page setting cannot label a fixture replay as a live run. No report means the badge reads "Mode unconfirmed".
2. **Approval binds to bytes, once.** An approval covers one underlying action and the SHA-256 of its canonical arguments. A Composio meta tool call is opened and every action inside it is gated on its own; the envelope is never approved. The server claims the approval atomically before dispatch, so it runs at most one action, and a duplicate or replay runs nothing. If the arguments change, the approval is void and the gate reopens. Money, destructive and external-send actions always gate, and every failure path ends in "not executed".
3. **Preview and persisted never share a label.** Anything held only in the browser says "Preview, not saved". Anything stored shows its id and timestamp. This applies to receipts, feedback and skill candidates.
4. **Secrets never render.** Keys, tokens, authorization headers, connect links after use and arguments marked secret are redacted before they reach the client and again before they paint.

## What this kit is built on, and what it leaves out

- CopilotKit is an optional adapter. The 13 November 2026 assessment in this repo ([`docs/foundry/COPILOTKIT-ASSESSMENT-2026-11-13.md`](../../docs/foundry/COPILOTKIT-ASSESSMENT-2026-11-13.md)) pinned React core 1.87.1, found that `selfManagedAgents` is an Enterprise Intelligence feature, and recorded that a `useHumanInTheLoop` response is not a durable server authorization. The kit therefore treats the UI approval as a request and the server record as the authorization.
- Chat and agent primitives may come from [assistant-ui](https://github.com/assistant-ui/assistant-ui) (MIT) or [AI Elements](https://github.com/vercel/ai-elements) (Apache 2.0), base components from shadcn/ui, Base UI or Radix (MIT), motion from [Motion](https://github.com/motiondivision/motion) (MIT). Keep each notice.
- React Bits and Animate UI carry the Commons Clause. They may appear on our own sites. They may never appear inside a kit, template or bundle that is sold, and this kit is written so that no component depends on them.
- The Server Card is an MCP extension (SEP-2127, status Final, Extensions Track), separate from the core 2026-07-28 revision. "Quick connect" is our name for the copy-a-command panel; it is a page pattern, and MCP defines no feature by that name.
- The Learning SDK's public README documents conversation memory across sessions. Turning a trajectory into a proposed `SKILL.md` is a Starlight step on top of it. Which service emits the candidate is `[OPEN]` until the kernel adapter lands.

## Files

| File | Use it when |
| --- | --- |
| [`agui-workbench-spec.md`](agui-workbench-spec.md) | You build or review a streaming run surface |
| [`composio-hitl-and-learning-spec.md`](composio-hitl-and-learning-spec.md) | A run connects a tool, needs a yes or no, or proposes a skill |
| [`mcp-quick-connect-and-ax-spec.md`](mcp-quick-connect-and-ax-spec.md) | You publish discovery files, a connect page, or structured data |
| [`brand-mapping.json`](brand-mapping.json) | You need the tokens, register, surface notes and forbidden patterns for one brand, or the live remediation list |

## How a brand adopts it

1. Read the brand's row in `brand-mapping.json` and its pack under `brand-packs/<brand>/`. The pack wins any conflict with this folder.
2. Pick the surface mode first (for Starlight: Horizon, Operator, Academy or Cultural; for FrankX: see `SURFACE_MODES.md`). A workbench is Operator or product chrome on every brand.
3. Build the states in the workbench spec against a recorded AG-UI fixture before any live model call. Label that fixture "Deterministic sample preview" on screen.
4. Pass the acceptance list at the end of each spec at 1440 and 375 wide, with `prefers-reduced-motion` on and with a keyboard only.
5. Publish the discovery files from the AX spec and re-run its probe commands against the deployed origin.

## Limits of this revision

- No component in this folder has been rendered. Sizes, timings and contrast targets are specified from the brand packs and WCAG 2.2; they are untested on a screen.
- The `starlight.*` custom event payloads list the fields the interface needs. Their wire names must be reconciled with the kernel adapter before implementation.
- Live measurements were taken on 2 January 2027 with `curl` from one machine. They describe that moment.
- Arcanea application tokens are unresolved in its own pack (three background values disagree). The mapping records that gap; it does not settle it.
- No buyer, customer or member has used a surface built from this kit.
