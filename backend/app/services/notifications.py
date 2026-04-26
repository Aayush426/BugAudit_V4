from __future__ import annotations

from typing import Any, Iterable

from bson import ObjectId

from app.team_utils import utc_now_iso


def serialize_notification(doc: dict) -> dict[str, Any]:
    payload = dict(doc)
    if "_id" in payload:
        payload["id"] = str(payload.pop("_id"))
    else:
        payload["id"] = str(payload.get("id") or "")
    return payload


async def create_notification(
    db,
    user_ids: Iterable[str],
    kind: str,
    title: str,
    message: str,
    *,
    level: str = "info",
    action: dict[str, Any] | None = None,
    meta: dict[str, Any] | None = None,
) -> None:
    now = utc_now_iso()
    docs = []
    seen: set[str] = set()
    for user_id in user_ids:
        user_id = str(user_id or "")
        if not user_id or user_id in seen:
            continue
        seen.add(user_id)
        docs.append(
            {
                "user_id": user_id,
                "kind": kind,
                "title": title,
                "message": message,
                "level": level,
                "action": action or {},
                "meta": meta or {},
                "read": False,
                "created_at": now,
            }
        )

    if docs:
        await db.notifications.insert_many(docs)


async def mark_notification_read(db, notification_id: str, user_id: str) -> bool:
    if not ObjectId.is_valid(notification_id):
        return False
    result = await db.notifications.update_one(
        {"_id": ObjectId(notification_id), "user_id": str(user_id)},
        {"$set": {"read": True, "read_at": utc_now_iso()}},
    )
    return result.modified_count > 0


async def mark_all_notifications_read(db, user_id: str) -> int:
    result = await db.notifications.update_many(
        {"user_id": str(user_id), "read": {"$ne": True}},
        {"$set": {"read": True, "read_at": utc_now_iso()}},
    )
    return int(result.modified_count or 0)
