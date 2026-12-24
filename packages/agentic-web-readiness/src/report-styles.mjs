// Starlight Agentic Web Readiness Audit, report stylesheet.
// Operator mode: warm paper, near-black ink, one teal accent, status tints that
// never carry meaning alone. Every level and status chip prints its own label.
// System fonts only. No network, no scripts, no external assets.

export const reportStyles = `
:root {
  color-scheme: light;
  --paper: #f7f5f0;
  --card: #fffdf9;
  --rail: #edebe3;
  --ink: #1d2025;
  --ink-2: #4b5057;
  --ink-3: #71757c;
  --line: #d9d5ca;
  --accent: #0b5e6c;
  --accent-deep: #08414b;
  --pass: #0e6b3f;
  --pass-bg: #e2eee6;
  --warn: #7c4d00;
  --warn-bg: #f4e8cd;
  --fail: #a3281c;
  --fail-bg: #f6e1de;
  --na: #575f6c;
  --na-bg: #e7e9ec;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", ui-serif, serif;
  --sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mono: ui-monospace, "Cascadia Mono", "JetBrains Mono", Consolas, "Roboto Mono", "Courier New", monospace;
}

* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 100%;
  line-height: 1.65;
}

h1, h2, h3, h4, p, dl, dd, dt, ul, ol { margin: 0; }
ul, ol { padding: 0; list-style: none; }

::selection { background: #cfe4e2; }

:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

.wrap {
  max-width: 76rem;
  margin-inline: auto;
  padding-inline: clamp(1.125rem, 4vw, 3rem);
}

/* Visible URL text is part of the evidence, so it never hides inside a label. */
.u {
  font-family: var(--mono);
  font-size: 0.78em;
  color: var(--ink-3);
  overflow-wrap: anywhere;
}

.lbl {
  font-family: var(--mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-3);
}

/* Skip link: off-screen until focused, so keyboard users land in the report. */
.skip {
  position: absolute;
  left: 1rem;
  top: -5rem;
  z-index: 10;
  background: var(--ink);
  color: var(--paper);
  padding: 0.9em 1.4em;
  border-radius: 6px;
  font-weight: 600;
  text-decoration: none;
  transition: top 0.15s ease-out;
}
.skip:focus { top: 1rem; }
@media (prefers-reduced-motion: reduce) {
  .skip { transition: none; }
}

/* Masthead: compact, editorial. A strong rule closes it. */
.mast { border-bottom: 2px solid var(--ink); }
.mast-in { padding-block: 2.4rem 2rem; }
.eyebrow {
  font-family: var(--mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent-deep);
}
.mast h1 {
  font-family: var(--serif);
  font-size: clamp(1.95rem, 1.25rem + 3vw, 3.1rem);
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.015em;
  margin-top: 0.8rem;
  max-width: 34ch;
}
.mast .sub {
  margin-top: 0.9rem;
  max-width: 46rem;
  font-size: 1.02rem;
  color: var(--ink-2);
}
.mast-meta {
  margin-top: 1.35rem;
  font-family: var(--mono);
  font-size: 0.78rem;
  color: var(--ink-3);
}

/* Contents: chips double as the target index; 44px tap targets. */
.toc { border-bottom: 1px solid var(--line); padding-block: 1.5rem; }
.toc-h {
  font-family: var(--mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-bottom: 0.9rem;
}
.toc ol { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.toc a {
  display: inline-flex;
  align-items: center;
  gap: 0.65em;
  min-height: 44px;
  padding: 0.4em 1.05em;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
  font-family: var(--mono);
  font-size: 0.85rem;
}
.toc .num { color: var(--ink-3); }
.toc .lvl { color: var(--ink-2); font-size: 0.78rem; }
@media (hover: hover) and (pointer: fine) {
  .toc a:hover { border-color: var(--accent); color: var(--accent-deep); }
}

/* Scope note: the honest limit of v0, stated once, prominently. */
.report { padding-block: 0 3rem; }
.scope {
  margin-top: 2.25rem;
  max-width: 46rem;
  background: var(--card);
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent);
  border-radius: 6px;
  padding: 1rem 1.3rem;
  font-size: 0.95rem;
  color: var(--ink-2);
}

/* One section per target. Desktop: summary rail + evidence column. */
.target {
  display: grid;
  gap: 1.75rem;
  padding-block: 2.9rem;
  border-top: 1px solid var(--line);
}
.t-num {
  font-family: var(--serif);
  font-size: 2.7rem;
  line-height: 1;
  font-weight: 400;
  color: var(--ink-3);
}
.t-h {
  margin-top: 0.6rem;
  font-family: var(--mono);
  font-weight: 600;
  font-size: 1.08rem;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}
.t-meta { margin-top: 0.5rem; font-size: 0.8rem; color: var(--ink-3); }
.t-overall { margin-top: 1.4rem; display: flex; align-items: center; gap: 0.7em; flex-wrap: wrap; }

.counts {
  margin-top: 1.1rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}
.count {
  display: flex;
  align-items: baseline;
  gap: 0.55em;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 0.55rem 0.85rem;
}
.count b { font-family: var(--mono); font-size: 1.35rem; font-weight: 600; line-height: 1; }
.count span {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-3);
}
.count-pass b { color: var(--pass); }
.count-warn b { color: var(--warn); }
.count-fail b { color: var(--fail); }
.count-notApplicable b { color: var(--na); }

.t-layers { margin-top: 1.6rem; }
.t-layers li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8em;
  padding-block: 0.6rem;
  border-bottom: 1px dashed var(--line);
}
.t-layers .lname { font-size: 0.8rem; font-weight: 600; }

@media (min-width: 64em) {
  .target { grid-template-columns: 22rem minmax(0, 1fr); gap: 0 3rem; }
  .t-main { border-left: 1px solid var(--line); padding-left: 3rem; }
}

/* Layer sections and check articles. */
.layersec + .layersec { margin-top: 2.6rem; }
.layersec h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4em 0.9em;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--line);
}
.layer-blurb { margin-top: 0.7rem; font-size: 0.85rem; color: var(--ink-3); max-width: 52rem; }

.checks { margin-top: 1.1rem; display: grid; gap: 0.8rem; }
.check {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 1.05rem 1.2rem 1.2rem;
}
.check-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4em 0.9em;
}
.check-head h4 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3em 0.7em;
  font-size: 1rem;
  font-weight: 640;
}
.cid {
  font-family: var(--mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--accent-deep);
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 0.22em 0.5em;
}

/* Level and status chips: color + shape + printed label, never color alone. */
.level,
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  font-size: 0.7rem;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 0.36em 0.85em;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink-2);
  white-space: nowrap;
}
.level::before {
  content: "";
  inline-size: 0.5em;
  block-size: 0.5em;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.level-ready,
.badge-pass { color: var(--pass); background: var(--pass-bg); border-color: #bcd8c4; }
.level-partial,
.badge-warn { color: var(--warn); background: var(--warn-bg); border-color: #dcbf92; }
.level-not-ready,
.badge-fail { color: var(--fail); background: var(--fail-bg); border-color: #e2bcb6; }
.level-unreachable,
.badge-not-applicable { color: var(--na); background: var(--na-bg); border-color: #c4c9d2; }
.level-other,
.badge-other { color: var(--ink-2); background: var(--rail); }

/* Evidence fields: a definition list so screen readers pair label with value. */
.fields { margin-top: 1rem; display: grid; gap: 0.7rem; }
.fields .row {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: 0.4rem 1.2rem;
  align-items: start;
}
.fields dt {
  font-family: var(--mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-3);
  padding-top: 0.28em;
}
.fields dd { font-size: 0.92rem; overflow-wrap: anywhere; }
.fields dd.ev { font-family: var(--mono); font-size: 0.82rem; color: var(--ink-2); }
.fields dd.src { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5em 0.9em; }
@media (max-width: 40rem) {
  .fields .row { grid-template-columns: minmax(0, 1fr); }
  .fields dt { padding-top: 0; }
}

/* Action chips: 44px tap targets, URL text stays visible beside them. */
.act {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.5em 1.1em;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--paper);
  color: var(--accent-deep);
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
}
.act-plain { border-style: dashed; border-color: var(--ink-3); color: var(--ink-3); }
@media (hover: hover) and (pointer: fine) {
  a.act:hover { background: var(--accent-deep); border-color: var(--accent-deep); color: var(--card); }
}
.srcmeta { font-family: var(--mono); font-size: 0.74rem; color: var(--ink-3); }

.empty { margin-top: 1.1rem; font-size: 0.9rem; font-style: italic; color: var(--ink-3); }

/* Staged gift: a separate band, clearly outside the audit data. */
.gift { border-top: 2px solid var(--ink); background: var(--rail); padding-block: 2.75rem; }
.gift-in {
  max-width: 46rem;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 1.6rem clamp(1.3rem, 3vw, 2.2rem);
}
.gift-in h2 { font-family: var(--serif); font-size: 1.6rem; font-weight: 500; margin-top: 0.7rem; }
.gift-lead { margin-top: 0.85rem; font-size: 1rem; font-weight: 600; }
.gift-body { margin-top: 0.75rem; font-size: 0.92rem; color: var(--ink-2); }
.gift-note { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6em 1.1em; margin-top: 1.35rem; }
.gift-note button {
  min-height: 44px;
  padding: 0.6em 1.3em;
  font: 600 0.86rem/1.2 var(--sans);
  color: var(--ink-3);
  background: transparent;
  border: 1px solid var(--ink-3);
  border-radius: 8px;
  cursor: not-allowed;
}
.gift-note span { font-size: 0.8rem; color: var(--ink-3); }

/* Footer bookends the masthead rule. */
.foot { border-top: 2px solid var(--ink); padding-block: 2.1rem; font-size: 0.8rem; color: var(--ink-3); }
.foot p + p { margin-top: 0.5rem; }

@media print {
  body { background: #fff; }
  .skip, .toc { display: none; }
  .target { padding-block: 1.6rem; }
  .check, .scope, .gift-in { break-inside: avoid; }
  .act { border-color: #000; color: #000; }
}
`;