from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Literal


class AuthConfig(BaseModel):
    """Authentication configuration for the test."""

    type: Literal["bearer", "basic", "api_key"] = Field(
        description="Authentication type"
    )

    # Bearer token
    token: Optional[str] = Field(
        default=None,
        description="Bearer token value"
    )

    # Basic auth
    username: Optional[str] = Field(
        default=None,
        description="Basic auth username"
    )

    password: Optional[str] = Field(
        default=None,
        description="Basic auth password"
    )

    # API key
    api_key_name: Optional[str] = Field(
        default=None,
        description="API key header name e.g. X-API-Key"
    )

    api_key_value: Optional[str] = Field(
        default=None,
        description="API key value"
    )


class AssertionConfig(BaseModel):
    """Response assertion configuration."""

    # assert response body contains a string
    response_contains: Optional[str] = Field(
        default=None,
        description="Assert response body contains this string"
    )

    # assert response body does NOT contain a string
    response_not_contains: Optional[str] = Field(
        default=None,
        description="Assert response body does not contain this string"
    )

    # assert response size in bytes
    response_size_bytes: Optional[int] = Field(
        default=None,
        description="Assert response size in bytes"
    )

    # assert a specific response header exists
    header_name: Optional[str] = Field(
        default=None,
        description="Assert this response header exists"
    )

    header_value: Optional[str] = Field(
        default=None,
        description="Assert the response header has this value"
    )


class EndpointConfig(BaseModel):
    """Configuration for a single HTTP endpoint in a multi-endpoint test."""

    url: str = Field(
        description="URL of the endpoint"
    )

    method: str = Field(
        default="GET",
        description="HTTP method",
        pattern="^(GET|POST|PUT|DELETE|PATCH)$"
    )

    headers: Optional[Dict[str, str]] = Field(
        default=None,
        description="Per-endpoint custom headers"
    )

    body: Optional[Dict] = Field(
        default=None,
        description="Per-endpoint JSON request body"
    )

    expected_status: int = Field(
        default=200,
        description="Expected HTTP status code for this endpoint"
    )

    weight: int = Field(
        default=1,
        ge=1,
        description="Relative weight of this endpoint in the test (for load distribution)"
    )


class SpikeConfig(BaseModel):
    """Spike test configuration — sudden burst of traffic."""

    spike_users: int = Field(
        default=200,
        ge=1,
        description="Number of users during the spike"
    )

    spike_duration_seconds: int = Field(
        default=30,
        ge=5,
        description="How long the spike lasts"
    )

    recovery_users: int = Field(
        default=10,
        ge=1,
        description="Number of users after the spike (recovery phase)"
    )

    recovery_duration_seconds: int = Field(
        default=60,
        ge=5,
        description="How long the recovery phase lasts"
    )


class PerformanceTestConfig(BaseModel):
    credit_source: Optional[Literal["personal", "team"]] = Field(
        default="personal",
        description="Choose whether to spend personal or team credits"
    )

    team_id: Optional[str] = Field(
        default=None,
        description="Optional team workspace to charge when using team credits"
    )

    # --- Target ---
    target_url: str = Field(
        ...,
        description="Primary URL to test"
    )

    method: str = Field(
        default="GET",
        description="HTTP method",
        pattern="^(GET|POST|PUT|DELETE|PATCH)$"
    )

    # --- Load Configuration ---
    threads: int = Field(
        default=50,
        ge=1,
        le=1000,
        description="Number of concurrent virtual users"
    )

    ramp_up: int = Field(
        default=10,
        ge=1,
        description="Ramp-up time in seconds"
    )

    duration: int = Field(
        default=60,
        ge=5,
        le=3600,
        description="Test duration in seconds"
    )

    loops: int = Field(
        default=1,
        ge=1,
        description="Number of loops per user"
    )

    # --- Test Profile ---
    test_profile: Optional[Literal["smoke", "load", "stress", "soak", "spike"]] = Field(
        default=None,
        description=(
            "Preset test profile. Overrides threads/duration when set. "
            "smoke=5 users/30s, load=50 users/5min, stress=200 users/5min, "
            "soak=50 users/30min, spike=burst config"
        )
    )

    # --- Multiple Endpoints ---
    endpoints: Optional[List[EndpointConfig]] = Field(
        default=None,
        description="List of endpoints to test in sequence (multi-step test plan)"
    )

    # --- Authentication ---
    auth: Optional[AuthConfig] = Field(
        default=None,
        description="Authentication configuration"
    )

    # --- Request ---
    headers: Optional[Dict[str, str]] = Field(
        default=None,
        description="Global HTTP headers applied to all requests"
    )

    body: Optional[Dict] = Field(
        default=None,
        description="JSON request body for primary URL"
    )

    # --- Assertions ---
    assertions: Optional[AssertionConfig] = Field(
        default=None,
        description="Response assertion rules"
    )

    # --- Think Time ---
    think_time_ms: Optional[int] = Field(
        default=0,
        ge=0,
        le=10000,
        description="Simulated user delay between requests in milliseconds"
    )

    # --- Spike Config ---
    spike_config: Optional[SpikeConfig] = Field(
        default=None,
        description="Spike test configuration (used when test_profile=spike)"
    )

    # --- CSV Data ---
    csv_variable_names: Optional[str] = Field(
        default=None,
        description="Comma-separated variable names matching CSV columns e.g. 'username,password'"
    )

    # --- Misc ---
    expected_status: int = Field(
        default=200,
        description="Expected HTTP response code for primary URL"
    )

    follow_redirects: bool = Field(
        default=True,
        description="Follow HTTP redirects"
    )
