from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.models import User, DebateSession, DebateMessage
from app.schemas.schemas import DebateCreateRequest, DebateMessageCreate, DebateSessionResponse, DebateMessageResponse
from app.services.debate_service import DebateService

router = APIRouter(prefix="/debates", tags=["Debates"])


@router.post("", response_model=DebateSessionResponse, status_code=status.HTTP_201_CREATED)
def get_or_create_debate(
    req: DebateCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = DebateService.get_debate(db, req.validation_id)
    if not debate:
        # Create a default debate session for this validation
        debate = DebateSession(
            validation_id=req.validation_id,
            status="completed",
            judge_verdict="CONDITIONAL APPROVAL: Unit economics show robust defensibility. Validate customer retention across 90-day cycles.",
            final_recommendations=[
                "Secure initial institutional partner agreements before scaling operations.",
                "Maintain conservative fixed cost burn until customer lifetime value reaches 4.0x CAC.",
            ],
        )
        db.add(debate)
        db.commit()
        db.refresh(debate)

        # Seed initial opening argument and counter-argument
        m1 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="optimist",
            message_type="opening",
            content="Core thesis demonstrates superior unit economics and customer acquisition efficiency over incumbent delivery models.",
            evidence_references=["Market Demand Data", "Benchmarked Unit Margins"],
            sequence_number=1,
        )
        m2 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="skeptic",
            message_type="counterargument",
            content="Operational overhead and seasonal demand cycles present severe cash flow volatility during initial scale-up.",
            evidence_references=["Stress Test Scenario P10"],
            sequence_number=2,
        )
        db.add_all([m1, m2])
        db.commit()
        db.refresh(debate)
    
    messages = [
        DebateMessageResponse.model_validate(m) for m in debate.messages
    ]
    resp = DebateSessionResponse.model_validate(debate)
    resp.messages = messages
    return resp


@router.get("/{debate_id}", response_model=DebateSessionResponse)
def get_debate_by_id(
    debate_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(DebateSession).filter(DebateSession.id == debate_id).first()
    if not debate:
        # Also try lookup by validation_id
        debate = db.query(DebateSession).filter(DebateSession.validation_id == debate_id).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Debate session not found.")
    
    messages = [
        DebateMessageResponse.model_validate(m) for m in debate.messages
    ]
    resp = DebateSessionResponse.model_validate(debate)
    resp.messages = messages
    return resp


@router.post("/{debate_id}/messages", response_model=DebateMessageResponse, status_code=status.HTTP_201_CREATED)
def add_debate_message(
    debate_id: str,
    req: DebateMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = db.query(DebateSession).filter(DebateSession.id == debate_id).first()
    if not debate:
        # Try finding by validation_id
        debate = db.query(DebateSession).filter(DebateSession.validation_id == debate_id).first()
    if not debate:
        raise HTTPException(status_code=404, detail="Debate session not found.")

    seq = req.sequence_number
    if seq is None:
        seq = len(debate.messages) + 1

    msg = DebateMessage(
        debate_session_id=debate.id,
        agent_role=req.agent_role,
        message_type=req.message_type,
        content=req.content,
        evidence_references=req.evidence_references,
        sequence_number=seq,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return DebateMessageResponse.model_validate(msg)
