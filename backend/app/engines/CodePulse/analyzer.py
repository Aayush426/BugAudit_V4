"""
CodePulse Engine — Core Analyzer
Production-grade static code analyzer for project health assessment.

Scans a project directory and returns file-level and project-level metrics
including complexity, risk scoring, duplication hints, and language stats.
"""

from __future__ import annotations

import ast
import hashlib
import logging
import os
import re
import time
from collections import Counter, defaultdict
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple

from .schemas import (
    DuplicationInfo,
    FileMetrics,
    LanguageStat,
    ProjectSummary,
    RiskLevel,
    ScanRequest,
    ScanResponse,
    ScanStatus,
)

logger = logging.getLogger("bugaudit.codepulse.analyzer")

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

DEFAULT_IGNORE_DIRS: Set[str] = {
    ".git", ".hg", ".svn",
    "node_modules", "__pycache__", ".venv", "venv", "env",
    ".tox", ".mypy_cache", ".pytest_cache", ".ruff_cache",
    "dist", "build", ".next", ".nuxt", "target",
    "vendor", "third_party", ".terraform",
    "coverage", ".coverage", "htmlcov",
}

BINARY_SIGNATURES: List[bytes] = [
    b"\x7fELF",   # ELF binaries
    b"MZ",        # Windows PE
    b"\x89PNG",   # PNG
    b"\xff\xd8",  # JPEG
    b"PK\x03\x04",  # ZIP / JAR
    b"%PDF",      # PDF
    b"GIF8",      # GIF
    b"\x1f\x8b",  # gzip
    b"BZh",       # bzip2
]

COMPLEXITY_KEYWORDS: Set[str] = {
    "if", "elif", "else", "for", "while", "try",
    "except", "finally", "with", "match", "case",
    "and", "or",  # boolean branches also add complexity
}

COMMENT_MARKERS: Dict[str, List[str]] = {
    ".py":   ["#"],
    ".js":   ["//", "/*"],
    ".ts":   ["//", "/*"],
    ".jsx":  ["//", "/*"],
    ".tsx":  ["//", "/*"],
    ".java": ["//", "/*"],
    ".go":   ["//", "/*"],
    ".rs":   ["//", "/*"],
    ".c":    ["//", "/*"],
    ".cpp":  ["//", "/*"],
    ".cs":   ["//", "/*"],
    ".rb":   ["#"],
    ".php":  ["//", "#", "/*"],
    ".swift":["//", "/*"],
    ".kt":   ["//", "/*"],
    ".sh":   ["#"],
    ".yml":  ["#"],
    ".yaml": ["#"],
    ".toml": ["#"],
}

RISK_COLORS = {
    RiskLevel.LOW:      "#22c55e",
    RiskLevel.MEDIUM:   "#f59e0b",
    RiskLevel.HIGH:     "#ef4444",
    RiskLevel.CRITICAL: "#7c3aed",
}

EXTENSION_COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#06b6d4", "#84cc16", "#f97316", "#ec4899", "#14b8a6",
]

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _is_binary(path: Path, peek_bytes: int = 512) -> bool:
    """Cheap binary-file detection via magic bytes + null-byte heuristic."""
    try:
        with open(path, "rb") as fh:
            chunk = fh.read(peek_bytes)
        for sig in BINARY_SIGNATURES:
            if chunk.startswith(sig):
                return True
        # Null bytes strongly indicate binary
        return b"\x00" in chunk
    except OSError:
        return True


def _sanitize_path(project_path: str, base_dir: Optional[str] = None) -> Path:
    """
    Resolve and validate project_path.
    Prevents directory traversal by ensuring the resolved path is under base_dir
    (or simply that it exists and is a directory).
    """
    resolved = Path(project_path).resolve()
    if base_dir:
        base = Path(base_dir).resolve()
        try:
            resolved.relative_to(base)
        except ValueError:
            raise ValueError(
                f"Directory traversal detected: '{project_path}' is outside allowed base '{base_dir}'"
            )
    if not resolved.exists():
        raise FileNotFoundError(f"Project path does not exist: {resolved}")
    if not resolved.is_dir():
        raise NotADirectoryError(f"Project path is not a directory: {resolved}")
    return resolved


def _compute_risk(
    total_lines: int,
    complexity: int,
    size_bytes: int,
    function_count: int,
) -> Tuple[RiskLevel, float]:
    """
    Compute a normalised risk score [0-100] and bucket it into a RiskLevel.

    Weighted formula:
        40% lines of code  (capped at 1000)
        35% complexity     (capped at 50)
        15% size           (capped at 500 KB)
        10% function count (capped at 50)
    """
    line_score   = min(total_lines / 1000, 1.0) * 40
    comp_score   = min(complexity / 50, 1.0) * 35
    size_score   = min(size_bytes / (500 * 1024), 1.0) * 15
    fn_score     = min(function_count / 50, 1.0) * 10
    raw_score    = line_score + comp_score + size_score + fn_score

    if raw_score >= 75 or total_lines > 800 or complexity > 50:
        level = RiskLevel.CRITICAL
    elif raw_score >= 50 or total_lines > 400 or complexity > 30:
        level = RiskLevel.HIGH
    elif raw_score >= 25 or total_lines > 200 or complexity > 15:
        level = RiskLevel.MEDIUM
    else:
        level = RiskLevel.LOW

    return level, round(raw_score, 2)


def _count_complexity(lines: List[str], ext: str) -> int:
    """Count control-flow keywords that increase cyclomatic complexity."""
    score = 0
    # For Python files use AST for accuracy
    if ext == ".py":
        return score  # will be handled by AST branch
    keyword_pattern = re.compile(
        r'\b(' + '|'.join(re.escape(k) for k in COMPLEXITY_KEYWORDS) + r')\b'
    )
    for line in lines:
        stripped = line.strip()
        if stripped.startswith(("#", "//", "*", "/*", "*/")):
            continue
        score += len(keyword_pattern.findall(stripped))
    return score


def _count_python_complexity(tree: ast.AST) -> int:
    """AST-based complexity count for Python files."""
    complexity_nodes = (
        ast.If, ast.For, ast.While, ast.Try,
        ast.ExceptHandler, ast.With, ast.AsyncWith,
        ast.AsyncFor, ast.BoolOp,
    )
    # Match statement (Python 3.10+)
    try:
        complexity_nodes = complexity_nodes + (ast.Match, ast.MatchCase)  # type: ignore[attr-defined]
    except AttributeError:
        pass
    return sum(1 for node in ast.walk(tree) if isinstance(node, complexity_nodes))


def _extract_python_metrics(
    source: str, lines: List[str]
) -> Tuple[int, int, int, int, int]:
    """
    Returns (function_count, class_count, import_count, complexity_score, comment_lines).
    Falls back to regex if AST parse fails.
    """
    try:
        tree = ast.parse(source)
        func_count  = sum(1 for n in ast.walk(tree)
                          if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)))
        class_count = sum(1 for n in ast.walk(tree) if isinstance(n, ast.ClassDef))
        import_count = sum(1 for n in ast.walk(tree)
                           if isinstance(n, (ast.Import, ast.ImportFrom)))
        complexity  = _count_python_complexity(tree)
        comment_lines = sum(1 for l in lines if l.strip().startswith("#"))
        return func_count, class_count, import_count, complexity, comment_lines
    except SyntaxError:
        return _extract_regex_metrics(lines, ".py")


def _extract_regex_metrics(
    lines: List[str], ext: str
) -> Tuple[int, int, int, int, int]:
    """Generic regex-based metric extraction for non-Python files."""
    func_pattern = re.compile(
        r'\b(function|def|func|fn|sub|method|void|int|string|bool|float)\s+\w+\s*\('
    )
    class_pattern = re.compile(r'\b(class|interface|struct|enum|trait)\s+\w+')
    import_pattern = re.compile(
        r'^\s*(import|require|from|include|using|#include|use)\b'
    )
    comment_markers = COMMENT_MARKERS.get(ext, ["//", "#"])

    func_count = 0
    class_count = 0
    import_count = 0
    comment_count = 0

    for line in lines:
        stripped = line.strip()
        if any(stripped.startswith(m) for m in comment_markers):
            comment_count += 1
            continue
        if func_pattern.search(stripped):
            func_count += 1
        if class_pattern.search(stripped):
            class_count += 1
        if import_pattern.match(stripped):
            import_count += 1

    complexity = _count_complexity(lines, ext)
    return func_count, class_count, import_count, complexity, comment_count


# ---------------------------------------------------------------------------
# Single file analyzer
# ---------------------------------------------------------------------------

def analyze_file(
    file_path: Path,
    project_root: Path,
    max_size_bytes: int,
) -> FileMetrics:
    """
    Analyze a single file and return its FileMetrics.
    Never raises — errors are captured in metrics.error.
    """
    rel_path = str(file_path.relative_to(project_root))
    ext = file_path.suffix.lower()

    # Basic stat
    try:
        stat = file_path.stat()
        size_bytes = stat.st_size
    except OSError as exc:
        logger.warning("Cannot stat file %s: %s", rel_path, exc)
        return _error_metrics(rel_path, ext, 0, str(exc))

    if size_bytes > max_size_bytes:
        return _error_metrics(rel_path, ext, size_bytes, "File too large — skipped")

    if _is_binary(file_path):
        return _error_metrics(rel_path, ext, size_bytes, "Binary file — skipped")

    # Read
    try:
        with open(file_path, "r", encoding="utf-8", errors="replace") as fh:
            source = fh.read()
    except OSError as exc:
        return _error_metrics(rel_path, ext, size_bytes, str(exc))

    lines = source.splitlines()
    total_lines = len(lines)
    blank_lines = sum(1 for l in lines if not l.strip())

    # TODO / FIXME detection
    todo_pattern = re.compile(r'\bTODO\b', re.IGNORECASE)
    fixme_pattern = re.compile(r'\bFIXME\b', re.IGNORECASE)
    todo_count  = sum(len(todo_pattern.findall(l)) for l in lines)
    fixme_count = sum(len(fixme_pattern.findall(l)) for l in lines)

    # Line length stats
    line_lengths = [len(l) for l in lines] if lines else [0]
    max_line_length = max(line_lengths)
    avg_line_length = round(sum(line_lengths) / max(len(line_lengths), 1), 1)

    # Language-specific extraction
    if ext == ".py":
        func_count, class_count, import_count, complexity, comment_lines = (
            _extract_python_metrics(source, lines)
        )
    else:
        func_count, class_count, import_count, complexity, comment_lines = (
            _extract_regex_metrics(lines, ext)
        )

    code_lines = total_lines - blank_lines - comment_lines

    risk_level, risk_score = _compute_risk(
        total_lines, complexity, size_bytes, func_count
    )

    return FileMetrics(
        path=rel_path,
        extension=ext or "(no ext)",
        size_bytes=size_bytes,
        total_lines=total_lines,
        code_lines=max(code_lines, 0),
        blank_lines=blank_lines,
        comment_lines=comment_lines,
        function_count=func_count,
        class_count=class_count,
        import_count=import_count,
        complexity_score=complexity,
        max_line_length=max_line_length,
        avg_line_length=avg_line_length,
        risk_level=risk_level,
        risk_score=risk_score,
        has_todos=todo_count > 0,
        todo_count=todo_count,
        has_fixmes=fixme_count > 0,
        fixme_count=fixme_count,
        error=None,
    )


def _error_metrics(rel_path: str, ext: str, size_bytes: int, error: str) -> FileMetrics:
    return FileMetrics(
        path=rel_path,
        extension=ext or "(no ext)",
        size_bytes=size_bytes,
        total_lines=0,
        code_lines=0,
        blank_lines=0,
        comment_lines=0,
        function_count=0,
        class_count=0,
        import_count=0,
        complexity_score=0,
        max_line_length=0,
        avg_line_length=0.0,
        risk_level=RiskLevel.LOW,
        risk_score=0.0,
        has_todos=False,
        todo_count=0,
        has_fixmes=False,
        fixme_count=0,
        error=error,
    )


# ---------------------------------------------------------------------------
# Duplication detection (line-hash based)
# ---------------------------------------------------------------------------

def _estimate_duplication(files: List[FileMetrics], project_root: Path) -> DuplicationInfo:
    """
    Lightweight duplication estimate using rolling 5-line block hashes.
    Ignores blank lines and comments.
    """
    BLOCK_SIZE = 5
    all_hashes: Counter = Counter()

    for fm in files:
        if fm.error:
            continue
        fp = project_root / fm.path
        try:
            with open(fp, "r", encoding="utf-8", errors="replace") as fh:
                meaningful = [
                    l.strip() for l in fh
                    if l.strip() and not l.strip().startswith(("#", "//", "/*", "*"))
                ]
        except OSError:
            continue
        for i in range(len(meaningful) - BLOCK_SIZE + 1):
            block = "\n".join(meaningful[i : i + BLOCK_SIZE])
            h = hashlib.md5(block.encode(), usedforsecurity=False).hexdigest()
            all_hashes[h] += 1

    duplicate_blocks = sum(1 for c in all_hashes.values() if c > 1)
    total_blocks = len(all_hashes)
    dup_pct = round((duplicate_blocks / max(total_blocks, 1)) * 100, 2)

    return DuplicationInfo(
        duplicate_line_blocks=duplicate_blocks,
        estimated_duplication_pct=dup_pct,
    )


# ---------------------------------------------------------------------------
# Health score
# ---------------------------------------------------------------------------

def _compute_health_score(
    files: List[FileMetrics],
    duplication: DuplicationInfo,
) -> float:
    """Return a 0-100 health score (100 = perfect)."""
    if not files:
        return 100.0

    valid = [f for f in files if not f.error]
    if not valid:
        return 50.0

    avg_risk       = sum(f.risk_score for f in valid) / len(valid)
    complexity_pen = min(avg_risk / 100, 1.0) * 30
    dup_pen        = min(duplication.estimated_duplication_pct / 100, 1.0) * 20
    high_risk_pct  = sum(1 for f in valid if f.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)) / len(valid)
    high_risk_pen  = high_risk_pct * 30
    todo_pen       = min(
        sum(f.todo_count + getattr(f, "fixme_count", 0) for f in valid) / max(len(valid) * 5, 1),
        1.0,
    ) * 10
    error_pen      = (sum(1 for f in files if f.error) / max(len(files), 1)) * 10

    health = 100.0 - complexity_pen - dup_pen - high_risk_pen - todo_pen - error_pen
    return round(max(health, 0.0), 2)


# ---------------------------------------------------------------------------
# Chart helpers
# ---------------------------------------------------------------------------

def _build_extension_chart(lang_stats: List[LanguageStat]) -> List[Dict]:
    return [
        {
            "label": stat.extension,
            "value": stat.file_count,
            "lines": stat.total_lines,
            "percentage": stat.percentage,
            "color": EXTENSION_COLORS[i % len(EXTENSION_COLORS)],
        }
        for i, stat in enumerate(lang_stats)
    ]


def _build_risk_chart(risk_dist: Dict[str, int]) -> List[Dict]:
    order = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL]
    return [
        {
            "label": level.value,
            "value": risk_dist.get(level.value, 0),
            "color": RISK_COLORS[level],
        }
        for level in order
    ]


def _build_size_distribution(files: List[FileMetrics]) -> List[Dict]:
    buckets = {
        "0–1 KB":   0, "1–10 KB":  0, "10–50 KB": 0,
        "50–200 KB": 0, "200 KB+": 0,
    }
    for f in files:
        b = f.size_bytes
        if b < 1_024:
            buckets["0–1 KB"] += 1
        elif b < 10_240:
            buckets["1–10 KB"] += 1
        elif b < 51_200:
            buckets["10–50 KB"] += 1
        elif b < 204_800:
            buckets["50–200 KB"] += 1
        else:
            buckets["200 KB+"] += 1
    return [{"range": k, "count": v} for k, v in buckets.items()]


def _build_complexity_distribution(files: List[FileMetrics]) -> List[Dict]:
    buckets = {"0–5": 0, "6–15": 0, "16–30": 0, "31–50": 0, "50+": 0}
    for f in files:
        c = f.complexity_score
        if c <= 5:
            buckets["0–5"] += 1
        elif c <= 15:
            buckets["6–15"] += 1
        elif c <= 30:
            buckets["16–30"] += 1
        elif c <= 50:
            buckets["31–50"] += 1
        else:
            buckets["50+"] += 1
    return [{"range": k, "count": v} for k, v in buckets.items()]


# ---------------------------------------------------------------------------
# Main scanner
# ---------------------------------------------------------------------------

def scan_project(request: ScanRequest, base_dir: Optional[str] = None) -> ScanResponse:
    """
    Walk the project directory, analyze every text file, and return
    a fully structured ScanResponse.
    """
    t_start = time.perf_counter()

    # Validate path
    try:
        project_root = _sanitize_path(request.project_path, base_dir)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        raise exc

    max_bytes = int(request.max_file_size_mb * 1024 * 1024)
    ignore_dirs = DEFAULT_IGNORE_DIRS | set(request.exclude_dirs or [])
    allowed_exts = set(request.include_extensions) if request.include_extensions else None

    logger.info("CodePulse scan started | root=%s", project_root)

    all_metrics: List[FileMetrics] = []
    skipped = 0
    error_count = 0
    total_walked = 0

    for dirpath, dirnames, filenames in os.walk(project_root, topdown=True):
        # Prune ignored directories in-place
        dirnames[:] = [
            d for d in dirnames
            if d not in ignore_dirs and not d.startswith(".")
        ]

        for filename in filenames:
            total_walked += 1
            ext = Path(filename).suffix.lower()

            # Extension allowlist
            if allowed_exts and ext not in allowed_exts:
                skipped += 1
                continue

            file_path = Path(dirpath) / filename
            logger.debug("Analyzing: %s", file_path)
            metrics = analyze_file(file_path, project_root, max_bytes)

            if metrics.error:
                if "too large" in metrics.error or "Binary" in metrics.error:
                    skipped += 1
                else:
                    error_count += 1
                    logger.warning("Error on %s: %s", metrics.path, metrics.error)

            all_metrics.append(metrics)

    t_end = time.perf_counter()
    scan_duration = round(t_end - t_start, 4)

    logger.info(
        "CodePulse scan finished | files=%d skipped=%d errors=%d duration=%.2fs",
        len(all_metrics), skipped, error_count, scan_duration,
    )

    # ---------- Aggregate stats ----------
    valid = [f for f in all_metrics if not f.error]
    scanned = len(valid)

    # Language distribution
    ext_lines: Dict[str, int] = defaultdict(int)
    ext_counts: Dict[str, int] = defaultdict(int)
    for f in valid:
        ext_lines[f.extension] += f.total_lines
        ext_counts[f.extension] += 1

    lang_stats: List[LanguageStat] = sorted(
        [
            LanguageStat(
                extension=ext,
                file_count=ext_counts[ext],
                total_lines=ext_lines[ext],
                percentage=round(ext_counts[ext] / max(scanned, 1) * 100, 2),
            )
            for ext in ext_counts
        ],
        key=lambda x: x.file_count,
        reverse=True,
    )

    risk_dist: Dict[str, int] = Counter(f.risk_level.value for f in valid)  # type: ignore[assignment]
    total_lines    = sum(f.total_lines for f in valid)
    total_code     = sum(f.code_lines for f in valid)
    total_blank    = sum(f.blank_lines for f in valid)
    total_comment  = sum(f.comment_lines for f in valid)
    total_fns      = sum(f.function_count for f in valid)
    total_classes  = sum(f.class_count for f in valid)
    total_imports  = sum(f.import_count for f in valid)
    total_todos    = sum(f.todo_count for f in valid)
    total_fixmes   = sum(getattr(f, "fixme_count", 0) for f in valid)
    avg_complexity = round(sum(f.complexity_score for f in valid) / max(scanned, 1), 2)
    avg_size       = round(sum(f.size_bytes for f in valid) / max(scanned, 1), 2)

    largest_file     = max(valid, key=lambda f: f.size_bytes) if valid else None
    most_complex     = max(valid, key=lambda f: f.complexity_score) if valid else None

    high_count = risk_dist.get(RiskLevel.HIGH.value, 0) + risk_dist.get(RiskLevel.CRITICAL.value, 0)
    if high_count / max(scanned, 1) > 0.3:
        overall_risk = RiskLevel.CRITICAL
    elif high_count / max(scanned, 1) > 0.1:
        overall_risk = RiskLevel.HIGH
    elif risk_dist.get(RiskLevel.MEDIUM.value, 0) / max(scanned, 1) > 0.3:
        overall_risk = RiskLevel.MEDIUM
    else:
        overall_risk = RiskLevel.LOW

    duplication = _estimate_duplication(valid, project_root)
    health_score = _compute_health_score(all_metrics, duplication)

    summary = ProjectSummary(
        total_files=total_walked,
        scanned_files=scanned,
        skipped_files=skipped,
        error_files=error_count,
        total_lines=total_lines,
        total_code_lines=total_code,
        total_blank_lines=total_blank,
        total_comment_lines=total_comment,
        total_functions=total_fns,
        total_classes=total_classes,
        total_imports=total_imports,
        total_todos=total_todos,
        total_fixmes=total_fixmes,
        largest_file=largest_file,
        most_complex_file=most_complex,
        average_complexity=avg_complexity,
        average_file_size_bytes=avg_size,
        language_distribution=lang_stats,
        risk_distribution=dict(risk_dist),
        overall_risk_level=overall_risk,
        overall_health_score=health_score,
        scan_duration_seconds=scan_duration,
        duplication=duplication,
    )

    # Sort all files by risk score descending for frontend table
    all_metrics.sort(key=lambda f: f.risk_score, reverse=True)
    risk_files = [f for f in all_metrics if f.risk_level in (RiskLevel.HIGH, RiskLevel.CRITICAL)]
    risk_files = risk_files[: request.top_risky_limit]

    status = (
        ScanStatus.SUCCESS if error_count == 0
        else ScanStatus.PARTIAL
    )

    return ScanResponse(
        status=status,
        project_path=str(project_root),
        summary=summary,
        files=all_metrics,
        risk_files=risk_files,
        extension_chart_data=_build_extension_chart(lang_stats),
        risk_chart_data=_build_risk_chart(dict(risk_dist)),
        size_distribution=_build_size_distribution(valid),
        complexity_distribution=_build_complexity_distribution(valid),
    )
