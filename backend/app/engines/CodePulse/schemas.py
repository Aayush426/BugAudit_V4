"""
CodePulse Engine — Pydantic Schemas
Defines request/response models for the CodePulse project health analyzer.
"""

from __future__ import annotations

from enum import Enum
from typing import Dict, List, Optional

from pydantic import BaseModel, Field, validator


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ScanStatus(str, Enum):
    SUCCESS = "SUCCESS"
    PARTIAL = "PARTIAL"   # some files had errors
    FAILED = "FAILED"


# ---------------------------------------------------------------------------
# Request
# ---------------------------------------------------------------------------

class ScanRequest(BaseModel):
    project_path: str = Field(..., description="Absolute path to the project root")
    max_file_size_mb: float = Field(
        default=10.0,
        gt=0,
        le=500,
        description="Skip files larger than this (MB)",
    )
    include_extensions: Optional[List[str]] = Field(
        default=None,
        description="Allowlist of extensions to scan (e.g. ['.py', '.js']). None = all text files.",
    )
    exclude_dirs: Optional[List[str]] = Field(
        default=None,
        description="Additional directory names to skip on top of defaults.",
    )
    top_risky_limit: int = Field(
        default=10, ge=1, le=100, description="How many risky files to return"
    )

    @validator("project_path")
    def strip_path(cls, v: str) -> str:
        return v.strip()


# ---------------------------------------------------------------------------
# File-level result
# ---------------------------------------------------------------------------

class FunctionInfo(BaseModel):
    name: str
    line_number: int


class FileMetrics(BaseModel):
    path: str = Field(..., description="Relative path from project root")
    extension: str
    size_bytes: int
    total_lines: int
    code_lines: int
    blank_lines: int
    comment_lines: int
    function_count: int
    class_count: int
    import_count: int
    complexity_score: int = Field(
        ...,
        description="Count of control-flow keywords: if/for/while/try/except/elif/else/with/match",
    )
    max_line_length: int
    avg_line_length: float
    risk_level: RiskLevel
    risk_score: float = Field(..., ge=0.0, le=100.0)
    has_todos: bool
    todo_count: int
    has_fixmes: bool
    fixme_count: int = 0
    error: Optional[str] = None   # populated if file had a parse error


# ---------------------------------------------------------------------------
# Language distribution
# ---------------------------------------------------------------------------

class LanguageStat(BaseModel):
    extension: str
    file_count: int
    total_lines: int
    percentage: float


# ---------------------------------------------------------------------------
# Project-level summary
# ---------------------------------------------------------------------------

class DuplicationInfo(BaseModel):
    duplicate_line_blocks: int
    estimated_duplication_pct: float


class ProjectSummary(BaseModel):
    total_files: int
    scanned_files: int
    skipped_files: int
    error_files: int
    total_lines: int
    total_code_lines: int
    total_blank_lines: int
    total_comment_lines: int
    total_functions: int
    total_classes: int
    total_imports: int
    total_todos: int
    total_fixmes: int
    largest_file: Optional[FileMetrics]
    most_complex_file: Optional[FileMetrics]
    average_complexity: float
    average_file_size_bytes: float
    language_distribution: List[LanguageStat]
    risk_distribution: Dict[str, int]   # {"HIGH": 3, "MEDIUM": 12, ...}
    overall_risk_level: RiskLevel
    overall_health_score: float = Field(
        ..., ge=0.0, le=100.0, description="100 = perfectly healthy"
    )
    scan_duration_seconds: float
    duplication: DuplicationInfo


# ---------------------------------------------------------------------------
# Scan response
# ---------------------------------------------------------------------------

class ScanResponse(BaseModel):
    status: ScanStatus
    project_path: str
    summary: ProjectSummary
    files: List[FileMetrics]
    risk_files: List[FileMetrics] = Field(
        ..., description="Top N highest-risk files"
    )
    # Convenience slices for frontend charts
    extension_chart_data: List[Dict]   # [{label, value, color}]
    risk_chart_data: List[Dict]        # [{label, value, color}]
    size_distribution: List[Dict]      # [{range, count}]
    complexity_distribution: List[Dict]  # [{range, count}]


# ---------------------------------------------------------------------------
# Health score breakdown (optional detailed endpoint)
# ---------------------------------------------------------------------------

class HealthBreakdown(BaseModel):
    complexity_score: float
    duplication_score: float
    comment_coverage_score: float
    todo_debt_score: float
    size_balance_score: float
    overall: float
    grade: str   # A / B / C / D / F
