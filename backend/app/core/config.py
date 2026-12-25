import os
from pathlib import Path
from typing import List
from pydantic import BaseModel, Field

# Base backend directory: d:\VENTRIX AI\backend
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
EXPORTS_DIR = BASE_DIR / "exports_storage"
EXPORTS_DIR.mkdir(parents=True, exist_ok=True)

DEFAULT_DB_PATH = DATA_DIR / "ventrix_ai.db"
DEFAULT_SQLITE_URL = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"


class Settings(BaseModel):
    PROJECT_NAME: str = "Ventrix AI"
    VERSION: str = "2.4.0"
    TAGLINE: str = "Decode Your Next Venture."
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = Field(default_factory=lambda: os.getenv("SECRET_KEY", "dev-local-only-set-SECRET_KEY-in-env"))
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    DATABASE_URL: str = Field(default_factory=lambda: os.getenv("DATABASE_URL", DEFAULT_SQLITE_URL))
    SQLITE_TIMEOUT: float = 30.0
    SQLITE_WAL_MODE: bool = True
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "https://ventrix-ai.vercel.app",
    ]
    
    # Storage Paths
    BASE_DIR: Path = BASE_DIR
    DATA_DIR: Path = DATA_DIR
    EXPORTS_DIR: Path = EXPORTS_DIR
    
    # Environment
    ENVIRONMENT: str = Field(default_factory=lambda: os.getenv("ENVIRONMENT", "development"))
    DEBUG: bool = Field(
        default_factory=lambda: os.getenv("ENVIRONMENT", "development").lower()
        in ("development", "dev", "local", "test")
        and os.getenv("DEBUG", "true").lower() in ("true", "1", "yes")
    )
    # Dev auth bypass is strictly disabled outside local/dev/test environments
    AUTH_DEV_MODE: bool = Field(
        default_factory=lambda: os.getenv("ENVIRONMENT", "development").lower()
        in ("development", "dev", "local", "test")
        and os.getenv("AUTH_DEV_MODE", "true").lower() in ("true", "1", "yes")
    )

    @property
    def is_dev_environment(self) -> bool:
        return self.ENVIRONMENT.lower() in ("development", "dev", "local", "test")


settings = Settings()
