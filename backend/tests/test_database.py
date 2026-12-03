import pytest
import sys
from pathlib import Path

# Ensure backend root is on sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import IntegrityError
from app.db.base import Base
from app.models.models import (
    User,
    StartupIdea,
    ValidationSession,
    AIAgent,
    AgentExecution,
    FinancialAssumptions,
)
from app.core.security import hash_password, verify_password
from app.simulations.engine import FinancialEngine, MonteCarloEngine


@pytest.fixture
def db_session():
    """Provides a fresh, isolated temporary SQLite database session for testing."""
    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(test_engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=test_engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    session = TestingSessionLocal()

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=test_engine)


def test_user_password_hashing():
    pw = "SuperSecret2026!"
    hashed = hash_password(pw)
    assert hashed != pw
    assert verify_password(pw, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_sqlite_foreign_key_enforcement(db_session):
    # Attempting to insert a startup idea referencing a non-existent user must raise IntegrityError
    startup = StartupIdea(
        user_id="non-existent-user-uuid",
        startup_name="TestStartup",
        description="A great startup thesis description",
        industry="FoodTech",
        target_audience="Students",
        target_market="India",
        business_model="Subscription",
    )
    db_session.add(startup)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_user_and_startup_relationship(db_session):
    user = User(
        full_name="Alex Founder",
        email="alex@founder.ai",
        password_hash=hash_password("Pass123!"),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    startup = StartupIdea(
        user_id=user.id,
        startup_name="Ventrix Velocity",
        description="Autonomous developer tooling and test synthesis.",
        industry="DevTools",
        target_audience="Engineers",
        target_market="Global",
        business_model="SaaS",
    )
    db_session.add(startup)
    db_session.commit()
    db_session.refresh(startup)

    assert startup.id is not None
    assert startup.user_id == user.id
    assert startup.user.full_name == "Alex Founder"
    assert len(user.startup_ideas) == 1
    assert user.startup_ideas[0].startup_name == "Ventrix Velocity"


def test_financial_engine_deterministic_projections():
    result = FinancialEngine.calculate_12_month_projection(
        subscription_price=3000,
        initial_customers=100,
        growth_rate_pct=10.0,
        churn_rate_pct=2.0,
        fixed_cost=80000.0,
        variable_cost_per_customer=1200.0,
        marketing_budget=30000.0,
    )
    assert len(result["revenue_projection"]) == 12
    assert len(result["cost_projection"]) == 12
    assert len(result["profit_projection"]) == 12
    # Month 1 revenue: 100 * 3000 = 300,000
    assert result["revenue_projection"][0] == 300000.0
    # Month 1 costs: 80,000 + (100 * 1200) + 30,000 = 230,000
    assert result["cost_projection"][0] == 230000.0
    assert result["profit_projection"][0] == 70000.0
    assert result["break_even_month"] == 1


def test_monte_carlo_reproducibility():
    sim1 = MonteCarloEngine.run_simulation(
        subscription_price=3200,
        initial_customers=120,
        base_growth_rate=15.0,
        base_churn_rate=4.5,
        fixed_cost=95000.0,
        variable_cost=1650.0,
        iterations=1000,
        random_seed=999,
    )
    sim2 = MonteCarloEngine.run_simulation(
        subscription_price=3200,
        initial_customers=120,
        base_growth_rate=15.0,
        base_churn_rate=4.5,
        fixed_cost=95000.0,
        variable_cost=1650.0,
        iterations=1000,
        random_seed=999,
    )
    # Guaranteed mathematical reproducibility with identical inputs and seed
    assert sim1["probability_of_break_even"] == sim2["probability_of_break_even"]
    assert sim1["median_revenue"] == sim2["median_revenue"]
    assert sim1["confidence_interval"] == sim2["confidence_interval"]
    assert sim1["downside_exposure"] == sim2["downside_exposure"]
