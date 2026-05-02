"""
CodePulse Engine — FastAPI Router
Exposes project health scanning via HTTP endpoints.
"""

from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, status
from fastapi.responses import JSONResponse

from .schemas import HealthBreakdown, ScanRequest, ScanResponse
from .service import (
    compute_health_breakdown,
    invalidate_cache,
    run_scan_async,
)

logger = logging.getLogger("bugaudit.codepulse.router")

router = APIRouter(prefix="/codepulse", tags=["CodePulse — Project Health"])

# ---------------------------------------------------------------------------
# POST /codepulse/scan
# ---------------------------------------------------------------------------

@router.post(
    "/scan",
    response_model=ScanResponse,
    summary="Scan a project directory for health metrics",
    response_description="Full CodePulse health report including file metrics and risk scores",
    status_code=status.HTTP_200_OK,
)
async def scan_project(
    request: ScanRequest,
    use_cache: bool = Query(default=True, description="Return cached result if available"),
    base_dir: Optional[str] = Query(
        default=None,
        description="Allowed base directory (security). Project path must be under this.",
    ),
) -> ScanResponse:
    """
    Scan the given project directory and return:
    - File-level metrics (lines, complexity, risk, TODOs…)
    - Project-level summary
    - Language distribution
    - Risk distribution
    - Chart-ready data arrays for frontend visualisation

    Large projects (1000+ files) are handled safely in a background thread.
    Results are cached for 5 minutes per unique (path + options) combination.
    """
    logger.info("POST /codepulse/scan | path=%s cache=%s", request.project_path, use_cache)
    try:
        result = await run_scan_async(request, use_cache=use_cache, base_dir=base_dir)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        logger.warning("Validation error: %s", exc)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except Exception as exc:
        logger.exception("Unexpected error during CodePulse scan")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Scan failed: {exc}",
        )
    return result


# ---------------------------------------------------------------------------
# POST /codepulse/health-breakdown
# ---------------------------------------------------------------------------

@router.post(
    "/health-breakdown",
    response_model=HealthBreakdown,
    summary="Compute detailed health dimension scores from a scan result",
    status_code=status.HTTP_200_OK,
)
async def health_breakdown(
    request: ScanRequest,
    base_dir: Optional[str] = Query(default=None),
) -> HealthBreakdown:
    """
    Run a scan and return a detailed per-dimension health breakdown:
    - Complexity score
    - Duplication score
    - Comment coverage
    - TODO / FIXME debt
    - File-size balance
    - Overall grade (A–F)
    """
    try:
        scan_result = await run_scan_async(request, use_cache=True, base_dir=base_dir)
        return compute_health_breakdown(scan_result)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except Exception as exc:
        logger.exception("Error computing health breakdown")
        raise HTTPException(status_code=500, detail=str(exc))


# ---------------------------------------------------------------------------
# DELETE /codepulse/cache
# ---------------------------------------------------------------------------

@router.delete(
    "/cache",
    summary="Invalidate the CodePulse results cache",
    status_code=status.HTTP_200_OK,
)
async def clear_cache(
    project_path: Optional[str] = Query(default=None, description="Clear only entries for this path"),
) -> JSONResponse:
    """Flush cached scan results (all or for a specific project path)."""
    invalidate_cache(project_path)
    return JSONResponse({"message": "Cache invalidated", "project_path": project_path})


# ---------------------------------------------------------------------------
# GET /codepulse/health (liveness)
# ---------------------------------------------------------------------------

@router.get(
    "/health",
    summary="Engine liveness check",
    status_code=status.HTTP_200_OK,
)
async def engine_health() -> JSONResponse:
    return JSONResponse({"engine": "codepulse", "status": "ok"})