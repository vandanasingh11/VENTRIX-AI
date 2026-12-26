import json
import sys
import tempfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.config import settings
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import *  # noqa: F401,F403
from app.services.validation_service import _format_money, _parse_budget_amount

FORBIDDEN_CAMPUS_TERMS = [
    "campusbite",
    "hostel",
    "dining pass",
    "mess quality",
    "dabba",
    "swiggy",
    "zomato",
    "aishe",
    "dorm captain",
    "₹120",
]


@pytest.fixture()
def test_client(monkeypatch):
    tmp_dir = tempfile.mkdtemp()
    db_path = Path(tmp_dir) / "dynamic_val_test.db"
    test_engine = create_engine(
        f"sqlite:///{db_path.as_posix()}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(test_engine, "connect")
    def _set_fk(dbapi_connection, _):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=test_engine)
    TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine, expire_on_commit=False)

    def override_get_db():
        db = TestSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "AUTH_DEV_MODE", False)

    client = TestClient(app)
    try:
        yield client
    finally:
        app.dependency_overrides.pop(get_db, None)
        test_engine.dispose()


def _auth_headers(client: TestClient, name: str, email: str, password: str) -> dict:
    assert client.post("/api/v1/auth/register", json={"full_name": name, "email": email, "password": password}).status_code == 201
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _assert_no_campus_leak(payload_obj, label: str):
    blob = json.dumps(payload_obj, default=str).lower()
    for term in FORBIDDEN_CAMPUS_TERMS:
        assert term not in blob, f"Found forbidden CampusBite term '{term}' in {label}"


def test_freshroute_and_distinct_startup_no_contamination(test_client: TestClient):
    headers = _auth_headers(test_client, "Founder One", "founder1@example.com", "StrongPass123!")

    # Brand new user must see empty dashboard (NOT CampusBite)
    dash_empty = test_client.get("/api/v1/dashboard", headers=headers)
    assert dash_empty.status_code == 200
    assert dash_empty.json()["active_startup"] is None

    # TEST 1: Submit FreshRoute
    r_fr = test_client.post(
        "/api/v1/startups",
        headers=headers,
        json={
            "startup_name": "FreshRoute",
            "description": "Farm-to-home grocery delivery connecting local farms directly with urban households.",
            "industry": "FoodTech / Micro-Logistics",
            "target_audience": "Urban families buying fresh produce",
            "target_market": "Indian Tier 1 and Tier 2 cities",
            "business_model": "Subscription",
            "estimated_budget": "₹10,00,000",
            "currency": "INR",
        },
    )
    assert r_fr.status_code == 201
    fr_id = r_fr.json()["id"]

    r_fr_val = test_client.post(f"/api/v1/startups/{fr_id}/validations", headers=headers)
    assert r_fr_val.status_code == 201
    fr_val_id = r_fr_val.json()["id"]
    assert r_fr_val.json()["status"] == "completed"

    fr_report = test_client.get(f"/api/v1/reports/{fr_val_id}", headers=headers)
    assert fr_report.status_code == 200
    fr_data = fr_report.json()
    assert fr_data["startup"]["startup_name"] == "FreshRoute"
    assert "FreshRoute" in fr_data["report"]["executive_summary"]
    assert "Indian Tier 1 and Tier 2 cities" in fr_data["report"]["market_summary"]
    _assert_no_campus_leak(fr_data, "FreshRoute report")

    fr_deck = test_client.get(f"/api/v1/decks/{fr_val_id}", headers=headers)
    assert fr_deck.status_code == 200
    assert "FreshRoute" in fr_deck.json()["title"]
    _assert_no_campus_leak(fr_deck.json(), "FreshRoute deck")

    fr_debate = test_client.get(f"/api/v1/debates/{fr_val_id}", headers=headers)
    assert fr_debate.status_code == 200
    assert "FreshRoute" in json.dumps(fr_debate.json())
    _assert_no_campus_leak(fr_debate.json(), "FreshRoute debate")

    fr_agents = test_client.get(f"/api/v1/validations/{fr_val_id}/agents", headers=headers)
    assert fr_agents.status_code == 200
    assert all(a["input_data"]["startup_name"] == "FreshRoute" for a in fr_agents.json())

    # TEST 2: Submit a completely different startup (GridPulse)
    r_gp = test_client.post(
        "/api/v1/startups",
        headers=headers,
        json={
            "startup_name": "GridPulse",
            "description": "B2B solar microgrid monitoring and load-balancing analytics for factories.",
            "industry": "CleanTech SaaS",
            "target_audience": "Industrial facility managers",
            "target_market": "Germany and EU",
            "business_model": "Pure B2B License",
            "estimated_budget": "250000",
            "currency": "EUR",
        },
    )
    assert r_gp.status_code == 201
    gp_id = r_gp.json()["id"]
    gp_val_id = test_client.post(f"/api/v1/startups/{gp_id}/validations", headers=headers).json()["id"]

    gp_report = test_client.get(f"/api/v1/reports/{gp_val_id}", headers=headers).json()
    assert gp_report["startup"]["startup_name"] == "GridPulse"
    assert "GridPulse" in gp_report["report"]["executive_summary"]
    assert "freshroute" not in json.dumps(gp_report).lower()
    _assert_no_campus_leak(gp_report, "GridPulse report")

    # TEST 3: Confirm FreshRoute report is still uncontaminated after GridPulse ran
    fr_report_again = test_client.get(f"/api/v1/reports/{fr_val_id}", headers=headers).json()
    assert fr_report_again["startup"]["startup_name"] == "FreshRoute"
    assert "gridpulse" not in json.dumps(fr_report_again).lower()

    # TEST 10: User B cannot access FreshRoute or GridPulse
    headers_b = _auth_headers(test_client, "Other User", "other@example.com", "OtherPass456!")
    assert test_client.get(f"/api/v1/reports/{fr_val_id}", headers=headers_b).status_code == 403
    assert test_client.get(f"/api/v1/decks/{fr_val_id}", headers=headers_b).status_code == 403


def test_inr_parsing_formatting_and_validation(test_client: TestClient):
    assert _parse_budget_amount("₹5,000") == 5000.0
    assert _parse_budget_amount("₹1,00,000") == 100000.0
    assert _parse_budget_amount("₹10,00,000") == 1000000.0
    assert _parse_budget_amount("1250.50") == 1250.50
    assert _parse_budget_amount("50 Lakhs") == 5000000.0

    assert _format_money(5000, "INR") == "₹5,000"
    assert _format_money(100000, "INR") == "₹1,00,000"
    assert _format_money(1000000, "INR") == "₹10,00,000"
    assert _format_money(1250.5, "INR") == "₹1,250.50"

    headers = _auth_headers(test_client, "Fin Tester", "fin@example.com", "FinPass123!")

    # Reject short description
    r_bad = test_client.post(
        "/api/v1/startups",
        headers=headers,
        json={
            "startup_name": "TooShort",
            "description": "short",
            "industry": "SaaS",
            "target_audience": "All",
            "target_market": "India",
            "business_model": "Subscription",
        },
    )
    assert r_bad.status_code == 422

    # Decimal subscription price update accepted and negative rejected
    st_id = test_client.post(
        "/api/v1/startups",
        headers=headers,
        json={
            "startup_name": "DecimalCo",
            "description": "Testing flexible INR amounts and decimal financial assumptions.",
            "industry": "FinTech",
            "target_audience": "Retail shops",
            "target_market": "India",
            "business_model": "Subscription",
            "estimated_budget": "₹1,00,000",
            "currency": "INR",
        },
    ).json()["id"]
    val_id = test_client.post(f"/api/v1/startups/{st_id}/validations", headers=headers).json()["id"]

    r_fin_ok = test_client.put(
        f"/api/v1/financial-models/{val_id}/assumptions",
        headers=headers,
        json={"subscription_price": 1250.50, "fixed_monthly_cost": 100000.25},
    )
    assert r_fin_ok.status_code == 200
    assert r_fin_ok.json()["fixed_monthly_cost"] == 100000.25

    r_fin_neg = test_client.put(
        f"/api/v1/financial-models/{val_id}/assumptions",
        headers=headers,
        json={"subscription_price": -100},
    )
    assert r_fin_neg.status_code == 422
