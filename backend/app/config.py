import tempfile
from pathlib import Path
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Base dir
BASE_DIR = Path(__file__).resolve().parent
STORAGE_BASE_DIR = Path(tempfile.gettempdir()) / "bugaudit"

# Load env
load_dotenv(BASE_DIR / ".env")


class Settings(BaseSettings):
    # ── Database ─────────────────────────────
    MONGO_URI: str = "mongodb://localhost:27017"
    MONGO_DB_NAME: str = "bugaudit"

    # ── Auth ────────────────────────────────
    JWT_SECRET: str = "change_me_super_secret"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080

    # ── Frontend ────────────────────────────
    FRONTEND_URL: str = "http://localhost:5173"

    # ── OAuth ───────────────────────────────
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GITHUB_CLIENT_ID: str = ""
    GITHUB_CLIENT_SECRET: str = ""
    GITLAB_CLIENT_ID: str = ""
    GITLAB_CLIENT_SECRET: str = ""

    # ── Stripe ──────────────────────────────
    STRIPE_SECRET_KEY: str = ""

    # ── Email ───────────────────────────────
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    # ── SonarQube ───────────────────────────
    SONAR_URL: str = "http://localhost:9000"
    SONAR_TOKEN: str = ""
    SONAR_SCANNER_CMD: str = r"C:\sonar-scanner\bin\sonar-scanner.bat"
    SNYK_PATH: str = ""

    # ── Storage ─────────────────────────────
    PROJECT_STORAGE: str = str(STORAGE_BASE_DIR / "projects")
    REPORT_STORAGE: str = str(STORAGE_BASE_DIR / "reports")
    PERFORMANCE_STORAGE: str = str(STORAGE_BASE_DIR / "performance_runs")
    JMETER_PATH: str = r"C:\Users\Aayush\Downloads\apache-jmeter-5.6.3\apache-jmeter-5.6.3\bin\jmeter.bat"

    # Helios / Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "codellama:7b"
    OLLAMA_REQUEST_TIMEOUT_SECONDS: float = 240.0
    OLLAMA_MAX_RETRIES: int = 2
    OLLAMA_RETRY_DELAY_SECONDS: float = 3.0

    # DevSecOps uploads
    DEVSECOPS_MULTIPART_MAX_FILES: int = 10000
    DEVSECOPS_MULTIPART_MAX_FIELDS: int = 20000
    DEVSECOPS_UPLOAD_MAX_BYTES: int = 1_073_741_824

    class Config:
        env_file = str(BASE_DIR / ".env")
        extra = "ignore"


settings = Settings()

# ✅ Create folders safely
Path(settings.PROJECT_STORAGE).mkdir(parents=True, exist_ok=True)
Path(settings.REPORT_STORAGE).mkdir(parents=True, exist_ok=True)
Path(settings.PERFORMANCE_STORAGE).mkdir(parents=True, exist_ok=True)
