"""
SupplyLens SBOM Engine — Pydantic Schemas
Defines request/response models for the CycloneDX SBOM generator.
"""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, validator


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class EcosystemType(str, Enum):
    PYTHON = "python"
    NODE   = "node"
    JAVA   = "java"       # future
    GO     = "go"         # future
    RUBY   = "ruby"       # future
    RUST   = "rust"       # future
    UNKNOWN = "unknown"


class ComponentType(str, Enum):
    LIBRARY   = "library"
    FRAMEWORK = "framework"
    APPLICATION = "application"
    CONTAINER = "container"
    DEVICE    = "device"


class SBOMFormat(str, Enum):
    JSON = "json"
    XML  = "xml"


class GenerationStatus(str, Enum):
    SUCCESS = "SUCCESS"
    PARTIAL = "PARTIAL"
    FAILED  = "FAILED"


# ---------------------------------------------------------------------------
# Request
# ---------------------------------------------------------------------------

class SBOMRequest(BaseModel):
    project_path: str = Field(..., description="Absolute path to the project root")
    include_dev_dependencies: bool = Field(
        default=False,
        description="Include dev/test dependencies (package.json devDependencies)",
    )
    output_format: SBOMFormat = Field(
        default=SBOMFormat.JSON,
        description="SBOM output format",
    )
    detect_ecosystems: Optional[List[EcosystemType]] = Field(
        default=None,
        description="Limit detection to specific ecosystems. None = auto-detect all.",
    )
    bom_version: int = Field(default=1, ge=1, description="BOM version number")
    include_license_info: bool = Field(
        default=True, description="Attempt to include license metadata"
    )

    @validator("project_path")
    def strip_path(cls, v: str) -> str:
        return v.strip()


# ---------------------------------------------------------------------------
# Component (dependency) model
# ---------------------------------------------------------------------------

class LicenseInfo(BaseModel):
    id: Optional[str] = None      # SPDX identifier e.g. MIT
    name: Optional[str] = None
    url: Optional[str] = None


class ExternalReference(BaseModel):
    type: str          # website / vcs / issue-tracker / documentation
    url: str
    comment: Optional[str] = None


class ComponentModel(BaseModel):
    """Represents a single dependency component in the SBOM."""
    bom_ref: str = Field(..., description="Unique identifier within the BOM")
    name: str
    version: Optional[str] = None
    purl: Optional[str] = Field(None, description="Package URL (purl) identifier")
    type: ComponentType = ComponentType.LIBRARY
    ecosystem: EcosystemType
    description: Optional[str] = None
    licenses: List[LicenseInfo] = Field(default_factory=list)
    external_references: List[ExternalReference] = Field(default_factory=list)
    hashes: Dict[str, str] = Field(
        default_factory=dict, description="e.g. {'MD5': '...', 'SHA-256': '...'}"
    )
    scope: str = "required"        # required / optional / excluded
    source_file: str = Field(..., description="Which manifest file this came from")
    raw_specifier: Optional[str] = Field(
        None, description="Original version specifier e.g. '>=1.2,<2.0'"
    )


# ---------------------------------------------------------------------------
# Manifest parse result
# ---------------------------------------------------------------------------

class ManifestParseResult(BaseModel):
    ecosystem: EcosystemType
    manifest_file: str
    components_found: int
    parse_errors: List[str] = Field(default_factory=list)
    raw_deps: List[Dict[str, Any]] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# SBOM metadata
# ---------------------------------------------------------------------------

class SBOMMetadata(BaseModel):
    spec_version: str = "1.4"
    bom_format: str = "CycloneDX"
    bom_version: int = 1
    serial_number: str
    timestamp: str
    tool_name: str = "BugAudit SupplyLens"
    tool_version: str = "1.0.0"
    project_path: str


# ---------------------------------------------------------------------------
# Full response
# ---------------------------------------------------------------------------

class SBOMResponse(BaseModel):
    status: GenerationStatus
    metadata: SBOMMetadata
    sbom: Dict[str, Any] = Field(
        ..., description="Full CycloneDX BOM as a JSON-serialisable dict"
    )
    components: List[ComponentModel]
    total_components: int
    ecosystems_detected: List[EcosystemType]
    manifests_parsed: List[ManifestParseResult]
    generation_duration_seconds: float
    # Frontend-friendly slices
    ecosystem_chart_data: List[Dict]
    license_chart_data: List[Dict]
    scope_chart_data: List[Dict]
    version_pinned_ratio: float = Field(
        ..., description="% of deps that have an exact pinned version"
    )
    warnings: List[str] = Field(default_factory=list)