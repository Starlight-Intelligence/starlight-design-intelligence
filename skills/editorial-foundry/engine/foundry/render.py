"""Build orchestration: gates, HTML edition, PDF, PPTX or DOCX, page PNGs, post-checks, receipt."""
from __future__ import annotations

import hashlib
import json
import platform
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

from . import SPEC_SCHEMA, __version__
from . import fonts as F
from . import html_out as HO
from . import layout as L
from .spec import Finding, Spec, page_claim_ids, run_gates, schema_findings
from .systems import SKILL_ROOT, contrast_report, load_systems, resolve_palette

HERE = Path(__file__).resolve().parent
PROVIDER = {"provider": "anthropic", "harness": "claude-code", "role": "maker"}


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def tool_versions() -> dict:
    v = {"python": platform.python_version(), "engine": __version__}
    for name, mod in (("python-pptx", "pptx"), ("python-docx", "docx"), ("jsonschema", "jsonschema"), ("Pillow", "PIL")):
        try:
            v[name] = getattr(__import__(mod), "__version__", "unknown")
        except Exception:  # noqa: BLE001
            v[name] = "missing"
    v["node"] = sh(["node", "--version"]).stdout.strip()
    v["libreoffice"] = (sh(["soffice", "--version"]).stdout.strip() or "missing")
    v["pdftoppm"] = (sh(["pdftoppm", "-v"]).stderr.strip().splitlines() or ["missing"])[0]
    return v


def make_ctx(spec: Spec, systems: dict) -> L.Ctx:
    sysdef = systems["systems"][spec.system_id]
    surface = sysdef["surfaces"]["slides" if spec.kind == "deck" else "document"]
    pal = resolve_palette(systems, spec.system_id, surface)
    return L.Ctx(spec=spec, systems=systems, sysdef=sysdef, pal=pal, surface=surface)


def used_fonts(systems, spec) -> set[str]:
    return set(systems["systems"][spec.system_id]["type"].values())


def check(spec_path: str, systems=None) -> tuple[Spec | None, list[Finding]]:
    systems = systems or load_systems()
    data = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    f = schema_findings(data)
    if any(x.severity == "error" for x in f):
        return None, f
    spec = Spec(data, Path(spec_path).resolve())
    return spec, f + run_gates(spec, systems)


def pdf_checks(pdf: Path, expected_families: set[str]) -> dict:
    out = sh(["pdffonts", str(pdf)]).stdout.splitlines()[2:]
    fonts, bad = [], []
    compact = {re.sub(r"[^a-z0-9]", "", f.lower()) for f in expected_families}
    for ln in out:
        parts = ln.split()
        if not parts:
            continue
        name = parts[0].split("+")[-1]
        emb = len(parts) >= 5 and parts[-5] == "yes"
        fonts.append({"name": name, "embedded": emb})
        norm = re.sub(r"[^a-z0-9]", "", name.lower())
        if not emb or not any(norm.startswith(c) for c in compact):
            bad.append(name)
    info = sh(["pdfinfo", str(pdf)]).stdout
    pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
    return {"pages": pages, "fonts": fonts, "unexpected_fonts": bad}


def edge_clear(png: Path, bg_hex: str, band: int = 3, tol: int = 10) -> bool:
    """True when nothing but background sits in a band just inside the page edge.
    The outermost pixel is skipped: PDF rasterisers blend it when the page size rounds."""
    from PIL import Image
    im = Image.open(png).convert("RGB")
    w, h = im.size
    bg = tuple(int(bg_hex[i:i + 2], 16) for i in (1, 3, 5))
    px = im.load()

    def off(c):
        return max(abs(c[i] - bg[i]) for i in range(3)) > tol
    ys = list(range(1, 1 + band)) + list(range(h - 1 - band, h - 1))
    xs = list(range(1, 1 + band)) + list(range(w - 1 - band, w - 1))
    return not (any(off(px[x, y]) for x in range(1, w - 1) for y in ys) or any(off(px[x, y]) for y in range(1, h - 1) for x in xs))


def soffice_pdf(src: Path, outdir: Path) -> Path:
    outdir.mkdir(parents=True, exist_ok=True)
    r = sh(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(outdir), str(src)], timeout=240)
    pdf = outdir / (src.stem + ".pdf")
    if not pdf.exists():
        raise RuntimeError(f"LibreOffice failed: {r.stderr[-300:]}")
    return pdf


def pdf_to_png(pdf: Path, outdir: Path, dpi: int) -> list[Path]:
    outdir.mkdir(parents=True, exist_ok=True)
    sh(["pdftoppm", "-r", str(dpi), "-png", str(pdf), str(outdir / "p")], timeout=240)
    return sorted(outdir.glob("p-*.png"))


def build(spec_path: str, out_root: str, formats=None, scale=1.5, quiet=False) -> dict:
    t0 = time.time()
    T: dict[str, float] = {}

    def lap(name, since):
        T[name] = round(time.time() - since, 2)
        return time.time()

    systems = load_systems()
    spec, findings = check(spec_path, systems)
    if spec is None or any(f.severity == "error" for f in findings):
        return {"ok": False, "findings": [f.as_dict() for f in findings], "outputs": []}
    t = lap("gates", t0)
    ctx = make_ctx(spec, systems)
    fam = {systems["fonts"][i]["family"] for i in ctx.type.values()}
    F.ensure_fonts(systems, used_fonts(systems, spec))
    t = lap("fonts", t)
    HO.prepare_citations(spec)
    spec.used_claims = set()
    for p in spec.pages:
        spec.used_claims |= {c for c in page_claim_ids(p) if c in spec.claims}
    for ch in spec.charts.values():
        sid = spec.datasets[ch["dataset"]]["source"]
        if sid not in spec.cites.order:
            spec.cites.order.append(sid)

    out = Path(out_root).resolve() / spec.data["id"]
    if out.exists():
        shutil.rmtree(out)
    (out / "fonts").mkdir(parents=True)
    for fid in used_fonts(systems, spec):
        for w in F.WEIGHTS:
            for it in (False, True):
                fp = F.font_path(fid, w, it)
                if fp.exists():
                    shutil.copy2(fp, out / "fonts" / fp.name)
    formats = formats or (["pdf", "pptx", "html"] if spec.kind == "deck" else ["pdf", "docx", "html"])

    if spec.kind == "deck":
        body, solved = HO.render_deck(ctx, spec)
        state = None
    else:
        body, state = HO.render_doc(ctx, spec)
        solved = None
    html = HO.document(ctx, spec, body, "deck" if spec.kind == "deck" else "doc")
    html_path = out / "edition.html"
    html_path.write_text(html, encoding="utf-8")
    t = lap("html", t)

    job = {"kind": "deck" if spec.kind == "deck" else "doc", "html": str(html_path), "pdf": str(out / f"{spec.data['id']}.pdf"),
           "pngDir": str(out / "png-pdf-src"), "scale": scale, "result": str(out / "browser.json")}
    if state and state.figures and "docx" in formats:
        figs_html = HO.document(ctx, spec, "".join(
            f'<div class="fig" id="{f["id"]}" style="width:{f["w"]:.1f}pt;height:{f["h"]:.1f}pt;--w:{f["w"]:.1f}pt;background:var(--bg)">{HO.prims_html(ctx, f["prims"], f["w"])}</div>'
            for f in state.figures), "doc")
        (out / "figures.html").write_text(figs_html, encoding="utf-8")
        job.update({"figuresHtml": str(out / "figures.html"), "figuresDir": str(out / "figs"), "figures": [f["id"] for f in state.figures]})
    jp = out / "job.json"
    jp.write_text(json.dumps(job))
    r = sh(["node", str(HERE / "browser.cjs"), str(jp)], timeout=300)
    if r.returncode != 0:
        raise RuntimeError(f"browser worker failed: {r.stderr[-600:]} {(out / 'browser.json').read_text() if (out / 'browser.json').exists() else ''}")
    br = json.loads((out / "browser.json").read_text())
    t = lap("chromium", t)

    # layout findings
    fit = ctx.findings
    for o in br["metrics"].get("overflow", []):
        fit.append(Finding("fit", "error", f"page {o['page']}", f"content overflows the page by {o['points']}pt"))
    for c in br["metrics"].get("clipped", []):
        fit.append(Finding("fit", "error", f"slide {c['slide']}", f"text box clipped: '{c['text']}'"))
    # font gate: each declared font must have loaded in the browser
    loaded = {x.split("|")[0] for x in br["fonts"]}
    for f_ in fam:
        if f_ not in loaded:
            fit.append(Finding("fonts", "warn", "browser", f"{f_} was not used on any page"))

    outputs, post = [], {}
    pdf = Path(job["pdf"])
    pc = pdf_checks(pdf, fam)
    post["pdf"] = pc
    if pc["unexpected_fonts"]:
        fit.append(Finding("fonts", "error", "pdf", f"fallback or unembedded fonts: {pc['unexpected_fonts']}"))
    expected_pages = len(spec.pages)
    if pc["pages"] != expected_pages:
        fit.append(Finding("pages", "error", "pdf", f"PDF has {pc['pages']} pages, spec has {expected_pages}"))
    # PNGs of the PDF, as a viewer shows them
    dpi = 110 if spec.kind == "deck" else 100
    pngs = pdf_to_png(pdf, out / "png", dpi)
    for pth in pngs:
        if not edge_clear(pth, ctx.pal["bg"]):
            fit.append(Finding("clipping", "error", pth.name, "content touches the page edge"))
    shutil.rmtree(out / "png-pdf-src", ignore_errors=True)
    # palette gate on the HTML edition
    allowed = {h.lower() for h in ctx.pal.hexes}
    allowed |= {h.lower() for h in ctx.pal["series"]}
    painted = re.sub(r">[^<]*<", "><", html)  # colours quoted in text do not paint anything
    used = {m.lower() for m in re.findall(r"#[0-9a-fA-F]{6}\b", painted)}
    stray = sorted(used - allowed)
    if stray:
        fit.append(Finding("brand", "error", "html", f"colours outside the {spec.system_id} palette: {stray}"))
    t = lap("pdf_checks", t)

    if "pptx" in formats and solved is not None:
        from . import pptx_out
        pp = out / f"{spec.data['id']}.pptx"
        pptx_out.build(ctx, spec, solved, str(pp), ctx.sysdef["display"])
        t = lap("pptx", t)
        lo = soffice_pdf(pp, out / "lo-pptx")
        p2 = pdf_pages(lo)
        if p2 != expected_pages:
            fit.append(Finding("pages", "error", "pptx", f"PPTX renders {p2} pages, spec has {expected_pages}"))
        for pth in pdf_to_png(lo, out / "png-pptx", dpi):
            if not edge_clear(pth, ctx.pal["bg"]):
                fit.append(Finding("clipping", "error", pth.name, "PPTX render touches the page edge"))
        post["pptx_render"] = {"pages": p2, "fonts": pdf_checks(lo, fam)["unexpected_fonts"]}
        outputs.append(pp)
        t = lap("pptx_render", t)
    if "docx" in formats and state is not None:
        from . import docx_out
        dp = out / f"{spec.data['id']}.docx"
        figs = []
        for n, f in enumerate(state.figures, 1):
            figs.append({"png": out / "figs" / f"{f['id']}.png", "w": f["w"], "alt": f["alt"], "n": n})
        docx_out.build(ctx, spec, str(dp), figs)
        t = lap("docx", t)
        lo = soffice_pdf(dp, out / "lo-docx")
        p2 = pdf_pages(lo)
        post["docx_render"] = {"pages": p2}
        if p2 != expected_pages:
            fit.append(Finding("pages", "warn", "docx", f"DOCX renders {p2} pages in LibreOffice, spec has {expected_pages}; Word may differ"))
        pdf_to_png(lo, out / "png-docx", dpi)
        outputs.append(dp)
        t = lap("docx_render", t)
    outputs = [pdf, html_path] + outputs
    all_findings = findings + fit
    errors = [f for f in all_findings if f.severity == "error"]
    receipt = {
        "schema": "starlight.foundry_receipt.v1",
        "publication": {"id": spec.data["id"], "system": spec.system_id, "kind": spec.kind, "version": spec.data["version"], "date": spec.data["date"], "pages": expected_pages},
        "inputs": {"spec": str(spec.path.name), "spec_sha256": spec.sha256, "systems_sha256": sha256_file(SKILL_ROOT / "systems" / "systems.json"),
                   "schema": SPEC_SCHEMA},
        "outputs": [{"path": str(p.relative_to(out)), "bytes": p.stat().st_size, "sha256": sha256_file(p)} for p in outputs if p.exists()],
        "gates": {"errors": len(errors), "warnings": len([f for f in all_findings if f.severity == "warn"]), "findings": [f.as_dict() for f in all_findings]},
        "contrast": contrast_report(ctx.pal),
        "post": post,
        "evidence": {"sources": len(spec.sources), "claims": len(spec.claims), "claims_used": len(spec.used_claims),
                     "verification": {k: sum(1 for c in spec.claims.values() if c["verification"] == k) for k in ("verified-quote", "repo-fact", "derived", "owner-statement", "judgment")}},
        "timings_s": {**T, "total": round(time.time() - t0, 2)},
        "tools": tool_versions(),
        "maker": PROVIDER,
        "independent_review": None,
    }
    (out / "receipt.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    for tmp in ("job.json", "browser.json"):
        (out / tmp).unlink(missing_ok=True)
    return {"ok": not errors, "out": str(out), "findings": [f.as_dict() for f in all_findings], "receipt": receipt}


def pdf_pages(pdf: Path) -> int:
    return int(re.search(r"Pages:\s+(\d+)", sh(["pdfinfo", str(pdf)]).stdout).group(1))
