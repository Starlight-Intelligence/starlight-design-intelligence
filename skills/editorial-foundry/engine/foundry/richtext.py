"""Inline markup and citation numbering.

Markup: **bold**, *italic*, and {C01} or {C01,C02} citation markers that resolve to
source numbers. A marker shows the number of the source that holds the claim; the
reference list and ledger carry the claim-level mapping.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

TOKEN = re.compile(r"(\*\*.+?\*\*|\*[^*\s][^*]*?\*|\{C\d+(?:\s*,\s*C\d+)*\})")


@dataclass
class Run:
    text: str
    bold: bool = False
    italic: bool = False
    cite: list[str] = field(default_factory=list)  # claim ids when this run is a citation marker


def parse(text: str) -> list[Run]:
    runs: list[Run] = []
    pos = 0
    for m in TOKEN.finditer(text):
        if m.start() > pos:
            runs.append(Run(text[pos:m.start()]))
        tok = m.group(0)
        if tok.startswith("**"):
            runs.append(Run(tok[2:-2], bold=True))
        elif tok.startswith("{"):
            ids = [s.strip() for s in tok[1:-1].split(",")]
            runs.append(Run("", cite=ids))
        else:
            runs.append(Run(tok[1:-1], italic=True))
        pos = m.end()
    if pos < len(text):
        runs.append(Run(text[pos:]))
    return runs


def plain(text: str, cite_numbers: dict[str, int] | None = None) -> str:
    """Text with markup removed. Citation markers become [n] when numbers are given."""
    out = []
    for r in parse(text):
        if r.cite:
            if cite_numbers is not None:
                nums = sorted({cite_numbers[c] for c in r.cite if c in cite_numbers})
                out.append("[" + ",".join(str(n) for n in nums) + "]")
        else:
            out.append(r.text)
    return "".join(out)


def cited_claims(text: str) -> list[str]:
    ids: list[str] = []
    for r in parse(text):
        ids.extend(r.cite)
    return ids


class CiteIndex:
    """Source numbers assigned in order of first citation. A document with few sources and many claims
    marks citations with claim ids so each sentence resolves to its claim."""

    def __init__(self, claims: dict[str, dict]):
        self.claims = claims
        self.order: list[str] = []  # source ids
        self.claim_level = False  # markers show claim ids when few sources back many claims

    def number_for_claim(self, claim_id: str) -> int | None:
        c = self.claims.get(claim_id)
        if not c:
            return None
        sid = c["source"]
        if sid not in self.order:
            self.order.append(sid)
        return self.order.index(sid) + 1

    def numbers(self, ids: list[str]) -> list[int]:
        return sorted({n for n in (self.number_for_claim(i) for i in ids) if n})

    def runs(self, text: str) -> list[Run]:
        """Parse text and attach resolved numbers to citation runs (text = '1,3')."""
        out = []
        for r in parse(text):
            if r.cite:
                nums = self.numbers(r.cite)
                label = ",".join(sorted(r.cite)) if self.claim_level else ",".join(str(n) for n in nums)
                r = Run(label, cite=r.cite)
            out.append(r)
        return out
