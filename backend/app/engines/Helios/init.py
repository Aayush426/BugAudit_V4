"""
Helios — AI Intelligence Module for BugAudit
=============================================

Public surface:
    HeliosService   — core service class
    HeliosConfig    — configuration dataclass
    HeliosInput     — input schema
    HeliosReport    — validated output model
    HeliosIssue     — single issue model
    get_helios_service — singleton factory
"""

from .service import HeliosConfig, HeliosInput, HeliosService, get_helios_service
from .parser import HeliosReport, HeliosIssue, TestCase, Fix, build_error_report
from .prompts import build_analysis_prompt, build_fallback_prompt

__all__ = [
    # Service
    "HeliosService",
    "HeliosConfig",
    "HeliosInput",
    "get_helios_service",
    # Output models
    "HeliosReport",
    "HeliosIssue",
    "TestCase",
    "Fix",
    "build_error_report",
    # Prompt builders (for testing / custom prompts)
    "build_analysis_prompt",
    "build_fallback_prompt",
]