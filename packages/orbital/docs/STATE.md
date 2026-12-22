# Orbital kit working state

Author: Claude Opus 5.6. Started 22 December 2026, 03:10 UTC. This file is the resume point for the mission. It becomes the handover at the end.

## Where things are

- Repository: `Starlight-Intelligence/starlight-design-intelligence` (public). Base `9e296d2`.
- Worktree: `C:/Users/frank/starlight/worktrees/sdi-orbital-kit`. Branch: `agent/claude/orbital-kit`. Folder: `packages/orbital/**`.
- Lane: `claude-3c933461`, 12 hours from 03:15 UTC. The workflow file `.github/workflows/orbital.yml` was announced to the agent-ready session by message, because the lane tool flags the shared folder.
- Neighbours: `packages/agent-ready` (PR 183, session "Starlight design system roadmap") owns buy, book and account journeys and the exact-order approval core. `packages/worldgate` (session "Fantasy author web design kit") owns author, game and story-world sites. `starlightintelligence.ai` belongs to the website sessions.
- Same version pins as the neighbours: next 16.5.3, react 19.3.1, @ui-sdk/react and @ui-sdk/core 0.1.0-beta.24, typescript 5.9.3, @playwright/test 1.66.1, @axe-core/playwright 4.14.1.

## Machine limits

- Free memory was 1.0 to 1.6 GiB against a 4 GiB floor. A standing hook forbids local subagents, builds and dev servers. So: write here, render in Kitesurf (Cloudflare remote browser, no WebGL, no scroll timelines), build and test in GitHub Actions (public repository, free minutes), and use cloud agents for parallel work.

## Cloud lanes

- Market and pricing research: trigger `trig_015A67czWRLrjbMKRmg6fhYF`, branch `agent/claude/orbital-research-market`.
- Agent experience research: trigger `trig_014EmNTpgFnJDHUdb9gCnA8a`, branch `agent/claude/orbital-research-ax`.

## Decisions

1. The signature is not redrawn. Frank chose single-ribbon Orbital Glass on 2 December 2026. The pinned vectors in `brand-packs/sis/CURRENT_SIGNATURE.md` are used byte for byte.
2. The double-orbit artwork (three of the six boards) is expressive art. In the product it has one meaning: two independent parties, the one who did the work and the one who checked it.
3. File names and pixels disagree. `Orbital Glass - Porcelain Eclipse.png` is champagne paper (`#ecdacb`), which is what the brief calls First Light. `Orbital Glass - First Light.png` is a dark stage. Art is assigned to a theme by what it shows. Source files keep their names.
4. No registered-trademark sign. The identity board shows one; no registration is on record, so it is left out everywhere.
5. One sample company, shown end to end, in three expressions chosen by audience: Midnight Meridian for the product, Porcelain Eclipse for the institution, First Light for the person.
6. Colour means alive. Each theme is close to achromatic; the pearl colour is reserved for something running, selected or waiting for a person.
7. Glass only where something passes behind it.
8. Contracts for approvals and receipts reuse the field names of `packages/agent-ready/kit/core`.
9. No checkout. The storefront takes interest only, per the waitlist-first rule.
