import json
import asyncio
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation
from app.models.models import User
from app.schemas.schemas import ValidationSessionResponse, AgentExecutionResponse
from app.services.validation_service import ValidationService

router = APIRouter(prefix="/validations", tags=["Validations"])


@router.get("/{validation_id}", response_model=ValidationSessionResponse)
def get_validation(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_owned_validation(db, validation_id, current_user)


@router.get("/{validation_id}/agents", response_model=List[AgentExecutionResponse])
def get_validation_agents(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    executions = ValidationService.get_agent_executions(db, validation_id)
    result = []
    for e in executions:
        result.append(
            AgentExecutionResponse(
                id=e.id,
                validation_id=e.validation_id,
                agent_id=e.agent_id,
                agent_name=e.agent.agent_name if e.agent else "AI Agent",
                agent_type=e.agent.agent_type if e.agent else "agent",
                status=e.status,
                progress_percentage=e.progress_percentage,
                input_data=e.input_data or {},
                output_data=e.output_data or {},
                error_message=e.error_message,
                started_at=e.started_at,
                completed_at=e.completed_at,
            )
        )
    return result


@router.post("/{validation_id}/cancel", response_model=ValidationSessionResponse)
def cancel_validation(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    session = ValidationService.cancel_validation(db, validation_id)
    if not session:
        raise HTTPException(status_code=404, detail="Validation session not found.")
    return session


@router.get("/{validation_id}/events")
async def stream_validation_events(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Authenticated Server-Sent Events (SSE) endpoint for Live AI Agent Command Center.
    Uses standard Authorization: Bearer header (via fetch streaming) — never exposes JWTs in URLs or logs.
    """
    session = get_owned_validation(db, validation_id, current_user)
    startup = session.startup
    s_name = startup.startup_name if startup else "Startup"
    s_industry = startup.industry if startup else "target sector"
    s_market = startup.target_market if startup else "target market"

    async def event_generator():
        stages = [
            ("01. INGESTION", 15, f"Loaded startup context for {s_name} ({s_industry})."),
            ("02. COMPETITORS", 35, f"Mapping competitive landscape for {s_name} in {s_market}."),
            ("03. MODELING", 58, f"Calculating deterministic 12-month projections for {s_name}."),
            ("04. AUDIT", 78, f"Auditing evidence readiness for {s_name} claims."),
            ("05. DEBATE", 92, f"Synthesizing optimist vs. skeptic arguments for {s_name}."),
            ("06. REPORT", 100, f"Validation session ready for {s_name}."),
        ]
        for stage_name, pct, msg in stages:
            payload = {
                "validation_id": validation_id,
                "startup_name": s_name,
                "stage": stage_name,
                "progress": pct,
                "message": msg,
            }
            yield f"data: {json.dumps(payload)}\n\n"
            await asyncio.sleep(0.25)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
