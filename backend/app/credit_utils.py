DEFAULT_SCAN_CREDITS = 500
ALLOCATION_BUCKETS = ("codescan", "codepulse", "supplylens", "performance", "security", "helios")
DEFAULT_ALLOCATION_RATIOS = {
    "codescan": 0.28,
    "codepulse": 0.16,
    "supplylens": 0.14,
    "performance": 0.2,
    "security": 0.12,
    "helios": 0.1,
}


def coerce_non_negative_int(value, fallback: int = 0) -> int:
    try:
        return max(int(value or 0), 0)
    except (TypeError, ValueError):
        return fallback


def get_total_scan_credits(user: dict) -> int:
    if "scan_credits" in user and user.get("scan_credits") is not None:
        return coerce_non_negative_int(user.get("scan_credits"), 0)
    return coerce_non_negative_int(user.get("credits"), DEFAULT_SCAN_CREDITS)


def normalize_credit_allocations(raw_allocations, total_credits: int) -> dict:
    total_credits = coerce_non_negative_int(total_credits, 0)
    normalized = {bucket: 0 for bucket in ALLOCATION_BUCKETS}

    if isinstance(raw_allocations, dict):
        missing_buckets = {bucket for bucket in ALLOCATION_BUCKETS if bucket not in raw_allocations}
        for bucket in ALLOCATION_BUCKETS:
            if bucket in raw_allocations:
                normalized[bucket] = coerce_non_negative_int(raw_allocations.get(bucket), 0)
            elif missing_buckets:
                normalized[bucket] = int(total_credits * DEFAULT_ALLOCATION_RATIOS.get(bucket, 0))
    else:
        distributed = 0
        for index, bucket in enumerate(ALLOCATION_BUCKETS):
            if index == len(ALLOCATION_BUCKETS) - 1:
                normalized[bucket] = max(total_credits - distributed, 0)
            else:
                portion = int(total_credits * DEFAULT_ALLOCATION_RATIOS.get(bucket, 0))
                normalized[bucket] = portion
                distributed += portion

    allocated = sum(normalized.values())
    delta = total_credits - allocated

    # Keep the system usable by reconciling drift through the codescan bucket.
    normalized["codescan"] = max(normalized["codescan"] + delta, 0)

    remaining_delta = total_credits - sum(normalized.values())
    if remaining_delta > 0:
        normalized["codescan"] += remaining_delta

    return normalized


def build_credit_wallet_update(total_credits: int, allocations: dict) -> dict:
    normalized_total = coerce_non_negative_int(total_credits, 0)
    normalized_allocations = normalize_credit_allocations(allocations, normalized_total)
    return {
        "$set": {
            "scan_credits": normalized_total,
            "credits": normalized_total,
            "credit_allocations": normalized_allocations,
        }
    }


def get_credit_allocations(user: dict) -> dict:
    return normalize_credit_allocations(user.get("credit_allocations"), get_total_scan_credits(user))


def get_bucket_balance(user: dict, bucket: str) -> int:
    target_bucket = bucket if bucket in ALLOCATION_BUCKETS else "codescan"
    allocations = get_credit_allocations(user)
    return coerce_non_negative_int(allocations.get(target_bucket), 0)


def apply_credit_delta(user: dict, amount: int, bucket: str = "codescan") -> dict:
    delta = int(amount or 0)
    total_credits = max(get_total_scan_credits(user) + delta, 0)
    allocations = get_credit_allocations(user)
    target_bucket = bucket if bucket in ALLOCATION_BUCKETS else "codescan"
    allocations[target_bucket] = max(allocations.get(target_bucket, 0) + delta, 0)
    return build_credit_wallet_update(total_credits, allocations)


def apply_credit_purchase(user: dict, amount: int) -> dict:
    delta = coerce_non_negative_int(amount, 0)
    current_total = get_total_scan_credits(user)
    next_total = current_total + delta
    allocations = get_credit_allocations(user)

    if current_total <= 0:
        return build_credit_wallet_update(next_total, normalize_credit_allocations(None, next_total))

    distributed = 0
    for index, bucket in enumerate(ALLOCATION_BUCKETS):
        if index == len(ALLOCATION_BUCKETS) - 1:
            allocations[bucket] = allocations.get(bucket, 0) + (delta - distributed)
        else:
            ratio = allocations.get(bucket, 0) / current_total if current_total else 0
            share = int(delta * ratio)
            allocations[bucket] = allocations.get(bucket, 0) + share
            distributed += share

    return build_credit_wallet_update(next_total, allocations)


def apply_bucket_spend(user: dict, amount: int, bucket: str) -> dict:
    spend = coerce_non_negative_int(amount, 0)
    target_bucket = bucket if bucket in ALLOCATION_BUCKETS else "codescan"
    allocations = get_credit_allocations(user)
    bucket_balance = allocations.get(target_bucket, 0)

    if spend > bucket_balance:
        raise ValueError(f"Not enough {target_bucket} credits")

    allocations[target_bucket] = bucket_balance - spend
    total_credits = max(get_total_scan_credits(user) - spend, 0)
    return build_credit_wallet_update(total_credits, allocations)
