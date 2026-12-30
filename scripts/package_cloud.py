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

if __package__:
    from .generate_principles_index import INDEX_PATH, SKILL_PATH, render_principles_index
else:
    from generate_principles_index import INDEX_PATH, SKILL_PATH, render_principles_index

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


def git_object_type(object_name: str) -> str:
    result = subprocess.run(["git", "cat-file", "-t", object_name], cwd=ROOT, capture_output=True, text=True)
    return result.stdout.strip() if result.returncode == 0 else ""


def bundle(dispatch: Path, version: str, installed_revision: str | None = None) -> dict[str, bytes]:
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?", version):
        raise ValueError("Expected a release or candidate version")
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    source = revision
    if installed_revision is not None:
        if not re.fullmatch(r"[0-9a-fA-F]{40}", installed_revision):
            raise ValueError("Expected --installed-revision to be a 40-hex Git commit SHA")
        installed_revision = installed_revision.lower()
        if git_object_type(installed_revision) != "commit":
            raise ValueError(f"--installed-revision is not an existing local commit: {installed_revision}")
        ancestry = subprocess.run(["git", "merge-base", "--is-ancestor", installed_revision, revision], cwd=ROOT)
        if ancestry.returncode == 0:
            installed_revision = None
        elif ancestry.returncode != 1:
            ancestry.check_returncode()
    if installed_revision is not None:
        merge = subprocess.run(
            ["git", "merge-tree", "--write-tree", "--name-only", revision, installed_revision],
            cwd=ROOT, capture_output=True, text=True)
        source, _, report = merge.stdout.partition("\n")
        if merge.returncode:
            detail = (merge.stderr or report).strip()
            raise ValueError(f"Cannot merge installed revision {installed_revision} with preview {revision}\n{detail}")
    tree = subprocess.check_output(
        ["git", "archive", "--format=tar", f"{source}:mmwstack", "skills", "agents", "docs",
         "README.md", "assets", "LICENSE", "licenses"], cwd=ROOT)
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
    files[INDEX_PATH] = render_principles_index(files[SKILL_PATH])
    omitted_links = dict.fromkeys(omitted, "blob")
    omitted_links.update(dict.fromkeys(parent_paths(omitted) - parent_paths(files), "tree"))
    for path in files:
        if path.endswith(".md"):
            def source_link(match):
                target = posixpath.normpath(posixpath.join(posixpath.dirname(path), match[1]))
                kind = omitted_links.get(target)
                if kind is None:
                    return match[0]
                link_revision = revision
                if installed_revision is not None:
                    if git_object_type(f"{installed_revision}:mmwstack/{target}") == kind:
                        link_revision = installed_revision
                    elif git_object_type(f"{revision}:mmwstack/{target}") != kind:
                        raise ValueError(f"Cannot pin omitted resource to either revision: {target}")
                return f"]({REPOSITORY}/{kind}/{link_revision}/mmwstack/{target}"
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
    if "skills/repo-checks/SKILL.md" in files:
        templates = {
            name: files[f"skills/repo-checks/templates/{name}"].decode()
            for name in ("check", "pre-commit", "pre-push")
        }
        files["skills/repo-checks/scripts/templates.json"] = (json.dumps(templates, indent=2) + "\n").encode()
    for skill in {path.split("/")[1] for path in files if path.startswith("skills/")} | {"mmw-mode", "host-dispatch"}:
        if f"skills/{skill}/SKILL.md" not in files:
            raise ValueError(f"Missing skill entry: {skill}")
    verify(files)
    return files


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", required=True)
    parser.add_argument("--installed-revision", help="40-hex commit SHA of an installed MMW release to combine with HEAD")
    for option in ("dispatch", "output"):
        parser.add_argument("--" + option, type=Path, required=True)
    args = parser.parse_args()
    files = bundle(args.dispatch, args.version, args.installed_revision)
    with zipfile.ZipFile(args.output, "x") as archive:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = (0o100755 if data.startswith(b"#!") else 0o100644) << 16
            archive.writestr(info, data)
    print(f"{len(files)} files, {sum(p.endswith('/SKILL.md') for p in files)} skills")


if __name__ == "__main__":
    main()
