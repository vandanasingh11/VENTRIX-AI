from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation
from app.models.models import User
from app.schemas.schemas import EvidenceClaimResponse, StartupResponse, ValidationReportResponse
from app.services.report_service import ReportService

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/{validation_id}")
def get_report(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = get_owned_validation(db, validation_id, current_user)
    startup = session.startup
    report = ReportService.get_report(db, validation_id)
    market = ReportService.get_market_analysis(db, validation_id)
    competitor = ReportService.get_competitor_analysis(db, validation_id)
    swot = ReportService.get_swot_analysis(db, validation_id)
    risks = ReportService.get_risks(db, validation_id)
    evidence = ReportService.get_evidence_claims(db, validation_id)

    if not report and not market:
        raise HTTPException(status_code=404, detail="No intelligence report found for this validation.")

    report_payload = None
    if report:
        report_resp = ValidationReportResponse.model_validate(report)
        report_resp.startup_name = startup.startup_name if startup else None
        report_payload = report_resp

    return {
        "startup": StartupResponse.model_validate(startup) if startup else None,
        "validation_id": session.id,
        "validation_status": session.status,
        "report": report_payload,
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
                source_title=c.source.source_title if c.source else "Pending primary source",
                source_url=c.source.source_url if c.source else "",
                evidence_status=c.evidence_status,
                confidence_score=c.confidence_score,
                verification_notes=c.verification_notes,
                created_at=c.created_at,
            )
        )
    return result
