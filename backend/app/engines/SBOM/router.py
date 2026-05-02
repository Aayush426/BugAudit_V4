"""
SupplyLens SBOM Engine — FastAPI Router
Exposes SBOM generation via HTTP endpoints.
"""

from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from fastapi.responses import JSONResponse, PlainTextResponse

from .schemas import SBOMRequest, SBOMResponse
from .service import (
    dependency_stats,
    export_sbom_json,
    export_sbom_to_file,
    invalidate_cache,
    run_generation_async,
)

logger = logging.getLogger("bugaudit.sbom.router")

router = APIRouter(prefix="/sbom", tags=["SupplyLens — SBOM Generator"])

# ---------------------------------------------------------------------------
# POST /sbom/generate
# ---------------------------------------------------------------------------

@router.post(
    "/generate",
    response_model=SBOMResponse,
    summary="Generate a CycloneDX SBOM for a project",
    response_description="Full CycloneDX SBOM with component list and chart data",
    status_code=status.HTTP_200_OK,
)
async def generate_sbom_endpoint(
    request: SBOMRequest,
    use_cache: bool = Query(default=True),
    base_dir: Optional[str] = Query(default=None),
) -> SBOMResponse:
    """
    Auto-detects dependency manifests (requirements.txt, package.json,
    pyproject.toml, Pipfile.lock, go.mod, pom.xml, Cargo.toml…) and
    generates a CycloneDX 1.4-compliant SBOM.

    Returns:
    - Full CycloneDX BOM JSON
    - Structured component list with PURL, version, ecosystem, scope
    - Chart-ready data arrays for frontend visualisation
    - Dependency pinning ratio
    - Manifest parse results with any errors
    """
    logger.info("POST /sbom/generate | path=%s", request.project_path)
    try:
        result = await run_generation_async(request, use_cache=use_cache, base_dir=base_dir)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except Exception as exc:
        logger.exception("SBOM generation failed")
        raise HTTPException(status_code=500, detail=f"SBOM generation failed: {exc}")
    return result


# ---------------------------------------------------------------------------
# POST /sbom/export-json
# ---------------------------------------------------------------------------

@router.post(
    "/export-json",
    summary="Generate SBOM and return raw CycloneDX JSON string",
    response_class=PlainTextResponse,
    status_code=status.HTTP_200_OK,
)
async def export_sbom_json_endpoint(
    request: SBOMRequest,
    base_dir: Optional[str] = Query(default=None),
) -> PlainTextResponse:
    """Return the raw CycloneDX BOM as a downloadable JSON string."""
    try:
        result = await run_generation_async(request, use_cache=False, base_dir=base_dir)
        raw = export_sbom_json(result)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("SBOM export failed")
        raise HTTPException(status_code=500, detail=str(exc))
    return PlainTextResponse(
        content=raw,
        media_type="application/json",
        headers={
            "Content-Disposition": "attachment; filename=sbom.cdx.json"
        },
    )


# ---------------------------------------------------------------------------
# POST /sbom/stats
# ---------------------------------------------------------------------------

@router.post(
    "/stats",
    summary="Quick dependency statistics (no full BOM output)",
    status_code=status.HTTP_200_OK,
)
async def sbom_stats_endpoint(
    request: SBOMRequest,
    base_dir: Optional[str] = Query(default=None),
) -> JSONResponse:
    """Return lightweight dependency stats without the full BOM payload."""
    try:
        result = await run_generation_async(request, use_cache=True, base_dir=base_dir)
        stats = dependency_stats(result)
    except (ValueError, FileNotFoundError, NotADirectoryError) as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("SBOM stats failed")
        raise HTTPException(status_code=500, detail=str(exc))
    return JSONResponse(stats)


# ---------------------------------------------------------------------------
# DELETE /sbom/cache
# ---------------------------------------------------------------------------

@router.delete(
    "/cache",
    summary="Invalidate the SBOM results cache",
    status_code=status.HTTP_200_OK,
)
async def clear_cache(
    project_path: Optional[str] = Query(default=None),
) -> JSONResponse:
    invalidate_cache(project_path)
    return JSONResponse({"message": "SBOM cache invalidated", "project_path": project_path})


# ---------------------------------------------------------------------------
# GET /sbom/health
# ---------------------------------------------------------------------------

@router.get(
    "/health",
    summary="Engine liveness check",
    status_code=status.HTTP_200_OK,
)
async def engine_health() -> JSONResponse:
    return JSONResponse({"engine": "supplylens", "status": "ok"})