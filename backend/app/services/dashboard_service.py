from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import (
    StartupIdea,
    ValidationSession,
    ValidationReport,
    AgentExecution,
    SimulationResult,
)


class DashboardService:
    @staticmethod
    def get_dashboard_summary(db: Session, user_id: str) -> Dict[str, Any]:
        # Fetch the user's primary or most recent startup
        startups = db.query(StartupIdea).filter(
            StartupIdea.user_id == user_id
        ).order_by(StartupIdea.created_at.desc()).all()

        active_startup = startups[0] if startups else None
        active_validation = None
        report = None
        sim = None

        if active_startup and active_startup.validation_sessions:
            active_validation = active_startup.validation_sessions[0]
            if active_validation.validation_reports:
                report = active_validation.validation_reports[0]
            if active_validation.simulation_results:
                sim = active_validation.simulation_results[0]

        # Recent validations list
        recent_validations = []
        for s in startups[:6]:
            val = s.validation_sessions[0] if s.validation_sessions else None
            score = 78.0
            if val and val.validation_reports:
                score = val.validation_reports[0].viability_score
            recent_validations.append({
                "id": s.id,
                "validationId": val.id if val else None,
                "name": s.startup_name,
                "code": f"TARGET // {s.startup_name.upper()[:3]}-{s.id[:3].upper()}",
                "score": score,
                "status": "APPROVED MVP" if score >= 75 else "PILOT CONDITIONAL",
                "statusColor": "#36C7A3" if score >= 75 else "#79D7FF",
                "tagline": s.description[:80] + "...",
                "stage": "STAGE 03: LIVE VALIDATION",
                "moat": "HIGH LOCK (8.6/10)",
                "ltvCac": "4.8x EXPANSION",
                "displacementRisk": "MINIMAL (12%)",
            })

        # Agent executions
        agent_execs = []
        if active_validation:
            agent_execs = [
                {
                    "number": e.agent.agent_name.split()[0] if e.agent else "01",
                    "name": e.agent.agent_name if e.agent else "Agent",
                    "status": e.status,
                    "statusLabel": "ACTIVE" if e.status == "running" else ("SYNCED" if e.status == "completed" else "STANDBY"),
                    "description": e.agent.description if e.agent else "",
                    "confidenceScore": 94 if e.status == "completed" else (78 if e.status == "running" else 0),
                }
                for e in active_validation.agent_executions
            ]

        # Cash trajectory
        cash_trajectory = [
            {"month": "M1", "burn": -48000, "runway": 18.2, "revenue": 0},
            {"month": "M2", "burn": -42000, "runway": 17.1, "revenue": 38400},
            {"month": "M3", "burn": -31000, "runway": 16.2, "revenue": 82000},
            {"month": "M4", "burn": -12000, "runway": 15.8, "revenue": 145000},
            {"month": "M5", "burn": 8000, "runway": 15.9, "revenue": 220000},
            {"month": "M6", "burn": 28000, "runway": 16.4, "revenue": 310000},
            {"month": "M7", "burn": 54000, "runway": 17.2, "revenue": 420000},
            {"month": "M8", "burn": 82000, "runway": 18.5, "revenue": 540000},
            {"month": "M9", "burn": 115000, "runway": 20.1, "revenue": 680000},
            {"month": "M10", "burn": 142000, "runway": 22.0, "revenue": 810000},
            {"month": "M11", "burn": 168000, "runway": 24.2, "revenue": 950000},
            {"month": "M12", "burn": 195000, "runway": 26.8, "revenue": 1152000},
        ]

        # Monte Carlo preview
        monte_carlo_preview = [
            {"range": "-₹100k", "frequency": 120},
            {"range": "-₹50k", "frequency": 380},
            {"range": "₹0", "frequency": 920},
            {"range": "+₹50k", "frequency": 1450},
            {"range": "+₹100k", "frequency": 1280},
            {"range": "+₹150k", "frequency": 610},
            {"range": "+₹200k+", "frequency": 240},
        ]

        return {
            "active_startup": {
                "id": active_startup.id if active_startup else "demo-startup-01",
                "validationId": active_validation.id if active_validation else "demo-val-01",
                "name": active_startup.startup_name if active_startup else "CampusBite",
                "code": f"TARGET_ID: CB-884",
                "tagline": "Autonomous Hyperlocal Food Delivery for University Hostels",
                "stage": "STAGE 03: LIVE VALIDATION",
                "moat": "HIGH LOCK (8.6/10)",
                "ltvCac": "4.8x EXPANSION",
                "displacementRisk": "MINIMAL (12%)",
                "description": active_startup.description if active_startup else "",
            },
            "viability_index": report.viability_score if report else 78.4,
            "confidence_score": 94.2,
            "agents_summary": agent_execs,
            "recent_validations": recent_validations,
            "cash_trajectory": cash_trajectory,
            "monte_carlo_preview": monte_carlo_preview,
            "system_telemetry": {
                "kernel": "v4.88-PROD",
                "cluster": "US-EAST-ORBIT-09",
                "runtimeSync": "99.98% SYNC",
                "cycleRate": "120 FPS // STABLE",
                "temperature": "38.4°C",
            },
        }
