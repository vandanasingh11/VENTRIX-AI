from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.models import StartupIdea, AuditEvent
from app.schemas.schemas import StartupCreate, StartupUpdate


class StartupService:
    @staticmethod
    def create_startup(db: Session, user_id: str, data: StartupCreate) -> StartupIdea:
        startup = StartupIdea(
            user_id=user_id,
            startup_name=data.startup_name.strip(),
            description=data.description.strip(),
            industry=data.industry.strip(),
            target_audience=data.target_audience.strip(),
            target_market=data.target_market.strip(),
            business_model=data.business_model.strip(),
            estimated_budget=data.estimated_budget or "₹50 Lakhs ($60K) - Seed Round",
            currency=data.currency or "INR",
            additional_information=data.additional_information,
            status="active",
        )
        db.add(startup)
        db.commit()
        db.refresh(startup)

        audit = AuditEvent(
            user_id=user_id,
            action="STARTUP_CREATED",
            resource_type="startup",
            resource_id=startup.id,
            details={"startup_name": startup.startup_name},
        )
        db.add(audit)
        db.commit()

        return startup

    @staticmethod
    def get_user_startups(db: Session, user_id: str) -> List[StartupIdea]:
        return db.query(StartupIdea).filter(
            StartupIdea.user_id == user_id
        ).order_by(StartupIdea.created_at.desc()).all()

    @staticmethod
    def get_startup(db: Session, startup_id: str, user_id: Optional[str] = None) -> Optional[StartupIdea]:
        query = db.query(StartupIdea).filter(StartupIdea.id == startup_id)
        if user_id:
            query = query.filter(StartupIdea.user_id == user_id)
        return query.first()

    @staticmethod
    def update_startup(db: Session, startup_id: str, user_id: str, data: StartupUpdate) -> Optional[StartupIdea]:
        startup = StartupService.get_startup(db, startup_id, user_id)
        if not startup:
            return None

        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(startup, field, value)

        db.commit()
        db.refresh(startup)
        return startup
