"""Slide solver: one publication page in, positioned primitives out (960 x 540 pt)."""
from __future__ import annotations

from . import layout as L
from .layout import P, SW, SH, line, rect, text
from .spec import page_claim_ids

ML, MR, CW = 64.0, 64.0, 832.0
KIND_LABEL = {"deck": "Executive presentation", "brief": "Executive brief", "report": "Report"}


def _source_line(ctx, page) -> str:
    nums = ctx.spec.cites.numbers(page_claim_ids(page))
    if not nums:
        return ""
    by_num = {}
    for sid in ctx.spec.cites.order:
        by_num[ctx.spec.cites.order.index(sid) + 1] = ctx.spec.sources[sid]
    parts = []
    for n in nums:
        s = by_num[n]
        if s["type"] == "repo-file":
            lab = s["path"]
        else:
            lab = s["publisher"].split("(")[0].strip()
            if s.get("published"):
                lab += " " + s["published"][:4]
        parts.append(f"[{n}] {lab[:40]}")
    return "Sources  " + "   ".join(parts)


def frame(ctx, page, idx: int, total: int) -> list[dict]:
    pal, d = ctx.pal, ctx.spec.data
    where = page["id"]
    prims = [rect(0, 0, SW, SH, fill=pal["bg"], name="background")]
    foot = f"{ctx.sysdef['display']}  \u00b7  " + (d["title"] if d["title"] != ctx.sysdef["display"] else KIND_LABEL[ctx.spec.kind])
    if d.get("confidentiality"):
        foot += f"  ·  {d['confidentiality']}"
    prims.append(line(ML, 500, SW - MR, 500, pal["rule"], 0.75, name="footer rule"))
    prims.append(text(ctx, where, ML, 508, 700, 14, [P(foot, 11, "mono", "muted", leading=1.1)], valign="middle", shrink=False, name="footer"))
    prims.append(text(ctx, where, SW - MR - 90, 508, 90, 14, [P(f"{idx} / {total}", 11, "mono", "muted", align="right", leading=1.1)], valign="middle", shrink=False, name="page number"))
    src = _source_line(ctx, page)
    if src:
        prims.append(text(ctx, where, ML, 478, CW, 16, [P(src, 11, "mono", "muted", leading=1.1)], valign="middle", shrink=False, name="sources"))
    return prims


def kicker(ctx, where, s, y=40):
    return text(ctx, where, ML, y, CW, 16, [P(s, 12, "mono", "accent_text", leading=1.1)], valign="middle", shrink=False, name="kicker")


def title(ctx, where, s, y=62, h=88, size=34):
    return text(ctx, where, ML, y, CW, h, [P(s, size, "display", "text", leading=1.06)], valign="top", name="title")


def stack(ctx, where, x, y, w, items, size=17, gap=14, color="text", ymax=None, rule=True):
    """Hairline-led paragraphs, placed by measured height. Returns primitives and end y."""
    out = []
    cy = y
    for s in items:
        p = P(s, size, "sans", color, leading=1.38)
        h = L.para_height(ctx, p, w)
        if rule:
            out.append(line(x, cy, x + w, cy, ctx.pal["rule"], 0.75))
            cy += 9
        out.append(text(ctx, where, x, cy, w, h + 1, [p], name="item"))
        cy += h + gap
    if ymax is not None and cy - gap > ymax + 0.5:
        ctx.flag(where, f"list ends at y={cy - gap:.0f}, past {ymax:.0f}")
    return out, cy


def media(ctx, where, ref_kind, ref, x, y, w, h):
    sp = ctx.spec
    if ref_kind == "chart":
        ch = sp.charts[ref]
        ds = sp.datasets[ch["dataset"]]
        prims = L.chart_primitives(ctx, where, ch, ds, w, h, fs=1.25)
        alt = ch["alt"]
    else:
        dg = sp.diagrams[ref]
        prims = L.diagram_primitives(ctx, where, dg, w, h, fs=1.25)
        alt = dg["alt"]
    return {"k": "group", "x": x, "y": y, "w": w, "h": h, "prims": prims, "alt": alt, "name": f"{ref_kind} {ref}"}


def solve(ctx, page: dict, idx: int, total: int) -> dict:
    lay = page["layout"]
    where = page["id"]
    d = ctx.spec.data
    pal = ctx.pal
    pr = frame(ctx, page, idx, total)
    k = page.get("kicker", "")

    if lay == "cover":
        pr.append(kicker(ctx, where, f"{ctx.sysdef['display']}  ·  {KIND_LABEL[ctx.spec.kind]}", 56))
        pr.append(rect(ML, 92, 56, 3, fill=pal["accent_graphic"], name="mark"))
        pr.append(text(ctx, where, ML, 118, 560, 250, [P(d["title"], 58, "display", "text", leading=1.02)], name="title"))
        if d.get("subtitle"):
            pr.append(text(ctx, where, ML, 380, 560, 70, [P(d["subtitle"], 19, "sans", "muted", leading=1.35)], name="subtitle"))
        meta = f"{d['date']}  ·  v{d['version']}  ·  {d['status']}"
        pr.append(text(ctx, where, ML, 456, 600, 16, [P(meta, 11, "mono", "muted", leading=1.1)], valign="middle", shrink=False, name="meta"))
        # Index of the narrative arc on the right: content, not decoration.
        x0, w0 = 676.0, 220.0
        pr.append(text(ctx, where, x0, 56, w0, 16, [P("Narrative", 11, "mono", "muted", leading=1.1)], valign="middle", shrink=False))
        cy = 82.0
        for a in d["narrative"]["arc"][:6]:
            pr.append(line(x0, cy, x0 + w0, cy, pal["rule"], 0.75))
            cy += 7
            p1 = P(a["role"].capitalize(), 10, "mono", "accent_text", leading=1.1, after=2)
            p2 = P(a["message"], 12.5, "sans", "text", leading=1.28)
            hh = L.para_height(ctx, p1, w0) + L.para_height(ctx, p2, w0)
            pr.append(text(ctx, where, x0, cy, w0, hh + 1, [p1, p2], name="arc item"))
            cy += hh + 12
        if cy > 470:
            ctx.flag(where, f"cover index ends at {cy:.0f}pt")
    elif lay == "section":
        pr.append(text(ctx, where, ML, 150, 200, 40, [P(page.get("number", ""), 28, "mono", "accent_text", leading=1.0)], name="number"))
        pr.append(text(ctx, where, ML, 200, 760, 150, [P(page["title"], 54, "display", "text", leading=1.04)], name="title"))
        if page.get("text"):
            pr.append(text(ctx, where, ML, 372, 640, 90, [P(page["text"], 20, "sans", "muted", leading=1.4)], name="text"))
    elif lay == "statement":
        pr.append(kicker(ctx, where, k))
        _, end0 = stack(ctx, where, 500, 0, 396, page["items"], 21, 20)
        top = max(80.0, 96 + (366 - (end0 - 20)) / 2)  # centre the list in the body
        pr.append(text(ctx, where, ML, 96, 380, 366, [P(page["title"], 42, "display", "text", leading=1.06)], valign="middle", name="title"))
        items, _ = stack(ctx, where, 500, top, 396, page["items"], 21, 20, ymax=470)
        pr += items
    elif lay == "two-col":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=32, h=78))
        left = page["left"]
        cy = 168.0
        if left.get("heading"):
            pr.append(text(ctx, where, ML, cy, 380, 22, [P(left["heading"], 17, "sans", "text", bold=True, leading=1.15)], shrink=False))
            cy += 30
        _, end0 = stack(ctx, where, ML, 0, 380, left["items"], 17, 14)
        free = 292 - (end0 - 14) - (cy - 168)
        cy += max(0.0, free / 2)  # centre the list against the figure
        items, _ = stack(ctx, where, ML, cy, 380, left["items"], 17, 14, ymax=470)
        pr += items
        r = page["right"]
        ref_kind = "chart" if "chart" in r else "diagram"
        pr.append(media(ctx, where, ref_kind, r[ref_kind], 480, 168, 416, 292))
    elif lay == "chart":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=30, h=78))
        ch = ctx.spec.charts[page["chart"]]
        pr.append(text(ctx, where, ML, 164, 580, 16, [P(ch["title"], 11, "mono", "muted", leading=1.1)], valign="middle", shrink=False))
        pr.append(media(ctx, where, "chart", page["chart"], ML, 188, 580, 278))
        t = page.get("takeaway")
        if t:
            pr.append(line(676, 188, 896, 188, pal["rule"], 0.75))
            pr.append(text(ctx, where, 676, 198, 220, 70, [P(t["value"], 52, "display", "accent_text", leading=1.0)], name="takeaway value"))
            pr.append(text(ctx, where, 676, 276, 220, 190, [P(t["label"], 17, "sans", "text", leading=1.38)], name="takeaway label"))
    elif lay == "metrics":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=32, h=78))
        its = page["items"]
        n = len(its)
        gap = 32.0
        cw = (CW - gap * (n - 1)) / n
        for i, it in enumerate(its):
            x = ML + i * (cw + gap)
            pr.append(line(x, 190, x + cw, 190, pal["accent_graphic"], 2.0))
            pr.append(text(ctx, where, x, 204, cw, 72, [P(it["value"], 56, "display", "accent_text", leading=1.0)], name="metric"))
            paras = [P(it["label"], 19, "sans", "text", leading=1.3, after=8)]
            if it.get("detail"):
                paras.append(P(it["detail"], 14.5, "sans", "muted", leading=1.38))
            pr.append(text(ctx, where, x, 286, cw, 176, paras, name="metric label"))
    elif lay == "process":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=32, h=78))
        st = page["steps"]
        n = len(st)
        gap = 16.0
        cw = (CW - gap * (n - 1)) / n
        def _paras(s_):
            return [P(s_["label"], 22, "sans", "text", bold=True, leading=1.2, after=10), P(s_["detail"], 16, "sans", "muted", leading=1.4)]
        need = max(sum(L.para_height(ctx, q, cw - 36) for q in _paras(s_)) for s_ in st)
        card_h = min(250.0, max(190.0, 62 + need + 18))
        y0 = 170 + (270 - card_h) / 2
        for i, s in enumerate(st):
            x = ML + i * (cw + gap)
            pr.append(rect(x, y0, cw, card_h, fill=pal["raised"], stroke=pal["rule"], r=4, name=f"step {i + 1}"))
            pr.append(text(ctx, where, x + 18, y0 + 16, cw - 36, 18, [P(f"{i + 1:02d}", 13, "mono", "accent_text", leading=1.1)], valign="middle", shrink=False))
            pr.append(text(ctx, where, x + 18, y0 + 46, cw - 36, card_h - 62, _paras(s), name="step text"))
    elif lay == "table":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=32, h=78))
        cols, rows = page["columns"], page["rows"]
        wts = page.get("widths") or [1] * len(cols)
        tot = sum(wts)
        ws = [CW * w / tot for w in wts]
        xs = [ML + sum(ws[:i]) for i in range(len(ws))]
        dense = len(rows) > 8
        fs, gap1, gap2 = (14.0, 4.0, 3.0) if dense else (16.0, 10.0, 5.0)
        cy = 158.0
        for x, w, c in zip(xs, ws, cols):
            pr.append(text(ctx, where, x, cy, w - 10, 16, [P(c, 11.5, "mono", "muted", leading=1.1)], valign="middle", shrink=False))
        cy += 22
        pr.append(line(ML, cy, SW - MR, cy, pal["muted"], 1.0))
        cy += 8
        for r in rows:
            hs = [L.para_height(ctx, P(c, fs, "sans", "text", leading=1.3), w - 10) for c, w in zip(r, ws)]
            h = max(hs)
            for j, (x, w, c) in enumerate(zip(xs, ws, r)):
                pr.append(text(ctx, where, x, cy, w - 10, h + 1, [P(c, fs, "sans", "text", bold=(j == 0), leading=1.3)]))
            cy += h + gap1
            pr.append(line(ML, cy - gap1 / 2, SW - MR, cy - gap1 / 2, pal["rule"], 0.5))
            cy += gap2
        if cy > 474:
            ctx.flag(where, f"table ends at y={cy:.0f}pt, past 474")
    elif lay == "diagram":
        pr.append(kicker(ctx, where, k))
        pr.append(title(ctx, where, page["title"], size=32, h=78))
        pr.append(media(ctx, where, "diagram", page["diagram"], ML, 160, CW, 284))
        if page.get("caption"):
            pr.append(text(ctx, where, ML, 452, CW, 22, [P(page["caption"], 12, "mono", "muted", leading=1.15)], valign="middle"))
    elif lay == "closing":
        pr.append(kicker(ctx, where, k or "Next step"))
        pr.append(text(ctx, where, ML, 70, 760, 150, [P(page["title"], 46, "display", "text", leading=1.05)], name="title"))
        cy = 244.0
        for i, a in enumerate(page["actions"]):
            pr.append(line(ML, cy, SW - MR, cy, pal["rule"], 0.75))
            cy += 10
            pr.append(text(ctx, where, ML, cy, 50, 24, [P(f"{i + 1:02d}", 13, "mono", "accent_text", leading=1.1)], shrink=False))
            p = P(a, 21, "sans", "text", leading=1.3)
            h = L.para_height(ctx, p, 740)
            pr.append(text(ctx, where, ML + 60, cy - 1, 740, h + 1, [p]))
            cy += h + 14
        if page.get("note"):
            pr.append(text(ctx, where, ML, max(cy + 8, 400), CW, 40, [P(page["note"], 12.5, "sans", "muted", leading=1.4)]))
    else:
        raise ValueError(f"unknown slide layout {lay}")
    return {"id": where, "layout": lay, "prims": pr, "notes": page.get("notes", ""), "title": page.get("title", d["title"])}
