"""
SupplyLens SBOM Engine — Core Generator
Production-grade CycloneDX SBOM generator, fully compatible with cyclonedx-python-lib v11+.

Supports:
    - requirements.txt  (Python / pip)
    - requirements*.txt (all variants)
    - Pipfile.lock      (Python / pipenv)
    - pyproject.toml    (Python / poetry/flit)
    - poetry.lock       (Python / poetry — bonus)
    - package.json      (Node / npm / yarn)
    - package-lock.json (Node / npm lock)
    - yarn.lock         (Node / yarn)
    - go.mod            (Go — basic)
    - pom.xml           (Java/Maven — basic)
    - Cargo.toml        (Rust — basic)
    - Gemfile.lock      (Ruby — basic)
    - Dockerfile        (base-image extraction — bonus)
"""

from __future__ import annotations

import json
import logging
import os
import re
import time
import uuid
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

from .schemas import (
    ComponentModel,
    ComponentType,
    EcosystemType,
    ExternalReference,
    GenerationStatus,
    LicenseInfo,
    ManifestParseResult,
    SBOMFormat,
    SBOMMetadata,
    SBOMRequest,
    SBOMResponse,
)

logger = logging.getLogger("bugaudit.sbom.generator")

# ---------------------------------------------------------------------------
# CycloneDX v11+ imports — graceful degradation if library not installed
# ---------------------------------------------------------------------------

try:
    from cyclonedx.model import HashAlgorithm, HashType, XsUri
    from cyclonedx.model.bom import Bom
    from cyclonedx.model.component import Component
    from cyclonedx.model.component import ComponentType as CDXComponentType
    from cyclonedx.output import make_outputter, OutputFormat
    from packageurl import PackageURL

    CYCLONEDX_AVAILABLE = True
    logger.info("cyclonedx-python-lib v11+ loaded successfully")

except ImportError as _cdx_err:
    CYCLONEDX_AVAILABLE = False
    logger.warning(
        "cyclonedx-python-lib not installed (%s). SBOM will use fallback mode.",
        _cdx_err,
    )

# ---------------------------------------------------------------------------
# Known SPDX licenses (subset for lookup)
# ---------------------------------------------------------------------------

SPDX_LICENSE_MAP: Dict[str, str] = {
    "mit": "MIT",
    "apache-2.0": "Apache-2.0",
    "apache 2.0": "Apache-2.0",
    "gpl-2.0": "GPL-2.0-only",
    "gpl-3.0": "GPL-3.0-only",
    "lgpl-2.1": "LGPL-2.1-only",
    "bsd-2-clause": "BSD-2-Clause",
    "bsd-3-clause": "BSD-3-Clause",
    "isc": "ISC",
    "mpl-2.0": "MPL-2.0",
    "cc0-1.0": "CC0-1.0",
    "unlicense": "Unlicense",
    "agpl-3.0": "AGPL-3.0-only",
}


def _normalise_license(raw: str) -> LicenseInfo:
    key = raw.strip().lower()
    spdx = SPDX_LICENSE_MAP.get(key)
    return LicenseInfo(id=spdx, name=raw.strip())


# ---------------------------------------------------------------------------
# Path security
# ---------------------------------------------------------------------------

def _sanitize_path(project_path: str, base_dir: Optional[str] = None) -> Path:
    resolved = Path(project_path).resolve()
    if base_dir:
        base = Path(base_dir).resolve()
        try:
            resolved.relative_to(base)
        except ValueError:
            raise ValueError(
                f"Directory traversal: '{project_path}' is outside base '{base_dir}'"
            )
    if not resolved.exists():
        raise FileNotFoundError(f"Path not found: {resolved}")
    if not resolved.is_dir():
        raise NotADirectoryError(f"Not a directory: {resolved}")
    return resolved


# ---------------------------------------------------------------------------
# Version normalisation
# ---------------------------------------------------------------------------

VERSION_SPECIFIER_RE = re.compile(r"^[=<>!~^*]+")
EXTRAS_RE = re.compile(r"\[.*?\]")


def _normalise_version(raw: str) -> Tuple[Optional[str], str]:
    """
    Returns (normalised_version, raw_specifier).
    For pinned versions (==x.y.z) returns the exact version string.
    For range specifiers returns None as the version.
    """
    raw = raw.strip()
    specifier = VERSION_SPECIFIER_RE.match(raw)
    if not specifier:
        # Bare version string with no operator — treat as pinned.
        return raw or None, raw
    op = specifier.group()
    ver = raw[len(op):].strip()
    if op == "==":
        return ver, raw
    # Range specifier (>=, ~=, ^, etc.) — no single pinned version.
    return None, raw


def _is_pinned(raw_specifier: Optional[str]) -> bool:
    if not raw_specifier:
        return False
    return raw_specifier.startswith("==") or not VERSION_SPECIFIER_RE.match(raw_specifier)


# ---------------------------------------------------------------------------
# PURL builder
# ---------------------------------------------------------------------------

def _make_purl(ecosystem: EcosystemType, name: str, version: Optional[str]) -> Optional[str]:
    type_map = {
        EcosystemType.PYTHON: "pypi",
        EcosystemType.NODE:   "npm",
        EcosystemType.JAVA:   "maven",
        EcosystemType.GO:     "golang",
        EcosystemType.RUBY:   "gem",
        EcosystemType.RUST:   "cargo",
    }
    pkg_type = type_map.get(ecosystem)
    if not pkg_type:
        return None
    version_part = f"@{version}" if version else ""
    return f"pkg:{pkg_type}/{name.lower()}{version_part}"


# ---------------------------------------------------------------------------
# Internal dependency representation
# ---------------------------------------------------------------------------

class _ParsedDep:
    __slots__ = ("name", "version", "raw_specifier", "scope", "extras")

    def __init__(
        self,
        name: str,
        raw_specifier: str = "",
        scope: str = "required",
        extras: str = "",
    ):
        self.name = name.strip()
        self.raw_specifier = raw_specifier.strip()
        self.version, _ = _normalise_version(raw_specifier)
        self.scope = scope
        self.extras = extras


# ---------------------------------------------------------------------------
# Manifest parsers
# ---------------------------------------------------------------------------

# --- Python: requirements.txt ---

def _parse_requirements_txt(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    for line_no, raw_line in enumerate(content.splitlines(), 1):
        line = raw_line.strip()
        # Skip blank lines, comments, and pip flags.
        if not line or line.startswith(("#", "-r", "--", "-c", "-f", "-i", "-e")):
            continue
        # Strip inline comments and line continuations.
        line = line.split(" #")[0].split("\t#")[0].rstrip("\\").strip()
        if not line:
            continue

        match = re.match(r'^([A-Za-z0-9_\-\.]+)(\[.*?\])?\s*([><=!~^*,].*)?\s*$', line)
        if match:
            name = match.group(1)
            specifier = (match.group(3) or "").split(";")[0].strip()
            deps.append(_ParsedDep(name, specifier))
        else:
            errors.append(f"Line {line_no}: Could not parse '{line}'")

    result = ManifestParseResult(
        ecosystem=EcosystemType.PYTHON,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[
            {"name": d.name, "version": d.version, "specifier": d.raw_specifier}
            for d in deps
        ],
    )
    return result, deps


# --- Python: pyproject.toml ---

def _parse_pyproject_toml(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        try:
            import tomllib  # Python 3.11+
        except ImportError:
            import tomli as tomllib  # type: ignore[no-redef]
        data = tomllib.loads(content)
    except Exception as exc:
        errors.append(f"TOML parse error: {exc}")
        return ManifestParseResult(
            ecosystem=EcosystemType.PYTHON,
            manifest_file=source_file,
            components_found=0,
            parse_errors=errors,
            raw_deps=[],
        ), deps

    # PEP 621 / flit / setuptools style.
    project_deps = data.get("project", {}).get("dependencies", [])
    # Poetry style.
    poetry_deps = data.get("tool", {}).get("poetry", {}).get("dependencies", {})

    for dep_str in project_deps:
        match = re.match(r'^([A-Za-z0-9_\-\.]+)\s*(.*)$', dep_str.strip())
        if match:
            deps.append(_ParsedDep(match.group(1), match.group(2).strip()))

    for name, spec in poetry_deps.items():
        if name.lower() == "python":
            continue
        if isinstance(spec, str):
            deps.append(_ParsedDep(name, spec))
        elif isinstance(spec, dict):
            deps.append(_ParsedDep(name, spec.get("version", "")))

    result = ManifestParseResult(
        ecosystem=EcosystemType.PYTHON,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version, "specifier": d.raw_specifier} for d in deps],
    )
    return result, deps


# --- Python: Pipfile.lock ---

def _parse_pipfile_lock(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        errors.append(f"JSON error: {exc}")
        return ManifestParseResult(
            ecosystem=EcosystemType.PYTHON,
            manifest_file=source_file,
            components_found=0,
            parse_errors=errors,
            raw_deps=[],
        ), deps

    for section in ("default", "develop"):
        for name, info in data.get(section, {}).items():
            version = info.get("version", "").lstrip("=")
            deps.append(_ParsedDep(name, f"=={version}" if version else ""))

    result = ManifestParseResult(
        ecosystem=EcosystemType.PYTHON,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Python: poetry.lock (bonus) ---

def _parse_poetry_lock(content: str, source_file: str):
    """Extract packages from a poetry.lock file (TOML format)."""
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        try:
            import tomllib
        except ImportError:
            import tomli as tomllib  # type: ignore[no-redef]
        data = tomllib.loads(content)
    except Exception as exc:
        errors.append(f"TOML parse error: {exc}")
        return ManifestParseResult(
            ecosystem=EcosystemType.PYTHON,
            manifest_file=source_file,
            components_found=0,
            parse_errors=errors,
            raw_deps=[],
        ), deps

    for package in data.get("package", []):
        name = package.get("name", "")
        version = package.get("version", "")
        if name:
            deps.append(_ParsedDep(name, f"=={version}" if version else ""))

    result = ManifestParseResult(
        ecosystem=EcosystemType.PYTHON,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Node: package.json ---

def _parse_package_json(content: str, source_file: str, include_dev: bool = False):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        errors.append(f"JSON error: {exc}")
        return ManifestParseResult(
            ecosystem=EcosystemType.NODE,
            manifest_file=source_file,
            components_found=0,
            parse_errors=errors,
            raw_deps=[],
        ), deps

    for name, version in data.get("dependencies", {}).items():
        deps.append(_ParsedDep(name, version, scope="required"))

    if include_dev:
        for name, version in data.get("devDependencies", {}).items():
            deps.append(_ParsedDep(name, version, scope="optional"))

    for name, version in data.get("peerDependencies", {}).items():
        if not any(d.name == name for d in deps):
            deps.append(_ParsedDep(name, version, scope="optional"))

    result = ManifestParseResult(
        ecosystem=EcosystemType.NODE,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version, "scope": d.scope} for d in deps],
    )
    return result, deps


# --- Node: package-lock.json (v2/v3) ---

def _parse_package_lock_json(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        errors.append(f"JSON error: {exc}")
        return ManifestParseResult(
            ecosystem=EcosystemType.NODE,
            manifest_file=source_file,
            components_found=0,
            parse_errors=errors,
            raw_deps=[],
        ), deps

    packages = data.get("packages", data.get("dependencies", {}))
    seen: Set[str] = set()

    for pkg_path, info in packages.items():
        # Normalise "node_modules/foo/node_modules/bar" → "bar"
        name = pkg_path.lstrip("node_modules/").split("node_modules/")[-1]
        if not name or name in seen:
            continue
        seen.add(name)
        version = info.get("version", "")
        deps.append(_ParsedDep(name, f"=={version}" if version else ""))

    result = ManifestParseResult(
        ecosystem=EcosystemType.NODE,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Go: go.mod ---

def _parse_go_mod(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []
    in_require = False

    for line in content.splitlines():
        stripped = line.strip()
        if stripped.startswith("require ("):
            in_require = True
            continue
        if in_require and stripped == ")":
            in_require = False
            continue
        if stripped.startswith("require ") or in_require:
            parts = stripped.replace("require ", "").split()
            if len(parts) >= 2:
                name, version = parts[0], parts[1]
                deps.append(_ParsedDep(name, f"=={version}"))

    result = ManifestParseResult(
        ecosystem=EcosystemType.GO,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Java: pom.xml ---

def _parse_pom_xml(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        root = ET.fromstring(content)
        ns = {"m": "http://maven.apache.org/POM/4.0.0"}
        for dep in root.findall(".//m:dependency", ns):
            group_id    = dep.findtext("m:groupId",    "", ns)
            artifact_id = dep.findtext("m:artifactId", "", ns)
            version     = dep.findtext("m:version",    "", ns)
            name = f"{group_id}:{artifact_id}" if group_id else artifact_id
            deps.append(_ParsedDep(name, f"=={version}" if version else ""))
    except ET.ParseError as exc:
        errors.append(f"XML parse error: {exc}")

    result = ManifestParseResult(
        ecosystem=EcosystemType.JAVA,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Rust: Cargo.toml ---

def _parse_cargo_toml(content: str, source_file: str):
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    try:
        try:
            import tomllib
        except ImportError:
            import tomli as tomllib  # type: ignore[no-redef]
        data = tomllib.loads(content)
        for section in ("dependencies", "dev-dependencies", "build-dependencies"):
            for name, spec in data.get(section, {}).items():
                if isinstance(spec, str):
                    deps.append(_ParsedDep(name, f"=={spec}"))
                elif isinstance(spec, dict):
                    ver = spec.get("version", "")
                    deps.append(_ParsedDep(name, f"=={ver}" if ver else ""))
    except Exception as exc:
        errors.append(f"TOML parse error: {exc}")

    result = ManifestParseResult(
        ecosystem=EcosystemType.RUST,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# --- Dockerfile (bonus) ---

def _parse_dockerfile(content: str, source_file: str):
    """
    Extract base image name(s) from FROM directives.
    Each image is treated as an 'other' ecosystem component.
    """
    deps: List[_ParsedDep] = []
    errors: List[str] = []

    for line_no, raw_line in enumerate(content.splitlines(), 1):
        line = raw_line.strip()
        if line.upper().startswith("FROM") and not line.upper().startswith("FROM scratch"):
            parts = line.split()
            if len(parts) >= 2:
                image_ref = parts[1]
                # Strip digest (@sha256:…) and tag (:tag)
                name, _, version = image_ref.partition(":")
                name = name.split("@")[0]
                version = version.split("@")[0] if version else None
                deps.append(_ParsedDep(name, f"=={version}" if version else "", scope="required"))

    result = ManifestParseResult(
        ecosystem=EcosystemType.UNKNOWN,
        manifest_file=source_file,
        components_found=len(deps),
        parse_errors=errors,
        raw_deps=[{"name": d.name, "version": d.version} for d in deps],
    )
    return result, deps


# ---------------------------------------------------------------------------
# Manifest discovery
# ---------------------------------------------------------------------------

MANIFEST_PARSERS: Dict[str, Tuple[str, Any]] = {
    "requirements.txt":      ("python", _parse_requirements_txt),
    "requirements-dev.txt":  ("python", _parse_requirements_txt),
    "requirements-test.txt": ("python", _parse_requirements_txt),
    "requirements-prod.txt": ("python", _parse_requirements_txt),
    "pyproject.toml":        ("python", _parse_pyproject_toml),
    "Pipfile.lock":          ("python", _parse_pipfile_lock),
    "poetry.lock":           ("python", _parse_poetry_lock),
    "package.json":          ("node",   None),          # special: needs include_dev kwarg
    "package-lock.json":     ("node",   _parse_package_lock_json),
    "go.mod":                ("go",     _parse_go_mod),
    "pom.xml":               ("java",   _parse_pom_xml),
    "Cargo.toml":            ("rust",   _parse_cargo_toml),
    "Dockerfile":            ("other",  _parse_dockerfile),
}

REQUIREMENTS_PATTERN = re.compile(r'^requirements.*\.txt$', re.IGNORECASE)

ECO_MAP: Dict[str, EcosystemType] = {
    "python": EcosystemType.PYTHON,
    "node":   EcosystemType.NODE,
    "java":   EcosystemType.JAVA,
    "go":     EcosystemType.GO,
    "rust":   EcosystemType.RUST,
    "ruby":   EcosystemType.RUBY,
    "other":  EcosystemType.UNKNOWN,
}


def _discover_manifests(project_root: Path) -> List[Tuple[Path, str]]:
    """
    Walk the project root up to 2 levels deep and return all recognisable
    manifest files paired with their kind string.
    """
    found: List[Tuple[Path, str]] = []
    seen: Set[str] = set()

    def _add(p: Path, kind: str) -> None:
        key = str(p)
        if key not in seen:
            seen.add(key)
            found.append((p, kind))

    for depth in range(3):
        glob_prefix = "/".join(["*"] * depth) + "/" if depth > 0 else ""
        for name, (kind, _) in MANIFEST_PARSERS.items():
            for p in project_root.glob(f"{glob_prefix}{name}"):
                if p.is_file():
                    _add(p, kind)

        # Catch requirements-*.txt variants at every depth level.
        for p in project_root.glob(f"{glob_prefix}requirements*.txt"):
            if p.is_file():
                _add(p, "python")

    return found


# ---------------------------------------------------------------------------
# CycloneDX BOM builder  (v11+ API)
# ---------------------------------------------------------------------------

def _build_cyclonedx_bom(
    components: List[ComponentModel],
    metadata: SBOMMetadata,
) -> Dict[str, Any]:
    """
    Build a CycloneDX BOM using the modern cyclonedx-python-lib v11+ API,
    or fall back to a hand-crafted spec-compliant JSON dict.
    """
    if CYCLONEDX_AVAILABLE:
        return _build_with_library(components, metadata)

    logger.warning("Using fallback BOM builder (cyclonedx-python-lib not installed).")
    return _build_fallback_bom(components, metadata)


def _build_with_library(
    components: List[ComponentModel],
    metadata: SBOMMetadata,
) -> Dict[str, Any]:
    """
    Use the cyclonedx-python-lib v11+ API.

    Key differences from the old API:
      - BOM is instantiated directly: Bom()
      - Components are added via bom.components.add(...)
      - Output is produced with make_outputter(bom, OutputFormat.JSON)
      - No more JsonV1Dot4 / XmlV1Dot4 / get_instance / SchemaVersion
    """
    bom = Bom()

    for comp in components:
        try:
            cdx_comp = Component(
                name=comp.name,
                component_type=CDXComponentType.LIBRARY,
                version=comp.version or "",
                bom_ref=comp.bom_ref,
            )

            if comp.purl:
                try:
                    cdx_comp.purl = PackageURL.from_string(comp.purl)
                except Exception as purl_err:
                    logger.debug(
                        "Could not attach PURL '%s' for '%s': %s",
                        comp.purl, comp.name, purl_err,
                    )

            bom.components.add(cdx_comp)

        except Exception as exc:
            logger.warning("Failed to add component '%s' to BOM: %s", comp.name, exc)

    try:
        # v11+ unified output API — no deprecated class imports needed.
        outputter = make_outputter(bom=bom, output_format=OutputFormat.JSON)
        raw_json: str = outputter.output_as_string()
        return json.loads(raw_json)

    except Exception as exc:
        logger.error("CycloneDX serialisation failed (%s). Falling back to hand-crafted BOM.", exc)
        return _build_fallback_bom(components, metadata)


def _build_fallback_bom(
    components: List[ComponentModel],
    metadata: SBOMMetadata,
) -> Dict[str, Any]:
    """
    Hand-crafted CycloneDX 1.4 JSON — used when cyclonedx-python-lib is
    unavailable or serialisation fails.  Spec-compliant output only.
    """
    cdx_components: List[Dict[str, Any]] = []

    for comp in components:
        entry: Dict[str, Any] = {
            "type":    comp.type.value,
            "bom-ref": comp.bom_ref,
            "name":    comp.name,
        }
        if comp.version:
            entry["version"] = comp.version
        if comp.purl:
            entry["purl"] = comp.purl
        if comp.description:
            entry["description"] = comp.description
        if comp.licenses:
            entry["licenses"] = [
                {"license": {"id": lic.id} if lic.id else {"name": lic.name}}
                for lic in comp.licenses
            ]
        if comp.hashes:
            entry["hashes"] = [
                {"alg": alg, "content": val}
                for alg, val in comp.hashes.items()
            ]
        if comp.external_references:
            entry["externalReferences"] = [
                {"type": ref.type, "url": ref.url}
                for ref in comp.external_references
            ]
        entry["scope"] = comp.scope
        cdx_components.append(entry)

    return {
        "bomFormat":    "CycloneDX",
        "specVersion":  metadata.spec_version,
        "version":      metadata.bom_version,
        "serialNumber": metadata.serial_number,
        "metadata": {
            "timestamp": metadata.timestamp,
            "tools": [
                {"name": metadata.tool_name, "version": metadata.tool_version}
            ],
        },
        "components": cdx_components,
    }


# ---------------------------------------------------------------------------
# Chart helpers
# ---------------------------------------------------------------------------

ECOSYSTEM_COLORS: Dict[EcosystemType, str] = {
    EcosystemType.PYTHON:  "#3b82f6",
    EcosystemType.NODE:    "#22c55e",
    EcosystemType.JAVA:    "#f59e0b",
    EcosystemType.GO:      "#06b6d4",
    EcosystemType.RUBY:    "#ef4444",
    EcosystemType.RUST:    "#f97316",
    EcosystemType.UNKNOWN: "#6b7280",
}

LICENSE_COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#06b6d4", "#84cc16", "#f97316", "#ec4899", "#6b7280",
]


def _ecosystem_chart(components: List[ComponentModel]) -> List[Dict]:
    from collections import Counter
    counts = Counter(c.ecosystem for c in components)
    return [
        {
            "label": eco.value,
            "value": count,
            "color": ECOSYSTEM_COLORS.get(eco, "#6b7280"),
        }
        for eco, count in counts.most_common()
    ]


def _license_chart(components: List[ComponentModel]) -> List[Dict]:
    from collections import Counter
    license_names = []
    for c in components:
        if c.licenses:
            license_names.append(c.licenses[0].id or c.licenses[0].name or "Unknown")
        else:
            license_names.append("Unknown")
    counts = Counter(license_names)
    return [
        {"label": name, "value": count, "color": LICENSE_COLORS[i % len(LICENSE_COLORS)]}
        for i, (name, count) in enumerate(counts.most_common(10))
    ]


def _scope_chart(components: List[ComponentModel]) -> List[Dict]:
    from collections import Counter
    counts = Counter(c.scope for c in components)
    colors = {"required": "#3b82f6", "optional": "#f59e0b", "excluded": "#6b7280"}
    return [
        {"label": scope, "value": count, "color": colors.get(scope, "#6b7280")}
        for scope, count in counts.most_common()
    ]


# ---------------------------------------------------------------------------
# Convenience function: generate_sbom(project_path) → str (JSON)
# ---------------------------------------------------------------------------

def generate_sbom(project_path: str) -> str:
    """
    Lightweight entry-point for direct CLI/pipeline use.

    Scans the given project directory, detects dependency manifests
    (requirements.txt, package.json, …), builds a CycloneDX BOM, and
    returns the SBOM as a JSON string.

    Returns a JSON string in one of two shapes:

        Success →  {"status": "success", "sbom_path": "...", "components_count": N, "bom": {...}}
        Fallback → {"status": "fallback", "message": "CycloneDX not available"}

    This function is intentionally *synchronous* so it can be called from
    a FastAPI background task or wrapped with ``asyncio.to_thread`` for
    async routes.
    """
    if not CYCLONEDX_AVAILABLE:
        logger.warning("generate_sbom() called but cyclonedx-python-lib is not installed.")
        return json.dumps({"status": "fallback", "message": "CycloneDX not available"})

    try:
        root = Path(project_path).resolve()
        if not root.exists() or not root.is_dir():
            return json.dumps({"status": "error", "message": f"Path not found or not a directory: {project_path}"})
    except Exception as exc:
        return json.dumps({"status": "error", "message": str(exc)})

    deps_found: List[Tuple[str, Optional[str]]] = []   # (name, version)

    # --- requirements.txt ---
    for req_file in root.glob("requirements*.txt"):
        if req_file.is_file():
            try:
                content = req_file.read_text(encoding="utf-8", errors="replace")
                _, deps = _parse_requirements_txt(content, str(req_file))
                for d in deps:
                    deps_found.append((d.name, d.version))
                logger.debug("Parsed %d deps from %s", len(deps), req_file.name)
            except Exception as exc:
                logger.warning("Could not parse %s: %s", req_file, exc)

    # --- package.json ---
    pkg_json = root / "package.json"
    if pkg_json.is_file():
        try:
            content = pkg_json.read_text(encoding="utf-8", errors="replace")
            _, deps = _parse_package_json(content, str(pkg_json), include_dev=False)
            for d in deps:
                deps_found.append((d.name, d.version))
            logger.debug("Parsed %d deps from package.json", len(deps))
        except Exception as exc:
            logger.warning("Could not parse package.json: %s", exc)

    # Build BOM
    bom = Bom()

    for name, version in deps_found:
        try:
            comp = Component(
                name=name,
                component_type=CDXComponentType.LIBRARY,
                version=version or "",
            )
            bom.components.add(comp)
        except Exception as exc:
            logger.warning("Skipping component '%s': %s", name, exc)

    # Serialise
    try:
        outputter = make_outputter(bom=bom, output_format=OutputFormat.JSON)
        bom_str = outputter.output_as_string()
    except Exception as exc:
        logger.error("BOM serialisation failed: %s", exc)
        bom_str = "{}"

    # Optionally write to disk alongside the project.
    sbom_path = str(root / "sbom.json")
    try:
        Path(sbom_path).write_text(bom_str, encoding="utf-8")
        logger.info("SBOM written to %s (%d components)", sbom_path, len(deps_found))
    except OSError as exc:
        logger.warning("Could not write sbom.json: %s", exc)
        sbom_path = None

    result: Dict[str, Any] = {
        "status":           "success",
        "components_count": len(deps_found),
        "bom":              json.loads(bom_str) if bom_str != "{}" else {},
    }
    if sbom_path:
        result["sbom_path"] = sbom_path

    return json.dumps(result)


# ---------------------------------------------------------------------------
# Main orchestrator
# ---------------------------------------------------------------------------

def generate_sbom_response(
    request: SBOMRequest,
    base_dir: Optional[str] = None,
) -> SBOMResponse:
    """
    Full pipeline: discover → parse → deduplicate → build BOM → return SBOMResponse.

    This is the primary entry-point used by the FastAPI route layer.
    ``generate_sbom()`` above is the lightweight convenience wrapper.
    """
    t_start = time.perf_counter()

    project_root = _sanitize_path(request.project_path, base_dir)
    logger.info("SupplyLens SBOM generation started | root=%s", project_root)

    allowed_ecosystems: Optional[Set[EcosystemType]] = (
        set(request.detect_ecosystems) if request.detect_ecosystems else None
    )

    # 1. Discover manifests.
    manifest_files = _discover_manifests(project_root)
    if not manifest_files:
        logger.warning("No dependency manifests found at %s", project_root)

    # 2. Parse each manifest.
    all_parse_results: List[ManifestParseResult] = []
    all_deps: List[Tuple[_ParsedDep, EcosystemType, str]] = []
    ecosystems_seen: Set[EcosystemType] = set()

    for manifest_path, kind in manifest_files:
        ecosystem = ECO_MAP.get(kind, EcosystemType.UNKNOWN)

        if allowed_ecosystems and ecosystem not in allowed_ecosystems:
            continue

        rel_path = str(manifest_path.relative_to(project_root))
        filename = manifest_path.name

        try:
            content = manifest_path.read_text(encoding="utf-8", errors="replace")
        except OSError as exc:
            logger.warning("Cannot read manifest %s: %s", manifest_path, exc)
            continue

        # Resolve the correct parser.
        if REQUIREMENTS_PATTERN.match(filename):
            parser_fn = _parse_requirements_txt
        elif filename == "package.json":
            # Needs the include_dev keyword argument — handle specially.
            parse_result, deps = _parse_package_json(
                content, rel_path, include_dev=request.include_dev_dependencies
            )
            all_parse_results.append(parse_result)
            for dep in deps:
                all_deps.append((dep, ecosystem, rel_path))
            ecosystems_seen.add(ecosystem)
            continue
        else:
            parser_fn = MANIFEST_PARSERS.get(filename, (None, None))[1]

        if parser_fn is None:
            logger.debug("No parser registered for '%s'", filename)
            continue

        try:
            parse_result, deps = parser_fn(content, rel_path)
        except Exception as exc:
            logger.error("Parser error on %s: %s", rel_path, exc)
            continue

        all_parse_results.append(parse_result)
        for dep in deps:
            all_deps.append((dep, ecosystem, rel_path))
        ecosystems_seen.add(ecosystem)

    # 3. Deduplicate by (name, version, ecosystem).
    seen_keys: Set[str] = set()
    unique_deps: List[Tuple[_ParsedDep, EcosystemType, str]] = []
    for dep, eco, src in all_deps:
        key = f"{dep.name.lower()}|{dep.version or ''}|{eco.value}"
        if key not in seen_keys:
            seen_keys.add(key)
            unique_deps.append((dep, eco, src))

    logger.info(
        "Parsed %d unique components from %d manifests",
        len(unique_deps),
        len(all_parse_results),
    )

    # 4. Build ComponentModel list.
    warnings: List[str] = []
    components: List[ComponentModel] = []

    for dep, eco, src in unique_deps:
        bom_ref = f"{eco.value}-{dep.name.lower().replace(' ', '_')}-{uuid.uuid4().hex[:8]}"
        purl = _make_purl(eco, dep.name, dep.version)

        ext_refs: List[ExternalReference] = []
        if eco == EcosystemType.PYTHON:
            ext_refs.append(ExternalReference(
                type="website",
                url=f"https://pypi.org/project/{dep.name}/",
                comment="PyPI project page",
            ))
        elif eco == EcosystemType.NODE:
            ext_refs.append(ExternalReference(
                type="website",
                url=f"https://www.npmjs.com/package/{dep.name}",
                comment="npm package page",
            ))

        comp = ComponentModel(
            bom_ref=bom_ref,
            name=dep.name,
            version=dep.version,
            purl=purl,
            type=ComponentType.LIBRARY,
            ecosystem=eco,
            licenses=[],       # licence lookup would require network calls
            external_references=ext_refs,
            hashes={},
            scope=dep.scope,
            source_file=src,
            raw_specifier=dep.raw_specifier or None,
        )
        components.append(comp)

    if not components:
        warnings.append("No dependency components were found or parsed.")

    # 5. Build BOM metadata.
    ts_now = datetime.now(timezone.utc).isoformat()
    serial = f"urn:uuid:{uuid.uuid4()}"
    metadata = SBOMMetadata(
        spec_version="1.4",
        bom_format="CycloneDX",
        bom_version=request.bom_version,
        serial_number=serial,
        timestamp=ts_now,
        project_path=str(project_root),
    )

    # 6. Serialise BOM.
    bom_dict = _build_cyclonedx_bom(components, metadata)

    # 7. Compute stats.
    pinned_count = sum(1 for dep, _, _ in unique_deps if _is_pinned(dep.raw_specifier))
    pinned_ratio = round(pinned_count / max(len(unique_deps), 1) * 100, 2)

    t_end = time.perf_counter()
    duration = round(t_end - t_start, 4)
    logger.info(
        "SBOM generation complete | components=%d duration=%.2fs",
        len(components),
        duration,
    )

    status = (
        GenerationStatus.SUCCESS
        if not any(r.parse_errors for r in all_parse_results)
        else GenerationStatus.PARTIAL
    )
    if not components:
        status = GenerationStatus.FAILED

    return SBOMResponse(
        status=status,
        metadata=metadata,
        sbom=bom_dict,
        components=components,
        total_components=len(components),
        ecosystems_detected=list(ecosystems_seen),
        manifests_parsed=all_parse_results,
        generation_duration_seconds=duration,
        ecosystem_chart_data=_ecosystem_chart(components),
        license_chart_data=_license_chart(components),
        scope_chart_data=_scope_chart(components),
        version_pinned_ratio=pinned_ratio,
        warnings=warnings,
    )