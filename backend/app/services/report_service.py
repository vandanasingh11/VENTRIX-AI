from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.models import (
    ValidationReport,
    MarketAnalysis,
    CompetitorAnalysis,
    SWOTAnalysis,
    RiskAssessment,
    EvidenceClaim,
    ResearchSource,
)


class ReportService:
    @staticmethod
    def get_report(db: Session, validation_id: str) -> Optional[ValidationReport]:
        return db.query(ValidationReport).filter(
            ValidationReport.validation_id == validation_id
        ).first()

    @staticmethod
    def get_market_analysis(db: Session, validation_id: str) -> Optional[MarketAnalysis]:
        return db.query(MarketAnalysis).filter(
            MarketAnalysis.validation_id == validation_id
        ).first()

    @staticmethod
    def get_competitor_analysis(db: Session, validation_id: str) -> Optional[CompetitorAnalysis]:
        return db.query(CompetitorAnalysis).filter(
            CompetitorAnalysis.validation_id == validation_id
        ).first()

    @staticmethod
    def get_swot_analysis(db: Session, validation_id: str) -> Optional[SWOTAnalysis]:
        return db.query(SWOTAnalysis).filter(
            SWOTAnalysis.validation_id == validation_id
        ).first()

    @staticmethod
    def get_risks(db: Session, validation_id: str) -> List[RiskAssessment]:
        return db.query(RiskAssessment).filter(
            RiskAssessment.validation_id == validation_id
        ).all()

    @staticmethod
    def get_evidence_claims(db: Session, validation_id: str) -> List[EvidenceClaim]:
        return db.query(EvidenceClaim).filter(
            EvidenceClaim.validation_id == validation_id
        ).all()

    @staticmethod
    def get_research_sources(db: Session, validation_id: str) -> List[ResearchSource]:
        return db.query(ResearchSource).filter(
            ResearchSource.validation_id == validation_id
        ).all()
