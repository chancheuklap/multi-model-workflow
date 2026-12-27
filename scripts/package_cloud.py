"""Build the portable plugin from the committed mmwstack tree and the supplied dispatch helper."""

import argparse
import io
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
import tarfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
REPOSITORY = "https://github.com/chancheuklap/multi-model-workflow"
FORBIDDEN = re.compile(rb"/Users/[^/\s]+/|-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_[a-zA-Z0-9_]{30,}|gh[pousr]_[a-zA-Z0-9]{36,}|sk-(?:proj-)?[a-zA-Z0-9_-]{40,}")


def parent_paths(paths) -> set[str]:
    return {str(parent) for path in paths for parent in PurePosixPath(path).parents}


def verify(files: dict[str, bytes]) -> None:
    directories = parent_paths(files)
    for path, data in files.items():
        name = PurePosixPath(path)
        if (name.is_absolute() or "\\" in path or ".." in name.parts or str(name) != path
                or any(part.startswith(".") or part == "node_modules" for part in name.parts)
                or name.suffix in {".pem", ".key"} or FORBIDDEN.search(data)):
            raise ValueError(f"Unsafe plugin resource: {path}")
        if name.suffix != ".md":
            continue
        text = data.decode()
        if name.name == "SKILL.md":
            header = text.split("---\n", 2)
            if (len(header) != 3 or header[0] or len(name.parts) != 3
                    or f"name: {name.parent.name}" not in header[1].splitlines()
                    or not re.search(r"^description: \S", header[1], re.M) or not header[2].strip()):
                raise ValueError(f"Invalid skill: {path}")
        prose = re.sub(r"^```.*?^```[^\n]*", "", text, flags=re.S | re.M)
        for link in re.findall(r"\]\(([^#)\s]+)(?:#[^)]*)?\)", prose):
            if ":" in link:
                continue
            target = posixpath.normpath(posixpath.join(str(name.parent), link))
            if target not in files and target not in directories:
                raise ValueError(f"Broken plugin link: {path} -> {link}")


def bundle(dispatch: Path, version: str) -> dict[str, bytes]:
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?", version):
        raise ValueError("Expected a release or candidate version")
    tree = subprocess.check_output(
        ["git", "archive", "--format=tar", "HEAD:mmwstack", "skills", "agents", "docs",
         "README.md", "assets", "LICENSE", "licenses"], cwd=ROOT)
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    files = {}
    omitted = set()
    test_dirs = ("skills/statechart/scripts/test/", "skills/repo-checks/scripts/test/")
    with tarfile.open(fileobj=io.BytesIO(tree)) as archive:
        for entry in archive:
            if entry.isdir():
                continue
            if not entry.isfile():
                raise ValueError(f"Unexpected file type: {entry.name}")
            if entry.name.startswith(test_dirs) or entry.name.endswith(".test.ts"):
                omitted.add(entry.name)
                continue
            files[entry.name] = archive.extractfile(entry).read()
    omitted_links = dict.fromkeys(omitted, "blob")
    omitted_links.update(dict.fromkeys(parent_paths(omitted) - parent_paths(files), "tree"))
    for path in files:
        if path.endswith(".md"):
            def source_link(match):
                target = posixpath.normpath(posixpath.join(posixpath.dirname(path), match[1]))
                if target in omitted_links:
                    return f"]({REPOSITORY}/{omitted_links[target]}/{revision}/mmwstack/{target}"
                return match[0]
            files[path] = re.sub(r"\]\(([^#)\s]+)", source_link, files[path].decode()).encode()
    manifest = {
        "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
        "name": "mmwstack-cloud",
        "version": version,
        "description": "Route project work, delegate scoped assignments and verify delivery with mmwstack.",
        "repository": REPOSITORY,
        "extensions": {"com.openai": {"interface": {
            "displayName": "mmwstack Cloud",
            "shortDescription": "Plan, delegate, review and verify project work.",
            "category": "Productivity",
        }}},
    }
    files["plugin.json"] = (json.dumps(manifest, indent=2) + "\n").encode()
    target = "skills/host-dispatch/scripts/prepare.mjs"
    data = dispatch.read_bytes()
    if target in files or not data.strip():
        raise ValueError(f"Missing or conflicting release input: {target}")
    files[target] = data
    for skill in {path.split("/")[1] for path in files if path.startswith("skills/")} | {"mmw-mode", "host-dispatch"}:
        if f"skills/{skill}/SKILL.md" not in files:
            raise ValueError(f"Missing skill entry: {skill}")
    verify(files)
    return files


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", required=True)
    for option in ("dispatch", "output"):
        parser.add_argument("--" + option, type=Path, required=True)
    args = parser.parse_args()
    files = bundle(args.dispatch, args.version)
    with zipfile.ZipFile(args.output, "x") as archive:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = (0o100755 if data.startswith(b"#!") else 0o100644) << 16
            archive.writestr(info, data)
    print(f"{len(files)} files, {sum(p.endswith('/SKILL.md') for p in files)} skills")


if __name__ == "__main__":
    main()
