"""DOCX export from the same spec. Flowing, editable, styled with the system's fonts and colours."""
from __future__ import annotations

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

from .html_out import DOC_W, VERIFY_LABEL


def rgb(h):
    return RGBColor.from_string(h.lstrip("#").upper())


def set_font(run, family, size=None, bold=None, italic=None, color=None):
    run.font.name = family
    rpr = run._r.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.insert(0, rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), family)
    if size:
        run.font.size = Pt(size)
    if bold is not None:
        run.font.bold = bold
    if italic is not None:
        run.font.italic = italic
    if color:
        run.font.color.rgb = rgb(color)


def shade(cell, hex_):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear")
    sh.set(qn("w:color"), "auto")
    sh.set(qn("w:fill"), hex_.lstrip("#").upper())
    tcPr.append(sh)


def borders(cell, **edges):
    tcPr = cell._tc.get_or_add_tcPr()
    b = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        spec = edges.get(edge)
        el = OxmlElement(f"w:{edge}")
        if spec:
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), str(int(spec[0] * 8)))
            el.set(qn("w:color"), spec[1].lstrip("#").upper())
        else:
            el.set(qn("w:val"), "nil")
        b.append(el)
    tcPr.append(b)


def cell_margins(cell, top=40, bottom=40, left=0, right=80):
    tcPr = cell._tc.get_or_add_tcPr()
    m = OxmlElement("w:tcMar")
    for k, v in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        e = OxmlElement(f"w:{k}")
        e.set(qn("w:w"), str(v))
        e.set(qn("w:type"), "dxa")
        m.append(e)
    tcPr.append(m)


def setup_table(tb, widths_pt):
    """Fixed layout, exact column widths, table edge on the text margin, no default cell padding."""
    tb.autofit = False
    tblPr = tb._tbl.tblPr
    for tag in ("w:tblLayout", "w:tblInd", "w:tblCellMar", "w:tblW"):
        for e in tblPr.findall(qn(tag)):
            tblPr.remove(e)
    lay = OxmlElement("w:tblLayout")
    lay.set(qn("w:type"), "fixed")
    ind = OxmlElement("w:tblInd")
    ind.set(qn("w:w"), "0")
    ind.set(qn("w:type"), "dxa")
    tw = OxmlElement("w:tblW")
    tw.set(qn("w:w"), str(int(sum(widths_pt) * 20)))
    tw.set(qn("w:type"), "dxa")
    mar = OxmlElement("w:tblCellMar")
    for side in ("top", "left", "bottom", "right"):
        e = OxmlElement(f"w:{side}")
        e.set(qn("w:w"), "0")
        e.set(qn("w:type"), "dxa")
        mar.append(e)
    for e in (tw, lay, ind, mar):
        tblPr.append(e)
    grid = tb._tbl.tblGrid
    for gc, w in zip(grid.findall(qn("w:gridCol")), widths_pt):
        gc.set(qn("w:w"), str(int(w * 20)))
    for row in tb.rows:
        for c, w in zip(row.cells, widths_pt):
            c.width = Pt(w)


def para(container, ctx, text, size=9.5, role="sans", color="text", bold=False, italic=False, after=5, leading=1.35,
         align=None, keep_next=False, before=0):
    if hasattr(container, "_tc") and len(container.paragraphs) == 1 and not container.paragraphs[0].runs:
        p = container.paragraphs[0]  # reuse the empty paragraph a new cell starts with
    else:
        p = container.add_paragraph()
    pf = p.paragraph_format
    pf.space_after, pf.space_before = Pt(after), Pt(before)
    pf.line_spacing = Pt(size * leading)
    if align == "right":
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    pf.keep_with_next = keep_next
    fam = ctx.family(role)
    prev = None
    for r in ctx.spec.cites.runs(text):
        if r.cite and prev is not None and prev.text.endswith(" "):
            prev.text = prev.text.rstrip(" ")  # the marker stays on the line of its last word
        run = p.add_run(r.text)
        prev = run if not r.cite else prev
        if r.cite:
            set_font(run, ctx.family("mono"), size, color=ctx.pal["accent_text"])
            run.font.superscript = True
        else:
            set_font(run, fam, size, bold or r.bold, italic or r.italic, ctx.pal[color] if color in ctx.pal else color)
    return p


def add_picture(container, path, width_pt, alt, ctx):
    p = container.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run()
    pic = run.add_picture(str(path), width=Pt(width_pt))
    docpr = pic._inline.find(qn("wp:docPr"))
    docpr.set("descr", alt)
    return p


def block(doc, container, ctx, b, avail, figs, where):
    sp = ctx.spec
    pal = ctx.pal
    t = b["t"]
    if t == "kicker":
        para(container, ctx, b["text"], 8.6, "mono", "accent_text", after=5)
    elif t == "h1":
        para(container, ctx, b["text"], 35, "display", "text", after=8, leading=1.05, keep_next=True)
    elif t == "h2":
        para(container, ctx, b["text"], 21, "display", "text", after=5, leading=1.1, keep_next=True, before=10)
    elif t == "h3":
        para(container, ctx, b["text"], 10.2, "sans", "text", bold=True, after=3, keep_next=True, before=6)
    elif t == "lede":
        para(container, ctx, b["text"], 12.4, "sans", "muted", after=9, leading=1.4)
    elif t == "p":
        para(container, ctx, b["text"], 9.5, after=6, leading=1.45)
    elif t == "bullets":
        for i in b["items"]:
            p = para(container, ctx, i, 9.5, after=3, leading=1.42)
            mark = p.add_run("\u25aa  ")
            set_font(mark, ctx.family("sans"), 9.5, color=pal["accent_graphic"])
            p.runs[0]._r.addprevious(mark._r)
            p.paragraph_format.left_indent = Pt(11)
            p.paragraph_format.first_line_indent = Pt(-11)
    elif t == "facts":
        tb = container.add_table(rows=len(b["items"]), cols=2)
        tb.alignment = WD_TABLE_ALIGNMENT.LEFT
        for r, it in zip(tb.rows, b["items"]):
            for c in r.cells:
                borders(c, top=(0.5, pal["rule"]) if r is tb.rows[0] else None, bottom=(0.5, pal["rule"]))
                cell_margins(c, 50, 50, 0, 100)
            para(r.cells[0], ctx, it["k"], 7.8, "mono", "muted", after=0)
            para(r.cells[1], ctx, it["v"], 9.4, after=0, leading=1.38)
            for c in r.cells:
                c.paragraphs[0]._element.getparent().remove(c.paragraphs[0]._element) if len(c.paragraphs) > 1 else None
        setup_table(tb, [86, avail - 86])
        container.add_paragraph().paragraph_format.space_after = Pt(2)
    elif t == "metrics":
        n = len(b["items"])
        tb = container.add_table(rows=1, cols=n)
        for c, it in zip(tb.rows[0].cells, b["items"]):
            c.width = Pt(avail / n)
            borders(c, top=(1.6, pal["accent_graphic"]))
            cell_margins(c, 80, 40, 0, 160)
            para(c, ctx, it["value"], 31, "display", "accent_text", after=2, leading=1.0)
            para(c, ctx, it["label"], 8.8, after=0, leading=1.35)
        setup_table(tb, [avail / n] * n)
        container.add_paragraph().paragraph_format.space_after = Pt(2)
    elif t == "callout":
        gap = container.add_paragraph()
        gap.paragraph_format.space_after, gap.paragraph_format.line_spacing = Pt(0), Pt(5)
        tb = container.add_table(rows=1, cols=1)
        c = tb.rows[0].cells[0]
        shade(c, pal["raised"])
        borders(c, left=(2.4, pal["accent_graphic"]))
        cell_margins(c, 110, 110, 150, 150)
        para(c, ctx, b.get("label", "Note"), 7.6, "mono", "accent_text", after=2)
        para(c, ctx, b["text"], 9.2, after=0, leading=1.42)
        setup_table(tb, [avail])
        container.add_paragraph().paragraph_format.space_after = Pt(2)
    elif t == "stamp":
        para(container, ctx, b["text"], 7.6, "mono", "accent_text", after=6)
    elif t == "spacer":
        container.add_paragraph().paragraph_format.space_after = Pt(b.get("pt", 8))
    elif t == "table":
        wts = b.get("widths") or [1] * len(b["columns"])
        tb = container.add_table(rows=1 + len(b["rows"]), cols=len(b["columns"]))
        for j, c in enumerate(b["columns"]):
            cell = tb.rows[0].cells[j]
            cell.width = Pt(avail * wts[j] / sum(wts))
            borders(cell, bottom=(0.8, pal["muted"]))
            cell_margins(cell, 30, 50, 0, 90)
            para(cell, ctx, c, 7.4, "mono", "muted", after=0)
        for i, r in enumerate(b["rows"], 1):
            for j, c in enumerate(r):
                cell = tb.rows[i].cells[j]
                cell.width = Pt(avail * wts[j] / sum(wts))
                borders(cell, bottom=(0.5, pal["rule"]))
                cell_margins(cell, 50, 50, 0, 90)
                para(cell, ctx, c, 8.5, bold=(j == 0), after=0, leading=1.32)
        setup_table(tb, [avail * w / sum(wts) for w in wts])
        if b.get("caption"):
            para(container, ctx, "Table. " + b["caption"], 7.4, "mono", "muted", after=6)
    elif t in ("chart", "diagram"):
        f = figs.pop(0)
        add_picture(container, f["png"], min(avail - 2, f["w"]), f["alt"], ctx)
        cap = b.get("caption") or (sp.charts[b["ref"]]["title"] if t == "chart" else sp.diagrams[b["ref"]]["title"])
        if t == "chart" and sp.charts[b["ref"]].get("unit_label"):
            cap += f" Unit: {sp.charts[b['ref']]['unit_label']}."
        para(container, ctx, f"Figure {f['n']}. {cap}", 7.4, "mono", "muted", after=6)
    elif t == "cols":
        n = len(b["cols"])
        ratio = b.get("ratio") or [1] * n
        tb = container.add_table(rows=1, cols=n)
        usable = avail - 16 * (n - 1)
        for c, col, r in zip(tb.rows[0].cells, b["cols"], ratio):
            w = usable * r / sum(ratio)
            c.width = Pt(w + 16)
            cell_margins(c, 0, 0, 0, 200)
            first = True
            for x in col:
                block(doc, c, ctx, x, w, figs, where)
            if c.paragraphs and not c.paragraphs[0].text and len(c.paragraphs) > 1:
                c.paragraphs[0]._element.getparent().remove(c.paragraphs[0]._element)
        setup_table(tb, [usable * r / sum(ratio) + (16 if k < n - 1 else 0) for k, r in enumerate(ratio)])
    elif t == "references":
        for i, sid in enumerate(sp.cites.order, 1):
            s = sp.sources[sid]
            cl = sorted(c for c, v in sp.claims.items() if v["source"] == sid and c in sp.used_claims)
            loc = s.get("url") or (f"{s.get('path')} @ {s.get('revision', '')[:10]}" if s.get("path") else s.get("note", ""))
            pub = s["publisher"] + f", {s.get('published') or 'n.d.'}"
            tail = f" Claims: {', '.join(cl)}." if cl else " Chart data."
            p = para(container, ctx, f"{i}  {s['title']}. {pub}. Retrieved {s['retrieved_on']}. {loc}{tail}", 7.6, after=3, leading=1.3)
            p.paragraph_format.left_indent = Pt(14)
            p.paragraph_format.first_line_indent = Pt(-14)
    elif t == "ledger":
        order = {sid: i for i, sid in enumerate(sp.cites.order, 1)}
        ids = sorted(sp.used_claims, key=lambda c: (order.get(sp.claims[c]["source"], 99), c))
        tb = container.add_table(rows=1 + len(ids), cols=5)
        wts = [6, 46, 5, 20, 23]
        for j, h in enumerate(["Claim", "Statement", "Src", "Locator", "Evidence state"]):
            c = tb.rows[0].cells[j]
            c.width = Pt(avail * wts[j] / 100)
            borders(c, bottom=(0.8, pal["muted"]))
            cell_margins(c, 20, 40, 0, 60)
            para(c, ctx, h, 7, "mono", "muted", after=0)
        for i, cid in enumerate(ids, 1):
            c_ = sp.claims[cid]
            vals = [cid, c_["text"], str(order.get(c_["source"], "")), c_.get("locator", ""), VERIFY_LABEL[c_["verification"]].format(d=c_.get("verified_on", ""))]
            for j, v in enumerate(vals):
                c = tb.rows[i].cells[j]
                c.width = Pt(avail * wts[j] / 100)
                borders(c, bottom=(0.5, pal["rule"]))
                cell_margins(c, 25, 25, 0, 60)
                para(c, ctx, v, 7.1, "mono" if j == 0 else "sans", after=0, leading=1.25)
        setup_table(tb, [avail * w / 100 for w in wts])
    else:
        raise ValueError(t)


def build(ctx, spec, path: str, fig_pngs: list[dict]):
    d = spec.data
    pal = ctx.pal
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = Mm(17)
    sec.top_margin, sec.bottom_margin = Mm(15), Mm(12)
    st = doc.styles["Normal"]
    st.font.name = ctx.family("sans")
    st.font.size = Pt(9.5)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), ctx.family("sans"))
    # page background
    bg = OxmlElement("w:background")
    bg.set(qn("w:color"), pal["bg"].lstrip("#").upper())
    doc.element.insert(0, bg)
    settings = doc.settings.element
    dbs = OxmlElement("w:displayBackgroundShape")
    settings.insert(0, dbs)
    # header and footer
    from docx.enum.text import WD_TAB_ALIGNMENT
    from docx.shared import RGBColor as _RGB
    for stname in ("Header", "Footer"):  # field results and tabs inherit from these styles
        st_ = doc.styles[stname]
        st_.font.name, st_.font.size = ctx.family("mono"), Pt(7.6)
        st_.font.color.rgb = _RGB.from_string(pal["muted"].lstrip("#").upper())
        st_.element.rPr.rFonts.set(qn("w:ascii"), ctx.family("mono"))
        st_.element.rPr.rFonts.set(qn("w:hAnsi"), ctx.family("mono"))
    text_w = Pt(DOC_W)
    hp = sec.header.paragraphs[0]
    hp.text = ""
    for stop in (Pt(234), Pt(468)):  # the Header and Footer styles carry centre and right stops of their own
        hp.paragraph_format.tab_stops.add_tab_stop(stop, WD_TAB_ALIGNMENT.CLEAR)
    hp.paragraph_format.tab_stops.add_tab_stop(text_w, WD_TAB_ALIGNMENT.RIGHT)
    run = hp.add_run(f"{ctx.sysdef['display']}\t{d.get('confidentiality') or d['status']}")
    set_font(run, ctx.family("mono"), 7.6, color=pal["muted"])
    bd = OxmlElement("w:pBdr")
    bt = OxmlElement("w:bottom")
    for k, v in (("val", "single"), ("sz", "4"), ("space", "6"), ("color", pal["rule"].lstrip("#").upper())):
        bt.set(qn(f"w:{k}"), v)
    bd.append(bt)
    hp._p.get_or_add_pPr().append(bd)
    hp.paragraph_format.space_after = Pt(10)
    fp = sec.footer.paragraphs[0]
    for stop in (Pt(234), Pt(468)):
        fp.paragraph_format.tab_stops.add_tab_stop(stop, WD_TAB_ALIGNMENT.CLEAR)
    fp.paragraph_format.tab_stops.add_tab_stop(text_w, WD_TAB_ALIGNMENT.RIGHT)
    run = fp.add_run(f"{d['title']}  ·  v{d['version']}  ·  {d['date']}\t")
    set_font(run, ctx.family("mono"), 7.6, color=pal["muted"])
    for instr in ("PAGE", None, "NUMPAGES"):
        r = fp.add_run(" / " if instr is None else "")
        set_font(r, ctx.family("mono"), 7.6, color=pal["muted"])
        if instr:
            for kind, txt in (("begin", None), (None, instr), ("end", None)):
                if kind:
                    e = OxmlElement("w:fldChar")
                    e.set(qn("w:fldCharType"), kind)
                else:
                    e = OxmlElement("w:instrText")
                    e.set(qn("xml:space"), "preserve")
                    e.text = txt
                r._r.append(e)
    figs = list(fig_pngs)
    first = doc.paragraphs[0] if doc.paragraphs else None
    for i, pg in enumerate(spec.pages):
        if i > 0:
            br = doc.add_paragraph()
            br.paragraph_format.page_break_before = True
            br.paragraph_format.space_after = Pt(0)
            br.paragraph_format.line_spacing = Pt(1)
            r = br.add_run(" ")
            r.font.size = Pt(1)
        for b in pg["blocks"]:
            block(doc, doc, ctx, b, DOC_W, figs, pg["id"])
    if first is not None and not first.text and len(doc.paragraphs) > 1:
        first._element.getparent().remove(first._element)
    cp = doc.core_properties
    cp.title, cp.subject, cp.author = d["title"], d["brief"]["purpose"], ctx.sysdef["display"]
    cp.keywords = f"{spec.system_id}, {spec.kind}, publication.v1"
    cp.comments = f"Built from {spec.path.name} by the Starlight Editorial Foundry."
    doc.save(path)
