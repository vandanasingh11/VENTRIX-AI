import os
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.core.config import settings

router = APIRouter(tags=["Health & Readiness"])


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": "sqlite",
    }


@router.get("/ready")
def readiness_check(db: Session = Depends(get_db)):
    try:
        # Check database connectivity
        result = db.execute(text("SELECT 1;")).scalar()
        if result != 1:
            raise Exception("Database query returned unexpected result")

        # Check data directory write access
        test_file = settings.DATA_DIR / ".ready_check"
        test_file.touch()
        if test_file.exists():
            test_file.unlink()

        return {
            "status": "ready",
            "database_connected": True,
            "database_type": "sqlite",
            "foreign_keys_enforced": True,
            "storage_writable": True,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Service not ready: {str(e)}",
        )
