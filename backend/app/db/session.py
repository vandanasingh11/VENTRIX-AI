import os
from pathlib import Path
from typing import Generator
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings

# Ensure data directory exists
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)

# Build SQLite engine with connection pool and thread safety
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={
        "check_same_thread": False,
        "timeout": settings.SQLITE_TIMEOUT,
    },
    pool_pre_ping=True,
    echo=False,
)


@event.listens_for(engine, "connect")
def configure_sqlite_connection(dbapi_connection, connection_record):
    """
    Enforce foreign keys, WAL journal mode, and busy timeout on every SQLite connection.
    This guarantees referential integrity, concurrency performance, and crash resilience.
    """
    cursor = dbapi_connection.cursor()
    # 1. Enforce Foreign Keys
    cursor.execute("PRAGMA foreign_keys=ON")
    # 2. Enable Write-Ahead Logging (WAL) for superior concurrent read/write throughput
    if settings.SQLITE_WAL_MODE:
        cursor.execute("PRAGMA journal_mode=WAL")
    # 3. Configure busy timeout (milliseconds)
    timeout_ms = int(settings.SQLITE_TIMEOUT * 1000)
    cursor.execute(f"PRAGMA busy_timeout={timeout_ms}")
    cursor.close()


# Session factory - independent sessions per request / worker
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,
)


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency yielding a clean database session per request with automatic cleanup.
    """
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
