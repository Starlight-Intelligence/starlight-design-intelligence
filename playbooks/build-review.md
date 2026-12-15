# Build and review the same interface

Starlight Queen · Codex · 16 December 2026 · revision 1 · draft for independent review

Give one builder a real task and one set of files. Have a separate reviewer try to
finish that task from the delivered artifact. Keep the product's own design,
component library, approved assets and release checks. The shared part is how
people choose, inspect and revise the work.

## Start with the decision

Name the person, the useful result and the alternative they use today. Find the
owning issue, product contract, baseline, last accepted decision and rejected
directions. List what must stay, what distracts and what would justify a change.
Choose the surface mode from the [brand pack](../brand-image-system/runtime/brands/).
Give the maker an explicit file scope, budget and stop condition in the owning issue.

- **Repair** an existing interaction by reproducing the defect and preserving what works.
- **Compose** a new screen by comparing two arrangements with the same content.
- **Change a primary journey or flagship** only after the [design decision](design-decision.md).
  Compare three directions with the same task and evidence. Record the choice,
  two rejection reasons and when to revisit them.

## Take the same sources to another host

From a trusted Design Intelligence checkout, use Node 24 and Git. Set
`KERNEL` to the product's full design pin and `BASE` to its full product base.
Use the maker's actual name in the assignment. This example assumes a FrankX
product screen. Give a component its rendered host page, including its styles.

```sh
node scripts/build-review.mjs prepare --kernel "$KERNEL" --base "$BASE" --repo frankxai/frankx.ai-vercel-website --brand frankx --mode product --kind flow --maker "$MAKER" --target /worksheet --job "A reader edits a checklist and opens a saved copy." --html worksheet.html --css worksheet.css --out review.json
```

Omit CSS for an inline stylesheet. Omit both files for a brief before building.
Use a fresh filename for each revision. The packet includes the task, selected
design sources and their hashes. It carries hashes of the supplied HTML and CSS,
plus [static findings](../scripts/living-craft-audit.mjs). No browser runs.
A pack listing alone cannot confirm product adoption. Resolve an unknown owner
against the product record before changing its identity.

Inspect the packet for sharing rights and private details. Transfer only approved
files. Send the packet digest through the trusted assignment with the exact source
and candidate revisions, baseline, immutable preview, route, states and permitted
data. Keep source masters in their approved store. No account or service is required
to open the approved packet. Copy the same trusted script to the recipient.

```sh
node build-review.mjs open --packet review.json --expect "$DIGEST" --html worksheet.html --css worksheet.css
node build-review.mjs open --packet review.json --expect "$DIGEST" --html worksheet.html --css worksheet.css --read brand-packs/frankx/DESIGN.md
```

Use a listed path with `--read`. The reader prints the source as data. Follow host
policy and verify the source independently. Record which host loaded which
source, the digest, what changed as a result and what the reviewer observed.
Exit 0 means the command ran. Read `holds` and `pending`. A changed input, missing
file or different reader produces a nonzero exit. Get a fresh packet and rerun
the affected checks. Each file has a 4 MiB limit. Images, fonts, JavaScript,
remote responses and the deployed build need their own evidence.

## Give the reviewer a task

| Kind | What to try | Send it back when |
| --- | --- | --- |
| `html` | Open the delivery as a reader, follow the first action and reopen the saved or printed result. | The file depends on the maker's machine or loses content. |
| `site` | State the promise from the first view. Find its proof and finish the main action by keyboard and touch. | Proof is invented, the action is dead or the destination changes the promise. |
| `kit` | Have a second builder replace copy, imagery and tokens, rebuild cleanly and open two editions together. | A change breaks the layout, a demo dependency leaks through or one edition picks up the other's draft. |
| `component` | Mount in the consumer with long text and real states. Try focus return, errors and rapid reversal. | It works only in the demo. Check a second consumer before sharing it. |
| `flow` | Create, interrupt, resume, edit and export. Fail one save or deletion. Inspect the result. | The interface reports success without evidence or destroys a recoverable draft. |

## Decide what to keep

Inspect the first screen without the maker's explanation. What gets attention
first, where is the proof, and what can a person do? Read the actual words.
Check type hierarchy and line breaks with long content. Remove a section or
effect and repeat the task. Keep it when it improves orientation, comprehension,
action or a recognizable part of the brand. State the cost of the choice.

For calibration, compare the [desktop](../benchmarks/design-review-queue/review/desktop-comparison.jpg)
and [phone](../benchmarks/design-review-queue/review/mobile-comparison.jpg) versions
of the same queue. Both [passed the trial](../benchmarks/design-review-queue/review/verdict.md).
For comparing nearby submissions, choose the inline row because the next item
and counts remain visible. For a single decision that needs undivided attention,
choose the dialog and verify return focus. Neither choice sets a portfolio skin.

## Return a verdict

Compare baseline and candidate at 375, 768 and 1440 CSS pixels with identical
content and state. Keep any stricter product sizes. Check keyboard, touch,
contrast, text zoom, reduced motion, load time and recovery. Have each reviewer
return the exact revision, task, observed result, evidence, highest-impact fix
and a repeatable retest. Use **revise** for a reproduced defect and **hold**
for missing proof. Keep approval scoped to the inspected revision.

For release, follow [Frontier](../evals/frontier-experience-review.md) and the
[web release gate](../evals/web-release-gate.md). Use the existing
[artifact validator](../scripts/validate-frontier-artifacts.mjs) where authorized.
Three distinct designated reviewers cover design, technical behavior and identity.
The static score cannot supply the [visual verdict](../evals/web-visual-quality-rubric.md).
Record rollback and outstanding approvals. A human decides publication.
