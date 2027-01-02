# AG-UI workbench specification

Lead author: Claude Code (`claude-fable-5-2`), 2 January 2027, revision 2. Review state: revision 1 (`2cc1b98`) was blocked by an independent Codex review; this revision aligns run endings with the AG-UI lifecycle and waits for re-verification. Nothing rendered yet. Protocol facts come from the [AG-UI 1.0 event reference](https://docs.ag-ui.com/spec/1.0/events), its [Runs and Steps](https://docs.ag-ui.com/spec/1.0/events/lifecycle) page, its [schema](https://docs.ag-ui.com/spec/1.0/schema) and its [`events.proto`](https://github.com/ag-ui-protocol/ag-ui/blob/main/sdks/typescript/packages/proto/src/proto/events.proto), read on 2 January 2027.

The workbench is the surface where a person watches one agent run from prompt to receipt. It receives AG-UI events over server-sent events, draws each one with a fixed component, and tells the truth about three things at all times: whether the run is real, what the agent is doing right now, and what it changed.

## 1. Layout

Sizes are CSS pixels. Colour, type family, radius and easing come from the brand row in [`brand-mapping.json`](brand-mapping.json).

### Desktop, 1440 wide

| Region | Size | Behaviour |
| --- | --- | --- |
| Page margin | 80 left and right, content max width 1280 | Centred above 1440 |
| Run header | 56 high, sticky at top | Run title, `ModeBadge`, model chip, run status, Stop button, Receipt button |
| Step rail (left) | 280 wide | Ordered list of steps and tool calls; collapses to a 56 icon rail below 1200 |
| Transcript (centre) | Fluid, minimum 560, text measure at most 72 characters | The only scrolling region for the run |
| Inspector (right) | 400 wide, docked, non-modal | Holds `ReceiptDrawer`, `EventInspector` or `LearningDrawer`, one at a time |
| Composer | Pinned to the bottom of the transcript column, minimum 56 high, grows to 40% of viewport height | Textarea, Send, Stop |
| Gaps | 24 between regions, 16 between cards, 8 inside a card row | |

The inspector pushes the transcript; it never covers it. With the inspector open at 1440 the transcript keeps at least 560. Below 1200 the inspector becomes an overlay panel 400 wide with a scrim, and it is then modal.

### Mobile, 375 wide

| Region | Size | Behaviour |
| --- | --- | --- |
| Page margin | 16 left and right | |
| Run header | 48 high, sticky | Run title truncates with an ellipsis; `ModeBadge` and Stop never truncate and never move into a menu |
| Step rail | Hidden | Reached through a "Steps" button in the header; opens as a sheet |
| Transcript | Full width, 343 content width | Body text 16, line height 1.6 |
| Cards | Full content width | Argument tables reflow to one column: key above value |
| Drawers | Bottom sheet, at most 88dvh | Visible Close button top right, 44 by 44; a drag handle is an extra, never the only way to close |
| Composer | Sticky at the bottom, padding includes `env(safe-area-inset-bottom)` | Input font size 16 so iOS Safari does not zoom on focus |
| Targets | Every control at least 44 by 44 with 8 between adjacent targets | WCAG 2.2 AA requires 24 by 24; 44 is this kit's floor |

No horizontal scroll at 375 except inside a code block or a diff, and those scroll within their own box with a visible scrollbar.

### Between the two

Check 768 and 1024 as well. From 768 to 1199 the step rail is the 56 icon rail and the inspector is an overlay. Nothing is specified by device name; breakpoints are content-driven.

## 2. Run states

`RunFrame` has exactly eight states. Each one has a visible label in text. Colour alone never carries the state.

| State | Entered when | Header shows | Composer | Announcement (polite unless noted) |
| --- | --- | --- | --- | --- |
| Idle | No run on this thread, or the last run settled | Nothing beside the title | Enabled, Send | none |
| Connecting | Request sent, no event yet | "Connecting" with a bounded progress mark | Disabled, Stop | "Starting run" |
| Streaming | `RUN_STARTED` received | "Running", step name if `STEP_STARTED` named one | Disabled, Stop | "Run started" |
| Paused | A tool call waits for a connection or an approval, or `RUN_FINISHED` arrives with `outcome.type` `"interrupt"` | "Waiting for you" | Disabled, Stop | Assertive: "Approval needed: " plus the action title |
| Finished | `RUN_FINISHED` with no `outcome`, or with `outcome.type` `"success"` | "Finished", elapsed time, Receipt button enabled | Enabled, Send | "Run finished" |
| Failed | `RUN_ERROR` | "Failed" plus the error message | Enabled, Send, "Try again" | Assertive: "Run failed: " plus the message |
| Cancelled | `RUN_FINISHED` arrives with `outcome.type` `"cancelled"`. Nothing else enters this state. | "Stopped by you" when this page asked for the stop, otherwise "Stopped before it finished" | Enabled, Send | "Run stopped" |
| Cut off | The stream closed with neither `RUN_FINISHED` nor `RUN_ERROR`, whoever closed it. AG-UI calls this a truncated run. | "Connection lost before the run finished" | Enabled, Send, "Start again" | Assertive: "Connection lost. The run did not finish." |

Rules:

- Cut off is never drawn as Finished. A transcript that ended without a closing event keeps an "Incomplete" tag on its last message for as long as it is on screen.
- "Try again" and "Start again" create a new run with a new run id. The interface does not promise to resume the old one.
- Connecting shows a bounded mark for at most 10 seconds, then the text "Still connecting" with the elapsed seconds. No spinner turns forever without words beside it.
- Elapsed time and token usage appear only when the stream supplied them. `RUN_FINISHED` carries `usage` per provider and model; the header sums it and the receipt lists it per entry.
- Stop is available from Connecting through Paused. It asks the producer to stop and then waits for the producer's own ending, as set out below. The interface states that work already applied outside the run stays applied, and lists it from `starlight.effect`.

### Stopping a run

AG-UI 1.0 separates two endings that look alike on screen ([Cancelled runs](https://docs.ag-ui.com/spec/1.0/events/lifecycle#cancelled-runs) and [Truncation](https://docs.ag-ui.com/spec/1.0/basic/transports#truncation), read on 2 January 2027). A cancelled run is the producer's report: it stopped the run on purpose, closed every message, tool call, step and subagent the run had opened, and sent `RUN_FINISHED` with `outcome: { "type": "cancelled" }`. A truncated run is a stream that ended with no terminal event. A consumer must never turn the second into the first, so this interface does not write a `RUN_FINISHED` of its own, and it records `cancelled` only for a run whose cancelled outcome it received.

| Who stops the run | What this page does | What the producer sends, in order | State and label |
| --- | --- | --- | --- |
| The person (Stop button, or `Ctrl` or `Cmd` + `.`) | Sends the stop request, keeps the stream open, shows "Stopping" in the header and disables Stop | Closing events for whatever is open; any `starlight.effect` and the `starlight.receipt`; then `RUN_FINISHED` with the cancelled outcome, no `result`, optional `usage` | Cancelled, "Stopped by you" |
| The operator, application code or a producer limit such as a budget or a time cap | Nothing | The same sequence. `starlight.receipt` carries `stoppedBy` so the page can say who. | Cancelled, "Stopped before it finished" plus the reason from the receipt |
| Anyone, and the producer cannot close in order | Nothing more | `RUN_ERROR`, which the protocol names as the event for a run that did not end cleanly | Failed, with the message. If a stop was pending the header adds "after you asked it to stop". |
| The person, and no terminal event arrives within 10 seconds of the stop request | Closes the stream itself | Nothing this page will see | Cut off, "You stopped listening before the run reported an ending. It may still be running." |
| The tab closes or the connection drops | Nothing | Nothing this page will see | Cut off on return |

Rules:

- "Stopping" is a label on the current state. The state changes only when a terminal event arrives or the stream closes, so the count of eight states holds.
- No `CUSTOM` event ends a run or stands in for a terminal event. `starlight.effect` and `starlight.receipt` for a stopped run arrive before its `RUN_FINISHED`. The protocol admits only a late `RUN_ERROR` or a new `RUN_STARTED` after a close, and the page rejects anything else as a protocol violation.
- A cancelled run is drawn as neither success nor failure. Its header carries no success mark and no error styling, its last message keeps a "Stopped here" tag, and everything it delivered stays on screen.
- A cancelled run waits for nothing. Its outcome has no interrupts, so every gate still pending becomes Voided with the line "The run ended first", and no approval from it can be claimed. The next message starts an ordinary new run with a new run id.
- A Cut off run has no outcome. The local receipt records `truncated`, never `cancelled`, and the run is not reported as finished, stopped or failed to anything downstream.
- AG-UI 1.0 defines the report and leaves the request to the application. The lifecycle, transports and interrupt pages and the schema name no cancel message `[OPEN]`. This kit requires the run service to expose one authenticated stop action bound to `threadId` and `runId`, and a stop request for a run that has already closed is a no-op.

## 3. Mode badges

One badge, always in the run header, always text plus an icon. It answers one question: is this run real, and on whose key?

| Mode | Badge text | Meaning | What must be true |
| --- | --- | --- | --- |
| Sample | `Deterministic sample preview` | A recorded or scripted event sequence is replayed. No model is called. The same input gives the same output every time. | No provider request leaves the server or the browser. Receipt ids start with `sample_`. No cost, token count or latency is shown as a measurement. |
| Live | `Live run` | A model is called now on the operator's key. | `starlight.model` named the provider and model id; the model chip shows them verbatim. |
| BYOK | `Live run · your key` | A model is called now on a key the visitor supplied. | The badge's detail line says where the key is held ("this tab only" or "this browser") and that the provider bills the visitor. |
| Unconfirmed | `Mode unconfirmed` | The stream has not reported a mode. | Shown from `RUN_STARTED` until `starlight.model` arrives, and permanently if it never does. |

Rules:

- The badge reads the `mode` reported in `starlight.model`. A prop, a route or an environment flag may only choose which endpoint is called. If the page expected live and the stream reports sample, the badge says sample and the header adds "This page is showing a sample".
- A run never changes mode. A second `starlight.model` with a different mode in the same run is a protocol fault: the run is marked Failed with the message "The run reported two modes".
- In Sample mode the Approve button in any gate is disabled with the line "Nothing is sent in a sample preview", connect links are replaced by a described placeholder, and feedback is stored nowhere.
- Numbers in Sample mode never count up and never carry a unit that implies measurement. A sample duration reads "sample timing". This follows the pack rule that a stale or unmeasured value is not animated (`brand-packs/sis/DESIGN.md`, "Provenance is a component").
- The BYOK key field is `type="password"`, `autocomplete="off"`, `spellcheck="false"`, with a "Show" toggle. After entry the interface shows the provider and the last four characters only. The key is never placed in a URL, a receipt, an event log, an error message, analytics or a support export.
- The badge is the same size in all modes: 28 high on desktop, 24 on mobile, label 12 at weight 500 or heavier, 4.5:1 contrast against the header. Sample uses an outline treatment and Live a filled one, so the two differ in shape as well as colour.

## 4. Event-to-component map

The five families below cover what the brief names. The workbench also receives the other AG-UI 1.0 families, and the last table says what happens to each.

### Lifecycle

| Event | Fields the interface reads | Effect |
| --- | --- | --- |
| `RUN_STARTED` | `threadId`, `runId`, optional `parentRunId`, optional protocol version | State becomes Streaming. Run id appears in the inspector. A run with `parentRunId` is drawn nested under its parent in the step rail. |
| `RUN_FINISHED` | `threadId`, `runId`, optional `result`, optional `usage`, optional `outcome` whose `type` is `success`, `interrupt` or `cancelled` | By outcome. Absent or `success`: state becomes Finished, and any `pendingToolCallIds` on the outcome are listed as "waiting on this page". `interrupt`: state becomes Paused and each entry in `outcome.interrupts` opens an `ApprovalGate` or an input request. `cancelled`: state becomes Cancelled as set out in [Stopping a run](#stopping-a-run); `result` is ignored, no gate opens, and the run is never drawn as finished or failed. A `type` this page does not know is stripped, as the protocol requires, and noted in the inspector. |
| `RUN_ERROR` | `message`, optional `code`, optional `usage` | State becomes Failed. The message is shown as given. The code is shown in monospace beneath it. No stack trace and no raw provider payload is rendered. A `RUN_ERROR` that follows `RUN_FINISHED` for the same run changes the state to Failed, as the protocol allows for a late failure. |

### Text

| Event | Effect |
| --- | --- |
| `TEXT_MESSAGE_START` | A message block is created with its role and `aria-busy="true"`. |
| `TEXT_MESSAGE_CONTENT` | The `delta` is appended as text. Markdown is parsed on a debounce of 50 ms so a half-written code fence does not flash. Raw HTML in a delta is escaped. |
| `TEXT_MESSAGE_END` | `aria-busy` is removed, the message is announced once, copy and feedback controls appear. |
| `TEXT_MESSAGE_CHUNK` | Treated as start, content and end as the protocol defines; same rendering. |

### Tool calls

| Event | `ToolCallCard` state | What the card shows |
| --- | --- | --- |
| `TOOL_CALL_START` | Proposed | Tool name as sent, a human title from the tool registry, the toolkit it belongs to. An unknown tool name is shown verbatim with the tag "Unrecognised tool". |
| `TOOL_CALL_ARGS` | Proposed, arguments filling | Arguments accumulate in a monospace block. They are parsed and laid out as a key and value table only after `TOOL_CALL_END`, because partial JSON is not valid JSON. |
| `TOOL_CALL_END` | Awaiting connection, awaiting approval, or running | The final arguments, their SHA-256 (first 12 characters, full value on copy), and the risk class. Gated classes open an `ApprovalGate`. |
| `TOOL_CALL_RESULT` | Succeeded or failed | Result summary, collapsed by default over 12 lines. A failure shows the tool's message and whether anything was applied. |
| `TOOL_CALL_CHUNK` | As start, args and end | Same rendering. |

A tool call with no `TOOL_CALL_RESULT` by the end of the run is drawn "No result received". It is never drawn as succeeded.

### Everything else

| Family | Events | Workbench behaviour |
| --- | --- | --- |
| Steps | `STEP_STARTED`, `STEP_FINISHED` | Rows in the step rail; the current step name appears in the header |
| State | `STATE_SNAPSHOT`, `STATE_DELTA`, `MESSAGES_SNAPSHOT` | Applied to the run's state store. A delta that does not apply triggers one snapshot request, then the inspector records the fault. The transcript is rebuilt from a messages snapshot without replaying entry motion. |
| Reasoning | `REASONING_START`, `REASONING_MESSAGE_*`, `REASONING_END`, `REASONING_ENCRYPTED_VALUE` | A collapsed "Reasoning" disclosure above the message it precedes. Encrypted values are never displayed and never logged. |
| Activity | `ACTIVITY_SNAPSHOT`, `ACTIVITY_DELTA` | A single status line under the header, replaced in place |
| Subagents | `SUBAGENT_STARTED`, `SUBAGENT_FINISHED`, `SUBAGENT_ERROR` | A nested group in the step rail and the transcript, attributed by name. A subagent error does not end the run. |
| Passthrough | `RAW` | Inspector only |
| Passthrough | `CUSTOM` | Section 5 for the four `starlight.*` names; any other name goes to the inspector only |

`EventInspector` lists every event received, in order, with type, time and size. An event the workbench has no renderer for is counted there under "Not rendered". It is never dropped without a trace, and it is never printed into the transcript as text.

## 5. Custom events

Four `CUSTOM` names carry what AG-UI leaves to the application. The tables list what the interface needs from each payload. Final wire names belong to the kernel adapter; until it lands they are `[OPEN]`.

### `starlight.model`

| Needed | Use |
| --- | --- |
| `mode`: `sample`, `live` or `byok` | `ModeBadge` |
| `provider`, `model` | Model chip, shown verbatim, for example `anthropic · claude-sonnet-5-6` |
| `keyScope` for BYOK: `tab` or `browser` | Badge detail line |
| `fixtureId` for sample | Shown in the receipt as the replayed fixture |

Emitted once, directly after `RUN_STARTED`. The chip never shows a marketing name in place of the model id.

### `starlight.provenance`

| Needed | Use |
| --- | --- |
| `claimId` and the text range or message id it supports | Anchors the stamp to a sentence |
| `sourceUrl` or `sourceRef`, `retrievedAt` | `ProvenanceStamp` prints "as of" and the age |
| `kind`: `measured`, `cited`, `model-stated` | Stamp label. `model-stated` is drawn without a source link and says "stated by the model, unchecked". |

A missing, unreadable or future `retrievedAt` is treated as stale, as the existing `provenanceAge()` already does.

### `starlight.effect`

An effect is a change outside the run: a message sent, a file written, a record created, a charge staged.

| Needed | Use |
| --- | --- |
| `toolCallId` | Links the notice to its card |
| `target`: system and object, for example "Gmail · draft to one recipient" | `EffectNotice` headline |
| `status`: `staged`, `applied`, `reverted`, `failed` | Notice state |
| `reversible`: boolean, and `undo` reference when true | An Undo control only when the server says one exists |
| `riskClass` | Matches the gate that allowed it |

Effects are listed in order in the step rail and again in the receipt. After Stop, Failed or Cut off, the header links to "What was already applied" when at least one effect has status `applied`.

### `starlight.receipt`

| Needed | Use |
| --- | --- |
| `receiptId`, `persisted`: boolean, `persistedAt` | Drawer state and id |
| `stoppedBy` on a cancelled run: `user`, `operator` or `limit`, with a short `stopReason` | The Cancelled label and its reason line |
| `contentHash` | Shown and copyable |
| `verifyUrl` when one exists | "Check this receipt" link |

Emitted before `RUN_FINISHED` when the run completes or is cancelled, and before `RUN_ERROR` on a failed run when at least one effect was applied. It is never emitted after the run has closed.

## 6. Receipt drawer

The receipt is the run's record in a form a person can check. It opens from the header's Receipt button, in the inspector on desktop and as a bottom sheet on mobile.

Contents, in this order:

1. **Status line.** One of: "Sample receipt. Nothing ran.", "Preview. This receipt is not saved.", "Saved " plus the id and time, "Could not save. The run finished; its record was not stored."
2. **Run.** Run id, thread id, mode, provider and model, started and finished times in the viewer's zone with the UTC value on hover and focus.
3. **Usage.** One row per provider and model from `usage`. Absent when the stream supplied none; the row then reads "Not reported".
4. **Tool calls.** Name, arguments hash, result state, duration.
5. **Approvals.** Action title, arguments hash, decision, who decided, when.
6. **Effects.** Every `starlight.effect`, with status and whether it can be undone.
7. **Sources.** Every `starlight.provenance` entry with its age.
8. **Integrity.** Content hash and the verify link when present.

Actions: Copy as JSON, Download JSON, Close. The JSON holds the same fields as the screen and nothing more.

Rules:

- A sample receipt carries a "sample" tag on every numeric row and its ids start with `sample_`, so a screenshot of one cannot pass for a real record.
- "Saved" appears only after the server confirmed the write and returned the id.
- The drawer never contains a key, a token, an authorization header, a connect link or an argument the tool schema marks secret. Those positions read "redacted".
- The Receipt button is disabled with the hint "Available when the run ends" until `starlight.receipt` arrives.

## 7. Accessibility

Target: WCAG 2.2 level AA, plus the items below.

| Area | Requirement |
| --- | --- |
| Structure | One `h1` per page. The run header is a `header` inside a `main` landmark; step rail is `nav` labelled "Run steps"; inspector is `complementary` labelled by its title. |
| Transcript | `role="log"` with `aria-live="polite"` and `aria-relevant="additions"`. The streaming message carries `aria-busy="true"`; assistive technology hears a message once, when it ends. A separate visually hidden polite region announces at most one sentence every 5 seconds for people who want progress during a long message; it is off by default and toggled by "Read while streaming". |
| Urgent changes | Approval needed, run failed and connection lost use a `role="alert"` region. Nothing else is assertive. |
| Status | Run state changes use `role="status"`. |
| Focus | A 2 px outline with a 2 px offset and at least 3:1 contrast against both neighbours on every interactive element, including cards that expand. Focus is never moved into streaming content. When a run settles, focus stays where it is; if it was on Stop, it moves to the composer. |
| Contrast | Body and label text 4.5:1, large text and interface boundaries 3:1. Muted text is held to 4.5:1 as well. Checked per brand on both light and dark surfaces. |
| Text | Body 16 minimum, labels 12 minimum, monospace 13 minimum. The layout holds at 200% zoom and with text spacing overrides (WCAG 1.4.12). |
| Colour | State is carried by a word and an icon. A tool card's outcome is readable in greyscale. |
| Drawers | Docked inspector: not modal, focus can leave. Overlay or sheet: `role="dialog"`, `aria-modal="true"`, labelled by its heading, focus trapped, returns to the opener on close. |
| Timing | Nothing in the workbench times out a reading task. An approval expiry shows its time in text and offers "Ask again" after it lapses. |
| Tables and diffs | Argument tables use `th scope="row"`. Diff lines carry a visually hidden "added" or "removed" prefix. |
| Long output | A "Skip to composer" link follows the header. "Jump to latest" is a button that appears when the person has scrolled away from the end. |

## 8. Keyboard

| Key | Where | Action |
| --- | --- | --- |
| `Enter` | Composer | Send |
| `Shift` + `Enter` | Composer | New line |
| `Ctrl` or `Cmd` + `.` | Anywhere during a run | Stop: sends the stop request and waits for the producer's ending |
| `Esc` | Overlay, sheet or dialog | Close it and return focus to the opener. In an approval dialog it collapses to the inline pending card and decides nothing. |
| `Tab`, `Shift` + `Tab` | Everywhere | DOM order: header, step rail, transcript, composer, inspector |
| `F6`, `Shift` + `F6` | Desktop | Cycle regions: steps, transcript, composer, inspector |
| `Ctrl` or `Cmd` + `Shift` + `R` | Anywhere | Open or close the receipt |
| `Ctrl` or `Cmd` + `Shift` + `E` | Anywhere | Open or close the event inspector |
| `End` | Transcript | Jump to latest |
| `Space` or `Enter` | Focused card header | Expand or collapse |
| `?` | Outside a text field | Show this table |

Shortcuts are listed in a dialog reachable from the header and can be turned off, since single-key shortcuts conflict with some speech input (WCAG 2.1.4). No shortcut approves anything. Approve and Reject are activated only by focusing the button and pressing `Enter` or `Space`.

## 9. Motion

Every animated change names the job it does. Durations come from the brand row; the values below are the shared ranges and the Starlight operator vocabulary from `brand-packs/sis/MOTION.md`.

| Moment | Behaviour | Job | Duration | With reduced motion |
| --- | --- | --- | --- | --- |
| Text arriving | Text appends; a static caret marks the insertion point | Shows the run is alive | none, it is content | Same. Caret does not blink. |
| Tool running | Signal sweep: one bounded pass across the card's top edge, repeating while the call runs | Says a bounded operation is in progress | 300 to 420 ms per pass | Static "Running" label with elapsed seconds |
| Tool settled | Confidence settle: the status mark resolves to its final icon | Marks the result | 180 to 260 ms | Instant swap |
| Approval needed | Escalation pulse: the gate's border steps up once, then holds | Pulls attention to a decision | one pulse of 300 to 420 ms, no loop | Static heavier border, no pulse |
| Receipt opening | Trace reveal: drawer slides 8 to 14 px with opacity | Shows where the record came from | 180 to 260 ms | Opacity only, 120 ms |
| Card expanding | Height transition on the card body | Keeps reading position | 180 to 260 ms | Instant |
| Auto-scroll | Follows the end only while the person is within 48 px of it | Keeps the newest text in view without stealing position | browser default | `scroll-behavior: auto` |

Rules:

- `prefers-reduced-motion: reduce` is a designed state with the equivalents above. Text still streams, because arriving content is information.
- No looping animation outside a running tool. No shimmer placeholders: a loading block is a static outline with a word in it.
- Only `transform` and `opacity` animate, apart from card height. Nothing animates behind reading text.
- `prefers-reduced-transparency` and data saver turn glass and blur off, as the `@starlight/materials` glass gate already does.
- Entry motion never replays when a transcript is rebuilt from a snapshot or restored from history.

## 10. Failure and recovery

| Situation | What the person sees | What they can do |
| --- | --- | --- |
| Endpoint unreachable | "Could not reach the run service" and the HTTP status if there was one | Try again |
| 401 or 403 on a BYOK run | "The provider rejected this key" with the provider's message, key shown as its last four characters | Replace key |
| 429 | "The provider is rate limiting this key" plus the retry time if the response gave one | Wait, or switch to the sample |
| `RUN_ERROR` | The message, the code, and "What was already applied" when effects exist | Try again as a new run |
| Stream cut off | Cut off state, last message tagged Incomplete | Start again |
| Stop requested and no ending within 10 seconds | Cut off state with "It may still be running" and the link to "What was already applied" | Start again, or open the receipt |
| Malformed event | The run continues; the inspector counts it under "Could not parse" | Open the inspector |
| Tool result missing | Card reads "No result received" | Open the receipt |
| Receipt failed to save | Receipt status line says so; the JSON is still downloadable | Download |
| Offline | Composer disabled, "You are offline" in the header | Reconnect |

An error message says what happened, what state things are in, and the next action. It never says only "Something went wrong".

## 11. Acceptance

A surface built from this spec is reviewable when each line below has evidence: a screenshot, a recording, or a test name.

1. All eight run states reached and captured at 1440 and 375, from a recorded AG-UI fixture.
2. Sample, Live, BYOK and Unconfirmed badges captured. A fixture that reports `sample` on a page configured for live shows the sample badge.
3. A stream closed mid-message renders Cut off and never Finished or Cancelled. A fixture ending in `RUN_FINISHED` with the cancelled outcome renders Cancelled, with no success mark and no error styling. A Stop with no terminal event renders Cut off after 10 seconds, and no `RUN_FINISHED` appears in the page's own event log.
4. A tool call with arguments renders the same arguments hash in the card, the gate and the receipt.
5. The receipt shows "Preview" before the save response and "Saved" with an id after it.
6. Keyboard-only pass: send, stop, open and close the receipt, expand a card, reach and decide an approval, without a pointer.
7. Screen reader pass with one named reader and browser: a streamed message is announced once; an approval request interrupts.
8. `prefers-reduced-motion: reduce` capture: no pulse, no sweep, no smooth scroll; every state still distinguishable.
9. 200% zoom and 375 wide: no horizontal page scroll, no clipped control.
10. Contrast measured for body, muted text, badge label, focus ring and card boundary on the brand's light and dark surfaces.
11. A search of the rendered page, the receipt JSON and the network log finds no key, token or authorization header.
12. The page states in text which parts are a sample, so a visitor's agent reading the HTML gets the same answer as a person.
