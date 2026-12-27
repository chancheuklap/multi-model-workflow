import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import zipfile

from scripts.package_cloud import verify


class CloudPackageTest(unittest.TestCase):
    def test_zip_selects_committed_runtime_and_is_reproducible(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            dispatch = out / "dispatch.mjs"
            dispatch.write_text('console.log("role")')
            (out / ".env").write_text("PRIVATE_CANARY")
            paths = [out / f"{number}.zip" for number in (1, 2)]
            for path in paths:
                subprocess.run([
                    sys.executable, "scripts/package_cloud.py", "--output", str(path),
                    "--dispatch", str(dispatch), "--version", "1.0.0-rc.1",
                ], check=True)
            self.assertEqual(paths[0].read_bytes(), paths[1].read_bytes())
            with zipfile.ZipFile(paths[0]) as archive:
                manifest = json.loads(archive.read("plugin.json"))
                self.assertEqual(manifest["name"], "mmwstack-cloud")
                self.assertEqual(manifest["version"], "1.0.0-rc.1")
                self.assertEqual(archive.read("skills/host-dispatch/scripts/prepare.mjs"), dispatch.read_bytes())
                self.assertNotIn("skills/mmw-mode/references/cloud-owner.md", archive.namelist())
                self.assertNotIn(b"cloud-owner.md", archive.read("skills/mmw-mode/SKILL.md"))
                self.assertIn("skills/repo-checks/scripts/check.mjs", archive.namelist())
                self.assertIn("skills/repo-checks/scripts/checks.schema.json", archive.namelist())
                self.assertIn("skills/repo-checks/scripts/selectors/node-test.mjs", archive.namelist())
                self.assertIn("skills/repo-checks/scripts/selectors/vitest.mjs", archive.namelist())
                self.assertIn("skills/repo-checks/scripts/selectors/_shared.mjs", archive.namelist())
                self.assertIn("skills/repo-checks/templates/check", archive.namelist())
                self.assertFalse(any("/scripts/test/" in name for name in archive.namelist()))
                self.assertIn("skills/mmw-mode/SKILL.md", archive.namelist())
                self.assertIn("LICENSE", archive.namelist())
                glossary = archive.read("docs/glossary/statechart/GLOSSARY.md")
                self.assertIn(b"https://github.com/chancheuklap/multi-model-workflow/blob/", glossary)
                self.assertNotIn(b"](../../../skills/statechart/scripts/test/", glossary)
                checks_reference = archive.read("skills/repo-checks/references/checks.md")
                self.assertIn(b"https://github.com/chancheuklap/multi-model-workflow/tree/", checks_reference)
                self.assertIn(b"/mmwstack/skills/repo-checks/scripts/test)", checks_reference)
                self.assertIsNone(archive.testzip())
                self.assertFalse(any("/corpus/" in f or ".git/" in f for f in archive.namelist()))
                self.assertNotIn(b"PRIVATE_CANARY", paths[0].read_bytes())

    def test_rejects_invalid_resources(self):
        skill = "skills/inspect/SKILL.md"
        header = b"---\nname: inspect\ndescription: Inspect project\n---\n"
        good = {skill: header + b"[guide](references/guide.md)", "skills/inspect/references/guide.md": b"Guide"}
        verify(good)
        for path, content in [
            (skill, header + b"[missing](references/gone.md)"),
            ("docs/glossary/other.md", b"[lost](gone.md)"),
            (skill, header.replace(b"inspect", b"wrong")),
            ("../outside", b"escape"),
            ("skills/inspect/.env", b"private"),
            ("skills/inspect/references/key", b"-----BEGIN PRIVATE KEY-----"),
            ("skills/inspect/references/config", b"/Users/owner/private"),
        ]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                verify({**good, path: content})
