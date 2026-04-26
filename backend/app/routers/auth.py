import httpx
import urllib.parse
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr
from app.database import get_db
from app.security import hash_password, verify_password, create_access_token, get_current_user
from app.config import settings
from app.credit_utils import normalize_credit_allocations

router = APIRouter()

# ── Helpers ───────────────────────────────────────────────────────────────────
def user_to_dict(u: dict) -> dict:
    return {
        "id": str(u["_id"]),
        "name": u.get("name", ""),
        "email": u.get("email", ""),
        "role": u.get("role", "developer"),
        "avatar": u.get("avatar", ""),
        "org_id": str(u["org_id"]) if u.get("org_id") else None,
        "org_name": u.get("org_name", ""),
        "provider": u.get("provider", "email"),
        "created_at": str(u.get("created_at", "")),
        "credits": u.get("credits", 0),
        "scan_credits": u.get("scan_credits", u.get("credits", 0)),
        "team_id": str(u["team_id"]) if u.get("team_id") else None,
        "team_name": u.get("team_name", ""),
        "team_role": u.get("team_role", ""),
        "team_ids": [str(team_id) for team_id in u.get("team_ids", []) or []],
    }


# ── Email/Password Signup ─────────────────────────────────────────────────────
class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "developer"  # employee | developer | institute


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/signup")
async def signup(body: SignupRequest):
    db = get_db()
    if await db.users.find_one({"email": body.email}):
        raise HTTPException(400, "Email already registered")

    hashed = hash_password(body.password)
    doc = {
        "email": body.email,
        "password_hash": hashed,
        "name": body.name,
        "role": body.role,
        "provider": "email",
        "org_id": None,
        "org_name": "",
        "avatar": "",
        "credits": 500,
        "scan_credits": 500,
        "credit_allocations": normalize_credit_allocations(None, 500),
        "team_id": None,
        "team_name": "",
        "team_role": "",
    }
    result = await db.users.insert_one(doc)
    token = create_access_token({"sub": str(result.inserted_id)})
    doc["_id"] = result.inserted_id
    return {"token": token, "user": user_to_dict(doc)}


@router.post("/login")
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email})
    if not user or not user.get("password_hash"):
        raise HTTPException(401, "Invalid credentials")
    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    token = create_access_token({"sub": str(user["_id"])})
    return {"token": token, "user": user_to_dict(user)}


@router.get("/me")
async def me(current_user=Depends(get_current_user)):
    return user_to_dict(current_user)


# ── OAuth — Google ─────────────────────────────────────────────────────────────
GOOGLE_REDIRECT_URI = "http://localhost:8000/auth/callback/google"

@router.get("/login/google")
async def google_login():
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
    }
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params)
    return RedirectResponse(url)


@router.get("/callback/google")
async def google_callback(code: str):
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
        )
        token_data = token_resp.json()
        access_token = token_data.get("access_token")

        if not access_token:
            raise HTTPException(400, f"Google OAuth failed: {token_data.get('error_description', 'no access token')}")

        userinfo_resp = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        info = userinfo_resp.json()

    db = get_db()
    user = await db.users.find_one({"email": info["email"]})
    if not user:
        doc = {
            "email": info["email"],
            "name": info.get("name", ""),
            "avatar": info.get("picture", ""),
            "provider": "google",
            "role": "developer",
            "org_id": None,
            "org_name": "",
            "credits": 500,
            "scan_credits": 500,
            "credit_allocations": normalize_credit_allocations(None, 500),
            "team_id": None,
            "team_name": "",
            "team_role": "",
        }
        result = await db.users.insert_one(doc)
        doc["_id"] = result.inserted_id
        user = doc

    jwt_token = create_access_token({"sub": str(user["_id"])})
    redirect_url = (
        f"{settings.FRONTEND_URL}/auth/callback"
        f"?token={jwt_token}"
        f"&name={urllib.parse.quote(user.get('name', ''))}"
        f"&email={urllib.parse.quote(user.get('email', ''))}"
        f"&picture={urllib.parse.quote(user.get('avatar', ''))}"
    )
    return RedirectResponse(redirect_url)


# ── OAuth — GitHub ─────────────────────────────────────────────────────────────
GITHUB_REDIRECT_URI = "http://localhost:8000/auth/callback/github"

@router.get("/login/github")
async def github_login():
    params = {
        "client_id": settings.GITHUB_CLIENT_ID,
        "scope": "user:email",
        "redirect_uri": GITHUB_REDIRECT_URI,
    }
    url = "https://github.com/login/oauth/authorize?" + urllib.parse.urlencode(params)
    return RedirectResponse(url)


@router.get("/callback/github")
async def github_callback(code: str):
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://github.com/login/oauth/access_token",
            data={
                "client_id": settings.GITHUB_CLIENT_ID,
                "client_secret": settings.GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": GITHUB_REDIRECT_URI,
            },
            headers={"Accept": "application/json"},
        )
        access_token = token_resp.json().get("access_token")

        if not access_token:
            raise HTTPException(400, "GitHub OAuth failed: no access token")

        user_resp = await client.get(
            "https://api.github.com/user",
            headers={"Authorization": f"token {access_token}"},
        )
        gh_user = user_resp.json()

        emails_resp = await client.get(
            "https://api.github.com/user/emails",
            headers={"Authorization": f"token {access_token}"},
        )
        emails = emails_resp.json()
        primary_email = next(
            (e["email"] for e in emails if e.get("primary")),
            gh_user.get("email", ""),
        )

    db = get_db()
    user = await db.users.find_one({"email": primary_email}) if primary_email else None
    if not user:
        doc = {
            "email": primary_email,
            "name": gh_user.get("name") or gh_user.get("login", ""),
            "avatar": gh_user.get("avatar_url", ""),
            "provider": "github",
            "role": "developer",
            "org_id": None,
            "org_name": "",
            "credits": 500,
            "scan_credits": 500,
            "credit_allocations": normalize_credit_allocations(None, 500),
            "team_id": None,
            "team_name": "",
            "team_role": "",
            "github_profile": f"https://github.com/{gh_user.get('login', '')}",
        }
        result = await db.users.insert_one(doc)
        doc["_id"] = result.inserted_id
        user = doc

    jwt_token = create_access_token({"sub": str(user["_id"])})
    redirect_url = (
        f"{settings.FRONTEND_URL}/auth/callback"
        f"?token={jwt_token}"
        f"&name={urllib.parse.quote(user.get('name', ''))}"
        f"&email={urllib.parse.quote(user.get('email', ''))}"
        f"&picture={urllib.parse.quote(user.get('avatar', ''))}"
    )
    return RedirectResponse(redirect_url)


# ── OAuth — GitLab ─────────────────────────────────────────────────────────────
GITLAB_REDIRECT_URI = "http://localhost:8000/auth/callback/gitlab"

@router.get("/login/gitlab")
async def gitlab_login():
    params = {
        "client_id": settings.GITLAB_CLIENT_ID,
        "redirect_uri": GITLAB_REDIRECT_URI,
        "response_type": "code",
        "scope": "read_user",
    }
    url = "https://gitlab.com/oauth/authorize?" + urllib.parse.urlencode(params)
    return RedirectResponse(url)


@router.get("/callback/gitlab")
async def gitlab_callback(code: str):
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://gitlab.com/oauth/token",
            data={
                "client_id": settings.GITLAB_CLIENT_ID,
                "client_secret": settings.GITLAB_CLIENT_SECRET,
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": GITLAB_REDIRECT_URI,
            },
        )
        token_data = token_resp.json()
        access_token = token_data.get("access_token")

        if not access_token:
            raise HTTPException(400, "GitLab OAuth failed: no access token")

        user_resp = await client.get(
            "https://gitlab.com/api/v4/user",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        gl_user = user_resp.json()

    db = get_db()
    email = gl_user.get("email", "")
    user = await db.users.find_one({"email": email}) if email else None
    if not user:
        doc = {
            "email": email,
            "name": gl_user.get("name", ""),
            "avatar": gl_user.get("avatar_url", ""),
            "provider": "gitlab",
            "role": "developer",
            "org_id": None,
            "org_name": "",
            "credits": 500,
            "scan_credits": 500,
            "credit_allocations": normalize_credit_allocations(None, 500),
            "team_id": None,
            "team_name": "",
            "team_role": "",
        }
        result = await db.users.insert_one(doc)
        doc["_id"] = result.inserted_id
        user = doc

    jwt_token = create_access_token({"sub": str(user["_id"])})
    redirect_url = (
        f"{settings.FRONTEND_URL}/auth/callback"
        f"?token={jwt_token}"
        f"&name={urllib.parse.quote(user.get('name', ''))}"
        f"&email={urllib.parse.quote(user.get('email', ''))}"
        f"&picture={urllib.parse.quote(user.get('avatar', ''))}"
    )
    return RedirectResponse(redirect_url)
@router.get("/login/google")
async def google_login():
    print("CLIENT ID IS:", settings.GOOGLE_CLIENT_ID)  # add this
