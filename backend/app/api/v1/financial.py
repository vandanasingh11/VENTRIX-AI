from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation
from app.models.models import User
from app.schemas.schemas import (
    FinancialAssumptionsUpdate,
    FinancialAssumptionsResponse,
    FinancialScenarioResponse,
)
from app.services.financial_service import FinancialService

router = APIRouter(prefix="/financial-models", tags=["Financial Models"])


@router.get("/{validation_id}")
def get_financial_model(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    assumptions = FinancialService.get_assumptions(db, validation_id)
    if not assumptions:
        assumptions = FinancialService.update_assumptions(db, validation_id, FinancialAssumptionsUpdate())

    scenarios = FinancialService.recalculate_scenarios(db, validation_id)

    return {
        "assumptions": assumptions,
        "scenarios": scenarios,
    }


@router.put("/{validation_id}/assumptions", response_model=FinancialAssumptionsResponse)
def update_assumptions(
    validation_id: str,
    updates: FinancialAssumptionsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    return FinancialService.update_assumptions(db, validation_id, updates)


@router.post("/{validation_id}/recalculate", response_model=List[FinancialScenarioResponse])
def recalculate_model(
    validation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, validation_id, current_user)
    return FinancialService.recalculate_scenarios(db, validation_id)
