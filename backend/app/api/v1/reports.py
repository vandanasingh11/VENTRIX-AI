from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation
from app.models.models import User
from app.schemas.schemas import EvidenceClaimResponse
from app.services.report_service import ReportService

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/{validation_id}")
def get_report(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    report = ReportService.get_report(db, validation_id)
    market = ReportService.get_market_analysis(db, validation_id)
    competitor = ReportService.get_competitor_analysis(db, validation_id)
    swot = ReportService.get_swot_analysis(db, validation_id)
    risks = ReportService.get_risks(db, validation_id)
    evidence = ReportService.get_evidence_claims(db, validation_id)

    if not report and not market:
        raise HTTPException(status_code=404, detail="No intelligence report found for this validation.")

    return {
        "report": report,
        "market": market,
        "competitor": competitor,
        "swot": swot,
        "risks": risks,
        "evidence_claims": evidence,
    }


@router.get("/{validation_id}/evidence", response_model=List[EvidenceClaimResponse])
def get_report_evidence(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    claims = ReportService.get_evidence_claims(db, validation_id)
    result = []
    for c in claims:
        result.append(
            EvidenceClaimResponse(
                id=c.id,
                validation_id=c.validation_id,
                claim_text=c.claim_text,
                source_id=c.source_id,
                source_title=c.source.source_title if c.source else "Industry Telemetry",
                source_url=c.source.source_url if c.source else "https://ventrix.ai/sources/audit",
                evidence_status=c.evidence_status,
                confidence_score=c.confidence_score,
                verification_notes=c.verification_notes,
                created_at=c.created_at,
            )
        )
    return result
