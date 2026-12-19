"""Load a publication.v1 spec and run the deterministic gates on it.

Gates never call a model. Each returns findings with a severity: `error` blocks a
build, `warn` is reported in the receipt and the review packet.
"""
from __future__ import annotations

import ast
import hashlib
import json
import re
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

from jsonschema import Draft202012Validator

from . import richtext
from .systems import SKILL_ROOT, load_systems

SCHEMA_PATH = SKILL_ROOT / "spec" / "publication.v1.schema.json"
REGISTRY_PATH = SKILL_ROOT.parents[1] / "brand-image-system" / "runtime" / "asset-registry.json"

SKIP_KEYS = {"id", "layout", "t", "ref", "claim", "claims", "type", "tone", "notes", "chart", "diagram", "dataset", "asset",
             "allow_numbers", "widths", "ratio", "align"}


@dataclass
class Finding:
    gate: str
    severity: str  # error | warn
    where: str
    message: str

    def as_dict(self) -> dict:
        return {"gate": self.gate, "severity": self.severity, "where": self.where, "message": self.message}


class Spec:
    def __init__(self, data: dict, path: Path):
        self.data = data
        self.path = path
        ev = data["evidence"]
        self.sources = {s["id"]: s for s in ev["sources"]}
        self.claims = {c["id"]: c for c in ev["claims"]}
        self.datasets = {d["id"]: d for d in ev.get("datasets", [])}
        self.charts = {c["id"]: c for c in data.get("charts", [])}
        self.diagrams = {d["id"]: d for d in data.get("diagrams", [])}
        self.assets = {a["id"]: a for a in data.get("assets", [])}
        self.pages = data["pages"]
        self.kind = data["kind"]
        self.system_id = data["system"]
        self.cites = richtext.CiteIndex(self.claims)
        self.cites.claim_level = data["kind"] != "deck" and len(self.sources) * 2 < len(self.claims)

    @classmethod
    def load(cls, path: str | Path) -> "Spec":
        p = Path(path)
        return cls(json.loads(p.read_text(encoding="utf-8")), p)

    @property
    def sha256(self) -> str:
        return hashlib.sha256(self.path.read_bytes()).hexdigest()


# ---- helpers -------------------------------------------------------------

NUM = re.compile(r"(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?")


def norm_num(s: str) -> str:
    return format(Decimal(s.replace(",", "")).normalize(), "f")


HEX = re.compile(r"#[0-9a-fA-F]{3,8}\b")


def numbers_in(text: str) -> set[str]:
    out = set()
    for m in NUM.finditer(HEX.sub(" ", text)):
        out.add(norm_num(m.group(1) + (m.group(2) or "")))
    return out


def walk_text(node, key=None):
    """Yield every renderable string under a page or block."""
    if isinstance(node, str):
        if key not in SKIP_KEYS:
            yield node
    elif isinstance(node, dict):
        for k, v in node.items():
            if k in SKIP_KEYS:
                continue
            yield from walk_text(v, k)
    elif isinstance(node, list):
        for v in node:
            yield from walk_text(v, key)


def walk_claim_refs(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in ("claim",) and isinstance(v, str):
                yield v
            elif k == "claims" and isinstance(v, list):
                yield from [x for x in v if isinstance(x, str)]
            else:
                yield from walk_claim_refs(v)
    elif isinstance(node, list):
        for v in node:
            yield from walk_claim_refs(v)
    elif isinstance(node, str):
        yield from richtext.cited_claims(node)


def page_claim_ids(page: dict) -> list[str]:
    return list(dict.fromkeys(walk_claim_refs(page)))


def safe_eval(formula: str, values: dict[str, float]) -> float:
    expr = re.sub(r"\b(C\d+)\.value\b", r"\1_value", formula)
    tree = ast.parse(expr, mode="eval")
    allowed = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Constant, ast.Name, ast.Load, ast.Add, ast.Sub, ast.Mult,
               ast.Div, ast.Pow, ast.USub, ast.UAdd, ast.Mod)
    for n in ast.walk(tree):
        if not isinstance(n, allowed):
            raise ValueError(f"disallowed expression element {type(n).__name__}")
    names = {k + "_value": v for k, v in values.items()}
    return float(eval(compile(tree, "<formula>", "eval"), {"__builtins__": {}}, names))


# ---- editorial lint ------------------------------------------------------

HARD_PATTERNS = [
    (r"\bnot just\b", "contrast formula 'not just'"),
    (r"\bmore than just\b", "contrast formula 'more than just'"),
    (r"\b(?:this|that|it)\s+(?:isn't|is not|wasn't|was not)\b[^.!?]{0,90}[,;:—-]\s*(?:it's|it is|it was)\b", "contrast formula 'this isn't X, it's Y'"),
    (r"\bnot\s+(?:about\s+)?[a-z][^.,;!?]{1,50},\s*(?:but|it's)\s+(?:about\s+)?", "contrast formula 'not X, but Y'"),
    (r"\bunlock(?:s|ing)?\s+the\s+power\b", "generic marketing frame"),
    (r"\bwhere\s+\w+(?:\s+\w+)?\s+meets\s+\w+", "generic marketing frame 'where X meets Y'"),
    (r"\btake\s+(?:it|\w+)\s+to\s+the\s+next\s+level\b", "generic marketing frame"),
    (r"\bthe\s+possibilities\s+are\s+endless\b", "generic marketing frame"),
    (r"\bin\s+today's\s+(?:fast-paced|digital|ever-changing)\b", "generic opener"),
    (r"\b(?:delve|delves|delving|tapestry|testament|pivotal|game-?changer|game-?changing|revolutionary|unleash(?:es|ing)?|cutting-edge|dive\s+into|it's\s+worth\s+noting|underscore[sd]?|seamless(?:ly)?)\b", "banned crutch word"),
]
SOFT_WORDS = re.compile(r"\b(robust|landscape|foster(?:s|ed|ing)?|leverag(?:e|es|ed|ing)|holistic|synerg\w+)\b", re.I)
ALLCAPS = re.compile(r"\b[A-Z]{2,}(?:\s+[A-Z]{2,}){2,}\b")
APPROVED_ACRONYMS = {"EU", "AI", "ACT", "NIST", "SIP", "SIS", "GDPR", "ISO", "IEC", "METR", "DOI", "ARI", "PDF", "API", "MCP", "RMF"}


def lint_text(text: str) -> list[tuple[str, str]]:
    out = []
    for pat, why in HARD_PATTERNS:
        if re.search(pat, text, re.I):
            out.append(("error", why))
    if SOFT_WORDS.search(text):
        out.append(("warn", f"review word '{SOFT_WORDS.search(text).group(0)}': keep only where it carries its exact technical meaning"))
    for m in ALLCAPS.finditer(text):
        words = set(m.group(0).split())
        if not words <= APPROVED_ACRONYMS:
            out.append(("warn", f"all-caps prose '{m.group(0)}'"))
    if text.count("—") >= 3:
        out.append(("warn", "three or more em dashes in one string"))
    return out


# ---- gates ---------------------------------------------------------------

def schema_findings(data: dict) -> list[Finding]:
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    v = Draft202012Validator(schema)
    return [Finding("schema", "error", "/" + "/".join(str(p) for p in e.absolute_path), e.message[:240])
            for e in sorted(v.iter_errors(data), key=lambda e: list(map(str, e.absolute_path)))]


def run_gates(spec: Spec, systems: dict | None = None) -> list[Finding]:
    systems = systems or load_systems()
    F: list[Finding] = []
    d = spec.data
    sysdef = systems["systems"][spec.system_id]
    today = d["date"]

    # ids and references
    page_ids = [p["id"] for p in spec.pages]
    if len(set(page_ids)) != len(page_ids):
        F.append(Finding("ids", "error", "pages", "duplicate page ids"))
    # the lookup dicts keep the last entry of a repeated id, so check the raw arrays
    raw = {"sources": d["evidence"]["sources"], "claims": d["evidence"]["claims"], "datasets": d["evidence"].get("datasets", []),
           "charts": d.get("charts", []), "diagrams": d.get("diagrams", []), "assets": d.get("assets", [])}
    for name, items in raw.items():
        seen: set[str] = set()
        for it in items:
            if it["id"] in seen:
                F.append(Finding("ids", "error", it["id"], f"duplicate {name[:-1]} id {it['id']}"))
            seen.add(it["id"])
    for cid, c in spec.claims.items():
        if c["source"] not in spec.sources:
            F.append(Finding("evidence", "error", cid, f"claim cites unknown source {c['source']}"))
    for arc in d["narrative"]["arc"]:
        for pid in arc.get("pages", []):
            if pid not in page_ids:
                F.append(Finding("narrative", "error", arc["id"], f"arc references unknown page {pid}"))
    in_arc = {pid for a in d["narrative"]["arc"] for pid in a.get("pages", [])}
    for p in spec.pages:
        if p.get("layout") not in ("cover", "section") and p["id"] not in in_arc:
            F.append(Finding("narrative", "warn", p["id"], "page is not placed in the narrative arc"))

    # evidence quality
    for cid, c in spec.claims.items():
        v, q = c.get("verification"), c.get("quote", "")
        src = spec.sources.get(c["source"], {})
        if v == "verified-quote":
            if not q or not c.get("locator") or not c.get("verified_on"):
                F.append(Finding("evidence", "error", cid, "verified-quote needs quote, locator and verified_on"))
            if src.get("access") == "private-owner":
                F.append(Finding("evidence", "error", cid, "a private source cannot back a verified-quote in a public publication"))
            nums = numbers_in(c["text"]) | ({norm_num(str(c["value"]))} if c.get("value") is not None else set())
            missing = nums - numbers_in(q)
            if missing and q:
                F.append(Finding("evidence", "error", cid, f"numbers {sorted(missing)} in claim are not in its quote"))
        elif v == "repo-fact":
            if src.get("type") != "repo-file" or not src.get("revision") or not c.get("locator"):
                F.append(Finding("evidence", "error", cid, "repo-fact needs a repo-file source with revision and a locator"))
            nums = numbers_in(c["text"]) | ({norm_num(str(c["value"]))} if c.get("value") is not None else set())
            missing = nums - numbers_in(q)
            if missing and q:
                F.append(Finding("evidence", "error", cid, f"numbers {sorted(missing)} in claim are not in its quote"))
        elif v == "derived":
            dv = c.get("derivation")
            if not dv:
                F.append(Finding("evidence", "error", cid, "derived claim needs a derivation"))
            else:
                try:
                    vals = {i: spec.claims[i]["value"] for i in dv["inputs"]}
                    got = safe_eval(dv["formula"], vals)
                    tol = dv.get("tolerance", 1e-6)
                    if c.get("value") is None or abs(got - c["value"]) > tol * max(1, abs(got)):
                        F.append(Finding("evidence", "error", cid, f"derivation gives {got:g}, claim says {c.get('value')}"))
                except Exception as exc:  # noqa: BLE001
                    F.append(Finding("evidence", "error", cid, f"derivation failed: {exc}"))
        elif v == "owner-statement":
            if src.get("type") not in ("owner-document", "repo-file"):
                F.append(Finding("evidence", "warn", cid, "owner-statement should cite an owner document or repo file"))
        if not (src.get("url") or src.get("path") or src.get("note")):
            F.append(Finding("evidence", "error", cid, "source has no locator"))
        if src.get("url") and src.get("access") == "private-owner":
            F.append(Finding("evidence", "error", c["source"], "private-owner sources must not carry a public url"))
    for did, ds in spec.datasets.items():
        q = ds.get("quote", "")
        for row in ds["rows"]:
            if norm_num(format(Decimal(str(row["value"])), "f")) not in numbers_in(q):
                F.append(Finding("evidence", "error", did, f"row '{row['label']}' value {row['value']} is not in the dataset quote"))
        if ds["source"] not in spec.sources:
            F.append(Finding("evidence", "error", did, f"unknown source {ds['source']}"))

    # references from pages
    for p in spec.pages:
        for cid in page_claim_ids(p):
            if cid not in spec.claims:
                F.append(Finding("evidence", "error", p["id"], f"page cites unknown claim {cid}"))

    # numbers on a page must come from the claims the page cites
    for p in spec.pages:
        universe: set[str] = set(p.get("allow_numbers", []))
        for cid in page_claim_ids(p):
            c = spec.claims.get(cid)
            if not c:
                continue
            universe |= numbers_in(c["text"]) | numbers_in(c.get("quote", ""))
            if c.get("value") is not None:
                universe.add(norm_num(format(Decimal(str(c["value"])), "f")))
        # chart and diagram text on the page also count
        for ref in _refs(p, "chart"):
            ch = spec.charts.get(ref)
            ds = spec.datasets.get(ch["dataset"]) if ch else None
            if ds:
                for row in ds["rows"]:
                    universe.add(norm_num(format(Decimal(str(row["value"])), "f")))
                    universe |= numbers_in(row["label"])
        for s in list(walk_text(p)) + _diagram_texts(spec, p):
            for n in numbers_in(s):
                if re.fullmatch(r"(19|20)\d\d", n) or n in universe:
                    continue
                F.append(Finding("numbers", "error", p["id"], f"number {n} in '{s[:60]}' is not backed by a cited claim; cite it or list it in allow_numbers"))

    # charts and diagrams
    for pid, ch in spec.charts.items():
        if ch["dataset"] not in spec.datasets:
            F.append(Finding("charts", "error", pid, f"unknown dataset {ch['dataset']}"))
        elif ch.get("scale") == "log" and any(r["value"] <= 0 for r in spec.datasets[ch["dataset"]]["rows"]):
            F.append(Finding("charts", "error", pid, "log scale needs positive values"))
    for p in spec.pages:
        for kind, store in (("chart", spec.charts), ("diagram", spec.diagrams)):
            for ref in _refs(p, kind):
                if ref not in store:
                    F.append(Finding(kind + "s", "error", p["id"], f"unknown {kind} {ref}"))

    # editorial lint and system rules
    forbidden = [t for t in sysdef.get("forbidden_terms", [])]
    for p in spec.pages:
        texts = list(walk_text(p))
        if p.get("notes"):
            texts.append(p["notes"])
        for s in texts:
            for sev, why in lint_text(s):
                F.append(Finding("language", sev, p["id"], f"{why}: '{s[:70]}'"))
            for t in forbidden:
                if re.search(r"\b" + re.escape(t) + r"\b", s, re.I):
                    F.append(Finding("system", "error", p["id"], f"term '{t}' is not allowed in {spec.system_id}"))
    for s in (d["title"], d.get("subtitle", "")):
        for sev, why in lint_text(s):
            F.append(Finding("language", sev, "title", why))

    req = sysdef.get("required_elements", [])
    if "confidentiality_label" in req:
        if not d.get("confidentiality"):
            F.append(Finding("system", "error", "spec", "confidentiality label is required"))
        elif sysdef["confidentiality_label"] not in d["confidentiality"]:
            F.append(Finding("system", "error", "spec", f"confidentiality must carry the system label '{sysdef['confidentiality_label']}'"))
    if "publication_status" in req:
        if d["status"] not in sysdef.get("publication_statuses", []):
            F.append(Finding("system", "error", "spec", f"status '{d['status']}' is not in {sysdef.get('publication_statuses')}"))
    if "learning_outcome" in req and not d.get("outcome"):
        F.append(Finding("system", "error", "spec", "Academy publications state a learning outcome"))
    if "canon_reference" in req and not d.get("canon_refs"):
        F.append(Finding("system", "error", "spec", "Arcanea publications cite a canon file"))
    all_blocks = [b for p in spec.pages for b in _blocks(p)]
    if spec.kind != "deck":
        if "references" in req and not any(b.get("t") == "references" for b in all_blocks):
            F.append(Finding("system", "error", "spec", "a references block is required"))
        if "limitations" in req and not any(b.get("t") in ("h1", "h2") and "limitation" in b.get("text", "").lower() for b in all_blocks):
            F.append(Finding("system", "error", "spec", "a Limitations heading is required"))

    # deck density
    if spec.kind == "deck":
        for p in spec.pages:
            words = sum(len(s.split()) for s in walk_text(p))
            if words > 95:
                F.append(Finding("density", "error", p["id"], f"{words} words on one slide"))
            elif words > 70:
                F.append(Finding("density", "warn", p["id"], f"{words} words on one slide"))

    # assets
    registry = {}
    if REGISTRY_PATH.exists():
        registry = {a["id"]: a for a in json.loads(REGISTRY_PATH.read_text())["assets"]}
    for aid, a in spec.assets.items():
        f = (spec.path.parent / a["path"]).resolve()
        if not f.exists():
            F.append(Finding("assets", "error", aid, f"file missing: {a['path']}"))
        elif hashlib.sha256(f.read_bytes()).hexdigest() != a["sha256"]:
            F.append(Finding("assets", "error", aid, "sha256 does not match the file"))
        if a["rights"] == "registry-approved":
            entry = registry.get(a.get("registry_id", ""))
            if not entry:
                F.append(Finding("assets", "error", aid, "no entry in brand-image-system/runtime/asset-registry.json; approved imagery must be registered first"))
        else:
            F.append(Finding("assets", "warn", aid, "private-review asset: output is stamped review-only"))
    return F


def _diagram_texts(spec: Spec, page: dict) -> list[str]:
    """Strings a referenced diagram draws on the page, so figures get the same checks as prose."""
    out: list[str] = []
    for ref in _refs(page, "diagram"):
        dg = spec.diagrams.get(ref)
        if dg:
            out.append(dg["title"])
            out += list(walk_text(dg["nodes"]))
    return out


def _refs(page: dict, kind: str) -> list[str]:
    out: list[str] = []

    def rec(n):
        if isinstance(n, dict):
            v = n.get(kind)
            if isinstance(v, str):
                out.append(v)
            if n.get("t") == kind and isinstance(n.get("ref"), str):
                out.append(n["ref"])
            for x in n.values():
                rec(x)
        elif isinstance(n, list):
            for x in n:
                rec(x)
    rec(page)
    return out


def _blocks(page: dict) -> list[dict]:
    out = []

    def rec(n):
        if isinstance(n, dict):
            if "t" in n:
                out.append(n)
            for v in n.values():
                rec(v)
        elif isinstance(n, list):
            for v in n:
                rec(v)
    rec(page.get("blocks", []))
    return out
