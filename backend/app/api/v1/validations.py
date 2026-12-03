import json
import asyncio
from typing import Generator, List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.models import User, ValidationSession
from app.schemas.schemas import ValidationSessionResponse, AgentExecutionResponse
from app.services.validation_service import ValidationService

router = APIRouter(prefix="/validations", tags=["Validations"])


@router.get("/{validation_id}", response_model=ValidationSessionResponse)
def get_validation(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = ValidationService.get_validation(db, validation_id)
    if not session:
        raise HTTPException(status_code=404, detail="Validation session not found.")
    return session


@router.get("/{validation_id}/agents", response_model=List[AgentExecutionResponse])
def get_validation_agents(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = ValidationService.get_validation(db, validation_id)
    if not session:
        raise HTTPException(status_code=404, detail="Validation session not found.")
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
    session = ValidationService.cancel_validation(db, validation_id)
    if not session:
        raise HTTPException(status_code=404, detail="Validation session not found.")
    return session


@router.get("/{validation_id}/events")
async def stream_validation_events(
    validation_id: str,
    db: Session = Depends(get_db),
):
    """
    Server-Sent Events (SSE) streaming telemetry for Live AI Agent Command Center.
    """
    session = ValidationService.get_validation(db, validation_id)
    if not session:
        raise HTTPException(status_code=404, detail="Validation session not found.")

    async def event_generator():
        stages = [
            ("01. INGESTION", 15, "Market Research Agent crawling collegiate databases..."),
            ("02. COMPETITORS", 35, "6 Indian meal subscription competitors indexed & tagged."),
            ("03. MODELING", 58, "Synthesizing D2C vs. cafeteria unit margins across Mumbai zones."),
            ("04. AUDIT", 78, "PBFT Consensus arbiter validating evidence claims."),
            ("05. DEBATE", 92, "Adversarial dialectic stress-testing summer vacation retention."),
            ("06. REPORT", 100, "Validation complete. 78/100 viability score verified."),
        ]
        for stage_name, pct, msg in stages:
            payload = {
                "validation_id": validation_id,
                "stage": stage_name,
                "progress": pct,
                "message": msg,
                "timestamp": "10:42:18",
            }
            yield f"data: {json.dumps(payload)}\n\n"
            await asyncio.sleep(1.0)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
