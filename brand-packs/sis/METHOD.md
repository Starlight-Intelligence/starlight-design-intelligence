# The Starlight method

What we do, what the technique is called, who published it, where our code does it, and what we have not measured. Every page that explains how we work takes its claims from here.

Status: proposed on 25 December 2026. All sources were read on that day at the address given. Read `PRODUCT-MARKETING.md` first for the buyer and the action on each page.

## The method in six steps

Agents make work quickly. The hard part is knowing which of it you can use. Our method moves that decision to the front: agree what counts as done, let agents work inside limits, have an outsider check the result, and keep the record.

| Step | What happens | Technique | Published by | Where our code does it |
|---|---|---|---|---|
| 1. Choose the smallest setup | Start with one agent. Add a team only when the job splits into independent parts. | Architecture and task alignment | Google Research, Google DeepMind and MIT [1]; Anthropic [2] | Planner on `/build`: fixed rules, no model |
| 2. Write the acceptance contract | State the result, the limits and the tests before any agent starts. | Success criteria before the run; evals | Anthropic [3] | Kernel `src/contract.mjs`: the contract's id is the hash of its content |
| 3. Give each role its own context | A planner, a maker and a checker each see what their job needs. | Orchestrator and workers; context engineering | Anthropic [2] [4] | Agent files and skills in the open `SKILL.md` format [5] |
| 4. Contain the agents | Limit what an agent can reach. Ask a person only for actions that are sensitive or cannot be undone. | Containment first; approval by risk | Anthropic [6]; OpenAI [7] | Kernel `src/acceptance.mjs`: separate clone by default, container without network when the contract asks for it |
| 5. Check with an outsider | An agent from another AI company reviews the work, and the contract's own tests run against it. | Evaluator separate from generator | Anthropic [8]. We add the rule that it comes from another company | Kernel `src/policy.mjs` refuses a maker and a checker from the same company |
| 6. Keep the record | A signed receipt names the exact work, contract, checker and rules. Failures become the next tests. | Traces to evals | OpenAI [9] | Kernel `src/receipt.mjs`: Ed25519 signature; `src/experience.mjs`: a lesson is reused only after a person accepts it |

Kernel claims were checked at commit `5996013`. Its tests finished with no failures and two skipped on 25 December 2026.

## Findings a page may quote

Always give the condition with the number.

- **More agents can make it worse.** Compared with one agent, a coordinated team scored 80.8% higher on a finance benchmark and 39% to 70% lower on a planning benchmark whose steps depend on each other. The study ran 260 setups on six benchmarks with models up to GPT-5, Gemini 2.5 Pro and Claude Sonnet 4.5. [1]
- **Teams cost more.** Anthropic's research system used about 15 times the tokens of a chat. A single agent used about 4 times. [10]
- **Agents praise their own work.** "Agents reliably skew positive when grading their own work." Anthropic also found the separate checker too lenient until it was tuned. [8]
- **People stop reading approval prompts.** Users accept 93% of Claude Code's permission prompts. Anthropic gives no sample size or period. [11]
- **Copies of one model make the same mistake.** In a lab setting, 18 of 30 agents chose the same git branch name. Claude models only. [12]
- **One good run is not reliability.** If each try works 75% of the time, three in a row work about 42% of the time. This is arithmetic. [3]
- **Start small with tests.** Anthropic recommends 20 to 50 tasks drawn from real failures. [3]

Do not quote:

- "17.2 times error amplification" from Google's blog. The current paper defines it as extra work estimated from token counts and finds no significant link with performance.
- 180 setups, four benchmarks or 80.9%. Those are from the earlier version.
- Anthropic's 90.2% gain for a research team without saying it is their internal test. Google's best web research result was a 9.2% gain.

## What we built, and what we use from others

We built the Kernel, which holds the acceptance contract, refuses a maker and a checker from the same company and signs the receipt. We also built the signature test for founders. Do not claim that nobody else works this way.

We use from others: the workflow patterns, separate evaluation, context engineering, containment, Agent Skills and the Model Context Protocol. Name the publisher and link the page.

"We use", "we follow" and "built on" are allowed. "Partner", "certified", "endorsed by" and an AI company's logo are allowed only after written acceptance into that company's programme.

## What we have not measured

- That a checker from another company finds more faults than one from the same company. The published evidence that copies of one model share mistakes supports the idea and does not prove our rule.
- That our method saves a customer time or money. We have no customer result to publish.
- That the signature test predicts later mistakes. Twenty pieces cannot catch a fault that is rare.
- How the whole system scores today. The last run in `starlight-evals` is from 10 June 2026 and is marked stale there.

## Known limits of the code

- The Kernel repository is private on 25 December 2026. Until it is public, no page may call it open source, link to it or print its clone command.
- By default the maker and the tests run under the operator's own user account. Code that sets out to reach the signing key can do so. Container isolation is a choice per contract.
- A receipt proves who signed which work under which contract. It does not prove that the work is good.

## How a page uses this

1. **Result.** What the reader has afterwards, in one sentence.
2. **Method.** The step or steps from the table, by name.
3. **Technology.** The parts that do it, by their real names.
4. **Evidence.** Our recorded run or a finding above, with its condition and link.
5. **Limits.** What this does not do, once, near the claim.
6. **Action.** One.

The order may change with the page. A short page can hold method, technology and evidence in one paragraph. A page with no evidence says what will be measured, and does not decorate.

### Sentences to rewrite

| Pattern | Example from our own pages | Write instead |
|---|---|---|
| A riddle or a dare | "Take one thing out, see what breaks" | Name the part and what it does: "The test suite is written before the agent starts, and the agent cannot edit it." |
| A nickname for a known idea | "The borrowed badge" | The real term with a plain explanation: "Prompt injection: text in a web page or file that tries to give your agent orders." |
| A metaphor where a mechanism belongs | "A contract, a rival and a signature in between" | "You write the tests first. An agent from another company reviews the change. The result is signed." |
| Two clipped sentences for effect | "It sounds sure. The evidence isn't there." | One sentence with the cause: "A fluent answer can lack a source, so ask for the source and its date." |
| A promise without a mechanism | "Good work shouldn't depend on who happened to be online" | What changes: "Your team's instructions live in versioned files that every member's agent loads." |

## Sources

1. Towards a Science of Scaling Agent Systems, version 3, 8 April 2026. https://arxiv.org/abs/2512.08296
2. Building effective agents, 19 December 2024. https://www.anthropic.com/research/building-effective-agents
3. Demystifying evals for AI agents, 9 January 2026. https://www.anthropic.com/research/demystifying-evals-for-ai-agents
4. Effective context engineering for AI agents, 29 September 2025. https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
5. Agent Skills specification, no date shown. https://agentskills.io/specification
6. How we contain Claude across products, 25 May 2026. https://www.anthropic.com/research/how-we-contain-claude
7. A practical guide to building agents, page dated 15 January 2026. https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/
8. Harness design for long-running apps, 24 March 2026. https://www.anthropic.com/research/harness-design-long-running-apps
9. Build an agent improvement loop with traces, evals and Codex, 12 May 2026. https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop
10. How we built our multi-agent research system, 13 June 2025. https://www.anthropic.com/research/multi-agent-research-system
11. How we built Claude Code auto mode, 25 March 2026. https://www.anthropic.com/research/claude-code-auto-mode
12. Patterns and problems in emerging multiagent systems, 13 August 2026. https://www.anthropic.com/research/multiagent-systems

Model Context Protocol: an open standard run as a Linux Foundation series with named maintainers. https://modelcontextprotocol.io/community/governance

Several of these findings depend on the model. Anthropic calls context resets essential with Claude Sonnet 4.5 and unnecessary with Opus 4.5. Check the newest version of a source before quoting it more than three months after the date above.
