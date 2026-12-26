import pytest
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.db.session import SessionLocal
from app.models.models import StartupIdea, ValidationSession
from app.api.v1.health import health_check, readiness_check
from app.api.v1.dashboard import get_dashboard_data
from app.api.v1.startups import list_startups, create_startup, initialize_validation
from app.api.v1.reports import get_report, get_report_evidence
from app.api.v1.financial import get_financial_model, update_assumptions
from app.api.v1.simulations import trigger_monte_carlo
from app.api.v1.decks import get_deck, export_presentation
from app.schemas.schemas import StartupCreate, FinancialAssumptionsUpdate, SimulationCreateRequest, ExportJobCreate
from app.services.auth_service import AuthService


@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def user(db):
    return AuthService.get_or_create_demo_user(db)


def test_health_endpoint():
    res = health_check()
    assert res["status"] == "healthy"
    assert res["database"] == "sqlite"


def test_readiness_endpoint(db):
    res = readiness_check(db=db)
    assert res["status"] == "ready"
    assert res["database_connected"] is True
    assert res["database_type"] == "sqlite"


def test_dashboard_endpoint(db, user):
    res = get_dashboard_data(db=db, current_user=user)
    assert "active_startup" in res
    assert "viability_index" in res
    assert "cash_trajectory" in res
    assert "system_telemetry" in res
    assert res["active_startup"]["id"] is not None


def test_list_and_create_startups(db, user):
    startups = list_startups(db=db, current_user=user)
    assert len(startups) >= 1
    assert any(s.startup_name == "CampusBite" for s in startups)

    # Create new startup
    new_in = StartupCreate(
        startup_name="Ventrix Velocity AI",
        description="Autonomous developer tooling and test synthesis.",
        industry="DevTools",
        target_audience="Engineers",
        target_market="Global",
        business_model="SaaS",
    )
    created = create_startup(startup_in=new_in, db=db, current_user=user)
    assert created.id is not None
    assert created.startup_name == "Ventrix Velocity AI"


def test_validation_and_report_endpoints(db, user):
    campusbite = db.query(StartupIdea).filter(StartupIdea.startup_name == "CampusBite").first()
    assert campusbite is not None

    val = initialize_validation(startup_id=campusbite.id, db=db, current_user=user)
    assert val.id is not None
    assert val.status == "completed"

    # Fetch report for the seeded completed validation
    seeded_val = db.query(ValidationSession).filter(
        ValidationSession.startup_id == campusbite.id,
        ValidationSession.status == "completed",
    ).first()
    assert seeded_val is not None

    report_data = get_report(validation_id=seeded_val.id, db=db, current_user=user)
    assert report_data["report"] is not None
    assert report_data["market"] is not None

    evidence = get_report_evidence(validation_id=seeded_val.id, db=db, current_user=user)
    assert len(evidence) >= 1


def test_financial_and_simulation_endpoints(db, user):
    campusbite = db.query(StartupIdea).filter(StartupIdea.startup_name == "CampusBite").first()
    assert campusbite is not None
    seeded_val = db.query(ValidationSession).filter(
        ValidationSession.startup_id == campusbite.id,
        ValidationSession.status == "completed",
    ).first()
    assert seeded_val is not None
    val_id = seeded_val.id

    fin_model = get_financial_model(validation_id=val_id, db=db, current_user=user)
    assert fin_model["assumptions"] is not None

    # Update assumption
    updated = update_assumptions(
        validation_id=val_id,
        updates=FinancialAssumptionsUpdate(subscription_price=3500),
        db=db,
        current_user=user,
    )
    assert updated.subscription_price == 3500

    # Run Monte Carlo
    sim_req = SimulationCreateRequest(
        validation_id=val_id,
        simulation_count=1000,
        random_seed=123,
    )
    sim_res = trigger_monte_carlo(req=sim_req, db=db, current_user=user)
    assert sim_res.simulation_count == 1000
    assert len(sim_res.distribution_data) == 20


def test_pitch_deck_and_export_endpoints(db, user):
    campusbite = db.query(StartupIdea).filter(StartupIdea.startup_name == "CampusBite").first()
    assert campusbite is not None
    seeded_val = db.query(ValidationSession).filter(
        ValidationSession.startup_id == campusbite.id,
        ValidationSession.status == "completed",
    ).first()
    assert seeded_val is not None
    val_id = seeded_val.id

    deck = get_deck(deck_id=val_id, db=db, current_user=user)
    assert deck.id is not None
    assert len(deck.slides) == 10

    export_res = export_presentation(
        deck_id=deck.id,
        req=ExportJobCreate(deck_id=deck.id, export_type="pptx"),
        db=db,
        current_user=user,
    )
    assert export_res.export_type == "pptx"
    assert export_res.file_size > 0
    assert Path(export_res.file_path).exists()
