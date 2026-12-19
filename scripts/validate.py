#!/usr/bin/env python3
"""Validate repository structure and static release prerequisites."""

from __future__ import annotations

import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urlsplit

try:
    import yaml
except ImportError:  # Reported as a failed prerequisite in check_yaml.
    yaml = None


ROOT = Path(__file__).resolve().parents[1]
THEME_NAME = "chen-xi-star-language-halo"
SEMVER = re.compile(
    r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)"
    r"(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?"
    r"(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$"
)
EXCLUDED_SCAN_DIRS = {
    ".git",
    ".playwright",
    "__pycache__",
    "dist",
    "node_modules",
    "playwright-report",
    "test-results",
}
BINARY_SUFFIXES = {
    ".gif",
    ".ico",
    ".jpeg",
    ".jpg",
    ".mp4",
    ".pdf",
    ".png",
    ".ttf",
    ".webp",
    ".woff",
    ".woff2",
    ".zip",
}
CORE_THEME_FILES = (
    "templates/index.html",
    "templates/post.html",
    "templates/page.html",
    "templates/category.html",
    "templates/categories.html",
    "templates/tag.html",
    "templates/tags.html",
    "templates/archives.html",
    "templates/author.html",
    "templates/layout.html",
    "templates/error/404.html",
    "templates/error/4xx.html",
    "templates/error/500.html",
    "templates/error/5xx.html",
    "templates/error/error.html",
    "templates/assets/css/theme.css",
    "templates/assets/js/theme.js",
    "screenshot.png",
    "LICENSE",
    "README.md",
    "README.zh-CN.md",
)
CREDENTIAL_PATTERNS = (
    (
        "private key",
        re.compile(r"-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE " + r"KEY-----"),
    ),
    ("AWS access key", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b")),
    (
        "GitHub token",
        re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b"),
    ),
    ("GitLab token", re.compile(r"\bglpat-[A-Za-z0-9_-]{20,}\b")),
    ("personal access token", re.compile(r"\bpat_[A-Za-z0-9_-]{30,}\b")),
    ("Slack token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{20,}\b")),
    (
        "assigned credential",
        re.compile(
            r"(?i)\b(?:api[_-]?key|client[_-]?secret|password|passwd|"
            r"access[_-]?token)\b\s*[:=]\s*[\"']"
            r"(?!your[_-]|example|redacted|changeme|test|<|\$\{)[^\"'\s]{8,}[\"']"
        ),
    ),
    (
        "bearer authorization",
        re.compile(
            r"(?i)\bauthorization\s*[:=]\s*[\"']bearer\s+"
            r"[A-Za-z0-9._~+/=-]{12,}"
        ),
    ),
)
MARKDOWN_LINK = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
EMPTY_RESOURCE = re.compile(r"\b(?:th:)?(?:src|href)\s*=\s*([\"'])\s*\1", re.I)
EMPTY_THYMELEAF_EXPRESSION = re.compile(r"\bth:[\w-]+\s*=\s*([\"'])\s*\1", re.I)
STATIC_ASSET = re.compile(
    r"\bth:(?:src|href)\s*=\s*[\"']@\{(?P<path>/assets/[^\"'?}]+)", re.I
)


def relative(path: Path, root: Path) -> str:
    try:
        return path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return str(path)


def line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def mapping(value: object) -> dict:
    return value if isinstance(value, dict) else {}


def sequence(value: object) -> list:
    return value if isinstance(value, list) else []


class RepositoryValidator:
    def __init__(self, root: Path):
        self.root = root.resolve()
        self.errors: list[str] = []
        self.warnings: list[str] = []
        self.documents: dict[str, list[object]] = {}
        self.check_count = 0

    def error(self, path: Path | str, message: str) -> None:
        label = relative(path, self.root) if isinstance(path, Path) else path
        self.errors.append(f"{label}: {message}")

    def warning(self, path: Path | str, message: str) -> None:
        label = relative(path, self.root) if isinstance(path, Path) else path
        self.warnings.append(f"{label}: {message}")

    def run(self) -> tuple[list[str], list[str], int]:
        self.check_yaml()
        self.check_manifest_and_versions()
        self.check_settings_and_annotations()
        self.check_theme_files()
        self.check_i18n()
        self.check_javascript()
        self.check_credentials()
        self.check_markdown_links()
        self.check_ci_workflow()
        return self.errors, self.warnings, self.check_count

    def check_yaml(self) -> None:
        self.check_count += 1
        if yaml is None:
            self.error(
                "PyYAML",
                "dependency is required; install it with 'python3 -m pip install PyYAML'",
            )
            return

        paths = [self.root / name for name in ("theme.yaml", "settings.yaml", "annotations.yaml")]
        paths.extend(sorted((self.root / ".github").rglob("*.yml")))
        paths.extend(sorted((self.root / ".github").rglob("*.yaml")))
        for path in paths:
            if not path.is_file():
                self.error(path, "required YAML file is missing")
                continue
            try:
                with path.open(encoding="utf-8") as handle:
                    documents = list(yaml.safe_load_all(handle))
                if not documents or all(document is None for document in documents):
                    self.error(path, "YAML document is empty")
                for index, document in enumerate(documents):
                    if document is not None and not isinstance(document, dict):
                        self.error(path, f"document {index} must have a mapping at its root")
                self.documents[relative(path, self.root)] = documents
            except (OSError, UnicodeError, yaml.YAMLError) as exc:
                self.error(path, f"YAML parsing failed: {exc}")

    def document(self, name: str, index: int = 0) -> dict:
        documents = self.documents.get(name, [])
        if len(documents) <= index:
            return {}
        return mapping(documents[index])

    def check_manifest_and_versions(self) -> None:
        self.check_count += 1
        theme_path = self.root / "theme.yaml"
        theme = self.document("theme.yaml")
        if not theme:
            return
        metadata = mapping(theme.get("metadata"))
        spec = mapping(theme.get("spec"))
        if theme.get("apiVersion") != "theme.halo.run/v1alpha1":
            self.error(theme_path, "apiVersion must be theme.halo.run/v1alpha1")
        if theme.get("kind") != "Theme":
            self.error(theme_path, "kind must be Theme")
        if metadata.get("name") != THEME_NAME:
            self.error(theme_path, f"metadata.name must be {THEME_NAME}")
        if not spec.get("displayName"):
            self.error(theme_path, "spec.displayName is required")

        version = spec.get("version")
        if not isinstance(version, str) or not SEMVER.fullmatch(version):
            self.error(theme_path, "spec.version must be a valid semantic version string")
            version = None
        if spec.get("requires") != ">=2.26.0":
            self.error(theme_path, "spec.requires must preserve the declared >=2.26.0 requirement")

        settings = self.document("settings.yaml")
        settings_name = mapping(settings.get("metadata")).get("name")
        if not spec.get("settingName") or spec.get("settingName") != settings_name:
            self.error(theme_path, "spec.settingName must match settings.yaml metadata.name")
        if not spec.get("configMapName"):
            self.error(theme_path, "spec.configMapName is required")

        package_path = self.root / "package.json"
        package: dict = {}
        try:
            loaded_package = json.loads(package_path.read_text(encoding="utf-8"))
            if not isinstance(loaded_package, dict):
                self.error(package_path, "JSON root must be an object")
            else:
                package = loaded_package
                if package.get("name") != THEME_NAME:
                    self.error(package_path, f"name must be {THEME_NAME}")
                if version and package.get("version") != version:
                    self.error(package_path, "version must match theme.yaml spec.version")
        except (OSError, UnicodeError, json.JSONDecodeError) as exc:
            self.error(package_path, f"valid JSON is required: {exc}")

        if version:
            changelog_path = self.root / "CHANGELOG.md"
            try:
                changelog = changelog_path.read_text(encoding="utf-8")
                if not re.search(rf"^## \[{re.escape(version)}\](?:\s|$)", changelog, re.M):
                    self.error(changelog_path, f"missing release heading for version {version}")
            except (OSError, UnicodeError) as exc:
                self.error(changelog_path, f"cannot read changelog: {exc}")

        license_names = [
            mapping(item).get("name") for item in sequence(spec.get("license"))
        ]
        if license_names != ["GPL-3.0"]:
            self.error(theme_path, "spec.license must declare GPL-3.0")
        for key in ("homepage", "repo", "issues"):
            value = spec.get(key)
            if not isinstance(value, str) or not value.startswith("https://"):
                self.error(theme_path, f"spec.{key} must be an https URL")
        if package.get("license") != "GPL-3.0-only":
            self.error(package_path, "package.json license must be GPL-3.0-only")
        if package.get("private") is True:
            self.error(package_path, "package.json must not mark the open-source theme private")
        license_path = self.root / "LICENSE"
        try:
            license_text = license_path.read_text(encoding="utf-8")
            normalized_license = " ".join(license_text.split())
            if "GNU GENERAL PUBLIC LICENSE Version 3, 29 June 2007" not in normalized_license:
                self.error(license_path, "LICENSE must contain the GNU GPL v3.0 text")
        except (OSError, UnicodeError) as exc:
            self.error(license_path, f"cannot read license: {exc}")

    def check_settings_and_annotations(self) -> None:
        self.check_count += 1
        settings_path = self.root / "settings.yaml"
        settings = self.document("settings.yaml")
        if settings:
            if settings.get("kind") != "Setting":
                self.error(settings_path, "kind must be Setting")
            forms = sequence(mapping(settings.get("spec")).get("forms"))
            if not forms:
                self.error(settings_path, "spec.forms must contain setting groups")
            groups: set[str] = set()
            for index, raw_form in enumerate(forms):
                form = mapping(raw_form)
                group = form.get("group")
                location = f"spec.forms[{index}]"
                if not isinstance(group, str) or not group.strip():
                    self.error(settings_path, f"{location}.group must be a non-empty string")
                    group = f"index-{index}"
                elif group in groups:
                    self.error(settings_path, f"duplicate setting group '{group}'")
                else:
                    groups.add(group)
                if not form.get("label"):
                    self.error(settings_path, f"{location}.label is required")
                schema = form.get("formSchema")
                if not isinstance(schema, list) or not schema:
                    self.error(settings_path, f"{location}.formSchema must be a non-empty list")
                    continue
                names: set[str] = set()
                self._check_form_schema(schema, settings_path, str(group), names)

        annotations_path = self.root / "annotations.yaml"
        annotation_docs = self.documents.get("annotations.yaml", [])
        seen_targets: set[tuple[str, str]] = set()
        for index, raw_document in enumerate(annotation_docs):
            document = mapping(raw_document)
            if not document:
                self.error(annotations_path, f"document {index} must be a mapping")
                continue
            if document.get("kind") != "AnnotationSetting":
                self.error(annotations_path, f"document {index} kind must be AnnotationSetting")
            spec = mapping(document.get("spec"))
            target = mapping(spec.get("targetRef"))
            key = (str(target.get("group", "")), str(target.get("kind", "")))
            if not all(key):
                self.error(annotations_path, f"document {index} requires targetRef.group and kind")
            elif key in seen_targets:
                self.error(annotations_path, f"duplicate annotation target {key}")
            seen_targets.add(key)
            schema = spec.get("formSchema")
            if not isinstance(schema, list) or not schema:
                self.error(annotations_path, f"document {index} formSchema must be non-empty")
            else:
                self._check_form_schema(schema, annotations_path, f"document-{index}", set())

    def _check_form_schema(
        self, schema: list, path: Path, scope: str, names: set[str]
    ) -> None:
        for index, raw_item in enumerate(schema):
            item = mapping(raw_item)
            if not item:
                self.error(path, f"{scope}.formSchema[{index}] must be a mapping")
                continue
            name = item.get("name")
            if not isinstance(name, str) or not name.strip():
                self.error(path, f"{scope}.formSchema[{index}].name is required")
                continue
            if name in names:
                self.error(path, f"duplicate field '{name}' in {scope}")
            names.add(name)
            if not item.get("$formkit"):
                self.error(path, f"field '{scope}.{name}' requires $formkit")
            if not item.get("label"):
                self.error(path, f"field '{scope}.{name}' requires label")
            children = item.get("children")
            if children is not None:
                if not isinstance(children, list) or not children:
                    self.error(path, f"field '{scope}.{name}' children must be a non-empty list")
                else:
                    self._check_form_schema(children, path, f"{scope}.{name}", set())

    def check_theme_files(self) -> None:
        self.check_count += 1
        for name in CORE_THEME_FILES:
            path = self.root / name
            if not path.is_file() or path.stat().st_size == 0:
                self.error(path, "required non-empty theme file is missing")

        theme = self.document("theme.yaml")
        spec = mapping(theme.get("spec"))
        custom_templates = mapping(spec.get("customTemplates"))
        if not custom_templates:
            self.error(self.root / "theme.yaml", "spec.customTemplates must not be empty")
        for content_type, entries in custom_templates.items():
            if content_type not in {"post", "category", "page"}:
                self.error(self.root / "theme.yaml", f"unsupported custom template type '{content_type}'")
            if not isinstance(entries, list) or not entries:
                self.error(self.root / "theme.yaml", f"customTemplates.{content_type} must be non-empty")
                continue
            seen_files: set[str] = set()
            for index, raw_entry in enumerate(entries):
                entry = mapping(raw_entry)
                location = f"customTemplates.{content_type}[{index}]"
                if not entry.get("name") or not entry.get("description"):
                    self.error(self.root / "theme.yaml", f"{location} requires name and description")
                filename = entry.get("file")
                if (
                    not isinstance(filename, str)
                    or Path(filename).name != filename
                    or not filename.endswith(".html")
                ):
                    self.error(self.root / "theme.yaml", f"{location}.file must be a root HTML filename")
                else:
                    if filename in seen_files:
                        self.error(self.root / "theme.yaml", f"duplicate template file '{filename}'")
                    seen_files.add(filename)
                    self._require_file(self.root / "templates" / filename, location)
                self._check_manifest_asset(entry.get("screenshot"), f"{location}.screenshot", image=True)
        logo = spec.get("logo")
        if isinstance(logo, str) and logo.startswith("https://"):
            if not logo.lower().split("?")[0].endswith((".png", ".jpg", ".jpeg", ".webp")):
                self.error(self.root / "theme.yaml", "spec.logo URL must reference PNG, JPEG, or WebP")
        else:
            self._check_manifest_asset(logo, "spec.logo", image=True)

        templates = self.root / "templates"
        for path in sorted(templates.rglob("*.html")):
            try:
                text = path.read_text(encoding="utf-8")
            except (OSError, UnicodeError) as exc:
                self.error(path, f"cannot read template: {exc}")
                continue
            for match in EMPTY_RESOURCE.finditer(text):
                self.error(
                    path,
                    f"line {line_number(text, match.start())}: empty src/href attribute",
                )
            for match in EMPTY_THYMELEAF_EXPRESSION.finditer(text):
                self.error(
                    path,
                    f"line {line_number(text, match.start())}: empty Thymeleaf expression attribute; use a static attribute or a literal expression",
                )
            for match in re.finditer(r"<[^>]+>", text):
                tag = match.group(0)
                if "th:replace=" in tag and ("th:if=" in tag or "th:each=" in tag):
                    self.error(
                        path,
                        f"line {line_number(text, match.start())}: th:replace must not share a tag with th:if/th:each; use nested th:block containers",
                    )
            for match in re.finditer(r'th:text="[^"]*\$\{[^"]*#\{', text):
                self.error(
                    path,
                    f"line {line_number(text, match.start())}: message expressions must not be nested inside SpringEL text expressions",
                )
            for match in STATIC_ASSET.finditer(text):
                asset = templates / match.group("path").lstrip("/")
                if not asset.is_file() or asset.stat().st_size == 0:
                    self.error(path, f"referenced asset is missing: {match.group('path')}")

    def _require_file(self, path: Path, location: str) -> None:
        try:
            path.resolve().relative_to(self.root)
        except ValueError:
            self.error(path, f"{location} resolves outside the repository")
            return
        if not path.is_file() or path.stat().st_size == 0:
            self.error(path, f"{location} requires an existing non-empty file")

    def _check_manifest_asset(self, value: object, location: str, image: bool) -> None:
        path_source = self.root / "theme.yaml"
        if not isinstance(value, str) or not value.startswith("/templates/"):
            self.error(path_source, f"{location} must be an absolute /templates/ path")
            return
        path = self.root / value.lstrip("/")
        self._require_file(path, location)
        if not path.is_file():
            return
        if image and path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
            self.error(path_source, f"{location} must reference PNG, JPEG, or WebP")
            return
        if image:
            with path.open("rb") as handle:
                header = handle.read(12)
            valid = (
                header.startswith(b"\x89PNG\r\n\x1a\n")
                or header.startswith(b"\xff\xd8\xff")
                or (header.startswith(b"RIFF") and header[8:12] == b"WEBP")
            )
            if not valid:
                self.error(path, f"{location} content does not match a supported image signature")

    def parse_properties(self, path: Path) -> dict[str, str]:
        result: dict[str, str] = {}
        text = path.read_text(encoding="utf-8")
        for number, raw_line in enumerate(text.splitlines(), 1):
            line = raw_line.strip()
            if not line or line.startswith(("#", "!")):
                continue
            separator = None
            escaped = False
            for index, character in enumerate(raw_line):
                if escaped:
                    escaped = False
                    continue
                if character == "\\":
                    escaped = True
                    continue
                if character in "=:" or character.isspace():
                    separator = index
                    break
            if separator is None:
                self.error(path, f"line {number}: expected a key/value separator")
                continue
            key = raw_line[:separator].strip()
            if not key:
                self.error(path, f"line {number}: empty message key")
                continue
            if key in result:
                self.error(path, f"line {number}: duplicate message key '{key}'")
            value = raw_line[separator + 1 :].lstrip()
            if raw_line[separator].isspace():
                value = value.lstrip("=:").lstrip()
            result[key] = value
        return result

    def check_i18n(self) -> None:
        self.check_count += 1
        paths = {
            name: self.root / "i18n" / f"{name}.properties"
            for name in ("en", "zh_CN", "default")
        }
        catalogs: dict[str, dict[str, str]] = {}
        for name, path in paths.items():
            try:
                catalogs[name] = self.parse_properties(path)
                if not catalogs[name]:
                    self.error(path, "message catalog is empty")
            except (OSError, UnicodeError) as exc:
                self.error(path, f"cannot read message catalog: {exc}")
        if "en" not in catalogs or "zh_CN" not in catalogs:
            return
        english = catalogs["en"]
        chinese = catalogs["zh_CN"]
        for key in sorted(english.keys() - chinese.keys()):
            self.error(paths["zh_CN"], f"missing English message key '{key}'")
        for key in sorted(chinese.keys() - english.keys()):
            self.error(paths["en"], f"missing Chinese message key '{key}'")
        for key in sorted(english.keys() & chinese.keys()):
            en_slots = sorted(re.findall(r"\{(\d+)\}", english[key]))
            zh_slots = sorted(re.findall(r"\{(\d+)\}", chinese[key]))
            if en_slots != zh_slots:
                self.error(
                    paths["zh_CN"],
                    f"message placeholders for '{key}' differ: en={en_slots}, zh_CN={zh_slots}",
                )
        if "default" in catalogs:
            default_keys = set(catalogs["default"])
            if default_keys != set(english):
                for key in sorted(default_keys ^ set(english)):
                    self.error(paths["default"], f"default/en message key mismatch: '{key}'")

    def repository_files(self):
        for directory, dirnames, filenames in os.walk(self.root):
            dirnames[:] = sorted(
                name for name in dirnames if name not in EXCLUDED_SCAN_DIRS
            )
            for filename in sorted(filenames):
                yield Path(directory) / filename

    def check_javascript(self) -> None:
        self.check_count += 1
        node = shutil.which("node")
        if node is None:
            self.error("Node.js", "node is required for JavaScript syntax checks")
            return
        files = [path for path in self.repository_files() if path.suffix == ".js"]
        if not files:
            self.error("JavaScript", "no JavaScript files found; expected templates/assets/js/theme.js")
            return
        for path in files:
            try:
                result = subprocess.run(
                    [node, "--check", str(path)],
                    capture_output=True,
                    text=True,
                    timeout=30,
                    check=False,
                )
            except (OSError, subprocess.TimeoutExpired) as exc:
                self.error(path, f"node --check could not run: {exc}")
                continue
            if result.returncode != 0:
                diagnostic = result.stderr.strip() or result.stdout.strip()
                self.error(path, f"node --check failed: {diagnostic}")

    def check_credentials(self) -> None:
        self.check_count += 1
        for path in self.repository_files():
            if path.suffix.lower() in BINARY_SUFFIXES:
                continue
            if path.name == ".env" or (
                path.name.startswith(".env.") and path.name != ".env.example"
            ):
                self.error(path, "potential environment credential file must not be committed")
                continue
            try:
                if path.stat().st_size > 2_000_000:
                    continue
                data = path.read_bytes()
                if b"\x00" in data:
                    continue
                text = data.decode("utf-8")
            except (OSError, UnicodeDecodeError):
                continue
            for label, pattern in CREDENTIAL_PATTERNS:
                match = pattern.search(text)
                if match:
                    self.error(
                        path,
                        f"line {line_number(text, match.start())}: possible {label}; "
                        "remove it and rotate the credential if real",
                    )

    def check_markdown_links(self) -> None:
        self.check_count += 1
        files = [path for path in self.repository_files() if path.suffix.lower() == ".md"]
        for path in files:
            try:
                text = path.read_text(encoding="utf-8")
            except (OSError, UnicodeError) as exc:
                self.error(path, f"cannot read Markdown: {exc}")
                continue
            for match in MARKDOWN_LINK.finditer(text):
                raw_target = match.group(1).strip()
                if raw_target.startswith("<") and ">" in raw_target:
                    target = raw_target[1 : raw_target.index(">")]
                else:
                    target = raw_target.split(maxsplit=1)[0] if raw_target else ""
                if (
                    not target
                    or target.startswith(("#", "//"))
                    or re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", target)
                ):
                    continue
                path_part = unquote(urlsplit(target).path)
                if not path_part:
                    continue
                linked = (
                    self.root / path_part.lstrip("/")
                    if path_part.startswith("/")
                    else path.parent / path_part
                )
                try:
                    linked.resolve().relative_to(self.root)
                except ValueError:
                    self.error(
                        path,
                        f"line {line_number(text, match.start())}: local link escapes repository",
                    )
                    continue
                if not linked.exists():
                    self.error(
                        path,
                        f"line {line_number(text, match.start())}: missing local link target '{target}'",
                    )

    def check_ci_workflow(self) -> None:
        self.check_count += 1
        path = self.root / ".github" / "workflows" / "ci.yml"
        workflow = self.document(".github/workflows/ci.yml")
        if not workflow:
            return
        if not isinstance(workflow.get("jobs"), dict) or not workflow["jobs"]:
            self.error(path, "workflow requires at least one job")
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            self.error(path, f"cannot read workflow: {exc}")
            return
        required_commands = (
            "scripts/validate.py",
            "scripts/package.py",
            "actions/upload-artifact@",
            "node --check",
            "npm test",
        )
        for command in required_commands:
            if command not in text:
                self.error(path, f"workflow must include {command}")


def validate_repository(root: Path = ROOT) -> tuple[list[str], list[str], int]:
    return RepositoryValidator(root).run()


def main() -> int:
    errors, warnings, check_count = validate_repository()
    for warning in warnings:
        print(f"WARNING: {warning}")
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        print(
            f"Static validation failed with {len(errors)} error(s) across {check_count} check groups.",
            file=sys.stderr,
        )
        return 1
    print(f"Static validation passed: {check_count} check groups.")
    print("Halo runtime installation/rendering was not tested.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
