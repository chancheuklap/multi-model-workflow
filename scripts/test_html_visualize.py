import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1] / "mmwstack-v2/skills/html-visualize"
ASSETS = SKILL / "assets"
TOOLS = SKILL / "scripts"
SVG = """<svg role="img" aria-labelledby="map-title map-desc" viewBox="0 0 240 180">
<title id="map-title">Orders</title><desc id="map-desc">Order status</desc>
<rect x="10" y="10" width="90" height="60" stroke="black"/>
<rect x="130" y="110" width="100" height="60" stroke="black"/>
<line x1="100" y1="40" x2="130" y2="140" marker-end="url(#arrow)"/></svg>"""


class HtmlVisualize(unittest.TestCase):
    def check(self, content, script="self_check", error=None):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "report.html"
            path.write_text(content, encoding="utf8")
            result = subprocess.run([sys.executable, str(TOOLS / (script + ".py")), str(path)],
                                    capture_output=True, text=True)
            output = result.stdout + result.stderr
            self.assertEqual(result.returncode, int(error is not None), output)
            if error:
                self.assertIn(error, output)

    def test_custom_scripts_and_source_links_in_an_offline_page(self):
        self.check('<html><body><a href="https://example.org/report">Source</a>'
                   '<a href="/#general/big-pics/example">Related</a>' + SVG +
                   '<script>const quantity = 4;</script><script>document.title = String(quantity)</script>'
                   '</body></html>')

    def test_external_dependencies_and_executable_attributes_are_rejected(self):
        for snippet in ['<script src="local.js"></script>', '<script src="https://example.org/a"></script>',
                        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist">',
                        '<img src="https://example.org/photo.png">', '<a href="javascript:void(0)">Go</a>',
                        '<input onclick="go()">', '<a ping="https://example.org" href="#local">Go</a>',
                        '<link rel="stylesheet" href="page.css">']:
            with self.subTest(snippet=snippet):
                self.check("<html><body>" + SVG + snippet + "</body></html>", error="FAIL")

    def test_multiple_accessible_figures_and_independent_interactions(self):
        second = SVG.replace("map-", "second-")
        self.check("<html><body>" + SVG + second + "</body></html>")
        self.check("<html><body>" + SVG + second.replace('role="img"', '') + "</body></html>",
                   error="role=img")
        template = (ASSETS / "template-explore.html").read_text()
        self.check(template.replace('</svg>', '</svg>' + SVG, 1))
        self.check(template.replace('data-from="', 'data-from="unknown-', 1), error="unknown data-from")

    def test_explorer_accepts_a_leading_icon_and_requires_executable_controls(self):
        template = (ASSETS / "template-explore.html").read_text()
        root = '<main data-explore-root>'
        icon = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>'
        page = template.replace(root, root + icon)
        self.check(page)
        self.check(page.replace('<script data-diagram-explore>', '<script type="module">'))
        start = page.index('<script data-diagram-explore>')
        end = page.index('</script>', start)
        self.check(page[:start] + '<script type="application/json">{}' + page[end:],
                   error="exploration needs an inline script")

    def test_diagonal_connectors_are_allowed_but_overlaps_still_fail(self):
        self.check(SVG, "verify_geometry")
        self.check(SVG.replace('x="130" y="110"', 'x="70" y="35"'), "verify_geometry", "overlap")

    def test_motion_steps_follow_the_content(self):
        items = ''.join(f'<span data-motion-item data-step="{step}" aria-label="Event">Event</span>'
                        for step in [*range(1, 12), 11, 11])
        body = '<html><style>@media print {button {display:none}} @media (prefers-reduced-motion: reduce) {* {animation:none}}</style><body><div data-motion-root data-motion-mode="reveal" data-step-count="11">'
        page = body + items + SVG + '</div></body></html>'
        self.check(page)
        self.check(page.replace('data-step="7"', 'data-step="6"'), error="contiguous")

    def test_import_keeps_all_stages_and_unbalanced_quantities(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "source.mmd"
            path.write_text("sankey-beta\n" + "".join(
                f"Step{i},Step{i+1},{i+1}\n" for i in range(13)
            ))
            output = subprocess.check_output(
                [sys.executable, str(TOOLS / "mermaid_extract.py"), str(path)], text=True)
            self.assertIn("Step13", output)
            self.assertIn("stages: 14", output)
            self.assertIn("Step1 inflow 1 outflow 2", output)
            self.assertNotIn("split into", output)
            self.assertNotIn("budget:", output)

    def test_import_preserves_unaccounted_flow(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "minutes.mmd"
            path.write_text("sankey-beta\nRecorded,Run,5200\nRun,Documented,4400\n")
            output = subprocess.check_output(
                [sys.executable, str(TOOLS / "mermaid_extract.py"), str(path)], text=True)
            self.assertIn("Run inflow 5200 outflow 4400", output)
            self.assertIn("print both, do not rebalance", output)
            self.assertIn("flows: 2", output)

    def test_waterfall_totals_must_reconcile(self):
        page = (ASSETS / "example-waterfall.html").read_text()
        self.check(page, "verify-waterfall")
        self.check(page.replace('data-value="236"', 'data-value="237"'), "verify-waterfall",
                   "running total")

    def test_bundled_geometry_and_chart_examples(self):
        for script in ("verify_geometry", "verify-waterfall", "verify-heatmap", "verify-sankey", "verify-unit-grid"):
            with self.subTest(script=script):
                result = subprocess.run([sys.executable, str(TOOLS / (script + ".py")), "--all"],
                                        capture_output=True, text=True)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_offline_templates_and_bundled_examples(self):
        for template in ASSETS.glob("template*.html"):
            self.assertNotIn("fonts.googleapis.com", template.read_text(), template.name)
        self.assertEqual(len(list(ASSETS.glob("example-*.html"))), 255)
        for guide in (SKILL / "references").glob("type-*.md"):
            self.assertTrue((ASSETS / (guide.stem.replace("type-", "example-") + ".html")).exists())
