# Independent review of the design decision queue

**Both implementations passed the observed interaction brief and tied at 12/12.** The predeclared tie-breaks also tied. The two candidates demonstrate different reusable interactions: A expands evidence in its row and retains the queue counts; B isolates the evidence in a modal and returns keyboard focus to its originating row after a decision. Neither required a package dependency.

| Predeclared criterion | A · inline ledger | B · modal ledger |
| --- | --- | --- |
| Evidence legibility | 2 · Item-specific motion timings and navigation evidence visible inline | 2 · Named dialog identifies the item and separates the observation from its actions |
| Decision causality | 2 · Counts moved from 2/0 to 1/1 to 0/2; row labels changed | 2 · Pending message moved from two to one to complete; both row labels changed |
| Persistence | 2 · Two decisions and exact reason survived reload | 2 · Two decisions and exact reason survived reload |
| Keyboard/error recovery | 2 · Blank confirmation focused the invalid textarea; all tested action controls showed a 2px outline | 2 · Same native validation, focus indication and correction; modal restored focus to item |
| Mobile | 2 · Touch journey completed; document width stayed at 390px; up to 77px vertical scroll | 2 · Touch journey completed; width stayed at 390px; underlying queue stayed in place |
| Brand fit | 2 · Contrasting title faces and champagne emphasis lead into the row and its evidence | 2 · Same material family; a separate evidence surface gives the decision visual priority |
| **Total** | **12** | **12** |

Chrome 158.0.8127.0 rendered both HTML files from loopback HTTP, with a fresh storage context per lane and viewport. Desktop used Tab and Enter. Mobile used touch at 390 × 844. The reviewer inspected the overview and expanded state on both layouts. Each replay rejected “Motion study,” recovered from blank confirmation, recorded a reason, accepted “Mobile navigation,” reloaded and reopened the saved reason. All four sessions completed without an observed page error. All evidence statements inside submissions are authored benchmark data.

| First observed local navigation | A | B |
| --- | ---: | ---: |
| 1440 × 900 desktop | 17.7 ms | 55.8 ms |
| 390 × 844 mobile emulation | 11.2 ms | 20.1 ms |

Metric is navigation start to DOMContentLoaded end, measured by PerformanceNavigationTiming; one unthrottled sample per cell in the first run. No real-device, field performance, screen-reader or production claim follows from these observations. Model cost, token use and maker time require separate runner telemetry.

[Rubric frozen before inspection](rubric.md) · [Desktop captures](desktop-comparison.jpg) · [Mobile captures](mobile-comparison.jpg) · [Interaction recording A](A-390-interaction.webp) · [Interaction recording B](B-390-interaction.webp)

The synchronized mobile recordings use rendered CDP screencast frames. Playback holds are clamped for legibility. Each lane/viewport JSON contains the candidate hash, visible text after each action, focus trace, dimensions, validation results and navigation timing. The review script expects sibling A and B folders, the local Python Playwright and Pillow packages, and Chromium; supply CHROMIUM_PATH when the executable requires an explicit path. Rerunning replaces the output files beside the script.
