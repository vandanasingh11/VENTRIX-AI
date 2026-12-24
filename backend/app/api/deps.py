from typing import Optional, Generator
from fastapi import Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import decode_token
from app.core.config import settings
from app.models.models import User
from app.services.auth_service import AuthService


def get_current_user(
    db: Session = Depends(get_db),
    authorization: Optional[str] = Header(None),
) -> User:
    """
    Extracts current authenticated user from Bearer token.
    In AUTH_DEV_MODE, if authorization header is absent, safely defaults to the demo operator user
    so frontend local development runs seamlessly without friction.
    """
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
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
