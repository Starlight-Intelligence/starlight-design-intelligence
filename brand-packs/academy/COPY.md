# Starlight Intelligence Academy editorial language

Starlight Intelligence Academy (`starlightintelligence.academy`) is the single applied operator and engineering gym for people building with coding agents. Lessons, drills, and cohort pages should sound like an experienced engineer walking a peer straight through a real failure case.

## Core loop on every module

State the three beats cleanly at the top of every drill and lab:

1. **Two-minute card:** prerequisites, exact files, and one real failure mode to inspect.
2. **Build in your own coding agent (BYOK):** the runnable workspace inside your local harness with your own keys.
3. **Second-vendor agent verification with browser quote-checking:** an independent model vendor checks your diff and verifies cited outputs directly in the browser.

## Progression language

- **Free production drills:** open failure-repair exercises you can run today.
- **Live arena and fault-injection labs:** reproducible multi-agent failures covering merge conflicts, stale context, spend caps, and retry loops.
- **Orchestrator Lab (guided cohort):** build a working multi-agent system you keep. Final programme naming is under review (`TASTE_FEEDBACK_LEDGER.jsonl`, 2026-12-24), so lead with what members build and verify. Link cleanly to `starlightintelligence.ai` for playbooks and managed Cloudflare tenants, and to `docs.starlightintelligence.ai` for contracts and specs.

## Sentence and evidence discipline

- Code-to-prose parity: every function, CLI command, and file path named in prose must exist verbatim in verified files.
- Separate learners (`starter/`, parallel hints) from educators (`audit`, answer keys, misconception diagnostics) under the `Two-Room Rule`.
- Real-workflow proof only: never use fictional stand-ins (`climbing gym`, `climbing gym cancellation`, `ceramics studio`, `Kestrel`, `Harbour Bakery`, `Salt Gate`) or beginner-quiz hooks (`"12 minutes"`, `"in one hour"`, `"school fair exercise"`).
- Label unbuilt tracks (`pending-audio-render`, unbuilt checkout) plainly, with at most **1** `"preview"` note on marketing pages. Technical caveats live on `docs.starlightintelligence.ai`.
- Sentence case everywhere, body >= 16px, and pass `verify_anti_slop.py --strict` with zero rhetorical contrast crutches, zero em-dash chains, and zero self-awarded `99/100` claims.
