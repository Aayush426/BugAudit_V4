import secrets
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from bson import ObjectId
from app.database import get_db
from app.security import get_current_user

router = APIRouter()


class CreateOrgRequest(BaseModel):
    name: str


class JoinOrgRequest(BaseModel):
    invite_code: str


class GenerateInviteRequest(BaseModel):
    org_id: str


@router.post("/create")
async def create_org(body: CreateOrgRequest, current_user=Depends(get_current_user)):
    db = get_db()
    invite_code = secrets.token_urlsafe(10).upper()
    doc = {
        "name": body.name,
        "owner_id": str(current_user["_id"]),
        "invite_code": invite_code,
        "members": [str(current_user["_id"])],
    }
    result = await db.orgs.insert_one(doc)
    org_id = str(result.inserted_id)

    # Update user with org
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"org_id": org_id, "org_name": body.name, "role": "employee"}}
    )
    return {"org_id": org_id, "name": body.name, "invite_code": invite_code}


@router.post("/join")
async def join_org(body: JoinOrgRequest, current_user=Depends(get_current_user)):
    db = get_db()
    org = await db.orgs.find_one({"invite_code": body.invite_code.strip().upper()})
    if not org:
        raise HTTPException(404, "Invalid invite code")

    org_id = str(org["_id"])
    user_id = str(current_user["_id"])

    if user_id not in org.get("members", []):
        await db.orgs.update_one({"_id": org["_id"]}, {"$push": {"members": user_id}})

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"org_id": org_id, "org_name": org["name"]}}
    )
    return {"org_id": org_id, "org_name": org["name"], "message": "Joined successfully"}


@router.get("/my")
async def my_org(current_user=Depends(get_current_user)):
    db = get_db()
    org_id = current_user.get("org_id")
    if not org_id:
        return {"org": None}
    try:
        org = await db.orgs.find_one({"_id": ObjectId(org_id)})
    except Exception:
        return {"org": None}
    if not org:
        return {"org": None}
    return {
        "org": {
            "id": str(org["_id"]),
            "name": org["name"],
            "invite_code": org.get("invite_code", ""),
            "member_count": len(org.get("members", [])),
        }
    }


@router.post("/generate-invite")
async def generate_invite(body: GenerateInviteRequest, current_user=Depends(get_current_user)):
    """Re-generate invite code (org owner only)"""
    db = get_db()
    try:
        org = await db.orgs.find_one({"_id": ObjectId(body.org_id)})
    except Exception:
        raise HTTPException(404, "Org not found")
    if not org:
        raise HTTPException(404, "Org not found")
    if str(org["owner_id"]) != str(current_user["_id"]):
        raise HTTPException(403, "Only org owner can regenerate invite")

    new_code = secrets.token_urlsafe(10).upper()
    await db.orgs.update_one({"_id": org["_id"]}, {"$set": {"invite_code": new_code}})
    return {"invite_code": new_code}
