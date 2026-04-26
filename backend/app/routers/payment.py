import stripe
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.config import settings
from app.credit_utils import (
    ALLOCATION_BUCKETS,
    DEFAULT_SCAN_CREDITS,
    apply_credit_purchase,
    build_credit_wallet_update,
    get_total_scan_credits,
    normalize_credit_allocations,
)
from app.database import get_db
from app.security import get_current_user
from app.team_utils import build_team_wallets

router = APIRouter()

stripe.api_key = settings.STRIPE_SECRET_KEY


# ── Plans ─────────────────────────────────────────────────────────────
PLANS = {
    "starter":    {"name": "Starter",    "monthly_inr": 1599,  "annual_inr": 15000,  "credits": 500},
    "pro":        {"name": "Pro",        "monthly_inr": 4099,  "annual_inr": 39000,  "credits": 2000},
    "team":       {"name": "Team",       "monthly_inr": 10799, "annual_inr": 99000,  "credits": 10000},
    "enterprise": {"name": "Enterprise", "monthly_inr": 33399, "annual_inr": 319000, "credits": 999999},
}

CREDIT_PACKS = {
    "micro":    {"name": "Micro",    "credits": 500,   "price_inr": 334},
    "standard": {"name": "Standard", "credits": 2000,  "price_inr": 1169},
    "growth":   {"name": "Growth",   "credits": 6000,  "price_inr": 3004},
    "scale":    {"name": "Scale",    "credits": 15000, "price_inr": 6254},
}


# ── Get Plans ─────────────────────────────────────────────────────────
@router.get("/plans")
async def get_plans():
    return {"plans": PLANS, "credit_packs": CREDIT_PACKS}


# ── Request Model ─────────────────────────────────────────────────────
class CreateOrderRequest(BaseModel):
    item_type: str   # "plan" | "credits"
    item_id: str
    billing: str = "monthly"


class CreditAllocationRequest(BaseModel):
    codescan: int
    performance: int
    security: int
    helios: int = 0


# ── Create Stripe Checkout Session ────────────────────────────────────
@router.post("/create-checkout-session")
async def create_checkout_session(
    body: CreateOrderRequest,
    current_user=Depends(get_current_user)
):
    try:
        credits_to_add = 0

        if body.item_type == "plan":
            plan = PLANS.get(body.item_id)
            if not plan:
                raise HTTPException(400, "Unknown plan")
            amount = plan["annual_inr" if body.billing == "annual" else "monthly_inr"] * 100
            name = f"{plan['name']} Plan ({body.billing})"
            credits_to_add = plan["credits"]

        elif body.item_type == "credits":
            pack = CREDIT_PACKS.get(body.item_id)
            if not pack:
                raise HTTPException(400, "Unknown credit pack")
            amount = pack["price_inr"] * 100
            name = f"{pack['name']} Credits"
            credits_to_add = pack["credits"]

        else:
            raise HTTPException(400, "Invalid item_type")

        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "inr",
                    "product_data": {"name": name},
                    "unit_amount": amount,
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url="http://localhost:5173/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}",
            cancel_url=f"{settings.FRONTEND_URL}/cancel",
            metadata={
                "user_id": str(current_user["_id"]),
                "item_type": body.item_type,
                "item_id": body.item_id,
                "billing": body.billing,
            }
        )

        db = get_db()
        await db.payments.insert_one({
            "user_id": str(current_user["_id"]),
            "item_type": body.item_type,
            "item_id": body.item_id,
            "billing": body.billing,
            "amount": amount,
            "status": "paid",   # TODO: switch back to "pending" once Stripe webhook is live
            "stripe_session_id": session.id,
            "created_at": datetime.utcnow().isoformat(),
        })

        if credits_to_add:
            refreshed_user = await db.users.find_one({"_id": current_user["_id"]})
            await db.users.update_one(
                {"_id": current_user["_id"]},
                apply_credit_purchase(refreshed_user or current_user, credits_to_add)
            )

        return {"url": session.url}

    except HTTPException:
        raise
    except Exception as e:
        print("Stripe Error:", str(e))
        raise HTTPException(500, "Payment session creation failed")


# ── Payment History ───────────────────────────────────────────────────
@router.get("/history")
async def payment_history(current_user=Depends(get_current_user)):
    db = get_db()
    cursor = db.payments.find(
        {"user_id": str(current_user["_id"])}
    ).sort("created_at", -1).limit(50)

    payments = []
    async for p in cursor:
        p["_id"] = str(p["_id"])
        payments.append(p)

    return payments


# ── Credits Balance ───────────────────────────────────────────────────
@router.get("/credits")
async def get_credits(current_user=Depends(get_current_user)):
    """
    Returns the user's current scan credit balance, active plan, and usage summary.
    Sums all 'paid' payments for this user.
    """
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})

    if not user:
        raise HTTPException(404, "User not found")

    active_plan = None
    active_plan_billing = None
    earned_scan_credits = DEFAULT_SCAN_CREDITS

    cursor = db.payments.find({
        "user_id": str(current_user["_id"]),
        "status": "paid",
    }).sort("created_at", -1)

    async for payment in cursor:
        item_type = payment.get("item_type")
        item_id = payment.get("item_id", "")

        if item_type == "plan":
            plan = PLANS.get(item_id)
            if plan:
                earned_scan_credits += plan["credits"]
                if active_plan is None:
                    active_plan = item_id
                    active_plan_billing = payment.get("billing", "monthly")
        elif item_type == "credits":
            pack = CREDIT_PACKS.get(item_id)
            if pack:
                earned_scan_credits += pack["credits"]

    spent_scan_credits = 0
    scan_cursor = db.scans.find({
        "user_id": str(current_user["_id"]),
        "status": {"$in": ["running", "completed"]},
    })

    async for scan in scan_cursor:
        spent_scan_credits += scan.get("credits_used", 0) or 0

    spent_performance_credits = 0
    perf_cursor = db.performance_runs.find({
        "user_id": str(current_user["_id"]),
        "status": {"$in": ["running", "completed", "failed", "error"]},
    })

    async for run in perf_cursor:
        spent_performance_credits += run.get("credits_used", 0) or 0

    computed_scan_credits = max(0, earned_scan_credits - spent_scan_credits - spent_performance_credits)
    current_scan_credits = max(get_total_scan_credits(user), computed_scan_credits)
    credit_allocations = normalize_credit_allocations(user.get("credit_allocations"), current_scan_credits)

    if (
        current_scan_credits != user.get("scan_credits")
        or current_scan_credits != user.get("credits")
        or credit_allocations != user.get("credit_allocations")
    ):
        await db.users.update_one(
            {"_id": current_user["_id"]},
            build_credit_wallet_update(current_scan_credits, credit_allocations)
        )

    team_wallets = await build_team_wallets(db, user)

    return {
        "credits": current_scan_credits,
        "scan_credits": current_scan_credits,
        "earned_scan_credits": earned_scan_credits,
        "spent_scan_credits": spent_scan_credits,
        "spent_performance_credits": spent_performance_credits,
        "active_plan": active_plan,
        "active_plan_billing": active_plan_billing,
        "active_plan_name": PLANS[active_plan]["name"] if active_plan else None,
        "credit_allocations": credit_allocations,
        "credit_buckets": [
            {
                "id": bucket,
                "credits": credit_allocations[bucket],
                "locked": False,
                "usage_rule": "used_now",
            }
            for bucket in ALLOCATION_BUCKETS
        ],
        "personal_wallet": {
            "type": "personal",
            "remaining": current_scan_credits,
            "allocations": credit_allocations,
        },
        "team_wallets": team_wallets,
    }


@router.put("/credits/allocation")
async def update_credit_allocation(
    body: CreditAllocationRequest,
    current_user=Depends(get_current_user),
):
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})

    if not user:
        raise HTTPException(404, "User not found")

    current_total = get_total_scan_credits(user)
    requested = {
        "codescan": body.codescan,
        "performance": body.performance,
        "security": body.security,
        "helios": body.helios,
    }
    requested_total = sum(max(int(value or 0), 0) for value in requested.values())
    if requested_total != current_total:
        raise HTTPException(400, "Allocation must match your current total credits")

    normalized = normalize_credit_allocations(requested, current_total)

    await db.users.update_one(
        {"_id": current_user["_id"]},
        build_credit_wallet_update(current_total, normalized)
    )

    return {
        "ok": True,
        "credits": current_total,
        "credit_allocations": normalized,
    }


# ── Stripe Webhook (for production) ──────────────────────────────────
# Uncomment and configure this when you have a Stripe webhook secret
#
# from fastapi import Request
# import stripe.error
#
# @router.post("/webhook")
# async def stripe_webhook(request: Request):
#     payload = await request.body()
#     sig_header = request.headers.get("stripe-signature")
#     try:
#         event = stripe.Webhook.construct_event(
#             payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
#         )
#     except ValueError:
#         raise HTTPException(400, "Invalid payload")
#     except stripe.error.SignatureVerificationError:
#         raise HTTPException(400, "Invalid signature")
#
#     if event["type"] == "checkout.session.completed":
#         session = event["data"]["object"]
#         db = get_db()
#         await db.payments.update_one(
#             {"stripe_session_id": session["id"]},
#             {"$set": {"status": "paid", "paid_at": datetime.utcnow().isoformat()}}
#         )
#
#     return {"status": "ok"}
