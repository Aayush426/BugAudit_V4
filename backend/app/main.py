from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import connect_db, disconnect_db
from app.engines.CodePulse.router import router as codepulse_router
from app.engines.Helios import router as helios
from app.engines.SBOM.router import router as sbom_router
from app.routers import auth, devsecops, notifications, org, payment, performance, scan, team

load_dotenv()

LOCAL_FRONTEND_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    print("[DB] Connected")
    yield
    await disconnect_db()
    print("[DB] Disconnected")


app = FastAPI(
    title="BugAudit Engine API",
    version="3.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=LOCAL_FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(org.router, prefix="/org", tags=["Org"])
app.include_router(team.router, prefix="/team", tags=["Team"])
app.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
app.include_router(scan.router, prefix="/scan", tags=["Scan"])
app.include_router(performance.router, prefix="/performance", tags=["Performance"])
app.include_router(payment.router, prefix="/payment", tags=["Payment"])
app.include_router(devsecops.router, prefix="/devsecops", tags=["DevSecOps Workbench"])
app.include_router(helios.router, prefix="/helios", tags=["Helios AI"])
app.include_router(codepulse_router)
app.include_router(sbom_router)


@app.get("/health")
async def health():
    return {"status": "ok", "version": "3.0.0"}
