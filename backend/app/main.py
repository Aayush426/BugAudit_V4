from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv

from app.database import connect_db, disconnect_db

# Routers
from app.routers import auth, org, scan, performance, payment, team, notifications
from app.engines.Helios import router as helios

# Load env
load_dotenv()

# ── Lifespan (DB connection) ───────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    print("[DB] Connected")
    yield
    await disconnect_db()
    print("[DB] Disconnected")

# ── App ───────────────────────────────────────────────────────────────────
app = FastAPI(
    title="BugAudit Engine API",
    version="3.0.0",
    lifespan=lifespan
)

# ── Middleware ────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ────────────────────────────────────────────────────────────────
app.include_router(auth.router,        prefix="/auth",        tags=["Auth"])
app.include_router(org.router,         prefix="/org",         tags=["Org"])
app.include_router(team.router,        prefix="/team",        tags=["Team"])
app.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])

# ✅ THIS IS YOUR MAIN TARGET
app.include_router(scan.router,        prefix="/scan",        tags=["Scan"])

app.include_router(performance.router, prefix="/performance", tags=["Performance"])
app.include_router(payment.router,     prefix="/payment",     tags=["Payment"])
app.include_router(helios.router,      prefix="/helios",      tags=["Helios AI"])

# ── Health ────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "version": "3.0.0"}
