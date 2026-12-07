# Review queue benchmark

Frozen before either candidate was opened. Anonymous lanes A and B receive the same content, browser and scenario. An independent reviewer selects a pending item, inspects evidence, attempts an empty rejection, supplies a reason, accepts the other item and reloads. Repeat at 1440 × 900 desktop and 390 × 844 mobile emulation. Use a clean browser context for each run. Exercise Tab, Enter and form keyboard navigation. Higher total wins. Break ties on keyboard/error recovery, then mobile, then evidence. Report an unresolved tie when these match.

| Dimension | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Evidence legibility | Item or evidence inaccessible | Evidence visible, but ambiguous or costly to find | Distinct, readable evidence tied to each selected item |
| Decision causality | Either decision missing or invalid rejection commits | Both decisions work but resulting status/count is ambiguous | Both change visible state and counts unambiguously |
| Persistence | Both decisions lost on reload | One result or rejection reason lost/hidden | Both outcomes and reason survive and can be inspected |
| Keyboard and recovery | Keyboard blocks a decision or empty rejection commits | Keyboard works but feedback/focus is unclear | Both actions keyboard-operable, empty rejection gives a recoverable, focus-visible error |
| Mobile | Overflow or occlusion prevents the task | Task possible with avoidable scroll/orientation friction | Complete at 390px without horizontal overflow, obscured controls or disorienting jumps |
| Brand fit | Generic or decorative layout displaces task | Ledger convention or requested material language is recognizable | Editorial ledger, graphite/ivory/champagne and hierarchy support review at both widths |

Eligibility requires both decisions, preserved outcomes and reason, and compliance with the maker envelope. Mandatory failures outrank aggregate scores. A prototype benchmark win is a bounded acceptance, independent of production readiness. Cold navigation timing uses PerformanceNavigationTiming.domContentLoadedEventEnd minus startTime from local HTTP Chromium; capture one sample per viewport without throttling (descriptive only).
