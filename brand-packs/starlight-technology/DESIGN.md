# Starlight Technology Design

- Editorial buying guides interrupted by exact comparison and compatibility artifacts.
- Evidence status and complete-system cost stay adjacent to each recommendation.
- Use neutral product photography only with clear rights and source records.
- Missing: evidence badges, compatibility matrix tokens, cost hierarchy, affiliate disclosure, and comparison reflow.

## Evidence status has one rank and one figure

"Evidence status stays adjacent to each recommendation" is this pack's third rule, and until now
each surface drew it differently. `EvidenceLadder` and `evidenceRank()` in `@starlight/materials`
(`packages/materials/src/evidence`, PR #144) make it one thing:

- four published states, in order: **inferred, source-backed, hands-on, owned-and-tested**;
- states are normalised before ranking (`owned_and_tested`, `Source Backed` and `HANDS-ON` all resolve),
  because a data file and a badge should not disagree over casing;
- **only the declared rung is filled.** Filling the rungs below would read as a history the record
  does not have, which is the failure this pack exists to prevent;
- an unknown or missing state draws nothing. A record that has not declared a state has no position on
  the scale, and the badge beside it stays the authority on the words.

Buying pages keep the badge's code and full label; the ladder only shows position at a glance.
