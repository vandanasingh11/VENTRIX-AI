from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from app.models.models import (
    ValidationReport,
    MarketAnalysis,
    CompetitorAnalysis,
    Competitor,
    SWOTAnalysis,
    RiskAssessment,
    EvidenceClaim,
    ResearchSource,
    ValidationSession,
)


class ReportService:
    @staticmethod
    def get_report(db: Session, validation_id: str) -> Optional[ValidationReport]:
        report = db.query(ValidationReport).filter(
            ValidationReport.validation_id == validation_id
        ).first()
        if not report and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            report = db.query(ValidationReport).first()
        return report

    @staticmethod
    def get_market_analysis(db: Session, validation_id: str) -> Optional[MarketAnalysis]:
        res = db.query(MarketAnalysis).filter(
            MarketAnalysis.validation_id == validation_id
        ).first()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(MarketAnalysis).first()
        return res

    @staticmethod
    def get_competitor_analysis(db: Session, validation_id: str) -> Optional[CompetitorAnalysis]:
        res = db.query(CompetitorAnalysis).filter(
            CompetitorAnalysis.validation_id == validation_id
        ).first()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(CompetitorAnalysis).first()
        return res

    @staticmethod
    def get_swot_analysis(db: Session, validation_id: str) -> Optional[SWOTAnalysis]:
        res = db.query(SWOTAnalysis).filter(
            SWOTAnalysis.validation_id == validation_id
        ).first()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(SWOTAnalysis).first()
        return res

    @staticmethod
    def get_risks(db: Session, validation_id: str) -> List[RiskAssessment]:
        res = db.query(RiskAssessment).filter(
            RiskAssessment.validation_id == validation_id
        ).all()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(RiskAssessment).all()
        return res

    @staticmethod
    def get_evidence_claims(db: Session, validation_id: str) -> List[EvidenceClaim]:
        res = db.query(EvidenceClaim).filter(
            EvidenceClaim.validation_id == validation_id
        ).all()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(EvidenceClaim).all()
        return res

    @staticmethod
    def get_research_sources(db: Session, validation_id: str) -> List[ResearchSource]:
        return db.query(ResearchSource).filter(
            ResearchSource.validation_id == validation_id
        ).all()
