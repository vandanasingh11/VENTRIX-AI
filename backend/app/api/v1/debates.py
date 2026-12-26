from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation, get_owned_debate
from app.models.models import User, DebateSession, DebateMessage
from app.schemas.schemas import (
    DebateCreateRequest,
    DebateMessageCreate,
    DebateSessionResponse,
    DebateMessageResponse,
)
from app.services.debate_service import DebateService

router = APIRouter(prefix="/debates", tags=["Debates"])


@router.post("", response_model=DebateSessionResponse, status_code=status.HTTP_201_CREATED)
def get_or_create_debate(
    req: DebateCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = get_owned_validation(db, req.validation_id, current_user)
    startup = session.startup
    s_name = startup.startup_name if startup else "this venture"
    s_industry = startup.industry if startup else "its sector"
    s_market = startup.target_market if startup else "its target market"
    s_model = startup.business_model if startup else "its business model"
    debate = DebateService.get_debate(db, req.validation_id)
    if not debate:
        debate = DebateSession(
            validation_id=req.validation_id,
            status="completed",
            judge_verdict=(
                f"CONDITIONAL PROCEED: Validate customer retention and real unit economics for {s_name} "
                f"in {s_market} before scaling."
            ),
            final_recommendations=[
                f"Validate {s_model} pricing directly with early customers in {s_market}.",
                f"Benchmark {s_name} against active {s_industry} alternatives.",
            ],
        )
        db.add(debate)
        db.commit()
        db.refresh(debate)

        m1 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="optimist",
            message_type="opening",
            content=f"{s_name} targets a clear opportunity in {s_industry} ({s_market}) with a structured {s_model} approach.",
            evidence_references=["Submitted Startup Brief"],
            sequence_number=1,
        )
        m2 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="skeptic",
            message_type="counterargument",
            content=f"Acquisition efficiency, competitive response in {s_industry}, and retention under {s_model} require empirical validation.",
            evidence_references=["Unverified Evidence Audit"],
            sequence_number=2,
        )
        db.add_all([m1, m2])
        db.commit()
        db.refresh(debate)

    messages = [DebateMessageResponse.model_validate(m) for m in debate.messages]
    resp = DebateSessionResponse.model_validate(debate)
    resp.messages = messages
    return resp


@router.get("/{debate_id}", response_model=DebateSessionResponse)
def get_debate_by_id(
    debate_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debate = get_owned_debate(db, debate_id, current_user)
    messages = [DebateMessageResponse.model_validate(m) for m in debate.messages]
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
    debate = get_owned_debate(db, debate_id, current_user)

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
