# Composio, approval gates and learning

Lead author: Claude Code (`claude-fable-5-2`), 2 January 2027, revision 2. Review state: revision 1 (`2cc1b98`) was blocked by an independent Codex review; this revision answers that block in section 2 and waits for re-verification. Nothing rendered yet. Composio facts come from [its documentation](https://docs.composio.dev/docs/sessions-vs-direct-execution) and its references for [`COMPOSIO_MANAGE_CONNECTIONS`](https://docs.composio.dev/toolkits/meta-tools/manage_connections), [`COMPOSIO_MULTI_EXECUTE_TOOL`](https://docs.composio.dev/toolkits/meta-tools/multi_execute_tool), [`COMPOSIO_REMOTE_WORKBENCH`](https://docs.composio.dev/toolkits/meta-tools/remote_workbench) and [sandbox settings](https://docs.composio.dev/docs/sessions/sandbox-settings); Learning SDK facts from the [letta-ai/learning-sdk README](https://github.com/letta-ai/learning-sdk); all read on 2 January 2027.

This file covers the three moments where a run asks something of the person: connect an account, allow an action, and teach the agent. Each one is a trust decision, so each one shows the exact thing being decided and ends in a state the person can verify.

## 1. Integration cards

### How Composio works here

A Composio session is created per user (`composio.create(user_id)`). The agent receives a small set of meta tools and finds the rest at run time:

| Meta tool | Job |
| --- | --- |
| `COMPOSIO_SEARCH_TOOLS` | Finds tools for a task and reports whether their toolkit has an active connection |
| `COMPOSIO_MANAGE_CONNECTIONS` | Checks a toolkit's connection and returns an authentication link when one is needed |
| `COMPOSIO_MULTI_EXECUTE_TOOL` | Runs up to 50 discovered tools in parallel. Its `tools` array holds one `tool_slug` and one `arguments` object per action. |
| `COMPOSIO_REMOTE_WORKBENCH` | Runs Python in Composio's sandbox, where the helpers `run_composio_tool` and `proxy_execute` act on connected accounts |

The last two are envelopes. Approval policy is never applied to the envelope. The server opens it and gates every underlying action inside it, one by one, before anything is dispatched. [Meta tools are envelopes](#meta-tools-are-envelopes) in section 2 is binding for both, and the sandbox is off unless a deployment meets the conditions there.

Authentication can happen in the conversation through that link, or ahead of time with `session.authorize(toolkit)`, which returns a redirect URL and a `wait_for_connection` call whose default timeout is 60 seconds.

### Lazy by design

An `IntegrationCard` appears only when a tool call in the current run needs a toolkit. The workbench shows no wall of logos and no "connect your apps" step before the first useful result. A card is anchored to the `ToolCallCard` that caused it.

| State | Entered when | Card shows | Primary action |
| --- | --- | --- | --- |
| Discovered | Search returned a toolkit that already has an active connection | Toolkit name, the connected account's label, "Connected" | none |
| Needs connection | The toolkit has no active connection | Toolkit name, what the run wants to do with it in one sentence, the tool names it will call, the full link host | "Connect " plus the toolkit name |
| Connecting | The link was opened | "Waiting for you to finish in the other tab", elapsed seconds, the 60 second limit | "I finished", "Cancel" |
| Connected | The connection went active | Account label and the time it connected | none; the run resumes |
| Stale | A call failed because credentials expired or were revoked | "This connection stopped working" and the provider's reason | "Reconnect" |
| Failed | The wait timed out or the provider refused | What happened and that nothing was sent | "Try again", "Skip this step" |

### Trust rules

- The card states the request in the visitor's terms before the link: which account type, what the run will read or change, and for how long the connection lasts if the provider says.
- The link opens in a new tab with `rel="noopener noreferrer"`. Its host is printed in full beside the button (for example `connect.composio.dev`) so the person can compare it with the address bar. Sign-in is never embedded in a frame.
- The card lists the exact tool names the run intends to call. If the run later calls a tool from the same toolkit that was not listed, that call is drawn with the tag "Not in the original request" and goes through the gate in section 2 whatever its risk class.
- A connected account is shown by its label, such as an email address or workspace name. Tokens, client secrets and refresh tokens are never sent to the browser.
- The connect link is single-purpose. After the connection goes active or the card fails, the link is removed from the DOM, from the event inspector and from the receipt, where its position reads "redacted".
- The card says whose connection it is. Composio binds a connection to a `user_id`; the card names that identity ("Connecting for you, signed in as ..."). A shared or operator-owned connection is labelled as such.
- "Skip this step" is always present. The run then continues without that tool and says in the transcript what it could not do.
- In Sample mode the card is drawn in its Needs connection state with the button disabled and the line "A live run would ask you to connect here".
- Disconnect lives in account settings and is linked from every Connected card.

### Layout

Desktop: the card sits inline in the transcript column at full column width, at most 640, with the toolkit mark 24 by 24, a 16 title, a 14 to 16 description and a 44 high button. Mobile: full content width, button full width, link host on its own line in monospace 13 so it does not truncate.

## 2. Approval gates

### Which actions gate

Every tool carries a risk class. The server assigns it from the tool registry; the model's own description of an action never sets or lowers it.

| Class | Examples | Behaviour |
| --- | --- | --- |
| `read` | Search, fetch, list | Runs without a gate |
| `write-private` | Create a draft, write to the person's own workspace | Gate the first time per run; "Allow for this run" is offered |
| `external-send` | Send an email, post publicly, message another person, call a webhook | Gate every time. No standing allowance. |
| `destructive` | Delete, overwrite, revoke, cancel | Gate every time. No standing allowance. |
| `money` | Charge, refund, payout, price change, purchase, wallet action | The agent stages. A person executes outside the run. The gate offers "Stage for the owner" and "Reject"; it has no control that executes. |
| unknown | A tool with no class | Treated as `destructive` |

The last three classes fail closed: any path that is not an explicit, verified approval ends with the action not executed.

### Meta tools are envelopes

The model reaches app tools through Composio's meta tools, so a `TOOL_CALL_START` named `COMPOSIO_MULTI_EXECUTE_TOOL` says nothing about what will happen. A meta tool call has no risk class of its own and can never be approved as a unit. These rules apply on the server, before dispatch:

1. **Resolve first.** On `TOOL_CALL_END` the server parses the `tools` array into underlying actions. Each action gets an `actionIndex` (its position in the array), its `tool_slug`, its `arguments`, a risk class from the registry and its own `argsHash`. A slug the registry does not know is class unknown and is treated as `destructive`. A payload the server cannot parse into actions is refused whole with `OPAQUE_EXECUTION_REFUSED`.
2. **Gate each action.** Every underlying action in a gated class must hold its own approval record, matched on `runId`, `toolCallId`, `actionIndex`, `toolName`, `argsHash`, `envelopeHash`, `connectedAccountId`, and authenticated user `decidedBy`. No record type exists for an envelope, and no control creates one. An approval for action 2 gives action 3 nothing.
3. **Dispatch only what cleared.** The server never forwards the envelope as the model wrote it. What it sends to Composio contains only actions that are `read`, or whose approval it has just claimed under [Single use](#single-use). Rejected, expired and undecided actions are left out, and the tool result tells the model which actions did not run and why. A `money` action is staged and is never in anything sent.
4. **A mixed batch stays mixed.** Ten reads and one send produce one gate, for the send. The reads may run at once, because Composio requires batched tools to be independent of each other. The single tool result for the call is returned when every action in it has settled: ran, rejected, expired or staged. The `ToolCallCard` lists all eleven actions with their classes, so the person sees the whole batch and decides only the part that needs them.
5. **The envelope is hashed as well.** `envelopeHash` covers the ordered list of slugs and argument hashes. When the model resends the call with an action added, removed, reordered or changed, every approval from the earlier envelope becomes Voided and each gated action is asked again.
6. **Code is opaque, so the sandbox is off.** `COMPOSIO_REMOTE_WORKBENCH` and `COMPOSIO_REMOTE_BASH_TOOL` run code inside Composio's sandbox. Calls made there through `run_composio_tool` or `proxy_execute` never pass this server, so it cannot gate them. Sessions are therefore created with the sandbox disabled (`sandbox: { enable: false }`; Composio then removes both tools and rejects direct sandbox calls). The server also sets `sync_response_to_workbench` to `false` on every call it rebuilds.
7. **Turning the sandbox on has a price.** A deployment may enable it only if the server resolves the submitted code into a complete list of literal actions before dispatch: every `run_composio_tool` and `proxy_execute` call, each with a literal slug or endpoint and literal arguments. Each resolved action is then gated under rules 1 to 3, with `proxy_execute` always class unknown, and the gate shows the full code. Code with a computed slug, computed arguments, tool calls fed by run-time data, dynamic evaluation or its own network access is refused with `OPAQUE_EXECUTION_REFUSED`, and nothing reaches the sandbox. How to make that resolution airtight for Python is `[OPEN]`; a deployment without an answer keeps the sandbox off.

`COMPOSIO_SEARCH_TOOLS` is class `read`. `COMPOSIO_MANAGE_CONNECTIONS` opens an `IntegrationCard`, which carries its own consent.

### What an approval is bound to

An approval is a server record for exactly one underlying action:

```json
{
  "approvalId": "3f6c1e0a-9b7d-4c2e-8a51-0d9e4b7f2c63",
  "status": "approved",
  "runId": "run_...",
  "toolCallId": "call_...",
  "actionIndex": 0,
  "toolName": "GMAIL_SEND_EMAIL",
  "argsHash": "sha256 of the canonical JSON arguments of this one action",
  "envelopeHash": "sha256 of the ordered slugs and argument hashes of the meta tool call, or null for a direct call",
  "connectedAccountId": "connected provider account id, or null when no external account acts",
  "riskClass": "external-send",
  "decidedBy": "signed-in user id",
  "decidedAt": "2027-01-02T10:15:00Z",
  "expiresAt": "2027-01-02T10:20:00Z",
  "consumedAt": null,
  "outcomeRef": null
}
```

`toolCallId` is the AG-UI tool call that carried the action. `actionIndex` is the action's position inside a meta tool envelope and is 0 for a direct call, so the pair identifies one action. Storage enforces at most one **active** (`pending` or `approved`) record per `(runId, toolCallId, actionIndex, toolName, argsHash, connectedAccountId)` (for example via a partial unique index using `NULLS NOT DISTINCT` — or an equivalent normalized sentinel such as `COALESCE(connected_account_id, '')` — `WHERE status IN ('pending', 'approved')`, because standard SQL unique indexes treat `NULL` values as distinct and would otherwise permit duplicate active approvals when `connectedAccountId` is `null`); `consumed`, `expired`, `voided`, or `rejected` records never block minting a replacement approval with a new `approvalId` after expiry, envelope change, or retry. `toolName` is always the underlying tool and never a `COMPOSIO_*` meta tool. `status` moves one way: `pending` to `approved`, `rejected`, `expired`, `voided` or `staged`, and from `approved` to `consumed`, `expired` or `voided`. Nothing leaves `consumed`.

The server recomputes the hash from the arguments of the action it is about to execute and refuses on any mismatch. The browser's answer is a request for that record. This matters with CopilotKit in particular: the repo's own assessment records that a `useHumanInTheLoop` response alone is not a durable server authorization.

Where the transport is MCP 2026-07-28, the same pause can be carried as a multi round-trip request: the tool returns `resultType: "input_required"` with its input requests, and the client retries the call with the responses. Where it is AG-UI, `RUN_FINISHED` carries the interrupts. The gate looks identical in both cases.

### Single use

An approval allows one execution. The server spends it before the side effect happens, in one atomic step, so two deliveries of the same call cannot both run.

**The id is the single-use key.** `approvalId` is generated by the server as a UUID version 4 (122 random bits), or as another value with at least that many bits from a CSPRNG, and it is the primary key of the approvals table. Under those two conditions no separate nonce field is required: the id cannot be guessed and storage cannot hold it twice. A deployment whose ids are sequential, shorter or supplied by the client does not meet the conditions, and adds a random nonce column that is checked in the same statement.

**Claim, then dispatch.** Immediately before the tool is dispatched, the server runs one conditional write and dispatches only if it returns a row:

```sql
UPDATE approvals
   SET status = 'consumed', consumed_at = now()
 WHERE id = $1
   AND status = 'approved'
   AND run_id = $2
   AND tool_call_id = $3
   AND action_index = $4
   AND tool_name = $5
   AND args_hash = $6
   AND envelope_hash IS NOT DISTINCT FROM $7
   AND decided_by = $8
   AND connected_account_id IS NOT DISTINCT FROM $9
   AND expires_at > now()
RETURNING *;
```

Here `$7` is the recomputed `envelopeHash` (or `NULL` for a direct call), `$8` is the authenticated account/user id for the active session, and `$9` is the resolved connected provider account id (`NULL` when no external account acts). Any store may be used if it offers the same guarantee: a compare-and-set from `approved` to `consumed` that succeeds for exactly one caller. Reading the record and writing it in two steps does not qualify. The clock is the database's `now()`; the browser's clock is never consulted.

| Result of the claim | What the server does |
| --- | --- |
| One row returned | Dispatches that one action with the arguments it hashed, then writes the result to `outcomeRef` |
| No row; the record is `consumed` and all eight bindings (`run_id`, `tool_call_id`, `action_index`, `tool_name`, `args_hash`, `envelope_hash`, `connected_account_id`, and authenticated user `decided_by`) match (a retry or a duplicate delivery) | Dispatches nothing. Answers `409` with code `APPROVAL_ALREADY_CONSUMED` and the recorded outcome from `outcomeRef`, or `in-progress` when the first dispatch has not reported yet. |
| No row; the record is `consumed` and any of those eight bindings differs (a replay against another run, tool, envelope, argument set, connected provider account, or user) | Dispatches nothing. Answers `409 APPROVAL_ALREADY_CONSUMED` with no outcome, and logs a security event. |
| No row; `expires_at` has passed | Dispatches nothing. Sets `status` to `expired` and answers `409 APPROVAL_EXPIRED`. |
| No row; the record is `pending`, `rejected`, `voided` or `staged`, or does not exist | Dispatches nothing. Answers `409 APPROVAL_NOT_VALID`. |

Where the call arrives over MCP or AG-UI and has no HTTP status of its own, the same code is returned as the tool error code.

**At most once.** The claim and the provider call are separate steps, so a crash between them leaves a `consumed` record with no outcome. The server never retries that action on its own. After the tool's timeout the outcome is recorded as `unknown`, the card reads "We could not confirm whether this ran. Check the account before asking again.", and running the action again needs a new approval.

**Standing allowances mint records.** "Allow for this run" on a `write-private` tool does not make one approval reusable. It lets the server create a fresh record for each later action of that tool in that run without opening a dialog, and each record is claimed once in the same way.

### Dialog anatomy

The gate is one dialog. Top to bottom:

1. **Title:** the action as a verb and an object in plain words, for example "Send an email to 1 person". The title is generated from the tool registry and the arguments by a template, with no model in between.
2. **Risk line:** the class in words, with an icon: "Sends outside your account", "Cannot be undone", "Involves money".
3. **Account:** which connected account will act.
4. **Arguments:** every argument, every value, in a key and value table taken from the actual JSON. Long values are scrollable inside the table and never truncated with an ellipsis that hides content. Recipients, amounts, destinations and deletion targets are pinned first. Values marked secret in the tool schema read "redacted" with their length.
5. **Effect preview:** what will exist afterwards, when the tool can say: "1 email in Sent", "3 files removed from ...".
6. **Hash and expiry:** the first 12 characters of the arguments hash and the time the request lapses.
7. **Buttons:** `Reject` (secondary) and `Approve and send`, `Approve and delete`, or the matching verb (primary). The primary button names the action. It never reads "OK", "Continue" or "Confirm".

An optional "Why the agent wants this" disclosure may show the model's stated reason below the arguments, labelled "stated by the model, unchecked". It is collapsed by default and is never the basis of the title or the risk line.

### States

| State | Meaning | Shown as |
| --- | --- | --- |
| Pending | Waiting for a decision. The run is paused. | Dialog, or the inline card after `Esc` |
| Approved | Server stored the approval. It has not been claimed yet. | Inline card: "Approved by you at 10:15", hash |
| Consumed | The approval was claimed once and the action was dispatched. It cannot be used again. | Inline card: "Approved by you at 10:15. Used once at 10:15.", hash, then the outcome: sent, failed, or not confirmed |
| Rejected | The person said no | Inline card: "Rejected. Nothing was sent." The run continues and is told the action was declined. |
| Expired | `expiresAt` passed with no decision | "This request expired. Nothing was sent." plus "Ask again" |
| Voided | The arguments changed after approval, or the run ended first | "The request changed, so your approval no longer applies" and a new Pending gate for the new arguments |
| Staged | Money class: recorded for a person to execute elsewhere | "Staged for the account owner. The agent did not charge anything." |

### Fail-closed rules

- No decision, no execution. Closing the tab, losing the connection, pressing `Esc`, letting the request expire or an error while storing the approval all leave the action not executed.
- A stream that drops while a gate is pending leaves the run Cut off, which AG-UI calls a truncated run, and the action not executed. On return the person sees the gate as Expired with the arguments intact.
- One gate, one action. A batch, including every action inside a `COMPOSIO_MULTI_EXECUTE_TOOL` call, lists each gated action with its own arguments, its own hash and its own checkbox, and each checked action gets its own approval record. "Approve all" is offered only for `write-private`, and it still creates one record per action.
- No envelope approval. A meta tool call is opened and gated action by action under [Meta tools are envelopes](#meta-tools-are-envelopes); a payload the server cannot resolve is refused.
- One approval, one execution. The record is claimed atomically before dispatch under [Single use](#single-use). A duplicate, a replay or an expired claim dispatches nothing.
- No "don't ask again" for `external-send`, `destructive` or `money`, and no setting that adds one.
- Approve is disabled until the full argument table has been rendered. When the table scrolls, the primary button stays disabled until the end has been reached or the "Expand all" control has been used.
- A request that arrives with different arguments after an approval is a new request. The earlier approval is marked Voided in the receipt.
- In Sample mode, Approve is disabled and reads "Nothing is sent in a sample preview".
- The approver must be signed in as the owner of the connected account. An anonymous visitor can watch a run and cannot approve an action on someone else's account.
- Every decision is written to the receipt: title, arguments hash, decision, who, when.

### Accessibility and keyboard

| Area | Requirement |
| --- | --- |
| Role | `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby` the title, `aria-describedby` the risk line |
| Announcement | The workbench alert region says "Approval needed: " plus the title when the gate opens |
| Initial focus | On the dialog title (`tabindex="-1"`). No button holds focus when the dialog opens, so a stray `Enter` decides nothing. |
| Order | Title, risk line, account, arguments, effect preview, Reject, Approve |
| `Esc` | Collapses the dialog to the inline Pending card. It does not reject and does not approve. |
| Activation | Buttons respond to `Enter` and `Space` only while focused. There is no shortcut for either decision. |
| Focus return | After a decision, focus moves to the inline card that records it |
| Distinction | Reject and Approve differ in fill, label and position, and both pass 4.5:1. The destructive primary is never styled as the calm default. |
| Expiry | Remaining time is text ("expires at 10:20"), with a polite announcement at one minute left |

### Layout

Desktop: centred dialog 560 wide, at most 80% of viewport height, arguments scroll inside it, buttons right-aligned in a footer that stays visible, 12 between them. Mobile: full-height sheet, footer fixed above the safe area, two full-width buttons 48 high stacked with Approve above Reject and 12 between. The title wraps to as many lines as it needs.

### Motion

The gate opens with opacity and an 8 px rise in 180 to 260 ms. Its border steps up once (the escalation pulse) and holds. With reduced motion it appears in place with the heavier border and no pulse. Nothing in the dialog moves while the person reads the arguments.

## 3. Trajectory feedback

### What the Learning SDK does, and what we add

The Letta Learning SDK wraps model calls (`with learning(agent="...")` in Python, `learning({ agent }, fn)` in TypeScript) so an agent keeps memory of conversations across sessions. Its README lists Anthropic, the Claude Agent SDK, OpenAI, Gemini and the Vercel AI SDK as stable providers. It needs a Letta API key on the server.

The kit adds two things on top: a way for a person to mark a run as good or bad with a reason, and a review step for any skill the system proposes from those runs. Which service writes the proposal is `[OPEN]` until the kernel adapter lands.

### The control

`FeedbackControl` appears under a settled run (Finished, Failed, Cancelled or Cut off) and under each tool result.

| Part | Spec |
| --- | --- |
| Rating | Two buttons, "This worked" and "This missed", each 44 by 44 with a text label. Pressing one reveals the rest. |
| Reason | Up to three chips from a short fixed list per rating (for a miss: "Wrong tool", "Wrong arguments", "Stopped too early", "Made something up", "Too slow", "Other") |
| Note | Optional text, 500 characters, with a counter |
| Scope | What the feedback is attached to: "the whole run" or "this step" |
| Disclosure | "What gets stored" opens a read-only view of the exact excerpt that will be kept, after redaction |
| Send | "Send feedback" |

### States

| State | Label on screen |
| --- | --- |
| Empty | Two buttons, no text |
| Drafting | "Not sent yet" |
| Sent | "Sending" |
| Persisted | "Saved " plus the time and a short id |
| Failed | "Could not save your feedback. It is still here." with "Try again" |

Rules:

- Nothing is sent until "Send feedback" is pressed. A rating alone stays in the browser and the control says so.
- The person sees the stored excerpt before sending, with redactions in place. The excerpt holds the prompt, the tool names, the argument keys, the outcomes and the note. Argument values are included only when the tool schema marks them safe.
- Feedback can be withdrawn. A Persisted item shows "Remove", which deletes the stored record and says so.
- In Sample mode the control is interactive and stores nothing; its status reads "Sample. Nothing is saved."
- Feedback never changes the agent's behaviour in the same run. The interface makes no claim that the agent "learned" from a rating. It says the rating was saved.

## 4. Skill candidate diff drawer

When enough runs point at a repeatable procedure, the system may propose an Agent Skill: a `SKILL.md` with `name` and `description` frontmatter and a body. `LearningDrawer` is where a person reads that proposal and decides.

### Anatomy

1. **Status line.** One of the five states below, in words.
2. **Summary.** Skill name, one-line description, and whether this is a new file or a change to an existing one with its current version.
3. **Evidence.** How many runs it was drawn from, links to their receipts, the ratings on them, and the date range. A candidate drawn from fewer than three runs is tagged "Thin evidence".
4. **Evaluation.** Whether a saved evaluation exists for this skill and its last result. With none, the line reads "No saved evaluation. This skill cannot be enabled by default."
5. **Diff.** Unified diff of the proposed `SKILL.md` against the current file, or the full text marked as added for a new file. Monospace 13, line numbers, 72 character soft wrap on mobile, added and removed lines marked by a `+` or `-` glyph and a background that passes 4.5:1 for the text on it.
6. **Checks.** Results of automatic checks on the proposed text: redaction scan, frontmatter validity, length, and the loader rule that skill prose must not contain a dollar sign followed by a digit.
7. **Actions.** "Save as candidate", "Reject", "Copy text". Nothing in this drawer installs or enables a skill.

### States

| State | Status line | Meaning |
| --- | --- | --- |
| Preview | "Preview. This proposal is not saved anywhere." | Generated for this session and held in the browser |
| Saved as candidate | "Saved as candidate " plus id and time | Stored for review. It is not installed, not enabled and not in any agent's prompt. |
| Rejected | "Rejected by you at " plus time | Kept as a record so the same proposal is not raised again |
| Superseded | "Replaced by a newer proposal" with a link | |
| Blocked by redaction | "This proposal contains text that looks like a secret. It cannot be saved until that text is removed." | Save is disabled |

### Zero secret leakage

- Redaction runs on the server before a candidate is created and again in the browser before the diff paints. The patterns cover provider API keys, bearer tokens, authorization and cookie headers, private key blocks, connection strings, connect links, and any argument the tool schema marks secret.
- A redacted span reads `[redacted: kind, length]`. The original value is never sent to the browser, so "Show" does not exist.
- A candidate with any redaction hit enters Blocked by redaction. A person edits the source trajectory selection or rejects the candidate; there is no override in the drawer.
- Personal data from the runs (names, email addresses, message bodies) is replaced by role placeholders such as `<recipient>` in the proposed text. The evidence section links to receipts the viewer is already allowed to open and copies nothing from them.
- "Copy text" copies the redacted text only.
- The drawer's network requests, the event inspector and the downloadable receipt are covered by the same scan in acceptance.

### Honest states

- "Saved as candidate" appears only after the server confirmed the write. Until then the line says Preview, including while the request is in flight ("Saving").
- A candidate is described as a proposal throughout. The interface never says the agent "now knows" a skill.
- Promotion from candidate to an installed skill happens outside this drawer through the owning repository's review, with an evaluation on file. The drawer links to that process and offers no button for it.
- In Sample mode the drawer shows a fixed example proposal with the status "Sample proposal. Nothing is saved." and Save disabled.

### Layout, keyboard and motion

Desktop: docked in the inspector at 400, with an "Expand" control that widens it to 720 for reading the diff. Mobile: bottom sheet at 88dvh, diff scrolls horizontally inside its own box. Keyboard: `Tab` order follows the anatomy; `J` and `K` move between changed hunks when focus is inside the diff; `Esc` closes an overlay and returns focus to the opener. Motion: the drawer uses the trace reveal from the workbench spec; diff lines do not animate.

## 5. Acceptance

1. An `IntegrationCard` reaches all six states from fixtures at 1440 and 375, and the link host is fully visible at 375.
2. After a connection completes, a search of the DOM, the inspector and the receipt JSON finds no connect link.
3. A gate opened from a fixture shows every argument in the JSON, and a test that changes one argument after approval produces Voided plus a new Pending gate.
4. Each fail-closed path is exercised with a recorded result of "not executed": `Esc`, tab close, stream drop, expiry, approval store error, unknown risk class.
5. A `money` fixture shows "Stage for the owner" and "Reject" and no executing control.
6. With a keyboard only, a gate can be read in full and decided; pressing `Enter` immediately after it opens decides nothing.
7. A screen reader announces the gate once with its title and risk line.
8. Feedback shows "Not sent yet" before sending and "Saved" with an id only after the server response.
9. A candidate seeded with a fake key enters Blocked by redaction, and the fake key appears nowhere in the page, the network log or the copied text.
10. A saved candidate is absent from every installed skill list.
11. Sample mode disables Approve, Connect and Save, with the reason in text.
12. Reduced motion capture: no pulse on the gate, no animated diff.
13. Mixed batch: a `COMPOSIO_MULTI_EXECUTE_TOOL` fixture with two `read` actions, one `external-send` and one `destructive` opens exactly two gates. Approving the send and rejecting the delete dispatches the two reads and the send, never the delete, and the request log shows the envelope was not forwarded as written.
14. Envelope change: resending that call with one more action voids the earlier approvals and asks again for each gated action.
15. Duplicate delivery: the same approved call delivered twice, and 20 concurrent deliveries of it, cause exactly one provider call. Every other attempt receives `APPROVAL_ALREADY_CONSUMED` with the recorded outcome.
16. Replay and expiry: a consumed approval presented for a different action or different arguments, and an approval claimed after `expiresAt`, each dispatch nothing and return their code.
17. Opaque execution: with the sandbox enabled in a test deployment, workbench code that computes a tool slug at run time is refused with `OPAQUE_EXECUTION_REFUSED`; with the default configuration the session offers no workbench tool at all.
