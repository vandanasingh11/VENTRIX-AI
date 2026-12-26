from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.models import DebateSession, DebateMessage


class DebateService:
    @staticmethod
    def get_debate(db: Session, validation_id: str) -> Optional[DebateSession]:
        return db.query(DebateSession).filter(
            DebateSession.validation_id == validation_id
        ).first()

    @staticmethod
    def get_messages(db: Session, debate_session_id: str) -> List[DebateMessage]:
        return db.query(DebateMessage).filter(
            DebateMessage.debate_session_id == debate_session_id
        ).order_by(DebateMessage.sequence_number.asc()).all()
