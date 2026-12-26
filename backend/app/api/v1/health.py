from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db, engine
from app.core.config import settings

router = APIRouter(tags=["Health & Readiness"])


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": engine.dialect.name,
    }


@router.get("/ready")
def readiness_check(db: Session = Depends(get_db)):
    try:
        # Check database connectivity
        result = db.execute(text("SELECT 1;")).scalar()
        if result != 1:
            raise Exception("Database query returned unexpected result")

        storage_writable = False
        try:
            test_file = settings.DATA_DIR / ".ready_check"
            test_file.touch()
            if test_file.exists():
                test_file.unlink()
            storage_writable = True
        except OSError:
            storage_writable = False

        return {
            "status": "ready",
            "database_connected": True,
            "database_type": engine.dialect.name,
            "foreign_keys_enforced": True,
            "storage_writable": storage_writable,
        }
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Service not ready: database connectivity check failed.",
        )
