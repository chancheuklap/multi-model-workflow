import json
from pathlib import Path
import shutil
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
                guidance = archive.read("skills/repo-checks/SKILL.md").decode()
                for path in archive.namelist():
                    if path.startswith("skills/repo-checks/scripts/"):
                        archive.extract(path, out)
                runtime = out / "skills/repo-checks/scripts"
                templates = json.loads((runtime / "templates.json").read_bytes())
                for name in ("check", "pre-commit", "pre-push"):
                    self.assertEqual(templates[name].encode(), archive.read(f"skills/repo-checks/templates/{name}"))
                self.assertIn("scripts/templates.json", guidance)
                self.assertIn("scripts/cloud.mjs", guidance)
                subprocess.run(["node", "--check", str(runtime / "cloud.mjs")], cwd=out, check=True)
                self.assertFalse((runtime.parent / "templates").exists())
                subprocess.run(["node", str(runtime / "check.mjs"), "selftest"], cwd=out, check=True)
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


class InstalledRevisionPackageTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.directory = Path(tmp.name)
        self.repo = self.directory / "repo"
        self.repo.mkdir()
        self.git("init", "--template=", "--object-format=sha1", "-b", "preview")
        self.git("config", "user.name", "Cloud package test")
        self.git("config", "user.email", "test@example.invalid")
        (self.repo / "scripts").mkdir()
        for script in ("package_cloud.py", "generate_principles_index.py"):
            shutil.copyfile(Path(__file__).with_name(script), self.repo / "scripts" / script)
        self.dispatch = self.directory / "dispatch.mjs"
        self.dispatch.write_text('console.log("role")')
        files = dict.fromkeys(("agents/advisor.md", "assets/example.txt", "docs/example.md",
                              "licenses/example.txt", "README.md", "LICENSE"), "Base\n")
        for skill in ("mmw-mode", "host-dispatch"):
            files[f"skills/{skill}/SKILL.md"] = f"---\nname: {skill}\ndescription: Example\n---\nBody\n"
        files["skills/mmw-mode/SKILL.md"] += (
            "\n## Principles\n\n"
            "- [principle-prove-it-works](references/principles/prove-it-works.md). Check the result.\n"
        )
        files["skills/mmw-mode/references/principles/prove-it-works.md"] = "# Prove It Works\n"
        self.commit(files)

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.repo, text=True).strip()

    def write(self, files):
        for name, content in files.items():
            path = self.repo / "mmwstack" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)

    def commit(self, files):
        self.write(files)
        self.git("add", "mmwstack")
        self.git("commit", "--no-gpg-sign", "-m", "Fixture")
        return self.git("rev-parse", "HEAD")

    def package(self, output, *args):
        return subprocess.run([
            sys.executable, "scripts/package_cloud.py", "--output", str(output),
            "--dispatch", str(self.dispatch), "--version", "1.0.0-rc.1", *args,
        ], cwd=self.repo, capture_output=True, text=True)

    def test_merges_committed_resources_without_changing_checkout(self):
        self.git("switch", "-c", "installed")
        installed = self.commit({"assets/example.txt": "Installed\n"})
        self.git("switch", "preview")
        preview = self.commit({"docs/example.md": "Preview\n"})
        self.write({"docs/example.md": "Working copy\n"})
        refs = self.git("show-ref", "--head")
        status = self.git("status", "--porcelain")

        output = self.directory / "merged.zip"
        result = self.package(output, "--installed-revision", installed)
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(output) as archive:
            self.assertEqual(archive.read("assets/example.txt"), b"Installed\n")
            self.assertEqual(archive.read("docs/example.md"), b"Preview\n")
        self.assertEqual(self.git("rev-parse", "HEAD"), preview)
        self.assertEqual(self.git("show-ref", "--head"), refs)
        self.assertEqual(self.git("status", "--porcelain"), status)
        self.assertEqual((self.repo / "mmwstack/docs/example.md").read_text(), "Working copy\n")

    def test_regenerates_principles_index_from_the_packaged_skill(self):
        skill = "skills/mmw-mode/SKILL.md"
        index = "skills/mmw-mode/references/principles-index.md"
        archived_skill = (
            "---\nname: mmw-mode\ndescription: Example\n---\n"
            "## Principles\n\nRead a principle when its trigger applies.\n\n"
            "**Verification**\n\n"
            "- [principle-prove-it-works](references/principles/prove-it-works.md). Read back an unconfirmed write.\n\n"
            "## Autonomy\n\nCoordinator instructions.\n"
        )
        self.commit({
            skill: archived_skill,
            index: "# Stale index\n",
            "skills/mmw-mode/references/principles/prove-it-works.md": "# Prove It Works\n",
        })
        self.write({skill: archived_skill.replace("unconfirmed write", "working copy")})

        output = self.directory / "principles.zip"
        result = self.package(output)
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(output) as archive:
            packaged = archive.read(index).decode()
        self.assertIn("Read a principle when its trigger applies.", packaged)
        self.assertIn("**Verification**", packaged)
        self.assertIn(
            "- [principle-prove-it-works](principles/prove-it-works.md). Read back an unconfirmed write.",
            packaged,
        )
        self.assertNotIn("Coordinator instructions.", packaged)
        self.assertNotIn("Stale index", packaged)
        self.assertEqual((self.repo / "mmwstack" / index).read_text(), "# Stale index\n")

    def test_pins_omitted_links_to_commits_containing_the_target(self):
        shared = "skills/mmw-mode/scripts/shared.test.ts"
        preview_only = "skills/mmw-mode/scripts/preview.test.ts"
        self.commit({shared: "Old test\n"})
        self.git("switch", "-c", "installed")
        installed = self.commit({shared: "Updated test\n"})
        self.git("switch", "preview")
        preview = self.commit({
            preview_only: "Preview test\n",
            "docs/example.md": f"[Shared](../{shared})\n[Preview](../{preview_only})\n",
        })

        output = self.directory / "merged.zip"
        result = self.package(output, "--installed-revision", installed)
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(output) as archive:
            source = "https://github.com/chancheuklap/multi-model-workflow/blob/"
            self.assertEqual(archive.read("docs/example.md").decode(),
                             f"[Shared]({source}{installed}/mmwstack/{shared})\n"
                             f"[Preview]({source}{preview}/mmwstack/{preview_only})\n")
            self.assertNotIn(shared, archive.namelist())
            self.assertNotIn(preview_only, archive.namelist())

    def test_installed_ancestor_preserves_the_default_package(self):
        target = "skills/mmw-mode/scripts/example.test.ts"
        installed = self.commit({target: "Example test\n", "docs/example.md": f"[Test](../{target})\n"})
        self.commit({"assets/example.txt": "Preview\n"})

        default = self.directory / "default.zip"
        ancestor = self.directory / "ancestor.zip"
        for path, args in ((default, ()), (ancestor, ("--installed-revision", installed))):
            result = self.package(path, *args)
            self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(default.read_bytes(), ancestor.read_bytes())

    def test_conflict_identifies_the_file_and_produces_no_package(self):
        self.git("switch", "-c", "installed")
        installed = self.commit({"docs/example.md": "Installed\n"})
        self.git("switch", "preview")
        self.commit({"docs/example.md": "Preview\n"})
        refs = self.git("show-ref", "--head")
        status = self.git("status", "--porcelain")

        output = self.directory / "conflict.zip"
        result = self.package(output, "--installed-revision", installed)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("mmwstack/docs/example.md", result.stderr)
        self.assertFalse(output.exists())
        self.assertEqual(self.git("show-ref", "--head"), refs)
        self.assertEqual(self.git("status", "--porcelain"), status)
        self.assertEqual((self.repo / "mmwstack/docs/example.md").read_text(), "Preview\n")

    def test_requires_a_full_hash_of_a_local_commit(self):
        for revision in ("HEAD", "0" * 40, self.git("rev-parse", "HEAD^{tree}")):
            with self.subTest(revision=revision):
                output = self.directory / f"{revision}.zip"
                result = self.package(output, "--installed-revision", revision)
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(output.exists())

    def test_rejects_an_omitted_link_whose_path_exists_only_in_the_merge(self):
        original = "skills/mmw-mode/scripts/old"
        moved = "skills/mmw-mode/scripts/new"
        self.commit({f"{original}/runtime.mjs": "Runtime\n"})
        self.git("switch", "-c", "installed")
        self.git("mv", f"mmwstack/{original}", f"mmwstack/{moved}")
        installed = self.commit({})
        self.git("switch", "preview")
        self.commit({
            f"{original}/example.test.ts": "Preview test\n",
            "docs/example.md": f"[Test](../{moved}/example.test.ts)\n",
        })
        self.git("config", "merge.directoryRenames", "true")

        output = self.directory / "moved.zip"
        result = self.package(output, "--installed-revision", installed)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(f"{moved}/example.test.ts", result.stderr)
        self.assertFalse(output.exists())
