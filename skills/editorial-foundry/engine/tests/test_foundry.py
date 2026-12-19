"""Gate tests for the Editorial Foundry engine.

Every gate has a passing case and a failing case. A gate that cannot fail is not a gate.

    python3 -m unittest discover -s tests -v          (from skills/editorial-foundry/engine)
    FOUNDRY_E2E=1 python3 -m unittest discover -s tests -v   (adds a full render of one specimen)
"""
import copy
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ENGINE))

from foundry import fonts, richtext, systems as S  # noqa: E402
from foundry.spec import Spec, lint_text, run_gates, schema_findings  # noqa: E402

REPO = ENGINE.parents[2]
EXAMPLES = REPO / "examples" / "editorial-foundry"
BASE = EXAMPLES / "system-specimens" / "starlight-intelligence-systems" / "publication.json"
RESEARCH = EXAMPLES / "system-specimens" / "starlight-research-institute" / "publication.json"


def load(path=BASE):
    return json.loads(path.read_text(encoding="utf-8"))


def gates(data, path=BASE):
    spec = Spec(data, path)
    return run_gates(spec)


def errors(findings, gate=None):
    return [f for f in findings if f.severity == "error" and (gate is None or f.gate == gate)]


class Systems(unittest.TestCase):
    def test_every_system_and_surface_meets_contrast(self):
        sy = S.load_systems()
        self.assertEqual(len(sy["systems"]), 6)
        for sid, d in sy["systems"].items():
            for surface in d["palettes"]:
                rep = S.contrast_report(S.resolve_palette(sy, sid, surface))
                bad = [r for r in rep if not r["pass"]]
                self.assertFalse(bad, f"{sid} {surface}: {bad}")

    def test_missing_surface_is_an_error(self):
        sy = S.load_systems()
        with self.assertRaises(KeyError):
            S.resolve_palette(sy, "arcanea-publishing", "light")

    def test_contrast_function_is_symmetric_and_bounded(self):
        self.assertAlmostEqual(S.contrast("#000000", "#ffffff"), 21.0, places=1)
        self.assertAlmostEqual(S.contrast("#ffffff", "#000000"), 21.0, places=1)


class RichText(unittest.TestCase):
    def test_citations_are_numbered_by_first_use(self):
        claims = {"C01": {"source": "S02"}, "C02": {"source": "S01"}, "C03": {"source": "S02"}}
        idx = richtext.CiteIndex(claims)
        idx.runs("a {C02} b {C01,C03}")
        self.assertEqual(idx.number_for_claim("C02"), 1)
        self.assertEqual(idx.number_for_claim("C01"), 2)
        self.assertEqual(idx.number_for_claim("C03"), 2)

    def test_cited_claims_extracts_all(self):
        self.assertEqual(richtext.cited_claims("x {C01,C02} y {C10}"), ["C01", "C02", "C10"])


class Fonts(unittest.TestCase):
    def test_wrapped_lines_fit_their_width(self):
        sy = S.load_systems()
        fonts.ensure_fonts(sy, {"instrument-sans"})
        text = "A deployment runs the same kinds of task again and again, with inputs worded differently each time."
        for width in (120, 200, 320):
            for line in fonts.wrap_lines(text, "instrument-sans", 10.5, width):
                self.assertLessEqual(fonts.text_width_pt(line, "instrument-sans", 10.5), width + 0.5)


class Evidence(unittest.TestCase):
    def test_base_specimen_is_clean(self):
        self.assertEqual(errors(gates(load())), [])

    def test_number_not_in_quote_fails(self):
        d = load()
        d["evidence"]["claims"][0]["text"] = d["evidence"]["claims"][0]["text"] + " It has 7 layers."
        self.assertTrue(errors(gates(d), "evidence"))

    def test_unbacked_number_on_page_fails(self):
        d = load()
        d["pages"][0]["blocks"].append({"t": "p", "text": "Adoption grew 340% in a year."})
        self.assertTrue(errors(gates(d), "numbers"))

    def test_backed_number_passes(self):
        d = load()
        d["evidence"]["claims"][0].update(text="The pack says 3 things.", quote="The pack says 3 things.")
        d["pages"][0]["blocks"].append({"t": "p", "text": "Three? The pack says 3 things. {C01}"})
        self.assertEqual(errors(gates(d), "numbers"), [])

    def test_derived_claim_must_recompute(self):
        d = load()
        d["evidence"]["claims"] = [
            {"id": "C01", "source": "S01", "text": "Part a is 40.", "quote": "a is 40", "locator": "x", "value": 40,
             "verification": "verified-quote", "verified_on": "2026-12-09"},
            {"id": "C02", "source": "S01", "text": "Part b is 10.", "quote": "b is 10", "locator": "x", "value": 10,
             "verification": "verified-quote", "verified_on": "2026-12-09"},
            {"id": "C03", "source": "S01", "text": "Total is 50.", "value": 50, "verification": "derived",
             "derivation": {"formula": "C01.value + C02.value", "inputs": ["C01", "C02"]}},
        ]
        d["pages"][0]["blocks"] = [{"t": "p", "text": "Parts are 40 and 10. {C01,C02}"}]
        self.assertEqual(errors(gates(d), "evidence"), [])
        d["evidence"]["claims"][2]["value"] = 51
        self.assertTrue(errors(gates(d), "evidence"))

    def test_dataset_value_must_be_in_its_quote(self):
        d = load()
        d["evidence"]["datasets"] = [{
            "id": "D01", "title": "t", "source": "S01", "unit": "u", "verification": "verified-quote",
            "quote": "alpha 3 and beta 5", "rows": [{"label": "a", "value": 3}, {"label": "b", "value": 5}]}]
        self.assertEqual(errors(gates(d), "evidence"), [])
        d["evidence"]["datasets"][0]["rows"][1]["value"] = 6
        self.assertTrue(errors(gates(d), "evidence"))

    def test_private_source_cannot_back_a_public_quote(self):
        d = load()
        d["evidence"]["sources"][0]["access"] = "private-owner"
        d["evidence"]["claims"][0]["verification"] = "verified-quote"
        self.assertTrue(errors(gates(d), "evidence"))

    def test_unknown_claim_reference_fails(self):
        d = load()
        d["pages"][0]["blocks"].append({"t": "p", "text": "Unsupported. {C99}"})
        self.assertTrue(errors(gates(d), "evidence"))

    def test_unknown_chart_reference_fails(self):
        d = load()
        d["pages"][0]["blocks"].append({"t": "chart", "ref": "CH-NOPE"})
        self.assertTrue(errors(gates(d), "charts"))


class ReviewRegressions(unittest.TestCase):
    """Defects found by the independent Codex review of #167. Each failed before its fix."""

    def _with_figure(self, label="Quarterly view"):
        d = load()
        d["evidence"]["datasets"] = [{"id": "D01", "title": "t", "source": "S01", "unit": "u",
                                      "rows": [{"label": "a", "value": 2}, {"label": "b", "value": 1}],
                                      "verification": "verified-quote", "quote": "a 2 b 1"}]
        d["charts"] = [{"id": "CH1", "type": "bar", "dataset": "D01", "title": "t", "alt": "alt text long enough"}]
        d["diagrams"] = [{"id": "DG1", "type": "layers", "title": "t", "alt": "alt text long enough",
                          "nodes": [{"id": "n1", "label": label}, {"id": "n2", "label": "Second layer"}]}]
        return d

    def test_chart_with_unknown_dataset_returns_findings_not_keyerror(self):
        from foundry import render
        d = self._with_figure()
        d["charts"][0]["dataset"] = "D99"
        d["pages"][0]["blocks"].append({"t": "chart", "ref": "CH1"})
        tmp = Path(tempfile.mkdtemp())
        sp = tmp / "p.json"
        sp.write_text(json.dumps(d))
        res = render.build(str(sp), str(tmp / "out"))
        self.assertFalse(res["ok"])
        self.assertTrue([f for f in res["findings"] if f["severity"] == "error"])
        self.assertFalse((tmp / "out").exists())

    def test_all_zero_dataset_draws_instead_of_raising(self):
        from foundry import layout as L, render
        sy = S.load_systems()
        spec = Spec(load(), BASE)
        fonts.ensure_fonts(sy, render.used_fonts(sy, spec))
        ctx = render.make_ctx(spec, sy)
        ds = {"rows": [{"label": "a", "value": 0}, {"label": "b", "value": 0}]}
        for kind in ("bar", "column", "line"):
            prims = L.chart_primitives(ctx, "t", {"id": "x", "type": kind}, {"rows": [dict(r, x=i) for i, r in enumerate(ds["rows"])]}, 400, 200)
            self.assertTrue(prims, kind)

    def test_relative_output_dir_is_resolved_for_the_browser_job(self):
        from foundry import render
        seen = {}

        def fake_sh(cmd, **kw):
            seen["job"] = json.loads(Path(cmd[-1]).read_text())
            raise RuntimeError("stop after the job is written")
        real, cwd = render.sh, os.getcwd()
        tmp = Path(tempfile.mkdtemp())
        try:
            render.sh = fake_sh
            os.chdir(tmp)
            with self.assertRaises(RuntimeError):
                render.build(str(BASE), "out")
        finally:
            render.sh = real
            os.chdir(cwd)
        for k in ("html", "pdf", "pngDir", "result"):
            self.assertTrue(Path(seen["job"][k]).is_absolute(), k)

    def test_duplicate_evidence_ids_are_errors(self):
        for key, make in (("claims", lambda d: dict(d["evidence"]["claims"][0], text="Different text. " + d["evidence"]["claims"][0]["text"])),
                          ("sources", lambda d: dict(d["evidence"]["sources"][0]))):
            d = load()
            d["evidence"][key].append(make(d))
            self.assertTrue(errors(gates(d), "ids"), key)
        d = self._with_figure()
        d["evidence"]["datasets"].append(dict(d["evidence"]["datasets"][0]))
        self.assertTrue(errors(gates(d), "ids"), "datasets")

    def test_numbers_in_a_referenced_diagram_need_evidence(self):
        d = self._with_figure(label="Revenue grew 98765 percent")
        d["pages"][0]["blocks"].append({"t": "diagram", "ref": "DG1"})
        self.assertTrue([f for f in errors(gates(d), "numbers") if "98765" in f.message])
        ok = self._with_figure()
        ok["pages"][0]["blocks"].append({"t": "diagram", "ref": "DG1"})
        self.assertEqual(errors(gates(ok), "numbers"), [])


class Language(unittest.TestCase):
    def test_contrast_formula_is_an_error(self):
        for s in ("This is not just a tool.", "It is not about speed, but about trust."):
            self.assertTrue([w for sev, w in lint_text(s) if sev == "error"], s)

    def test_plain_sentence_passes(self):
        self.assertEqual(lint_text("The agent logs every run."), [])

    def test_banned_crutch_word_is_an_error(self):
        self.assertTrue(lint_text("We delve into the data."))


class SystemRules(unittest.TestCase):
    def test_forbidden_term_fails_in_research_institute(self):
        d = load(RESEARCH)
        d["pages"][0]["blocks"].append({"t": "p", "text": "This paper is peer-reviewed."})
        self.assertTrue(errors(gates(d, RESEARCH), "system"))

    def test_research_status_must_use_the_charter_vocabulary(self):
        d = load(RESEARCH)
        d["status"] = "final"
        self.assertTrue(errors(gates(d, RESEARCH), "system"))

    def test_research_needs_limitations_and_references(self):
        d = load(RESEARCH)
        d["pages"][0]["blocks"] = [b for b in d["pages"][0]["blocks"] if b.get("t") != "references"]
        self.assertTrue(errors(gates(d, RESEARCH), "system"))

    def test_private_office_needs_confidentiality_label(self):
        p = EXAMPLES / "system-specimens" / "starlight-private-office" / "publication.json"
        d = load(p)
        self.assertEqual(errors(gates(d, p)), [])
        d["confidentiality"] = "Reference sample."
        self.assertTrue(errors(gates(d, p), "system"), "a label that omits the system label must fail")
        del d["confidentiality"]
        self.assertTrue(errors(gates(d, p), "system"))


class Schema(unittest.TestCase):
    def test_valid_spec_has_no_schema_findings(self):
        self.assertEqual(schema_findings(load()), [])

    def test_missing_required_field_is_reported(self):
        d = load()
        del d["brief"]
        self.assertTrue(schema_findings(d))

    def test_unknown_layout_is_reported(self):
        d = load()
        d["pages"][0]["layout"] = "carousel"
        self.assertTrue(schema_findings(d))


class Layout(unittest.TestCase):
    def _ctx(self):
        from foundry import layout as L, render
        sy = S.load_systems()
        spec = Spec(load(), BASE)
        fonts.ensure_fonts(sy, render.used_fonts(sy, spec))
        return L, render.make_ctx(spec, sy)

    def test_a_word_wider_than_its_box_is_flagged_not_clipped(self):
        L, ctx = self._ctx()
        L.text(ctx, "t", 0, 0, 40, 200, [L.P("Incomprehensibilities", 14)], shrink=False)
        L.text(ctx, "t", 0, 0, 25, 200, [L.P("Incomprehensibilities", 14)], shrink=True)
        self.assertTrue([f for f in ctx.findings if "wider than" in f.message])

    def test_fitting_text_is_not_flagged(self):
        L, ctx = self._ctx()
        L.text(ctx, "t", 0, 0, 200, 60, [L.P("Short words fit.", 12)])
        self.assertEqual(ctx.findings, [])

    def test_shared_scale_makes_bar_lengths_comparable(self):
        L, ctx = self._ctx()
        ds = {"rows": [{"label": "a", "value": 0.5}, {"label": "b", "value": 0.25}]}
        def bars(ch):
            return {p["name"]: p["w"] for p in L.chart_primitives(ctx, "t", ch, ds, 400, 100) if p["k"] == "rect" and p["name"].startswith("bar")}
        own = bars({"id": "x", "type": "bar"})
        fixed = bars({"id": "x", "type": "bar", "scale_max": 1.0})
        self.assertAlmostEqual(own["bar a"] / own["bar b"], 2.0, places=1)
        self.assertGreater(own["bar a"], fixed["bar a"] * 1.5)  # a fixed, wider scale shortens the bars


@unittest.skipUnless(os.environ.get("FOUNDRY_E2E") == "1", "set FOUNDRY_E2E=1 to render with Chromium")
class EndToEnd(unittest.TestCase):
    def test_specimen_renders_with_embedded_fonts_and_clean_receipt(self):
        import subprocess
        out = Path(tempfile.mkdtemp())
        try:
            r = subprocess.run([sys.executable, "-m", "foundry", "build", str(RESEARCH), "--out", str(out)],
                               cwd=ENGINE, capture_output=True, text=True, timeout=300)
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            rec = json.loads(next(out.glob("*/receipt.json")).read_text())
            self.assertEqual(rec["gates"]["errors"], 0)
            self.assertTrue(list(out.glob("*/*.pdf")))
        finally:
            shutil.rmtree(out, ignore_errors=True)


if __name__ == "__main__":
    unittest.main()
