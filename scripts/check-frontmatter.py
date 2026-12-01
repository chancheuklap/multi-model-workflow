#!/usr/bin/env python3
from __future__ import annotations

import collections.abc
import re
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
FRONTMATTER_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|\Z)", re.DOTALL)
REQUIRED_KEYS = ("name", "description")
HINT = 'Hint: quote frontmatter values containing ": " or starting with a YAML indicator character.'


class UniqueKeyLoader(yaml.SafeLoader):
    pass


def _construct_unique_mapping(
    loader: UniqueKeyLoader,
    node: yaml.MappingNode,
    deep: bool = False,
) -> dict[object, object]:
    mapping: dict[object, object] = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node, deep=deep)
        if not isinstance(key, collections.abc.Hashable):
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping",
                node.start_mark,
                "found unhashable key",
                key_node.start_mark,
            )
        if key in mapping:
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping",
                node.start_mark,
                f"found duplicate key {key!r}",
                key_node.start_mark,
            )
        mapping[key] = loader.construct_object(value_node, deep=deep)
    return mapping


UniqueKeyLoader.add_constructor(
    yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG,
    _construct_unique_mapping,
)


def _matches_target_parts(parts: tuple[str, ...]) -> bool:
    if len(parts) == 4 and parts[0] == "mmwstack" and parts[1] == "skills" and parts[3] == "SKILL.md":
        return True
    if len(parts) == 3 and parts[0] == "mmwstack" and parts[1] == "agents" and parts[2].endswith(".md"):
        return True
    return False


def is_target_path(raw: str) -> bool:
    path = Path(raw)
    if path.is_absolute():
        try:
            return _matches_target_parts(path.relative_to(ROOT).parts)
        except ValueError:
            parts = path.parts
            return _matches_target_parts(parts[-4:]) or _matches_target_parts(parts[-3:])
    return _matches_target_parts(path.parts)


def validate_frontmatter(text: str, rel: str) -> list[str]:
    match = FRONTMATTER_RE.match(text)
    if match is None:
        return [f"{rel}: missing YAML frontmatter block"]
    try:
        data = yaml.load(match.group(1), Loader=UniqueKeyLoader)
    except yaml.YAMLError as err:
        return [f"{rel}: YAML parse error: {err}"]
    if not isinstance(data, dict):
        return [f"{rel}: frontmatter must be a YAML mapping"]
    errors: list[str] = []
    for key in REQUIRED_KEYS:
        val = data.get(key)
        if not isinstance(val, str) or val.strip() == "":
            errors.append(f"{rel}: frontmatter '{key}' must be a non-empty string")
    return errors


def target_paths(args: list[str]) -> list[str]:
    if args:
        return args
    out = subprocess.check_output(
        [
            "git",
            "-C",
            str(ROOT),
            "ls-files",
            "-z",
            "--cached",
            "--others",
            "--exclude-standard",
            "--",
            "mmwstack/skills",
            "mmwstack/agents",
        ],
        text=True,
    )
    return list(dict.fromkeys(path for path in out.split("\0") if path))


def main(argv: list[str]) -> int:
    paths = target_paths(argv)
    checked = 0
    errors: list[str] = []
    for rel in paths:
        if not is_target_path(rel):
            continue
        path = ROOT / rel
        if not path.is_file():
            continue
        checked += 1
        errors.extend(validate_frontmatter(path.read_text(encoding="utf-8"), rel))
    if errors:
        for err in errors:
            print(err, file=sys.stderr)
        print(HINT, file=sys.stderr)
        return 1
    verdict = "PASS" if checked else "SKIP"
    print(f"{verdict} frontmatter ({checked} checked)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
