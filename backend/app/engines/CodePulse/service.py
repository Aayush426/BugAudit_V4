"""
CodePulse Engine — Service Layer
Wraps the core analyzer with caching, async support, background execution,
and timing metrics. This layer is what the router (and any other caller) uses.
"""

from __future__ import annotations

import asyncio
import functools
import logging
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from hashlib import md5
from typing import Any, Dict, Optional

from .analyzer import scan_project
from .schemas import HealthBreakdown, ScanRequest, ScanResponse

logger = logging.getLogger("bugaudit.codepulse.service")

# ---------------------------------------------------------------------------
# Simple in-process TTL cache
# ---------------------------------------------------------------------------

_cache: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 300   # 5 minutes


def _cache_key(request: ScanRequest) -> str:
    payload = (
        f"{request.project_path}|{request.max_file_size_mb}|"
        f"{request.include_extensions}|{request.exclude_dirs}|"
        f"{request.top_risky_limit}"
    )
    return md5(payload.encode(), usedforsecurity=False).hexdigest()


def _get_cached(key: str) -> Optional[ScanResponse]:
    entry = _cache.get(key)
    if entry and (time.time() - entry["ts"]) < CACHE_TTL_SECONDS:
        logger.debug("Cache hit for key=%s", key)
        return entry["data"]
    if entry:
        del _cache[key]
    return None


def _set_cached(key: str, response: ScanResponse) -> None:
    _cache[key] = {"ts": time.time(), "data": response}


def invalidate_cache(project_path: Optional[str] = None) -> None:
    """Flush the entire cache or entries for a specific project path."""
    if project_path is None:
        _cache.clear()
        logger.info("CodePulse cache fully cleared")
    else:
        keys_to_remove = [k for k, v in _cache.items()]
        for k in keys_to_remove:
            del _cache[k]
        logger.info("CodePulse cache cleared for path=%s", project_path)


# ---------------------------------------------------------------------------
# Thread-pool executor (safe for I/O-bound scanning)
# ---------------------------------------------------------------------------

_executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="codepulse")


# ---------------------------------------------------------------------------
# Synchronous service call
# ---------------------------------------------------------------------------

def run_scan(
    request: ScanRequest,
    use_cache: bool = True,
    base_dir: Optional[str] = None,
) -> ScanResponse:
    """
    Synchronous scan entry-point.
    Returns cached result if available, otherwise runs analyzer.
    """
    key = _cache_key(request)

    if use_cache:
        cached = _get_cached(key)
        if cached:
            return cached

    logger.info("Starting CodePulse scan | path=%s", request.project_path)
    t0 = time.perf_counter()

    result = scan_project(request, base_dir=base_dir)

    elapsed = round(time.perf_counter() - t0, 4)
    logger.info(
        "CodePulse scan complete | path=%s files=%d health=%.1f duration=%.2fs",
        request.project_path,
        result.summary.scanned_files,
        result.summary.overall_health_score,
        elapsed,
    )

    if use_cache:
        _set_cached(key, result)

    return result


# ---------------------------------------------------------------------------
# Async service call (offloads blocking I/O to thread pool)
# ---------------------------------------------------------------------------

async def run_scan_async(
    request: ScanRequest,
    use_cache: bool = True,
    base_dir: Optional[str] = None,
) -> ScanResponse:
    """
    Non-blocking async wrapper around run_scan.
    Runs the blocking scan in a thread so the event loop is never stalled.
    """
    loop = asyncio.get_event_loop()
    fn = functools.partial(run_scan, request, use_cache, base_dir)
    return await loop.run_in_executor(_executor, fn)


# ---------------------------------------------------------------------------
# Health breakdown (derived from ScanResponse)
# ---------------------------------------------------------------------------

def compute_health_breakdown(response: ScanResponse) -> HealthBreakdown:
    """
    Derive a detailed health breakdown with individual dimension scores
    from an already-computed ScanResponse.
    """
    summary = response.summary
    total = max(summary.scanned_files, 1)

    # Complexity score (0-100, higher = better)
    comp_score = max(0.0, 100.0 - summary.average_complexity * 2)

    # Duplication score
    dup_score = max(0.0, 100.0 - summary.duplication.estimated_duplication_pct)

    # Comment coverage (ideally 15-30% of lines are comments)
    comment_ratio = summary.total_comment_lines / max(summary.total_lines, 1)
    comment_score = min(comment_ratio / 0.20, 1.0) * 100   # 20% is ideal

    # TODO / FIXME debt
    debt_density = (summary.total_todos + summary.total_fixmes) / max(total, 1)
    todo_score = max(0.0, 100.0 - debt_density * 10)

    # File size balance (penalise huge files)
    high_risk_ratio = (
        summary.risk_distribution.get("HIGH", 0)
        + summary.risk_distribution.get("CRITICAL", 0)
    ) / total
    size_score = max(0.0, 100.0 - high_risk_ratio * 100)

    overall = round(
        comp_score * 0.30
        + dup_score * 0.25
        + comment_score * 0.15
        + todo_score * 0.15
        + size_score * 0.15,
        2,
    )

    grade = (
        "A" if overall >= 85
        else "B" if overall >= 70
        else "C" if overall >= 55
        else "D" if overall >= 40
        else "F"
    )

    return HealthBreakdown(
        complexity_score=round(comp_score, 2),
        duplication_score=round(dup_score, 2),
        comment_coverage_score=round(comment_score, 2),
        todo_debt_score=round(todo_score, 2),
        size_balance_score=round(size_score, 2),
        overall=overall,
        grade=grade,
    )