#!/usr/bin/env python3
"""Build and verify the installable Halo theme archive using only stdlib."""

from __future__ import annotations

import argparse
import hashlib
import hmac
from pathlib import Path, PurePosixPath
import re
import sys
import zipfile

from validate import THEME_NAME, validate_repository


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_ROOT = "chen-xi-star-language-halo"
RUNTIME_ROOT_FILES = (
    "theme.yaml",
    "settings.yaml",
    "annotations.yaml",
    "README.md",
    "README.zh-CN.md",
    "LICENSE",
    "screenshot.png",
)
RUNTIME_DIRECTORIES = ("templates", "i18n")
FORBIDDEN_ROOT_ENTRIES = {
    ".git",
    ".github",
    ".playwright",
    "dist",
    "node_modules",
    "playwright-report",
    "scripts",
    "test-results",
    "tests",
}
FORBIDDEN_ANYWHERE = {"__pycache__", ".DS_Store"}
SHA256_LINE = re.compile(r"^([0-9a-fA-F]{64})\s+\*?([^\s]+)\s*$")


class PackageError(Exception):
    """A packaging or archive verification failure."""


def runtime_files(root: Path = ROOT) -> list[Path]:
    root = root.resolve()
    files: list[Path] = []
    for name in RUNTIME_ROOT_FILES:
        path = root / name
        if path.is_symlink():
            raise PackageError(f"symbolic links are not allowed in runtime content: {name}")
        if not path.is_file() or path.stat().st_size == 0:
            raise PackageError(f"missing runtime file: {name}")
        files.append(path)
    for name in RUNTIME_DIRECTORIES:
        directory = root / name
        if not directory.is_dir():
            raise PackageError(f"missing runtime directory: {name}/")
        for path in directory.rglob("*"):
            if any(part in FORBIDDEN_ANYWHERE for part in path.parts):
                continue
            if path.is_symlink():
                raise PackageError(
                    f"symbolic links are not allowed in runtime content: {path.relative_to(root)}"
                )
            if path.is_file():
                if path.suffix == ".pyc" or path.stat().st_size == 0:
                    raise PackageError(f"invalid or empty runtime file: {path.relative_to(root)}")
                files.append(path)
    return sorted(files, key=lambda path: path.relative_to(root).as_posix())


def archive_names(root: Path = ROOT) -> set[str]:
    return {
        f"{PACKAGE_ROOT}/{path.relative_to(root).as_posix()}"
        for path in runtime_files(root)
    }


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def write_zip(zip_path: Path, root: Path = ROOT) -> None:
    zip_path.parent.mkdir(parents=True, exist_ok=True)
    temporary = zip_path.with_name(zip_path.name + ".tmp")
    try:
        with zipfile.ZipFile(
            temporary, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9
        ) as archive:
            for path in runtime_files(root):
                arcname = f"{PACKAGE_ROOT}/{path.relative_to(root).as_posix()}"
                info = zipfile.ZipInfo(arcname, date_time=(1980, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                info.create_system = 3
                archive.writestr(
                    info,
                    path.read_bytes(),
                    compress_type=zipfile.ZIP_DEFLATED,
                    compresslevel=9,
                )
        temporary.replace(zip_path)
    finally:
        if temporary.exists():
            temporary.unlink()


def verify_archive(zip_path: Path, root: Path = ROOT) -> str:
    zip_path = zip_path.resolve()
    if not zip_path.is_file():
        raise PackageError(f"archive does not exist: {zip_path}")
    expected_names = archive_names(root)
    try:
        with zipfile.ZipFile(zip_path) as archive:
            corrupt = archive.testzip()
            if corrupt:
                raise PackageError(f"ZIP CRC check failed for member: {corrupt}")
            infos = archive.infolist()
            names = [info.filename for info in infos]
            if len(names) != len(set(names)):
                raise PackageError("ZIP contains duplicate member names")
            actual_names: set[str] = set()
            for info in infos:
                name = info.filename
                pure = PurePosixPath(name)
                if "\\" in name or pure.is_absolute() or ".." in pure.parts:
                    raise PackageError(f"unsafe ZIP member path: {name}")
                if not pure.parts or pure.parts[0] != PACKAGE_ROOT:
                    raise PackageError(
                        f"ZIP member is outside required {PACKAGE_ROOT}/ root: {name}"
                    )
                if len(pure.parts) < 2:
                    raise PackageError(f"invalid ZIP root entry: {name}")
                if pure.parts[1] in FORBIDDEN_ROOT_ENTRIES:
                    raise PackageError(f"development-only content found in ZIP: {name}")
                if any(part in FORBIDDEN_ANYWHERE or part == "node_modules" for part in pure.parts):
                    raise PackageError(f"generated content found in ZIP: {name}")
                if info.is_dir():
                    continue
                actual_names.add(name)
            missing = sorted(expected_names - actual_names)
            unexpected = sorted(actual_names - expected_names)
            if missing:
                raise PackageError(f"ZIP is missing runtime members: {', '.join(missing)}")
            if unexpected:
                raise PackageError(f"ZIP contains non-runtime members: {', '.join(unexpected)}")
    except zipfile.BadZipFile as exc:
        raise PackageError(f"invalid ZIP archive: {exc}") from exc

    sidecar = zip_path.with_name(zip_path.name + ".sha256")
    if not sidecar.is_file():
        raise PackageError(f"SHA256 sidecar is missing: {sidecar.name}")
    try:
        content = sidecar.read_text(encoding="ascii")
    except (OSError, UnicodeError) as exc:
        raise PackageError(f"cannot read SHA256 sidecar: {exc}") from exc
    match = SHA256_LINE.fullmatch(content)
    if not match:
        raise PackageError("SHA256 sidecar must contain '<64 hex characters>  <zip filename>'")
    expected_digest, listed_name = match.groups()
    if listed_name != zip_path.name:
        raise PackageError(
            f"SHA256 sidecar names '{listed_name}', expected '{zip_path.name}'"
        )
    actual_digest = sha256(zip_path)
    if not hmac.compare_digest(expected_digest.lower(), actual_digest):
        raise PackageError("SHA256 digest does not match the archive")
    return actual_digest


def package_version(root: Path = ROOT) -> str:
    if yaml_unavailable():
        raise PackageError("PyYAML is required to read theme.yaml")
    import yaml

    try:
        theme = yaml.safe_load((root / "theme.yaml").read_text(encoding="utf-8"))
        version = theme["spec"]["version"]
    except (OSError, KeyError, TypeError, yaml.YAMLError) as exc:
        raise PackageError(f"cannot read theme version: {exc}") from exc
    if not isinstance(version, str) or not re.fullmatch(r"[0-9A-Za-z.+-]+", version):
        raise PackageError("theme version contains unsafe archive filename characters")
    return version


def yaml_unavailable() -> bool:
    try:
        import yaml  # noqa: F401
    except ImportError:
        return True
    return False


def build(output_dir: Path) -> tuple[Path, str]:
    errors, warnings, check_count = validate_repository(ROOT)
    for warning in warnings:
        print(f"WARNING: {warning}")
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        raise PackageError(
            f"validation failed with {len(errors)} error(s); no release archive was built"
        )
    print(f"Static validation passed: {check_count} check groups.")
    version = package_version(ROOT)
    zip_path = output_dir.resolve() / f"{THEME_NAME}-{version}.zip"
    write_zip(zip_path, ROOT)
    sidecar = zip_path.with_name(zip_path.name + ".sha256")
    sidecar.write_text(f"{sha256(zip_path)}  {zip_path.name}\n", encoding="ascii")
    digest = verify_archive(zip_path, ROOT)
    return zip_path, digest


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build a validated theme ZIP or verify an existing ZIP and SHA256 sidecar."
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=ROOT / "dist",
        help="build destination (default: repository dist/)",
    )
    parser.add_argument(
        "--verify",
        type=Path,
        metavar="ZIP",
        help="verify an existing archive and its .zip.sha256 sidecar without rebuilding",
    )
    args = parser.parse_args()
    if args.verify and args.output_dir != ROOT / "dist":
        parser.error("--output-dir cannot be combined with --verify")
    return args


def main() -> int:
    args = parse_args()
    try:
        if args.verify:
            digest = verify_archive(args.verify, ROOT)
            print(f"Archive verified: {args.verify.resolve()}")
            print(f"SHA256: {digest}")
            print("ZIP CRC, root, runtime allowlist, and SHA256 checks passed.")
        else:
            zip_path, digest = build(args.output_dir)
            print(f"Archive created and verified: {zip_path}")
            print(f"SHA256: {digest}")
            print(f"Sidecar: {zip_path.name}.sha256")
        print("Halo runtime installation/rendering was not tested.")
        return 0
    except (PackageError, OSError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
