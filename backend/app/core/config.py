import json
import os
from pathlib import Path
from typing import List
from pydantic import BaseModel, Field, field_validator

# Base backend directory: <repo>/backend
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
EXPORTS_DIR = BASE_DIR / "exports_storage"
EXPORTS_DIR.mkdir(parents=True, exist_ok=True)

DEFAULT_DB_PATH = DATA_DIR / "ventrix_ai.db"
DEFAULT_SQLITE_URL = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"

DEV_ENVIRONMENTS = ("development", "dev", "local", "test")
DEFAULT_SECRET_PLACEHOLDER = "dev-local-only-set-SECRET_KEY-in-env"

DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "https://ventrix-ai.vercel.app",
]


def _normalize_database_url(raw_url: str) -> str:
    url = (raw_url or "").strip()
    if not url:
        return DEFAULT_SQLITE_URL
    # SQLAlchemy 2.x requires postgresql:// instead of legacy postgres://
    if url.startswith("postgres://"):
        return "postgresql://" + url[len("postgres://"):]
    return url


def _parse_cors_origins() -> List[str]:
    raw = os.getenv("CORS_ORIGINS", "").strip()
    origins = list(DEFAULT_CORS_ORIGINS)
    if not raw:
        return origins
    parsed: List[str] = []
    if raw.startswith("["):
        try:
            data = json.loads(raw)
            if isinstance(data, list):
                parsed = [str(item).strip().rstrip("/") for item in data if str(item).strip()]
        except json.JSONDecodeError:
            parsed = []
    else:
        parsed = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    for origin in parsed:
        if origin not in origins:
            origins.append(origin)
    return origins


class Settings(BaseModel):
    PROJECT_NAME: str = "Ventrix AI"
    VERSION: str = "2.4.0"
    TAGLINE: str = "Decode Your Next Venture."
    API_V1_STR: str = "/api/v1"

    # Security
    SECRET_KEY: str = Field(default_factory=lambda: os.getenv("SECRET_KEY", DEFAULT_SECRET_PLACEHOLDER))
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database (supports both Neon PostgreSQL and local SQLite)
    DATABASE_URL: str = Field(default_factory=lambda: _normalize_database_url(os.getenv("DATABASE_URL", DEFAULT_SQLITE_URL)))
    SQLITE_TIMEOUT: float = 30.0
    SQLITE_WAL_MODE: bool = True

    # CORS (always includes default origins + https://ventrix-ai.vercel.app, plus env overrides)
    CORS_ORIGINS: List[str] = Field(default_factory=_parse_cors_origins)

    # Storage Paths
    BASE_DIR: Path = BASE_DIR
    DATA_DIR: Path = DATA_DIR
    EXPORTS_DIR: Path = EXPORTS_DIR

    # Environment
    ENVIRONMENT: str = Field(default_factory=lambda: os.getenv("ENVIRONMENT", "development"))
    DEBUG: bool = Field(
        default_factory=lambda: os.getenv("ENVIRONMENT", "development").lower() in DEV_ENVIRONMENTS
        and os.getenv("DEBUG", "true").lower() in ("true", "1", "yes")
    )
    # Dev auth bypass is strictly disabled outside local/dev/test environments
    AUTH_DEV_MODE: bool = Field(
        default_factory=lambda: os.getenv("ENVIRONMENT", "development").lower() in DEV_ENVIRONMENTS
        and os.getenv("AUTH_DEV_MODE", "true").lower() in ("true", "1", "yes")
    )

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_db_url(cls, value: str) -> str:
        return _normalize_database_url(str(value))

    @property
    def is_dev_environment(self) -> bool:
        return self.ENVIRONMENT.lower() in DEV_ENVIRONMENTS

    @property
    def is_sqlite(self) -> bool:
        return self.DATABASE_URL.startswith("sqlite")

    @property
    def database_dialect(self) -> str:
        if self.is_sqlite:
            return "sqlite"
        if self.DATABASE_URL.startswith("postgresql"):
            return "postgresql"
        return self.DATABASE_URL.split(":", 1)[0]


settings = Settings()
