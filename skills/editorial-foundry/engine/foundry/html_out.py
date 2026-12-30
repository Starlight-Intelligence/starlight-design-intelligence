"""HTML edition: one file that is responsive on screen and exact in print.

Documents print as fixed A4 pages and decks as 13.333 x 7.5 in slides. The same
file feeds the PDF, the page PNGs used in review, and the web edition.
"""
from __future__ import annotations

import re

import html as H
import json

from . import fonts as F
from . import layout as L
from . import richtext
from . import slides as S
from .spec import page_claim_ids

A4W, A4H = 595.28, 841.89
DOC_M = 48.2  # side margin in pt (17 mm)
DOC_W = A4W - 2 * DOC_M
VERIFY_LABEL = {
    "verified-quote": "Quote checked against the source on {d}",
    "repo-fact": "Repository file at the pinned revision",
    "derived": "Derived from cited claims",
    "owner-statement": "Owner statement; not independently verified",
    "judgment": "Author judgment",
}


def esc(s: str) -> str:
    return H.escape(s, quote=True)


def prepare_citations(spec):
    for p in spec.pages:
        for cid in page_claim_ids(p):
            spec.cites.number_for_claim(cid)


def runs_html(ctx, s: str) -> str:
    out = []
    for r in ctx.spec.cites.runs(s):
        if r.cite:
            if out and out[-1].endswith(" "):  # keep the marker on the line of its last word
                out[-1] = out[-1].rstrip(" ")
            out.append(f'<sup class="c" title="{esc(", ".join(r.cite))}">{esc(r.text)}</sup>')
        else:
            t = esc(r.text)
            if r.bold:
                t = f"<b>{t}</b>"
            if r.italic:
                t = f"<i>{t}</i>"
            out.append(t)
    return "".join(out)


# ---- primitives -> html ---------------------------------------------------

def _col(ctx, name):
    if isinstance(name, str) and name.startswith("#"):
        return name
    return ctx.pal[name]


def prims_html(ctx, prims, W: float, ox=0.0, oy=0.0) -> str:
    def u(v):
        return f"{v / W * 100:.4f}cqw"
    out = []
    for p in prims:
        k = p["k"]
        if k == "rect":
            st = f"left:{u(p['x'] - 0)};top:{u(p['y'])};width:{u(p['w'])};height:{u(p['h'])};"
            if p.get("fill"):
                st += f"background:{p['fill']};"
            if p.get("stroke"):
                st += f"border:{p.get('sw', 0.75) / W * 100:.4f}cqw solid {p['stroke']};box-sizing:border-box;"
            if p.get("r"):
                st += f"border-radius:{u(p['r'])};"
            out.append(f'<div class="p" style="{st}"></div>')
        elif k == "line":
            x1, y1, x2, y2 = p["x1"], p["y1"], p["x2"], p["y2"]
            minx, miny = min(x1, x2), min(y1, y2)
            w, h = abs(x2 - x1), abs(y2 - y1)
            pad = 6
            mid = f"m{abs(hash((x1, y1, x2, y2))) % 10**8}"
            marker = (f'<defs><marker id="{mid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
                      f'<path d="M0,1 L9,5 L0,9 z" fill="{p["color"]}"/></marker></defs>') if p.get("arrow") else ""
            me = f' marker-end="url(#{mid})"' if p.get("arrow") else ""
            out.append(
                f'<svg class="p" style="left:{u(minx - pad)};top:{u(miny - pad)};width:{u(w + 2 * pad)};height:{u(h + 2 * pad)}" '
                f'viewBox="{minx - pad:.2f} {miny - pad:.2f} {w + 2 * pad:.2f} {h + 2 * pad:.2f}" aria-hidden="true">{marker}'
                f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{p["color"]}" stroke-width="{p["w"]}"{me}/></svg>')
        elif k == "dot":
            r = p["r"]
            out.append(f'<div class="p" style="left:{u(p["x"] - r)};top:{u(p["y"] - r)};width:{u(2 * r)};height:{u(2 * r)};'
                       f'border-radius:50%;background:{p["fill"]}"></div>')
        elif k == "text":
            just = {"top": "flex-start", "middle": "center", "bottom": "flex-end"}[p["valign"]]
            ps = []
            for q in p["paras"]:
                font = f"'{q['family']}'"
                st = (f"font-family:{font};font-size:{u(q['size'])};line-height:{q['leading']};color:{_col(ctx, q['color'])};"
                      f"text-align:{q['align']};margin:0 0 {u(q['after'])} 0;")
                if q.get("bold"):
                    st += "font-weight:700;"
                if q.get("italic"):
                    st += "font-style:italic;"
                runs = []
                for r in q["runs"]:
                    if r.cite:
                        runs.append(f'<sup class="c">{esc(r.text)}</sup>')
                    else:
                        t = esc(r.text)
                        if r.bold:
                            t = f"<b>{t}</b>"
                        if r.italic:
                            t = f"<i>{t}</i>"
                        runs.append(t)
                ps.append(f'<p style="{st}">{"".join(runs)}</p>')
            out.append(f'<div class="p t" style="left:{u(p["x"])};top:{u(p["y"])};width:{u(p["w"])};height:{u(p["h"])};'
                       f'justify-content:{just}">{"".join(ps)}</div>')
        elif k == "group":
            inner = prims_html(ctx, p["prims"], W)
            out.append(f'<div class="p g" role="img" aria-label="{esc(p["alt"])}" style="left:{u(p["x"])};top:{u(p["y"])};'
                       f'width:{u(p["w"])};height:{u(p["h"])}">{inner}</div>')
    return "".join(out)


# ---- css -----------------------------------------------------------------------

def font_face_css(ctx, rel="fonts/") -> str:
    out = []
    for role in ("display", "sans", "mono"):
        fid = ctx.font_id(role)
        spec = ctx.systems["fonts"][fid]
        for w in F.WEIGHTS:
            if w in spec["weights"]:
                out.append(f"@font-face{{font-family:'{spec['family']}';font-weight:{w};font-style:normal;src:url('{rel}{F.font_path(fid, w).name}') format('truetype');font-display:block}}")
        for w in spec.get("italic", []):
            out.append(f"@font-face{{font-family:'{spec['family']}';font-weight:{w};font-style:italic;src:url('{rel}{F.font_path(fid, w, True).name}') format('truetype');font-display:block}}")
    return "\n".join(dict.fromkeys(out))


def base_css(ctx, kind: str) -> str:
    p = ctx.pal
    disp, sans, mono = ctx.family("display"), ctx.family("sans"), ctx.family("mono")
    css = f"""
:root{{--bg:{p['bg']};--raised:{p['raised']};--text:{p['text']};--muted:{p['muted']};--rule:{p['rule']};--accent:{p['accent']};--accent-text:{p['accent_text']};--accent-graphic:{p['accent_graphic']};--on-accent:{p['on_accent']};--neutral:{p['neutral']}}}
*{{box-sizing:border-box}}
html{{background:var(--bg);-webkit-text-size-adjust:100%}}
body{{margin:0;background:var(--bg);color:var(--text);font-family:'{sans}',system-ui,sans-serif;font-kerning:normal;-webkit-font-smoothing:antialiased}}
.p{{position:absolute}} .t{{display:flex;flex-direction:column;overflow:visible}}
.p.t p{{margin:0}}
sup.c{{font-size:.7em;line-height:0;vertical-align:baseline;position:relative;top:-.52em;font-family:'{mono}',monospace;color:var(--accent-text);margin-left:.14em}}
b{{font-weight:700}}
@media (forced-colors:active){{.p{{forced-color-adjust:auto}}}}
"""
    if kind == "deck":
        css += """
.slide{position:relative;container-type:inline-size;width:100%;max-width:1280px;aspect-ratio:16/9;margin:20px auto;overflow:hidden;background:var(--bg)}
@page{size:13.333in 7.5in;margin:0}
@media print{html,body{background:var(--bg)}.slide{width:13.333in;height:7.5in;max-width:none;margin:0;aspect-ratio:auto;break-after:page;page-break-after:always}.slide:last-child{break-after:auto;page-break-after:auto}}
"""
    else:
        css += f"""
.page{{position:relative;max-width:820px;margin:0 auto;padding:clamp(20px,5vw,52px) clamp(18px,5vw,56px);background:var(--bg)}}
.page+.page{{border-top:1px solid var(--rule)}}
.run,.foot{{font-family:'{mono}',monospace;font-size:7.6pt;color:var(--muted);display:flex;justify-content:space-between;gap:12pt}}
.run{{padding-bottom:7pt;border-bottom:.5pt solid var(--rule);margin-bottom:16pt}}
.foot{{padding-top:7pt;border-top:.5pt solid var(--rule);margin-top:auto}}
.body{{display:flex;flex-direction:column}}
.kicker{{font-family:'{mono}',monospace;font-size:8.6pt;color:var(--accent-text);margin:0 0 7pt}}
h1,h2,h3{{margin:0;font-weight:400}}
h1{{font-family:'{disp}',serif;font-size:35pt;line-height:1.04;margin-bottom:9pt}}
h2{{font-family:'{disp}',serif;font-size:21pt;line-height:1.1;margin:13pt 0 6pt}}
h3{{font-family:'{sans}',sans-serif;font-weight:700;font-size:10.2pt;line-height:1.25;margin:9pt 0 3pt}}
p{{font-size:9.5pt;line-height:1.5;margin:0 0 7pt}}
p.lede{{font-size:12.4pt;line-height:1.42;color:var(--muted);margin-bottom:11pt}}
ul.bl{{list-style:none;margin:0 0 7pt;padding:0}}
ul.bl li{{position:relative;padding-left:11pt;font-size:9.5pt;line-height:1.46;margin:0 0 4pt}}
ul.bl li:before{{content:"";position:absolute;left:0;top:.55em;width:4pt;height:4pt;background:var(--accent-graphic)}}
.facts{{display:grid;grid-template-columns:auto 1fr;gap:4pt 12pt;margin:6pt 0 10pt;padding:8pt 0;border-top:.5pt solid var(--rule);border-bottom:.5pt solid var(--rule)}}
.facts dt{{font-family:'{mono}',monospace;font-size:7.8pt;color:var(--muted);padding-top:1.4pt}}
.facts dd{{margin:0;font-size:9.4pt;line-height:1.42}}
.metrics{{display:grid;gap:14pt;margin:6pt 0 10pt}}
.metric{{border-top:1.6pt solid var(--accent-graphic);padding-top:6pt}}
.metric .v{{font-family:'{disp}',serif;font-size:31pt;line-height:1;color:var(--accent-text)}}
.metric .l{{font-size:8.8pt;line-height:1.38;margin-top:4pt}}
.callout{{background:var(--raised);border-left:2.4pt solid var(--accent-graphic);padding:8pt 10pt;margin:4pt 0 9pt}}
.callout .lab{{font-family:'{mono}',monospace;font-size:7.6pt;color:var(--accent-text);margin-bottom:3pt}}
.callout p{{margin:0;font-size:9.2pt;line-height:1.46}}
table{{border-collapse:collapse;width:100%;margin:3pt 0 9pt;font-size:8.5pt;line-height:1.38}}
th{{font-family:'{mono}',monospace;font-weight:400;font-size:7.4pt;color:var(--muted);text-align:left;padding:3pt 6pt 4pt 0;border-bottom:.8pt solid var(--muted)}}
td{{padding:4pt 6pt 4pt 0;border-bottom:.5pt solid var(--rule);vertical-align:top}}
td:first-child{{font-weight:700}}
figure{{margin:4pt 0 9pt}}
figcaption{{font-family:'{mono}',monospace;font-size:7.4pt;line-height:1.4;color:var(--muted);margin-top:4pt}}
.fig{{position:relative;container-type:inline-size;width:100%}}
.cols{{display:grid;gap:16pt}}
.refs{{margin:0;padding:0;list-style:none;font-size:7.6pt;line-height:1.36}}
.refs li{{margin:0 0 3.6pt;padding-left:14pt;position:relative}}
.refs li .n{{position:absolute;left:0;font-family:'{mono}',monospace;color:var(--accent-text)}}
.refs .u{{font-family:'{mono}',monospace;font-size:6.8pt;color:var(--muted);overflow-wrap:normal}}
table.ledger{{font-size:7.1pt;line-height:1.3}} table.ledger td:first-child{{font-family:'{mono}',monospace;font-weight:400}}
.stamp{{font-family:'{mono}',monospace;font-size:7.6pt;color:var(--accent-text);border:.6pt solid var(--accent-graphic);display:inline-block;padding:2pt 6pt;margin:0 0 8pt}}
@page{{size:A4;margin:0}}
@media print{{html,body{{background:var(--bg)}}
 .page{{width:210mm;height:297mm;max-width:none;margin:0;padding:15mm 17mm 12mm;overflow:hidden;break-after:page;page-break-after:always;display:flex;flex-direction:column;border:0}}
 .page:last-child{{break-after:auto;page-break-after:auto}}
 .fig{{width:var(--w)}}}}
"""
    return css


# ---- document blocks --------------------------------------------------------------

class DocState:
    def __init__(self):
        self.fig_n = 0
        self.figures: list[dict] = []  # for DOCX raster export


def figure_html(ctx, state, prims, w, h, alt, caption="") -> str:
    state.fig_n += 1
    fid = f"fig{state.fig_n}"
    inner = prims_html(ctx, prims, w)
    state.figures.append({"id": fid, "w": w, "h": h, "prims": prims, "alt": alt})
    cap = f'<figcaption>Figure {state.fig_n}. {runs_html(ctx, caption)}</figcaption>' if caption else ""
    return (f'<figure><div class="fig" id="{fid}" role="img" aria-label="{esc(alt)}" '
            f'style="--w:{w:.1f}pt;aspect-ratio:{w:.2f}/{h:.2f};max-width:{w:.1f}pt">{inner}</div>{cap}</figure>')


def render_block(ctx, state, b: dict, avail: float, where: str) -> str:
    t = b["t"]
    sp = ctx.spec
    R = lambda s: runs_html(ctx, s)  # noqa: E731
    if t == "kicker":
        return f'<div class="kicker">{R(b["text"])}</div>'
    if t == "h1":
        return f'<h1>{R(b["text"])}</h1>'
    if t == "h2":
        return f'<h2>{R(b["text"])}</h2>'
    if t == "h3":
        return f'<h3>{R(b["text"])}</h3>'
    if t == "lede":
        return f'<p class="lede">{R(b["text"])}</p>'
    if t == "p":
        return f'<p>{R(b["text"])}</p>'
    if t == "bullets":
        return '<ul class="bl">' + "".join(f"<li>{R(i)}</li>" for i in b["items"]) + "</ul>"
    if t == "facts":
        return '<dl class="facts">' + "".join(f"<dt>{esc(i['k'])}</dt><dd>{R(i['v'])}</dd>" for i in b["items"]) + "</dl>"
    if t == "metrics":
        n = len(b["items"])
        cells = "".join(f'<div class="metric"><div class="v">{esc(i["value"])}</div><div class="l">{R(i["label"])}</div></div>' for i in b["items"])
        return f'<div class="metrics" style="grid-template-columns:repeat({n},1fr)">{cells}</div>'
    if t == "callout":
        return f'<div class="callout"><div class="lab">{esc(b.get("label", "Note"))}</div><p>{R(b["text"])}</p></div>'
    if t == "stamp":
        return f'<div class="stamp">{esc(b["text"])}</div>'
    if t == "spacer":
        return f'<div style="height:{b.get("pt", 8)}pt"></div>'
    if t == "table":
        wts = b.get("widths") or [1] * len(b["columns"])
        cg = "<colgroup>" + "".join(f'<col style="width:{100 * w / sum(wts):.1f}%">' for w in wts) + "</colgroup>"
        head = "<tr>" + "".join(f'<th scope="col">{esc(c)}</th>' for c in b["columns"]) + "</tr>"
        rows = "".join("<tr>" + "".join(f"<td>{R(c)}</td>" for c in r) + "</tr>" for r in b["rows"])
        cap = f'<figcaption>Table. {R(b["caption"])}</figcaption>' if b.get("caption") else ""
        return f'<figure><table>{cg}<thead>{head}</thead><tbody>{rows}</tbody></table>{cap}</figure>'
    if t == "chart":
        ch = sp.charts[b["ref"]]
        ds = sp.datasets[ch["dataset"]]
        h = b.get("h", 170)
        prims = L.chart_primitives(ctx, where, ch, ds, avail, h)
        cap = b.get("caption", ch["title"]) + (f" Unit: {ch['unit_label']}." if ch.get("unit_label") else "")
        return figure_html(ctx, state, prims, avail, h, ch["alt"], cap)
    if t == "diagram":
        dg = sp.diagrams[b["ref"]]
        h = b.get("h", 150)
        prims = L.diagram_primitives(ctx, where, dg, avail, h)
        return figure_html(ctx, state, prims, avail, h, dg["alt"], b.get("caption", dg["title"]))
    if t == "cols":
        ratio = b.get("ratio") or [1] * len(b["cols"])
        gap = 16
        usable = avail - gap * (len(ratio) - 1)
        cells = []
        for col, r in zip(b["cols"], ratio):
            w = usable * r / sum(ratio)
            cells.append("<div>" + "".join(render_block(ctx, state, x, w, where) for x in col) + "</div>")
        tmpl = " ".join(f"{r}fr" for r in ratio)
        return f'<div class="cols" style="grid-template-columns:{tmpl}">' + "".join(cells) + "</div>"
    if t == "references":
        items = []
        for i, sid in enumerate(sp.cites.order, 1):
            s = sp.sources[sid]
            cl = sorted(c for c, v in sp.claims.items() if v["source"] == sid and c in sp.used_claims)
            where_ = s.get("url") or (f"{s.get('path')} @ {s.get('revision', '')[:10]}" if s.get("path") else s.get("note", ""))
            pub = f"{esc(s['publisher'])}, {esc(s.get('published') or 'n.d.')}"
            items.append(f'<li><span class="n">{i}</span><i>{esc(s["title"])}</i>. {pub}. <span style="white-space:nowrap">Retrieved {esc(s["retrieved_on"])}.</span> '
                         f'<span class="{"u" if (s.get("url") or s.get("path")) else ""}">{re.sub(r"(?<!/)/(?!/)", "/<wbr>", esc(where_))}</span> {("Claims: " + ", ".join(cl) + ".") if cl else "Chart data."}</li>')
        return '<ol class="refs" style="list-style:none">' + "".join(items) + "</ol>"
    if t == "ledger":
        rows = []
        order = {sid: i for i, sid in enumerate(sp.cites.order, 1)}
        for cid in sorted(sp.used_claims, key=lambda c: (order.get(sp.claims[c]["source"], 99), c)):
            c = sp.claims[cid]
            ev = VERIFY_LABEL[c["verification"]].format(d=c.get("verified_on", ""))
            rows.append(f"<tr><td>{cid}</td><td>{esc(c['text'])}</td><td>{order.get(c['source'], '')}</td><td>{esc(c.get('locator', ''))}</td><td>{esc(ev)}</td></tr>")
        head = "<tr><th>Claim</th><th>Statement</th><th>Src</th><th>Locator</th><th>Evidence state</th></tr>"
        cg = '<colgroup><col style="width:6%"><col style="width:46%"><col style="width:5%"><col style="width:20%"><col style="width:23%"></colgroup>'
        return f'<table class="ledger">{cg}<thead>{head}</thead><tbody>{"".join(rows)}</tbody></table>'
    raise ValueError(f"unknown block type {t}")


def render_doc(ctx, spec, deck_total=None) -> tuple[str, DocState]:
    d = spec.data
    state = DocState()
    pages = []
    total = len(spec.pages)
    for i, pg in enumerate(spec.pages, 1):
        body = "".join(render_block(ctx, state, b, DOC_W, pg["id"]) for b in pg["blocks"])
        right = d.get("confidentiality") or d["status"]
        run = f'<header class="run"><span>{esc(ctx.sysdef["display"])}</span><span>{esc(right)}</span></header>'
        foot = (f'<footer class="foot"><span>{esc(d["title"])}  ·  v{esc(d["version"])}  ·  {esc(d["date"])}</span>'
                f'<span>{i} / {total}</span></footer>')
        pages.append(f'<article class="page" id="page-{esc(pg["id"])}" data-page="{i}"><div style="display:flex;flex-direction:column;flex:1;min-height:0">{run}<div class="body" style="flex:1;min-height:0">{body}</div></div>{foot}</article>')
    return "<main>" + "".join(pages) + "</main>", state


def render_deck(ctx, spec) -> tuple[str, list[dict]]:
    total = len(spec.pages)
    solved = [S.solve(ctx, pg, i, total) for i, pg in enumerate(spec.pages, 1)]
    out = []
    for i, s in enumerate(solved, 1):
        out.append(f'<section class="slide" id="slide-{i}" aria-label="Slide {i}: {esc(s["title"])}">{prims_html(ctx, s["prims"], L.SW)}</section>')
    return "<main>" + "".join(out) + "</main>", solved


def document(ctx, spec, body: str, kind: str, extra_head="") -> str:
    d = spec.data
    css = font_face_css(ctx) + base_css(ctx, "deck" if kind == "deck" else "doc")
    return (f'<!doctype html><html lang="{esc(d.get("language", "en"))}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(d["title"])}</title>'
            f'<meta name="description" content="{esc(d["brief"]["purpose"])}">{extra_head}<style>{css}</style></head>'
            f'<body>{body}</body></html>')
