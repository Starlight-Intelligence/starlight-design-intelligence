#!/usr/bin/env python3
"""verify_anti_slop.py - taste and copy gate for Starlight surfaces.

The estate contract in repos/AGENTS.md mandates this command before handoff.
Until 2026-12-08 the path was dead: the file did not exist, so any agent that
followed the contract loaded nothing and reported success.

Scope, stated plainly so this tool is not mistaken for the whole gate:

  This tool checks the TASTE and COPY tells: banned vocabulary, em dashes and
  double-hyphen dashes, period-fragment slogans, not-X-but-Y phrasing,
  all-caps tracked labels, generic purple/indigo gradients, placeholder
  imagery, zoom-blocking viewports, punctuation spam and fake urgency.

  It does NOT check structural or device predicates. Those live in
  .claude/ci/web-guidelines-lint.mjs (viewportFit, dvh, hover gating,
  tap-highlight, manifest, user-scalable) and in
  scripts/validate-interface-foundations.mjs. Run both.

Exit codes:
  0  no blocking tells (warnings may exist)
  1  at least one blocking tell, or --strict with any warning
  2  usage or path error

Usage:
  python verify_anti_slop.py -Path <dir> [--strict] [--json] [--max N]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from dataclasses import dataclass, field

SKIP_DIRS = {
    "node_modules", ".git", ".next", ".nuxt", ".turbo", ".vercel", "dist",
    "build", "coverage", ".worktrees", "worktrees", ".asph-wip", ".claude",
    ".cursor", ".agents", ".jules", ".loop", ".qa-logs", ".visual-proof",
    ".chrome-arch-cdp", ".chrome-arch-cdp-2", "tmp", "test-results",
}

COPY_EXTS = {".tsx", ".jsx", ".md", ".mdx", ".html", ".htm", ".css", ".scss"}
ALL_EXTS = COPY_EXTS | {".ts", ".js", ".mjs", ".json"}

MAX_FILE_BYTES = 2_000_000
MAX_LINE_LEN = 5_000


@dataclass
class Rule:
    id: str
    severity: str  # BLOCK or WARN
    pattern: re.Pattern[str]
    message: str
    exts: set[str]
    skip_comments: bool = False


def _rx(s: str) -> re.Pattern[str]:
    return re.compile(s, re.IGNORECASE)


VOCAB = (
    r"\b(seamless(?:ly)?|unleash(?:es|ing)?|next[- ]gen(?:eration)?|"
    r"revolutionary|supercharg(?:e|es|ing|ed)|empower(?:s|ing|ed)?|"
    r"cutting[- ]edge|game[- ]chang(?:er|ing)|10x|"
    r"state[- ]of[- ]the[- ]art|world[- ]class|best[- ]in[- ]class|"
    r"in today['\u2019]s (?:fast[- ]paced|digital)|fast[- ]paced world|"
    r"elevate your|unlock the power|take it to the next level|"
    r"leverage the power)\b"
)

RULES: list[Rule] = [
    Rule("B1", "BLOCK", _rx(r"user-scalable\s*=\s*[\"']?\s*no"),
         "zoom is blocked; fix the input size, never the viewport", ALL_EXTS),
    Rule("B2", "BLOCK", _rx(r"lorem ipsum"),
         "placeholder body copy", ALL_EXTS),
    Rule("B3", "BLOCK", _rx(r"via\.placeholder\.com|placehold\.co|placekitten|dummyimage\.com"),
         "placeholder image host stands in for a real asset", ALL_EXTS),
    Rule("W1", "WARN", _rx("\u2014"),
         "em dash in copy; banned for public strings",
         COPY_EXTS - {".css", ".scss"}, skip_comments=True),
    Rule("W2", "WARN", _rx(r"\s--\s"),
         "double-hyphen dash in copy; banned for public strings",
         COPY_EXTS - {".css", ".scss"}, skip_comments=True),
    Rule("W3", "WARN", _rx(VOCAB),
         "stock AI/marketing word; use the concrete noun or measured number", COPY_EXTS),
    Rule("W4", "WARN", _rx(r"\b[A-Z][a-z]{2,12}\.\s+[A-Z][a-z]{2,12}\.\s+[A-Z][a-z]{2,12}\."),
         "period-fragment slogan (for example 'Build. Ship. Repeat.')", COPY_EXTS),
    Rule("W5", "WARN", _rx(r"\bnot (?:just|only)\b[^.\n]{2,80}\bbut\b"),
         "not-X-but-Y phrasing", COPY_EXTS),
    Rule("W6", "WARN", _rx(r"(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d{2,3}"),
         "generic purple/indigo gradient utility", COPY_EXTS),
    Rule("W7", "WARN", _rx(r"\buppercase\b[^\n]{0,40}\btracking-"),
         "all-caps tracked label; sentence case is the estate default", COPY_EXTS),
    Rule("W8", "WARN", _rx(r"[!?]{2,}"),
         "punctuation spam in copy", COPY_EXTS),
    Rule("W9", "WARN", _rx(r"limited[- ]time|act now|only \d+ (?:spots|seats|left)"),
         "urgency/scarcity claim; must be real and dated", COPY_EXTS),
]


@dataclass
class Finding:
    rule_id: str
    severity: str
    message: str
    path: str
    line: int
    excerpt: str


@dataclass
class Report:
    path: str
    files_scanned: int = 0
    findings: list[Finding] = field(default_factory=list)


def iter_files(root: str):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".git")]
        for name in filenames:
            base, ext = os.path.splitext(name)
            ext = ext.lower()
            if ext not in ALL_EXTS:
                continue
            if name.endswith(".min.js") or name.endswith(".map") or name.endswith(".d.ts"):
                continue
            full = os.path.join(dirpath, name)
            try:
                if os.path.getsize(full) > MAX_FILE_BYTES:
                    continue
            except OSError:
                continue
            yield full, ext


def scan_file(report: Report, full: str, ext: str, max_findings: int) -> None:
    try:
        with open(full, "r", encoding="utf-8", errors="ignore") as fh:
            lines = fh.readlines()
    except OSError:
        return
    report.files_scanned += 1
    for lineno, raw in enumerate(lines, start=1):
        if len(raw) > MAX_LINE_LEN:
            continue
        stripped = raw.lstrip()
        is_comment = stripped.startswith(("//", "/*", "*", "#", "<!--", "{/*", ";"))
        for rule in RULES:
            if ext not in rule.exts:
                continue
            if rule.skip_comments and is_comment:
                continue
            if not rule.pattern.search(raw):
                continue
            excerpt = " ".join(raw.strip().split())[:140]
            report.findings.append(
                Finding(rule.id, rule.severity, rule.message, full, lineno, excerpt)
            )
            if len(report.findings) >= max_findings:
                return


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
        except Exception:
            pass

    parser = argparse.ArgumentParser(
        prog="verify_anti_slop.py",
        description="Taste and copy gate. Structural predicates live in web-guidelines-lint.mjs.",
    )
    parser.add_argument("-Path", "--path", dest="path", required=True,
                        help="Directory to scan")
    parser.add_argument("--strict", action="store_true",
                        help="Exit 1 on any warning, not only blocking tells")
    parser.add_argument("--json", action="store_true",
                        help="Emit machine-readable JSON")
    parser.add_argument("--max", type=int, default=1000,
                        help="Maximum findings to record (default 1000)")
    args = parser.parse_args(argv)

    root = os.path.abspath(args.path)
    if not os.path.isdir(root):
        print(f"verify_anti_slop: not a directory: {root}", file=sys.stderr)
        return 2

    report = Report(path=root)
    for full, ext in iter_files(root):
        scan_file(report, full, ext, args.max)

    blocks = [f for f in report.findings if f.severity == "BLOCK"]
    warns = [f for f in report.findings if f.severity == "WARN"]

    if args.json:
        print(json.dumps({
            "path": report.path,
            "filesScanned": report.files_scanned,
            "blocks": len(blocks),
            "warns": len(warns),
            "findings": [
                {
                    "rule": f.rule_id, "severity": f.severity, "message": f.message,
                    "path": f.path, "line": f.line, "excerpt": f.excerpt,
                } for f in report.findings
            ],
        }, indent=2))
    else:
        for f in report.findings:
            rel = os.path.relpath(f.path, root)
            print(f"{f.severity:5} {f.rule_id}  {rel}:{f.line}  {f.message}")
            print(f"            {f.excerpt}")
        print("")
        print(f"verify_anti_slop  files={report.files_scanned}  blocks={len(blocks)}  warns={len(warns)}")
        if blocks:
            print("RESULT: FAIL (blocking tells present)")
        elif warns:
            print("RESULT: PASS with warnings (review the copy tells)")
        else:
            print("RESULT: PASS")

    if blocks:
        return 1
    if args.strict and warns:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
