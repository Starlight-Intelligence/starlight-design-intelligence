# Starlight Intelligence Academy Editorial Language

Academy lessons, worksheets, and release announcements should sound like a candid engineer or studio mentor walking someone cleanly through a real failure case.

## Order of Truth

For every module or launch page, the opening 100 words must establish:

1. Prerequisites and honest time budget (`Node 20+`, `45 minutes`);
2. One concrete failure mode the learner will inspect or reproduce first;
3. The runnable workspace or offline check that proves what changed.

## Sentence & Evidence Discipline

- Code-to-prose parity: every function, CLI command, and file path named in prose must exist verbatim in verified files.
- Separate learners (`starter/`, parallel hints) from educators (`audit`, answer keys, misconception diagnostics).
- Keep unbuilt tracks (`pending-audio-render`, unbuilt checkout) labeled honestly instead of teasing phantom features.
- Pass `verify_anti_slop.py --strict` with zero `not X, it is Y` crutches, zero em-dash chains, and zero self-awarded `99/100` quality claims.
