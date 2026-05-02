"""
SupplyLens SBOM Engine — Service Layer
Async wrapper, caching, and export utilities around the core SBOM generator.
"""

from __future__ import annotations

import asyncio
import functools
import json
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from hashlib import md5
from pathlib import Path
from typing import Any, Dict, Optional

from .generator import generate_sbom_response
from .schemas import SBOMFormat, SBOMRequest, SBOMResponse

logger = logging.getLogger("bugaudit.sbom.service")

# ---------------------------------------------------------------------------
# Simple TTL cache
# ---------------------------------------------------------------------------

_cache: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 300


def _cache_key(request: SBOMRequest) -> str:
    payload = (
        f"{request.project_path}|{request.include_dev_dependencies}|"
        f"{request.output_format}|{request.detect_ecosystems}|{request.bom_version}"
    )
    return md5(payload.encode(), usedforsecurity=False).hexdigest()


def _get_cached(key: str) -> Optional[SBOMResponse]:
    entry = _cache.get(key)
    if entry and (time.time() - entry["ts"]) < CACHE_TTL_SECONDS:
        logger.debug("SBOM cache hit for key=%s", key)
        return entry["data"]
    if entry:
        del _cache[key]
    return None


def _set_cached(key: str, response: SBOMResponse) -> None:
    _cache[key] = {"ts": time.time(), "data": response}


def invalidate_cache(project_path: Optional[str] = None) -> None:
    if project_path is None:
        _cache.clear()
        logger.info("SBOM cache fully cleared")
    else:
        keys = list(_cache.keys())
        for k in keys:
            del _cache[k]
        logger.info("SBOM cache cleared for path=%s", project_path)


# ---------------------------------------------------------------------------
# Thread pool
# ---------------------------------------------------------------------------

_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="supplylens")


# ---------------------------------------------------------------------------
# Synchronous service call
# ---------------------------------------------------------------------------

def run_generation(
    request: SBOMRequest,
    use_cache: bool = True,
    base_dir: Optional[str] = None,
) -> SBOMResponse:
    key = _cache_key(request)
    if use_cache:
        cached = _get_cached(key)
        if cached:
            return cached

    logger.info("Starting SBOM generation | path=%s", request.project_path)
    t0 = time.perf_counter()
    result = generate_sbom_response(request, base_dir=base_dir)
    elapsed = round(time.perf_counter() - t0, 4)
    logger.info(
        "SBOM generation done | components=%d ecosystems=%s duration=%.2fs",
        result.total_components,
        [e.value for e in result.ecosystems_detected],
        elapsed,
    )
    if use_cache:
        _set_cached(key, result)
    return result


# ---------------------------------------------------------------------------
# Async service call
# ---------------------------------------------------------------------------

async def run_generation_async(
    request: SBOMRequest,
    use_cache: bool = True,
    base_dir: Optional[str] = None,
) -> SBOMResponse:
    loop = asyncio.get_event_loop()
    fn = functools.partial(run_generation, request, use_cache, base_dir)
    return await loop.run_in_executor(_executor, fn)


# ---------------------------------------------------------------------------
# Export helpers
# ---------------------------------------------------------------------------

def export_sbom_json(response: SBOMResponse) -> str:
    """Export the CycloneDX BOM as a formatted JSON string."""
    return json.dumps(response.sbom, indent=2)


def export_sbom_to_file(response: SBOMResponse, output_path: str) -> str:
    """
    Write the SBOM to a file on disk.
    Returns the resolved output path.
    """
    out = Path(output_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    if response.metadata.bom_format == "CycloneDX":
        data = json.dumps(response.sbom, indent=2)
        suffix = ".json"
    else:
        data = json.dumps(response.sbom, indent=2)   # fallback
        suffix = ".json"

    if not out.suffix:
        out = out.with_suffix(suffix)

    out.write_text(data, encoding="utf-8")
    logger.info("SBOM exported to %s", out)
    return str(out)


# ---------------------------------------------------------------------------
# Dependency stats helper (used by dashboard summaries)
# ---------------------------------------------------------------------------

def dependency_stats(response: SBOMResponse) -> Dict[str, Any]:
    """Return a concise stats dict for embedding in dashboard widgets."""
    pinned = sum(
        1 for c in response.components if c.raw_specifier and c.raw_specifier.startswith("==")
    )
    return {
        "total": response.total_components,
        "pinned": pinned,
        "unpinned": response.total_components - pinned,
        "ecosystems": [e.value for e in response.ecosystems_detected],
        "manifests": len(response.manifests_parsed),
        "with_license": sum(1 for c in response.components if c.licenses),
        "without_license": sum(1 for c in response.components if not c.licenses),
        "pinned_ratio_pct": response.version_pinned_ratio,
        "warnings": response.warnings,
    }
