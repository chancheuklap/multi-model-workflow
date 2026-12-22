#!/usr/bin/env python3
from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SOURCE_ROOT = Path(__file__).resolve().parent.parent
SCRIPT = SOURCE_ROOT / "scripts/check-frontmatter.py"


class FrontmatterCheckTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory(prefix="frontmatter-check-test-")
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)

    def write_fixture(self, rel: str, content: str, base: Path | None = None) -> Path:
        path = (base or self.root) / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        return path

    def run_checker(self, *args: str, script: Path = SCRIPT, cwd: Path = SOURCE_ROOT) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(script), *args],
            cwd=cwd,
            capture_output=True,
            text=True,
        )

    def test_valid_skill_and_agent_frontmatter_passes(self) -> None:
        skill = self.write_fixture(
            "mmwstack/skills/demo/SKILL.md",
            '---\nname: demo\ndescription: "Valid skill: with colon."\n---\n\n# Demo\n',
        )
        agent = self.write_fixture(
            "mmwstack/agents/demo-agent.md",
            "---\nname: demo-agent\ndescription: Valid agent description.\n---\n\n# Agent\n",
        )
        res = self.run_checker(str(skill), str(agent))
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(res.stdout.strip(), "PASS frontmatter (2 checked)")

    def test_missing_frontmatter_block_fails_and_names_file(self) -> None:
        skill = self.write_fixture("mmwstack/skills/no-fm/SKILL.md", "# No Frontmatter\n")
        res = self.run_checker(str(skill))
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn(str(skill), res.stderr)
        self.assertIn("missing YAML frontmatter block", res.stderr)

    def test_unquoted_colon_space_in_description_fails_with_yaml_parse_error(self) -> None:
        skill = self.write_fixture(
            "mmwstack/skills/bad-colon/SKILL.md",
            "---\nname: bad-colon\ndescription: Does X: triggers YAML mapping error\n---\n\n# Bad\n",
        )
        res = self.run_checker(str(skill))
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn(str(skill), res.stderr)
        self.assertIn("YAML parse error", res.stderr)

    def test_duplicate_yaml_keys_fail_and_name_file(self) -> None:
        skill = self.write_fixture(
            "mmwstack/skills/dup-key/SKILL.md",
            "---\nname: dup-key\nname: dup-key-again\ndescription: Valid\n---\n",
        )
        res = self.run_checker(str(skill))
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn(str(skill), res.stderr)
        self.assertIn("duplicate", res.stderr.lower())

    def test_missing_empty_or_non_string_required_fields_fail_and_name_file(self) -> None:
        cases = {
            "missing-name": ("---\ndescription: Only description\n---\n", "'name'"),
            "missing-desc": ("---\nname: only-name\n---\n", "'description'"),
            "empty-name": ('---\nname: "   "\ndescription: Valid\n---\n', "'name'"),
            "empty-desc": ('---\nname: valid\ndescription: ""\n---\n', "'description'"),
            "non-string-name": ("---\nname: 123\ndescription: Valid\n---\n", "'name'"),
            "non-string-desc": ("---\nname: valid\ndescription:\n  - a\n  - b\n---\n", "'description'"),
        }
        for slug, (content, expected_field) in cases.items():
            with self.subTest(case=slug):
                skill = self.write_fixture(f"mmwstack/skills/{slug}/SKILL.md", content)
                res = self.run_checker(str(skill))
                self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
                self.assertIn(str(skill), res.stderr)
                self.assertIn(expected_field, res.stderr)

    def test_non_target_markdown_files_are_skipped_cleanly(self) -> None:
        note = self.write_fixture("mmwstack/docs/note.md", "# Plain doc without frontmatter\n")
        ref = self.write_fixture("mmwstack/skills/demo/references/guide.md", "# Reference doc\n")
        res = self.run_checker(str(note), str(ref))
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(res.stdout.strip(), "SKIP frontmatter (0 checked)")

    def test_no_arg_discovery_checks_tracked_and_untracked_and_skips_gitignored(self) -> None:
        repo = self.root / "repo"
        repo.mkdir()
        copied_script = repo / "scripts/check-frontmatter.py"
        copied_script.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(SCRIPT, copied_script)

        subprocess.run(["git", "init", "--template=", "-b", "main"], cwd=repo, check=True, capture_output=True)
        subprocess.run(["git", "config", "user.name", "Fixture"], cwd=repo, check=True, capture_output=True)
        subprocess.run(["git", "config", "user.email", "fixture@example.invalid"], cwd=repo, check=True, capture_output=True)

        self.write_fixture(".gitignore", "mmwstack/skills/ignored-*/\n", base=repo)
        self.write_fixture(
            "mmwstack/skills/tracked/SKILL.md",
            "---\nname: tracked\ndescription: Tracked skill.\n---\n",
            base=repo,
        )
        self.write_fixture(
            "mmwstack/agents/tracked-agent.md",
            "---\nname: tracked-agent\ndescription: Tracked agent.\n---\n",
            base=repo,
        )
        subprocess.run(["git", "add", "--all"], cwd=repo, check=True, capture_output=True)
        subprocess.run(["git", "commit", "-m", "Baseline"], cwd=repo, check=True, capture_output=True)

        self.write_fixture(
            "mmwstack/skills/untracked/SKILL.md",
            "---\nname: untracked\ndescription: Untracked skill.\n---\n",
            base=repo,
        )
        self.write_fixture(
            "mmwstack/skills/ignored-bad/SKILL.md",
            "# Malformed ignored skill should be skipped\n",
            base=repo,
        )

        res = self.run_checker(script=copied_script, cwd=repo)
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(res.stdout.strip(), "PASS frontmatter (3 checked)")

        self.write_fixture(
            "mmwstack/skills/untracked-bad/SKILL.md",
            "---\nname: untracked-bad\ndescription: bad: unquoted colon\n---\n",
            base=repo,
        )
        failed = self.run_checker(script=copied_script, cwd=repo)
        self.assertEqual(failed.returncode, 1, failed.stdout + failed.stderr)
        self.assertIn("mmwstack/skills/untracked-bad/SKILL.md", failed.stderr)
        self.assertIn("YAML parse error", failed.stderr)


if __name__ == "__main__":
    unittest.main()
