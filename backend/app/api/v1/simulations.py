from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user, get_owned_validation, get_owned_simulation
from app.models.models import User
from app.schemas.schemas import SimulationCreateRequest, SimulationResultResponse
from app.services.financial_service import FinancialService

router = APIRouter(prefix="/simulations", tags=["Simulations"])


@router.post("", response_model=SimulationResultResponse, status_code=status.HTTP_201_CREATED)
def trigger_monte_carlo(
    req: SimulationCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_validation(db, req.validation_id, current_user)
    result = FinancialService.run_monte_carlo(
        db=db,
        validation_id=req.validation_id,
        iterations=req.simulation_count or 5000,
        random_seed=req.random_seed or 42,
    )
    return result


@router.get("/{simulation_id}", response_model=SimulationResultResponse)
def get_simulation_result(
    simulation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_owned_simulation(db, simulation_id, current_user)
