from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import (
    StartupCreate,
    StartupUpdate,
    StartupResponse,
    ValidationSessionResponse,
)
from app.services.startup_service import StartupService
from app.services.validation_service import ValidationService

router = APIRouter(prefix="/startups", tags=["Startups"])


@router.post("", response_model=StartupResponse, status_code=status.HTTP_201_CREATED)
def create_startup(
    startup_in: StartupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return StartupService.create_startup(db, current_user.id, startup_in)


@router.get("", response_model=List[StartupResponse])
def list_startups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return StartupService.get_user_startups(db, current_user.id)


@router.get("/{startup_id}", response_model=StartupResponse)
def get_startup(
    startup_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = StartupService.get_startup(db, startup_id, current_user.id)
    if not startup:
        raise HTTPException(status_code=404, detail="Startup idea not found.")
    return startup


@router.patch("/{startup_id}", response_model=StartupResponse)
def update_startup(
    startup_id: str,
    update_in: StartupUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = StartupService.update_startup(db, startup_id, current_user.id, update_in)
    if not startup:
        raise HTTPException(status_code=404, detail="Startup idea not found.")
    return startup


@router.post("/{startup_id}/validations", response_model=ValidationSessionResponse, status_code=status.HTTP_201_CREATED)
def initialize_validation(
    startup_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = StartupService.get_startup(db, startup_id, current_user.id)
    if not startup:
        raise HTTPException(status_code=404, detail="Startup idea not found.")
    return ValidationService.create_validation_session(db, startup_id)
