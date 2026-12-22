# Agent experience patterns: evidence for the Orbital kit

Byline: Claude Opus 5.6, 22 December 2026

The three patterns nobody handles well, among the products whose documentation I could open, are independent verification, cost and usage across several agents, and recoverable interruption. For verification, separate reviewers exist, but none of the interfaces I read marks a self-reported result apart from a checked one or turns a pass stale after a change. For cost, estimates and session limits exist, but I found no product that shows an estimate and a limit for each subagent before it starts. For interruption, stop may only close the connection, undo covers only some changes, and an action with an unknown outcome is described in developer documentation but has no named interface state in the toolkits I read. Orbital can do better by making self-reported, estimated and outcome unknown visible states. This conclusion is limited: the network policy blocked 11 hosts, so ChatGPT, Cursor, Devin, Linear and others were not assessed.

## How to read this

- Every source was read on 2026-12-22. Links to GitHub files are fixed to the commit I read.
- For Vercel, AG-UI, A2UI, MCP, OpenAI, LangChain, GitHub and WAI-ARIA, I read the documentation source files in the public repositories because the documentation sites were blocked. The published pages may differ slightly.
- Issue reports are accounts from individual people. They show that a failure was reported, not how common it is.
- State lists and rules are my recommendations, drawn from the evidence. They are not vendor lists unless the text says so.
- Statements about our repository come from `examples/sis-living-library/agent/src/contracts.ts`, and from `components.tsx`, `ag-ui.ts` and the README beside it.
- AI Elements states that this repository is being retired at the end of November 2026 in favor of a version from shadcn/ui. Do not build on the old package. Source: [AI Elements README](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/README.md), read 2026-12-22.

## The twelve patterns

### 1. Intent capture

**(a) What the best products do**

- MCP elicitation separates three answers: accept, decline and cancel. Clients must let people review and change a form before it is sent, and secrets must go through a URL, not a form. Source: [MCP elicitation 2026-07-28](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/fb2bcf7ed6be7c262d60b4323690b08d08b8c1ad/docs/specification/2026-07-28/client/elicitation.mdx), read 2026-12-22.
- Claude Code plan mode reads and proposes first. The person can edit the plan, approve it with a chosen permission mode, or keep planning. Source: [Claude Code permission modes](https://code.claude.com/docs/en/permission-modes), read 2026-12-22.
- LangChain has a separate respond decision for tools that ask the person something, and warns against using it to refuse an action, because the model reads it as success. Source: [LangChain frontend human in the loop](https://github.com/langchain-ai/docs/blob/e3c41b4045d50faf648d6f4dffb2628199414769/src/oss/langchain/frontend/human-in-the-loop.mdx), read 2026-12-22.

**(b) Reported failure**

- A person reported that a question dialog closed itself after about 60 seconds while they were still answering, and partial answers were sent. The maintainer says version 2.1.200 fixed it. Source: [claude-code issue 73490](https://github.com/anthropics/claude-code/issues/73490), read 2026-12-22.

**(c) States to cover**

`draft`, `submitting`, `question_open`, `partly_answered`, `answered`, `declined`, `dismissed`, `expired_unanswered`, `plan_ready`, `plan_edited`, `plan_approved`, `failed_draft_kept`.

Declined, dismissed and expired are three different facts. An expired question must never be recorded as an answer.

**(d) Keyboard and screen reader**

- In screen reader mode, menus become numbered lists with a stated range, and an invalid number is announced and can be retried. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.
- If a question opens as a modal dialog, focus moves inside, Tab stays inside, Escape closes it, and focus returns to the control that opened it. Source: [WAI-ARIA APG dialog modal](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/dialog-modal/dialog-modal-pattern.html), read 2026-12-22.

**(e) Rule**

Restate the goal, limits and definition of done as an editable plan, and never treat silence as an answer.

**(f) Our contracts**

- Covered: The transcript component keeps the draft when sending fails. `proposalSchema` carries `scope` and exact `arguments` for one action.
- Missing: No type for a goal, a constraint, a question or a plan. Nothing distinguishes decline from dismiss. `BrowserActivity` shows a plan as plain strings that cannot be edited or approved.

### 2. Transparent execution

**(a) What the best products do**

- AI SDK gives each tool part a named state: `input-streaming`, `input-available`, `approval-requested`, `approval-responded`, `output-available`, `output-error` and `output-denied`. Source: [AI SDK tool usage](https://github.com/vercel/ai/blob/382a415a50546d406089df7392668d04043f327d/content/docs/04-ai-sdk-ui/03-chatbot-tool-usage.mdx), read 2026-12-22.
- GitHub Copilot links each agent commit to its session log, so a reviewer can go from a change to the reason for it. Source: [GitHub Copilot manage and track agents](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/how-tos/copilot-on-github/use-copilot-agents/manage-and-track-agents.md), read 2026-12-22.
- AG-UI has separate event families for lifecycle, text, tool calls, state, activity, reasoning and subagents, so a client does not have to parse prose to learn what happened. Source: [AG-UI events](https://github.com/ag-ui-protocol/ag-ui/blob/ba56da743b1522fb938ba529e04f0d5d9a720915/docs/concepts/events.mdx), read 2026-12-22.

**(b) Reported failure**

- A person reported summaries that did not match the tool output beneath them, such as inflated counts and partial searches described as complete. The evidence is their own estimate, and the issue was closed as a duplicate. Source: [claude-code issue 39981](https://github.com/anthropics/claude-code/issues/39981), read 2026-12-22.

**(c) States to cover**

`input_streaming`, `input_ready`, `awaiting_approval`, `approved_not_run`, `running`, `succeeded`, `failed`, `denied`, `cancelled`, `outcome_unknown`.

Arguments received, approval given and work done are separate steps. Outcome unknown is needed when the process stops after the call was sent.

**(d) Keyboard and screen reader**

- Use a real button with `aria-expanded` for step details. Enter and Space toggle it. Source: [WAI-ARIA APG disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html), read 2026-12-22.
- AI Elements sets `role="log"` on the conversation container, as our transcript does. Source: [AI Elements conversation source](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/packages/elements/src/conversation.tsx), read 2026-12-22.
- Every line starts with a spoken label such as tool or tool error, and no meaning depends on color alone. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.

**(e) Rule**

Show what was asked, what ran and what came back as three separate facts, and link the summary to the raw result.

**(f) Our contracts**

- Covered: `ToolStep` has pending, running, complete and failed. The AG-UI adapter correctly refuses to treat the end of argument streaming as proof of execution.
- Missing: No denied, cancelled, awaiting approval or unknown state, no timestamps, and no link to raw output. In `ag-ui.ts` every tool result is marked complete, so a returned tool error is never shown as failed.

### 3. Long-running work

**(a) What the best products do**

- MCP tasks return a durable task ID that survives a disconnect, with five states: `working`, `input_required`, `completed`, `failed` and `cancelled`. Source: [MCP tasks extension](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/fb2bcf7ed6be7c262d60b4323690b08d08b8c1ad/docs/extensions/tasks/overview.mdx), read 2026-12-22.
- Claude Code agent view keeps sessions running without a terminal, puts the ones that need input first, and lets a person peek and reply without opening the full session. Source: [Claude Code agent view](https://code.claude.com/docs/en/agent-view), read 2026-12-22.
- LangChain separates `disconnect()`, which leaves the run going, from `stop()`, which cancels the run on the server. Source: [LangChain join and rejoin](https://github.com/langchain-ai/docs/blob/e3c41b4045d50faf648d6f4dffb2628199414769/src/oss/langchain/frontend/join-rejoin.mdx), read 2026-12-22.

**(b) Reported failure**

- People reported that stop no longer stopped generation once resumable streams were on. The maintainer explained that the server cannot tell a deliberate stop from a closed tab without a separate signal. Source: [vercel/ai issue 6502](https://github.com/vercel/ai/issues/6502), read 2026-12-22.
- The AI SDK page now warns about this and tells builders to add a dedicated stop endpoint. Source: [AI SDK resume streams](https://github.com/vercel/ai/blob/382a415a50546d406089df7392668d04043f327d/content/docs/04-ai-sdk-ui/03-chatbot-resume-streams.mdx), read 2026-12-22.

**(c) States to cover**

`queued`, `starting`, `running`, `running_unattended`, `reconnecting`, `needs_input`, `paused`, `stopping`, `stopped`, `completed`, `failed`, `expired`.

Stopping is its own state. MCP says cancellation is cooperative, so a stop request is not proof of a stop.

**(d) Keyboard and screen reader**

- In screen reader mode, the terminal bell rings when a reply ends, when a prompt needs an answer, and when a tool that ran longer than five seconds finishes. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.
- Do not put a ticking timer in a live region. A person reported NVDA announcing the elapsed time about once a second. The issue was closed for inactivity. Source: [claude-code issue 72698](https://github.com/anthropics/claude-code/issues/72698), read 2026-12-22.
- A meter must not be used for task progress. Use the progressbar role. Source: [WAI-ARIA APG meter](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/meter/meter-pattern.html), read 2026-12-22.

**(e) Rule**

Give every run a durable ID and make leave, pause and stop three different controls with three different results.

**(f) Our contracts**

- Covered: `AgentView` has idle, running, blocked, complete, failed and cancelled. `Proposal.runId` ties a decision to a run.
- Missing: No run type in `contracts.ts`: no start time, last activity, heartbeat, reconnecting state or stopping state. The AG-UI view is described as ephemeral, so a reload loses it unless the host supplies it again.

### 4. Several agents at once

**(a) What the best products do**

- Claude Code groups sessions as pinned, ready for review, needs input, working and completed, and gives each its own worktree so edits do not collide. Source: [Claude Code agent view](https://code.claude.com/docs/en/agent-view), read 2026-12-22.
- AG-UI attributes every event to one invocation with `subagentRunId`, supports nesting, and marks a paused subagent as suspended, not finished. Source: [AG-UI subagents](https://github.com/ag-ui-protocol/ag-ui/blob/ba56da743b1522fb938ba529e04f0d5d9a720915/docs/concepts/subagents.mdx), read 2026-12-22.
- GitHub has one page to start, watch, steer and review several agent sessions, including agents from other vendors. Source: [GitHub Copilot agent management](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/agent-management.md), read 2026-12-22.

**(b) Reported failure**

- Anthropic lists the problems itself: two teammates editing one file overwrite each other, task status can lag and block dependent work, and a lead can stop before the work is done. Source: [Claude Code agent teams](https://code.claude.com/docs/en/agent-teams), read 2026-12-22.

**(c) States to cover**

`unknown`, `queued`, `idle`, `working`, `needs_input`, `waiting_on_agent`, `suspended`, `ready_for_review`, `completed`, `failed`, `stopped`.

Blocked should be split: waiting for a person, waiting for another agent and suspended need different actions.

**(d) Keyboard and screen reader**

- Arrow keys, Home and End move between rows, Enter opens a session, Space toggles a preview, and a question mark lists the shortcuts. Source: [Claude Code agent view](https://code.claude.com/docs/en/agent-view), read 2026-12-22.
- For a long activity stream, the feed pattern gives each item an article role, a label and its position, with Page Up and Page Down between items. Source: [WAI-ARIA APG feed](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/feed/feed-pattern.html), read 2026-12-22.

**(e) Rule**

Order agents by who needs a person, and attribute every message, file and approval to one agent run.

**(f) Our contracts**

- Covered: `MissionAgent` has an identity, a role, a status and an evidence string. The honest `unknown` status is worth keeping.
- Missing: No parent, run ID, current task, dependency, file ownership or handoff. No failed, stopped or needs-input status. `blocked` hides who must act. `evidence` is free text and cannot be checked.

### 5. Source-backed output

**(a) What the best products do**

- GitHub Copilot stores repository facts with citations to the code that supports them, and checks those citations against the current branch before use. Source: [GitHub Copilot memory](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/prompting-and-context/copilot-memory.md), read 2026-12-22.
- AI Elements has an inline citation with title, URL, description and an optional quote, placed next to the claim. Source: [AI Elements inline citation](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/apps/docs/content/components/%28chatbot%29/inline-citation.mdx), read 2026-12-22.
- GitHub Copilot automations record a reason and a confidence level for each issue change. This is a rationale, not a source. Source: [GitHub Copilot rationale and approvals](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automation-rationale-and-approvals.md), read 2026-12-22.

**(b) Reported failure**

- One curated list says deep research systems give nonexistent URLs or wrong metadata in 3 to 18 percent of citations. The page does not tie the figure to a named paper, so treat it as weak evidence. Source: [citation fabrication list](https://github.com/Vamshidhar3467/awesome-citation-fabrication), read 2026-12-22.
- The same component page says models do not naturally answer with inline citations and that the AI SDK has no built-in support for them. Source: [AI Elements inline citation](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/apps/docs/content/components/%28chatbot%29/inline-citation.mdx), read 2026-12-22.

**(c) States to cover**

`uncited`, `cited_not_checked`, `checking`, `supported`, `partly_supported`, `not_supported`, `sources_disagree`, `unreachable`, `stale`.

A link that opens is not the same as a link that supports the claim.

**(d) Keyboard and screen reader**

- Avoid this: the citation opens from a hover card around a badge, and the badge renders as a `span` by default. From the source, it does not look reachable by keyboard. I did not test it in a browser. Source: [AI Elements inline citation source](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/packages/elements/src/inline-citation.tsx), read 2026-12-22.
- Open source details from a button that works with Enter and Space, not from hover alone. Source: [WAI-ARIA APG disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html), read 2026-12-22.

**(e) Rule**

Attach each claim to the passage that supports it, with the date it was read and a support verdict.

**(f) Our contracts**

- Covered: This is our strongest area. Every comparison row and report finding must point to a listed HTTPS source with an excerpt, and unknown or duplicate IDs are rejected.
- Missing: No read date, publisher, passage location or support verdict. A finding can have only one source, so agreement and disagreement cannot be shown. The schema proves a source is listed, not that it supports the claim.

### 6. Approval and authorization

**(a) What the best products do**

- AG-UI interrupts carry an ID, reason, message, response schema and expiry. A resume must answer every open interrupt, be safe to replay, and may include edited arguments when the schema allows it. Source: [AG-UI interrupts](https://github.com/ag-ui-protocol/ag-ui/blob/ba56da743b1522fb938ba529e04f0d5d9a720915/docs/concepts/interrupts.mdx), read 2026-12-22.
- AI SDK checks the input and policy again before running, and can sign an approval so it only fits the same tool, call and arguments. Source: [AI SDK tool approvals](https://github.com/vercel/ai/blob/382a415a50546d406089df7392668d04043f327d/content/docs/03-agents/06-tool-approvals.mdx), read 2026-12-22.
- OpenAI Agents SDK says to keep run state on the server, take reviewer identity from the session, and use up each pending request once. Source: [OpenAI Agents SDK human in the loop](https://github.com/openai/openai-agents-js/blob/fec077b7649d702e8c6fb3b75710d5a407152c9d/docs/src/content/docs/guides/human-in-the-loop.mdx), read 2026-12-22.

**(b) Reported failure**

- A person reported that the desktop prompt made the permanent grant the main button and hid the one-time grant in a menu. Some later comments say the one-time choice came back. Source: [claude-code issue 102136](https://github.com/anthropics/claude-code/issues/102136), read 2026-12-22.
- People reported that an always-allow choice was not saved, so the same prompt returned. The issue was closed for inactivity. Source: [claude-code issue 16762](https://github.com/anthropics/claude-code/issues/16762), read 2026-12-22.

**(c) States to cover**

`proposed`, `viewed`, `edited`, `approving`, `approved_once`, `approved_for_scope`, `rejected_with_reason`, `expired`, `superseded`, `denied_by_policy`, `auto_approved`, `acknowledgement_unknown`, `executed`, `execution_failed`.

Approved and executed are separate. Automatic decisions must also be visible.

**(d) Keyboard and screen reader**

- For an approval that must interrupt, use role `alertdialog` with a label and an `aria-describedby` that points to the message. Source: [WAI-ARIA APG alertdialog](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/alertdialog/alertdialog-pattern.html), read 2026-12-22.
- When the action is hard to reverse, put first focus on the least destructive choice. Source: [WAI-ARIA APG dialog modal](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/dialog-modal/dialog-modal-pattern.html), read 2026-12-22.
- Read a proposed change line by line in plain text before asking for the answer. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.

**(e) Rule**

Bind each decision to the exact action, version and person, make one-time approval the default, and show the receipt separately.

**(f) Our contracts**

- Covered: `proposalSchema` has a revision, run, tool, scope, exact arguments and expiry. The component sends the exact envelope back, blocks double clicks and expired proposals, and says that approval is not execution.
- Missing: No interrupt ID, risk level, reversibility, reviewer, reason for rejection, edited arguments, approval length, policy result or execution receipt. `Decision` has two values. Several open interrupts cannot be listed, although AG-UI requires one resume to cover them all.

### 7. Context and memory visibility

**(a) What the best products do**

- Claude Code shows a message when it saves or recalls memory. Files are plain Markdown that people can open, edit and delete from `/memory`, and memory can be turned off. Source: [Claude Code memory](https://code.claude.com/docs/en/memory), read 2026-12-22.
- GitHub Copilot separates shared repository facts from personal preferences and documents who can see, create and delete each. Source: [GitHub Copilot memory](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/prompting-and-context/copilot-memory.md), read 2026-12-22.
- AI Elements shows how full the context window is, with a breakdown by token type. Source: [AI Elements context](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/apps/docs/content/components/%28chatbot%29/context.mdx), read 2026-12-22.

**(b) Reported failure**

- A person found a memory file about three months old still loading in every session, with no sign of its age. The issue was closed for inactivity. Source: [claude-code issue 85075](https://github.com/anthropics/claude-code/issues/85075), read 2026-12-22.

**(c) States to cover**

`off`, `empty`, `loaded`, `used_in_this_answer`, `proposed_to_save`, `saved`, `conflicting`, `stale`, `truncated_or_compacted`, `excluded`, `deleting`, `deleted`.

Loaded and used are different. Compaction must be visible because it can drop instructions.

**(d) Keyboard and screen reader**

- List what is in context behind a labelled button with `aria-expanded`. Source: [WAI-ARIA APG disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html), read 2026-12-22.
- Give a context gauge the meter role, a label, and `aria-valuetext` when a percentage alone is not clear. Source: [WAI-ARIA APG meter](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/meter/meter-pattern.html), read 2026-12-22.

**(e) Rule**

Show which memories shaped an answer, with origin, age and scope, and let the person correct or remove them there.

**(f) Our contracts**

- Covered: `BrowserActivity` shows when page context was captured.
- Missing: No context item or memory type at all. We cannot show what the agent read, what it remembers, how old it is, who can see it or what was dropped.

### 8. Cost and usage

**(a) What the best products do**

- Claude Code shows estimated session cost by model, labels it as an estimate that is not a bill, and attributes plan usage to skills, subagents, plugins and servers. Source: [Claude Code costs](https://code.claude.com/docs/en/costs), read 2026-12-22.
- GitHub Copilot CLI takes a credit limit per session, makes the next call a final answer without tools at 90 percent, then stops and lets the person raise the limit. It says the limit is soft. Source: [GitHub Copilot session limit](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/how-tos/copilot-cli/use-copilot-cli/set-session-limit.md), read 2026-12-22.
- AI Elements estimates cost from token counts and shows it with context use. Source: [AI Elements context](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/apps/docs/content/components/%28chatbot%29/context.mdx), read 2026-12-22.

**(b) Reported failure**

- A person reported three background agents using about 1.7 million tokens. In their words, "Nothing required the model to state their cost or get approval first". Source: [claude-code issue 94013](https://github.com/anthropics/claude-code/issues/94013), read 2026-12-22.
- Anthropic says teams use about seven times the tokens of a standard session when teammates run in plan mode. Source: [Claude Code costs](https://code.claude.com/docs/en/costs), read 2026-12-22.

**(c) States to cover**

`unknown`, `estimated_before_start`, `measuring`, `estimated`, `measured`, `near_limit`, `final_answer_only`, `limit_reached`, `limit_raised`, `billed`, `last_known`.

Unknown is a real state. Estimated, measured and billed must not look alike.

**(d) Keyboard and screen reader**

- Budget used against a fixed limit is a valid meter. Spend with no limit is not, so show it as text. Source: [WAI-ARIA APG meter](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/meter/meter-pattern.html), read 2026-12-22.
- Claude Code gives the cost summary at exit in screen reader mode, not every turn. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.
- The live token count beside the spinner is hidden in screen reader mode. Source: [Claude Code costs](https://code.claude.com/docs/en/costs), read 2026-12-22.

**(e) Rule**

Show an estimate and a limit before work starts, include every subagent, and always label estimate, measured or billed.

**(f) Our contracts**

- Covered: The README is honest that token and cost figures in the demo are unknown, and gives the host the duty to enforce spend.
- Missing: No usage, budget or limit type. `cost` in a comparison row is a score from 0 to 100, not money, and its name invites confusion.

### 9. Recoverable errors and interruption

**(a) What the best products do**

- Claude Code offers separate restore choices for code, conversation or both, and lists what it cannot restore. Source: [Claude Code checkpointing](https://code.claude.com/docs/en/checkpointing), read 2026-12-22.
- GitHub Copilot CLI restores only files it changed and skips any file that no longer matches what it last wrote. It warns that rewinding cannot be undone. Source: [GitHub Copilot roll back changes](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/how-tos/copilot-cli/use-copilot-cli/roll-back-changes.md), read 2026-12-22.
- AI SDK says an approved call with no result has an unknown outcome and must be checked with the outside system before it is run again. Source: [AI SDK tool approvals](https://github.com/vercel/ai/blob/382a415a50546d406089df7392668d04043f327d/content/docs/03-agents/06-tool-approvals.mdx), read 2026-12-22.

**(b) Reported failure**

- Anthropic documents the gaps: files changed only by shell commands and most subagent edits are not restored, and a restore can discard later edits made by a person. Source: [Claude Code checkpointing](https://code.claude.com/docs/en/checkpointing), read 2026-12-22.
- LangGraph runs a node again from its start after an interrupt, so code before the pause runs twice. Source: [LangGraph interrupts](https://github.com/langchain-ai/docs/blob/e3c41b4045d50faf648d6f4dffb2628199414769/src/oss/langgraph/interrupts.mdx), read 2026-12-22.

**(c) States to cover**

`retrying`, `waiting_for_limit`, `interrupted_by_person`, `connection_lost`, `failed_no_effect`, `failed_partial_effect`, `outcome_unknown`, `reconciling`, `restorable`, `partly_restorable`, `not_restorable`, `restored`.

The key question after a failure is whether anything changed in the outside world.

**(d) Keyboard and screen reader**

- Use role `alert` for errors, do not move focus, do not make alerts disappear on their own, and keep them rare. Source: [WAI-ARIA APG alert](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/alert/alert-pattern.html), read 2026-12-22.
- Escape first shows a reminder and a second press cancels the work. On a permission dialog one press denies. Source: [GitHub Copilot roll back changes](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/how-tos/copilot-cli/use-copilot-cli/roll-back-changes.md), read 2026-12-22.

**(e) Rule**

After any stop or failure, say what changed, what did not and what is unknown before offering retry or undo.

**(f) Our contracts**

- Covered: `BoundApproval` is better than the norm here. If the host does not acknowledge, it stays locked and tells the person to check the run before asking again.
- Missing: No error type: no code, cause, effect, retry safety or recovery action. No checkpoint or undo type. When a run fails, tools in `AgentView` keep their last status, so a step can still read as running.

### 10. Artifact creation and editing

**(a) What the best products do**

- Claude Code artifacts keep one address across updates. A publish built on an older copy is refused and must be merged. New pages are private until shared. Source: [Claude Code artifacts](https://code.claude.com/docs/en/artifacts), read 2026-12-22.
- MCP Apps put interactive pages in a sandboxed frame with declared network access, and negotiate inline, fullscreen and picture-in-picture views. Source: [MCP Apps specification](https://github.com/modelcontextprotocol/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx), read 2026-12-22.
- A2UI sends data against a named component catalog, and each component can carry a label, description and live-region setting. Source: [A2UI 1.0 protocol](https://github.com/google/a2ui/blob/e5b34f59902b75d491eb3a9221aefa97351d8ab4/specification/v1_0/docs/a2ui_protocol.md), read 2026-12-22.

**(b) Reported failure**

- The vendor documents the conflict case directly: when an editor publishes while the agent holds an older copy, the older one must be refused. Source: [Claude Code artifacts](https://code.claude.com/docs/en/artifacts), read 2026-12-22.
- The AI Elements artifact documentation describes a container with a header, actions and content. It has no version, conflict or author props. Source: [AI Elements artifact](https://github.com/vercel/ai-elements/blob/3f8282d135ca36a51120a3400c9ff5e12bc1dc51/apps/docs/content/components/%28code%29/artifact.mdx), read 2026-12-22.

**(c) States to cover**

`empty`, `generating`, `partial`, `ready`, `invalid`, `unsupported`, `editing_by_person`, `editing_by_agent`, `unsaved`, `saving`, `saved`, `conflict`, `superseded`, `shared`, `exported`.

Both a person and an agent can hold the pen, so the conflict state is required.

**(d) Keyboard and screen reader**

- If comparison cells can be edited, use the grid pattern. If they only display data, use a plain table. Source: [WAI-ARIA APG grid](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/grid/grid-pattern.html), read 2026-12-22.
- Set live regions per component to off, polite or assertive, so streaming content does not all announce. Source: [A2UI 1.0 protocol](https://github.com/google/a2ui/blob/e5b34f59902b75d491eb3a9221aefa97351d8ab4/specification/v1_0/docs/a2ui_protocol.md), read 2026-12-22.

**(e) Rule**

Give each artifact an ID, a version and an author for every change, and refuse a write based on an old version.

**(f) Our contracts**

- Covered: `artifactSchema` is a strict list of two kinds, with size limits and no code evaluation. The report exports to Markdown with escaped text.
- Missing: No artifact ID, version, author, change history, sharing state or saved state. `ComparisonArtifact` changes a weight locally and the change is lost. There is no partial state while streaming.

### 11. Independent verification

**(a) What the best products do**

- GitHub Copilot has a critic that uses a different model by default, can read but not edit, and sorts findings into blocking, non-blocking and suggestions. Source: [GitHub Copilot second opinion](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/getting-a-second-opinion.md), read 2026-12-22.
- GitHub stops the person who asked Copilot for a pull request from approving it, and the agent cannot approve or merge. Source: [GitHub Copilot risks and mitigations](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/security-governance-and-network-settings/risks-and-mitigations.md), read 2026-12-22.
- Claude Code guidance asks for evidence such as the command and its output, and for a reviewer that did not see the work being done. Source: [Claude Code best practices](https://code.claude.com/docs/en/best-practices), read 2026-12-22.

**(b) Reported failure**

- A person estimated that 20 to 30 percent of subagent reports held a claim that did not match the tool output. No controlled test was given. Source: [claude-code issue 39981](https://github.com/anthropics/claude-code/issues/39981), read 2026-12-22.
- GitHub warns that its own reviewer can miss problems, report false ones and suggest wrong fixes. Source: [GitHub Copilot responsible use](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/responsible-use/agents.md), read 2026-12-22.

**(c) States to cover**

`not_checked`, `self_reported`, `check_queued`, `checking`, `passed`, `passed_with_findings`, `failed`, `inconclusive`, `stale_after_change`, `waived_by_person`.

Self-reported is not passed. Any later change must move a pass to stale.

**(d) Keyboard and screen reader**

- Give each verdict a word, not only a color or icon. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.
- Put the evidence behind a labelled button next to the verdict. Source: [WAI-ARIA APG disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html), read 2026-12-22.

**(e) Rule**

Never let the maker's own word show as a pass: name the checker, the check, the evidence and the version checked.

**(f) Our contracts**

- Covered: `MissionAgent.evidence` gives a place for text, and the README keeps local checks apart from live acceptance.
- Missing: No verification type. Nothing records who checked, how, against which version or whether the checker was independent. `complete` can be read as correct.

### 12. User control and trust

**(a) What the best products do**

- Claude Code has six named modes, deny rules that hold in every mode, and a fallback to asking after repeated blocks. Source: [Claude Code permission modes](https://code.claude.com/docs/en/permission-modes), read 2026-12-22.
- GitHub Copilot automations have four levels, from every change held for review to all applied, and default to cautious. Source: [GitHub Copilot rationale and approvals](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automation-rationale-and-approvals.md), read 2026-12-22.
- The UI SDK bridge lets an app mark controls that need a person, hide secrets, see that a change came from an agent and refuse it. Source: [UI SDK agent-ready skill](https://github.com/vercel-labs/ui/blob/c6507be6c850ecf69147101ec01d8b8aeff181c6/packages/core/skills/ui-sdk/references/agent-ready.md), read 2026-12-22.

**(b) Reported failure**

- GitHub states the limit plainly: "Approvals are a workflow convenience, not a security control." Source: [GitHub Copilot rationale and approvals](https://github.com/github/docs/blob/c31498743de93403add24bf4f5ffcfe7812433c4/content/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automation-rationale-and-approvals.md), read 2026-12-22.
- Anthropic warns that limits stated only in conversation can be lost when the context is compacted, and says to use a deny rule. Source: [Claude Code permission modes](https://code.claude.com/docs/en/permission-modes), read 2026-12-22.

**(c) States to cover**

`read_only`, `ask_each_time`, `ask_above_threshold`, `automatic_within_scope`, `paused`, `person_has_control`, `agent_has_control`, `handing_over`, `blocked_by_policy`, `revoked`.

The current level and who is acting must always be visible.

**(d) Keyboard and screen reader**

- Announce the new permission mode once when a person cycles it. Claude Code notes a gap: a mode set by a command is not announced. Source: [Claude Code accessibility](https://code.claude.com/docs/en/accessibility), read 2026-12-22.
- Give every control a unique accessible name. The same names serve screen readers and agents. Source: [UI SDK agent-ready skill](https://github.com/vercel-labs/ui/blob/c6507be6c850ecf69147101ec01d8b8aeff181c6/packages/core/skills/ui-sdk/references/agent-ready.md), read 2026-12-22.

**(e) Rule**

Always show who is in control and what the agent may do, and enforce limits outside the model.

**(f) Our contracts**

- Covered: The README says a UI decision never grants server authority, which is the right rule. Endpoints are limited to the same origin.
- Missing: No autonomy level, grant, policy, revocation or control-holder type. The proposal scope is free text, so it can be read but not enforced.

## Two site types

### Private family office and concierge firms

Not verified. I opened no site in this category, so I list no examples and make no claim about first screens or what is overdone.

### Founder personal sites

Not verified. I opened no site in this category, so I list no examples and make no claim about first screens or what is overdone.

After 11 different hosts were refused, I stopped trying new ones. The twelve sites requested here were not attempted. Naming sites from memory would have broken the rule to list only pages opened. This section needs a new run with wider network access.

## What I could not verify

**Refused by the network policy, so not verified**

- ai-sdk.dev, elements.ai-sdk.dev, docs.ag-ui.com, docs.github.com, docs.langchain.com and openai.github.io. I read the public source files instead.
- ui-sdk.dev. I read the skill and the agents page in the vercel-labs/ui repository instead.
- help.openai.com: ChatGPT agent mode, tasks, memory and canvas.
- cursor.com: Cursor background agents.
- docs.devin.ai: Devin.
- linear.app: Linear agents.

**Not attempted after those refusals, so not verified**

- Gemini, Perplexity sources, Notion agents and Raycast AI.
- Claude projects and memory in the Claude app. The Claude findings here cover Claude Code only.
- Microsoft HAX guidelines, Google PAIR guidebook and Nielsen Norman research on AI trust. I opened the public [HAX Playbook repository](https://github.com/microsoft/haxplaybook), read 2026-12-22, but it holds a scenario tool from 2021 and not the guidelines, so I used nothing from it.
- All twelve example sites for the two site types.

**Read only in part**

- The Claude Code permission modes and agent view pages were cut at 100,000 characters. Their last sections, including the agent view limitations, were not read.
- I searched several long files for the relevant passages and did not read them from start to end. These include the A2UI and MCP Apps specifications, the AI SDK resume and tool usage pages, the LangChain and LangGraph pages, the GitHub responsible use page, and the Claude Code memory and best practices pages.

**Not tested**

- I ran no product. All behavior described is what documentation, source code or a reporter says.
- The keyboard problem in the AI Elements citation is inferred from source code.
- WAI-ARIA APG has patterns for the parts used here, but I did not find an APG pattern for a streaming agent transcript. Live-region choices for streaming text need testing with real screen readers.
- The statement that nobody handles three patterns well applies only to the products I could read.
