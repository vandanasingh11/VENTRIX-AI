import os
import secrets
from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import User, AuditEvent
from app.core.security import hash_password, verify_password, create_access_token
from app.schemas.schemas import UserCreate, UserLogin, Token, UserResponse


class AuthService:
    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email.lower().strip()).first()

    @staticmethod
    def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def create_user(db: Session, user_in: UserCreate) -> User:
        user = User(
            full_name=user_in.full_name.strip(),
            email=user_in.email.lower().strip(),
            password_hash=hash_password(user_in.password),
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        # Audit
        audit = AuditEvent(
            user_id=user.id,
            action="USER_REGISTERED",
            resource_type="user",
            resource_id=user.id,
            details={"email": user.email},
        )
        db.add(audit)
        db.commit()

        return user

    @staticmethod
    def authenticate_user(db: Session, login_in: UserLogin) -> Optional[Token]:
        user = AuthService.get_user_by_email(db, login_in.email)
        if not user or not verify_password(login_in.password, user.password_hash):
            return None
        
        token_str = create_access_token(user.id)
        user_resp = UserResponse.model_validate(user)

        # Audit
        audit = AuditEvent(
            user_id=user.id,
            action="USER_LOGIN",
            resource_type="user",
            resource_id=user.id,
            details={"email": user.email},
        )
        db.add(audit)
        db.commit()

        return Token(
            access_token=token_str,
            token_type="bearer",
            expires_in=60 * 24 * 7 * 60,
            user=user_resp,
        )

    @staticmethod
    def get_or_create_demo_user(db: Session) -> User:
        """Returns or creates the default development demo user."""
        demo_email = "operator@ventrix.ai"
        user = AuthService.get_user_by_email(db, demo_email)
        if not user:
            demo_password = os.getenv("DEMO_USER_PASSWORD") or secrets.token_urlsafe(16)
            user = User(
                full_name="Mission Operator",
                email=demo_email,
                password_hash=hash_password(demo_password),
                is_active=True,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        return user
