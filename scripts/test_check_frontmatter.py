#!/usr/bin/env python3
from __future__ import annotations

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

    def write_fixture(self, rel: str, content: str) -> Path:
        path = self.root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        return path

    def run_checker(self, *args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(SCRIPT), *args],
            cwd=SOURCE_ROOT,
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

    def test_unquoted_colon_space_in_description_fails_with_yaml_parse_error(self) -> None:
        skill = self.write_fixture(
            "mmwstack/skills/bad-colon/SKILL.md",
            "---\nname: bad-colon\ndescription: Does X: triggers YAML mapping error\n---\n\n# Bad\n",
        )
        res = self.run_checker(str(skill))
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn(str(skill), res.stderr)
        self.assertIn(": ", res.stderr)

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
            "missing-name": "---\ndescription: Only description\n---\n",
            "missing-desc": "---\nname: only-name\n---\n",
            "empty-name": '---\nname: "   "\ndescription: Valid\n---\n',
            "empty-desc": '---\nname: valid\ndescription: ""\n---\n',
            "non-string-name": "---\nname: 123\ndescription: Valid\n---\n",
            "non-string-desc": "---\nname: valid\ndescription:\n  - a\n  - b\n---\n",
        }
        for slug, content in cases.items():
            with self.subTest(case=slug):
                skill = self.write_fixture(f"mmwstack/skills/{slug}/SKILL.md", content)
                res = self.run_checker(str(skill))
                self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
                self.assertIn(str(skill), res.stderr)

    def test_non_target_markdown_files_are_skipped_cleanly(self) -> None:
        note = self.write_fixture("mmwstack/docs/note.md", "# Plain doc without frontmatter\n")
        ref = self.write_fixture("mmwstack/skills/demo/references/guide.md", "# Reference doc\n")
        res = self.run_checker(str(note), str(ref))
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(res.stdout.strip(), "SKIP frontmatter (0 checked)")

    def test_real_repo_validates_all_skills_and_agents(self) -> None:
        expected_skills = len(list((SOURCE_ROOT / "mmwstack/skills").glob("*/SKILL.md")))
        expected_agents = len(list((SOURCE_ROOT / "mmwstack/agents").glob("*.md")))
        self.assertGreater(expected_skills, 0)
        self.assertGreater(expected_agents, 0)

        res = self.run_checker()
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertEqual(res.stdout.strip(), f"PASS frontmatter ({expected_skills + expected_agents} checked)")


if __name__ == "__main__":
    unittest.main()
