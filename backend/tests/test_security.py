import os
import subprocess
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


@pytest.fixture()
def isolated_env(monkeypatch):
    """Creates an isolated temporary SQLite database and enforces production auth rules."""
    tmp_dir = tempfile.mkdtemp()
    db_path = Path(tmp_dir) / "security_test.db"
    exports_dir = Path(tmp_dir) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)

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
    monkeypatch.setattr(settings, "EXPORTS_DIR", exports_dir)

    client = TestClient(app)
    try:
        yield client
    finally:
        app.dependency_overrides.pop(get_db, None)
        test_engine.dispose()


def _register_and_login(client: TestClient, full_name: str, email: str, password: str) -> dict:
    r_reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": full_name, "email": email, "password": password},
    )
    assert r_reg.status_code == 201, r_reg.text
    r_login = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r_login.status_code == 200, r_login.text
    token = r_login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_cross_user_idor_protection_all_endpoints(isolated_env: TestClient):
    client = isolated_env

    # 1. Create User A and User B with distinct accounts
    headers_a = _register_and_login(client, "Alice Founder", "alice@example.com", "AliceStrongPass1!")
    headers_b = _register_and_login(client, "Bob Attacker", "bob@example.com", "BobStrongPass2!")

    # 2. User A creates a startup, validation, simulation, debate, and export
    r_startup = client.post(
        "/api/v1/startups",
        headers=headers_a,
        json={
            "startup_name": "AlicePrivateVenture",
            "description": "Confidential proprietary venture concept belonging solely to Alice.",
            "industry": "FinTech",
            "target_audience": "SMBs",
            "target_market": "Global",
            "business_model": "SaaS",
        },
    )
    assert r_startup.status_code == 201
    startup_id = r_startup.json()["id"]

    r_val = client.post(f"/api/v1/startups/{startup_id}/validations", headers=headers_a)
    assert r_val.status_code == 201
    val_id = r_val.json()["id"]

    r_sim = client.post(
        "/api/v1/simulations",
        headers=headers_a,
        json={"validation_id": val_id, "simulation_count": 200, "random_seed": 11},
    )
    assert r_sim.status_code == 201
    sim_id = r_sim.json()["id"]

    r_debate = client.post("/api/v1/debates", headers=headers_a, json={"validation_id": val_id})
    assert r_debate.status_code == 201
    debate_id = r_debate.json()["id"]

    r_deck = client.get(f"/api/v1/decks/{val_id}", headers=headers_a)
    assert r_deck.status_code == 200
    deck_id = r_deck.json()["id"]
    slide_id = r_deck.json()["slides"][0]["id"]

    r_export = client.post(
        f"/api/v1/decks/{deck_id}/exports",
        headers=headers_a,
        json={"deck_id": deck_id, "export_type": "pptx"},
    )
    assert r_export.status_code == 201
    export_id = r_export.json()["id"]

    # 3. Verify User A CAN access their own resources
    assert client.get(f"/api/v1/validations/{val_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/reports/{val_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/financial-models/{val_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/simulations/{sim_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/debates/{debate_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/decks/{deck_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/exports/{export_id}", headers=headers_a).status_code == 200
    assert client.get(f"/api/v1/exports/{export_id}/download", headers=headers_a).status_code == 200

    # 4. Verify User B CANNOT access, modify, cancel, stream, or download ANY of User A's resources
    # Startups
    assert client.get(f"/api/v1/startups/{startup_id}", headers=headers_b).status_code == 404
    assert client.patch(f"/api/v1/startups/{startup_id}", headers=headers_b, json={"startup_name": "Hacked"}).status_code == 404
    assert client.post(f"/api/v1/startups/{startup_id}/validations", headers=headers_b).status_code == 404

    # Validations & SSE
    assert client.get(f"/api/v1/validations/{val_id}", headers=headers_b).status_code == 403
    assert client.get(f"/api/v1/validations/{val_id}/agents", headers=headers_b).status_code == 403
    assert client.post(f"/api/v1/validations/{val_id}/cancel", headers=headers_b).status_code == 403
    assert client.get(f"/api/v1/validations/{val_id}/events", headers=headers_b).status_code == 403

    # Reports
    assert client.get(f"/api/v1/reports/{val_id}", headers=headers_b).status_code == 403
    assert client.get(f"/api/v1/reports/{val_id}/evidence", headers=headers_b).status_code == 403

    # Financial models
    assert client.get(f"/api/v1/financial-models/{val_id}", headers=headers_b).status_code == 403
    assert client.put(f"/api/v1/financial-models/{val_id}/assumptions", headers=headers_b, json={"subscription_price": 1}).status_code == 403
    assert client.post(f"/api/v1/financial-models/{val_id}/recalculate", headers=headers_b).status_code == 403

    # Simulations
    assert client.post("/api/v1/simulations", headers=headers_b, json={"validation_id": val_id, "simulation_count": 100}).status_code == 403
    assert client.get(f"/api/v1/simulations/{sim_id}", headers=headers_b).status_code == 403

    # Debates
    assert client.post("/api/v1/debates", headers=headers_b, json={"validation_id": val_id}).status_code == 403
    assert client.get(f"/api/v1/debates/{debate_id}", headers=headers_b).status_code == 403
    assert client.post(
        f"/api/v1/debates/{debate_id}/messages",
        headers=headers_b,
        json={"agent_role": "skeptic", "content": "Injected cross-user message"},
    ).status_code == 403

    # Pitch decks, slides, and exports
    assert client.get(f"/api/v1/decks/{deck_id}", headers=headers_b).status_code == 403
    assert client.get(f"/api/v1/decks/{val_id}", headers=headers_b).status_code == 403
    assert client.put(
        f"/api/v1/decks/{deck_id}/slides/{slide_id}",
        headers=headers_b,
        json={"title": "Hacked Title"},
    ).status_code == 403
    assert client.post(
        f"/api/v1/decks/{deck_id}/exports",
        headers=headers_b,
        json={"deck_id": deck_id, "export_type": "pptx"},
    ).status_code == 403
    assert client.get(f"/api/v1/exports/{export_id}", headers=headers_b).status_code == 403
    assert client.get(f"/api/v1/exports/{export_id}/download", headers=headers_b).status_code == 403

    # 5. Verify magic "demo" / "cb" fallback IDs do NOT leak User A's records
    for fake_id in ("demo-val-01", "cb-884", "default-deck"):
        assert client.get(f"/api/v1/reports/{fake_id}", headers=headers_b).status_code == 404
        assert client.get(f"/api/v1/financial-models/{fake_id}", headers=headers_b).status_code == 404
        assert client.get(f"/api/v1/debates/{fake_id}", headers=headers_b).status_code == 404
        assert client.get(f"/api/v1/decks/{fake_id}", headers=headers_b).status_code == 404

    # 6. Verify unauthenticated requests (including SSE) are rejected with 401
    assert client.get(f"/api/v1/validations/{val_id}/events").status_code == 401
    assert client.get(f"/api/v1/reports/{val_id}").status_code == 401
    assert client.get(f"/api/v1/exports/{export_id}/download").status_code == 401


def test_seed_demo_requires_explicit_env_flag():
    env = dict(os.environ)
    env.pop("ALLOW_DEMO_SEED", None)
    env.pop("DEMO_USER_PASSWORD", None)
    proc = subprocess.run(
        [sys.executable, str(backend_dir / "scripts" / "seed_demo.py")],
        env=env,
        capture_output=True,
        text=True,
    )
    assert proc.returncode == 1
    assert "ALLOW_DEMO_SEED=true" in proc.stdout
