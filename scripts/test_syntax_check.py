#!/usr/bin/env python3
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SOURCE_ROOT = Path(__file__).resolve().parent.parent

FILES = {
    "mmwstack/probe.py": ("def invalid(\n", "def valid():\n    return 1\n"),
    "scripts/probe.sh": ("if then\n", "echo ok\n"),
    "mmwstack/probe.mjs": ("function invalid( {\n", "export const ok = 1;\n"),
    "mmwstack/probe-node": ("#!/usr/bin/env node\nfunction invalid( {\n", "#!/usr/bin/env node\nconsole.log('ok');\n"),
}


class SyntaxCheckRegressionTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory(prefix="syntax-check-test-")
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.repo = root / "repo"
        self.repo.mkdir()

        self.env = {
            "PATH": os.environ["PATH"],
            "HOME": str(root / "home"),
        }
        (root / "home").mkdir()

        self.git("init", "--template=", "-b", "main")
        self.git("config", "user.name", "Syntax Check Fixture")
        self.git("config", "user.email", "fixture@example.invalid")

        dst = self.repo / "scripts/syntax-check.py"
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(SOURCE_ROOT / "scripts/syntax-check.py", dst)

        (self.repo / ".gitignore").write_text("ignored/\n", encoding="utf-8")
        self.git("add", "--all")
        self.git("commit", "-m", "Baseline")

        for rel, (bad, _) in (
            ("scripts/ignored/bad.py", FILES["mmwstack/probe.py"]),
            ("scripts/ignored/bad.sh", FILES["scripts/probe.sh"]),
            ("mmwstack/ignored/bad.mjs", FILES["mmwstack/probe.mjs"]),
        ):
            self.write_file(rel, bad)

    def run_cmd(self, *args: str, cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            list(args),
            cwd=cwd or self.repo,
            env=self.env,
            capture_output=True,
            text=True,
        )

    def git(self, *args: str, cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
        res = self.run_cmd("git", *args, cwd=cwd)
        if res.returncode != 0:
            self.fail(f"git {' '.join(args)} failed ({res.returncode}):\n{res.stdout}\n{res.stderr}")
        return res

    def run_syntax_check(self, *args: str) -> subprocess.CompletedProcess[str]:
        return self.run_cmd(sys.executable, "scripts/syntax-check.py", *args)

    def write_file(self, rel: str, content: str) -> None:
        path = self.repo / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def assert_syntax_fails(self, res: subprocess.CompletedProcess[str]) -> None:
        output = res.stdout + res.stderr
        self.assertEqual(res.returncode, 1, output)
        for rel in FILES:
            self.assertIn(rel, output)

    def assert_syntax_passes(self, res: subprocess.CompletedProcess[str]) -> None:
        output = res.stdout + res.stderr
        self.assertEqual(res.returncode, 0, output)
        self.assertIn("PASS syntax", output)

    def test_syntax_covers_untracked_staged_committed_skips_ignored_and_skips_typescript(self) -> None:
        self.write_file("mmwstack/typed.ts", "interface Demo { count: number }\nconst x: Demo = { count: 1 };\n")

        for rel, (bad, _) in FILES.items():
            self.write_file(rel, bad)
        self.assert_syntax_fails(self.run_syntax_check())

        for rel, (_, good) in FILES.items():
            self.write_file(rel, good)
        self.assert_syntax_passes(self.run_syntax_check())

        for rel, (bad, _) in FILES.items():
            self.write_file(rel, bad)
        self.git("add", *FILES)
        self.assert_syntax_fails(self.run_syntax_check())

        for rel, (_, good) in FILES.items():
            self.write_file(rel, good)
        self.git("add", *FILES)
        self.assert_syntax_passes(self.run_syntax_check())

        for rel, (bad, _) in FILES.items():
            self.write_file(rel, bad)
        self.git("add", *FILES)
        self.git("commit", "-m", "Add malformed files")
        self.assert_syntax_fails(self.run_syntax_check())

        for rel, (_, good) in FILES.items():
            self.write_file(rel, good)
        self.git("add", *FILES)
        self.git("commit", "-m", "Repair files")
        self.assert_syntax_passes(self.run_syntax_check())

        ts_only = self.run_syntax_check("mmwstack/typed.ts")
        self.assertEqual(ts_only.returncode, 0, ts_only.stderr)
        self.assertEqual(ts_only.stdout.strip(), "SKIP syntax (0 parsed, 1 skipped)")

    def test_syntax_parses_hooks_and_reports_only_files_it_parses(self) -> None:
        hook = ".githooks/pre-push"
        self.write_file("mmwstack/note.md", "this is not a script\n")
        self.write_file(hook, "#!/bin/sh\nif true; then :; fi\n")
        good = self.run_syntax_check(hook, "mmwstack/note.md")
        self.assertEqual(good.returncode, 0, good.stderr)
        self.assertEqual(good.stdout.strip(), "PASS syntax (1 parsed, 1 skipped)")

        self.write_file(hook, "#!/bin/sh\nif then\n")
        bad = self.run_syntax_check()
        self.assertEqual(bad.returncode, 1, bad.stdout + bad.stderr)
        self.assertIn(hook, bad.stderr)

        skipped = self.run_syntax_check("mmwstack/note.md")
        self.assertEqual(skipped.returncode, 0, skipped.stderr)
        self.assertEqual(skipped.stdout.strip(), "SKIP syntax (0 parsed, 1 skipped)")


if __name__ == "__main__":
    unittest.main()
