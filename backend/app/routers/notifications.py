from fastapi import APIRouter, Depends, HTTPException

from bson import ObjectId

from app.database import get_db
from app.security import get_current_user
from app.services.notifications import (
    mark_all_notifications_read,
    mark_notification_read,
    serialize_notification,
)

router = APIRouter()


@router.get("/")
async def list_notifications(current_user=Depends(get_current_user)):
    db = get_db()
    cursor = db.notifications.find({"user_id": str(current_user["_id"])}).sort("created_at", -1).limit(150)
    notifications = []
    unread_count = 0
    async for notification in cursor:
        if not notification.get("read"):
            unread_count += 1
        notifications.append(serialize_notification(notification))

    return {
        "unread_count": unread_count,
        "items": notifications,
    }


@router.post("/read-all")
async def read_all_notifications(current_user=Depends(get_current_user)):
    db = get_db()
    count = await mark_all_notifications_read(db, str(current_user["_id"]))
    return {"ok": True, "updated": count}


@router.post("/{notification_id}/read")
async def read_notification(notification_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    updated = await mark_notification_read(db, notification_id, str(current_user["_id"]))
    if not updated and ObjectId.is_valid(notification_id):
        existing = await db.notifications.find_one({"_id": ObjectId(notification_id), "user_id": str(current_user["_id"])})
        if not existing:
            raise HTTPException(404, "Notification not found")
    return {"ok": True}
