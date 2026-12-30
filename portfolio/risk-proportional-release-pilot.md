# Proposed release-risk observation pilot

Related issue: #178. This is report-only; existing review, branch protection, security, and owner-authorization gates remain fully in force. It is not a fast-track implementation or production permission.

Run `node scripts/report-release-risk.mjs <full-base-sha> <full-head-sha>` in an authorized checkout. The result identifies a narrow homepage path candidate for independent full-diff inspection, normal review, or full review. It does not inspect semantic metadata or confirm deployment, identity, security, provenance, repository adoption, or release approval. A candidate is not a low-risk verdict. Never feed these results to promotion, merge, or access-control decisions.

A proposed metadata-only classifier (`scripts/classify-metadata-fast-track.mjs`, contract in `evals/frontier-experience-review.md`) implements the narrow static literal check for opted-in metadata files and emits a `fast_track` signal in the scoped review workflow. It is inactive in every repository until that repository lands a reviewed base-branch `.starlight/frontier-fast-track.json` manifest; existing gates stay in force until then.

## Pilot acceptance

- Test known metadata-only, ordinary visual, mixed, sensitive, lifecycle and invalid cases.
- Compare suggestions against independent reviewers' actual verdicts on immutable revisions.
- Obtain a reviewed policy before building any enforcement integration. Governance, identity, security, legal, payment and unknown changes continue to use existing gates.
- Existing review controls remain in effect on every branch and project. The tool has no GitHub write action, gate output, deployment mutation or approval authority.

## Proposed classification direction

Low-risk changes earn streamlined review only when an independently checked complete diff establishes the narrow nonvisual scope, build and preview evidence is exact, and the owning release system authorizes publication. Normal functional and visual work retains relevant review. Identity, payment, auth, infrastructure, production permissions, governance, and ambiguity require full review.
