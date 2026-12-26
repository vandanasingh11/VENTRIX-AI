from typing import Optional
from fastapi import Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import decode_token
from app.core.config import settings
from app.models.models import (
    User,
    StartupIdea,
    ValidationSession,
    SimulationResult,
    DebateSession,
    PitchDeck,
    GeneratedExport,
)
from app.services.auth_service import AuthService


def get_current_user(
    db: Session = Depends(get_db),
    authorization: Optional[str] = Header(None),
) -> User:
    """
    Extracts current authenticated user from Bearer token.
    In development AUTH_DEV_MODE only, if authorization header is absent, defaults to the demo operator user.
    In production/staging, missing or invalid tokens strictly raise HTTP 401.
    """
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        payload = decode_token(token)
        if payload and "sub" in payload:
            user = AuthService.get_user_by_id(db, payload["sub"])
            if user and user.is_active:
                return user

    if settings.AUTH_DEV_MODE and settings.is_dev_environment:
        return AuthService.get_or_create_demo_user(db)

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication credentials were not provided or have expired.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def _assert_startup_owner(startup: Optional[StartupIdea], current_user: User, resource_label: str) -> None:
    if not startup or startup.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"You do not have permission to access this {resource_label}.",
        )


def get_owned_validation(db: Session, validation_id: str, current_user: User) -> ValidationSession:
    session = db.query(ValidationSession).filter(ValidationSession.id == validation_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Validation session not found.")
    _assert_startup_owner(session.startup, current_user, "validation session")
    return session


def get_owned_simulation(db: Session, simulation_id: str, current_user: User) -> SimulationResult:
    sim = db.query(SimulationResult).filter(SimulationResult.id == simulation_id).first()
    if not sim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Simulation result not found.")
    _assert_startup_owner(
        sim.validation_session.startup if sim.validation_session else None,
        current_user,
        "simulation result",
    )
    return sim


def get_owned_debate(db: Session, debate_or_validation_id: str, current_user: User) -> DebateSession:
    debate = db.query(DebateSession).filter(DebateSession.id == debate_or_validation_id).first()
    if not debate:
        debate = db.query(DebateSession).filter(DebateSession.validation_id == debate_or_validation_id).first()
    if not debate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Debate session not found.")
    _assert_startup_owner(
        debate.validation_session.startup if debate.validation_session else None,
        current_user,
        "debate session",
    )
    return debate


def get_owned_deck(db: Session, deck_or_validation_id: str, current_user: User) -> PitchDeck:
    deck = db.query(PitchDeck).filter(PitchDeck.id == deck_or_validation_id).first()
    if not deck:
        deck = db.query(PitchDeck).filter(PitchDeck.validation_id == deck_or_validation_id).first()
    if not deck:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pitch deck not found.")
    _assert_startup_owner(
        deck.validation_session.startup if deck.validation_session else None,
        current_user,
        "pitch deck",
    )
    return deck


def get_owned_export(db: Session, export_id: str, current_user: User) -> GeneratedExport:
    export_record = db.query(GeneratedExport).filter(GeneratedExport.id == export_id).first()
    if not export_record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Export job not found.")
    deck = export_record.pitch_deck
    startup = deck.validation_session.startup if deck and deck.validation_session else None
    _assert_startup_owner(startup, current_user, "export artifact")
    return export_record
