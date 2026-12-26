from typing import Dict, Any
from sqlalchemy.orm import Session
from app.models.models import StartupIdea


class DashboardService:
    @staticmethod
    def get_dashboard_summary(db: Session, user_id: str) -> Dict[str, Any]:
        # Fetch only the authenticated user's own startups
        startups = db.query(StartupIdea).filter(
            StartupIdea.user_id == user_id
        ).order_by(StartupIdea.created_at.desc()).all()

        active_startup = startups[0] if startups else None
        active_validation = None
        report = None
        sim = None
        scenario = None

        if active_startup and active_startup.validation_sessions:
            active_validation = active_startup.validation_sessions[0]
            if active_validation.validation_reports:
                report = active_validation.validation_reports[0]
            if active_validation.simulation_results:
                sim = active_validation.simulation_results[0]
            if active_validation.financial_scenarios:
                scenario = active_validation.financial_scenarios[0]

        recent_validations = []
        for s in startups[:6]:
            val = s.validation_sessions[0] if s.validation_sessions else None
            score = 0.0
            if val and val.validation_reports:
                score = val.validation_reports[0].viability_score
            short_prefix = (s.startup_name[:3] or "VX").upper()
            recent_validations.append({
                "id": s.id,
                "validationId": val.id if val else None,
                "name": s.startup_name,
                "code": f"TARGET // {short_prefix}-{s.id[:3].upper()}",
                "score": score,
                "status": (
                    "COMPLETED"
                    if val and val.status == "completed"
                    else (val.status.upper() if val else "PENDING")
                ),
                "statusColor": "#36C7A3" if score >= 70 else "#79D7FF",
                "tagline": (s.description[:80] + "...") if len(s.description) > 80 else s.description,
                "stage": val.current_stage if val else "DRAFT",
                "industry": s.industry,
                "targetMarket": s.target_market,
                "currency": s.currency,
            })

        agent_execs = []
        if active_validation:
            agent_execs = [
                {
                    "number": str(idx + 1).zfill(2),
                    "name": e.agent.agent_name if e.agent else "Agent",
                    "status": e.status,
                    "statusLabel": "ACTIVE" if e.status == "running" else ("SYNCED" if e.status == "completed" else "STANDBY"),
                    "description": e.agent.description if e.agent else "",
                    "confidenceScore": e.progress_percentage,
                }
                for idx, e in enumerate(active_validation.agent_executions)
            ]

        cash_trajectory = []
        if scenario and scenario.revenue_projection:
            for idx, rev in enumerate(scenario.revenue_projection):
                profit = scenario.profit_projection[idx] if idx < len(scenario.profit_projection) else 0
                cash_trajectory.append({
                    "month": f"M{idx + 1}",
                    "burn": profit,
                    "runway": 0,
                    "revenue": rev,
                })

        monte_carlo_preview = []
        if sim and sim.distribution_data:
            monte_carlo_preview = [
                {"range": d.get("bin_label", ""), "frequency": d.get("frequency", 0)}
                for d in sim.distribution_data
            ]

        active_payload = None
        if active_startup:
            short_prefix = (active_startup.startup_name[:3] or "VX").upper()
            active_payload = {
                "id": active_startup.id,
                "validationId": active_validation.id if active_validation else None,
                "name": active_startup.startup_name,
                "code": f"TARGET_ID: {short_prefix}-{active_startup.id[:4].upper()}",
                "tagline": active_startup.industry,
                "stage": active_validation.current_stage if active_validation else "DRAFT",
                "industry": active_startup.industry,
                "targetAudience": active_startup.target_audience,
                "targetMarket": active_startup.target_market,
                "businessModel": active_startup.business_model,
                "estimatedBudget": active_startup.estimated_budget,
                "currency": active_startup.currency,
                "description": active_startup.description,
            }

        return {
            "active_startup": active_payload,
            "viability_index": report.viability_score if report else 0.0,
            "confidence_score": round(sim.probability_of_profitability * 100, 1) if sim else 0.0,
            "agents_summary": agent_execs,
            "recent_validations": recent_validations,
            "cash_trajectory": cash_trajectory,
            "monte_carlo_preview": monte_carlo_preview,
            "system_telemetry": {
                "kernel": "v2.4-PROD",
                "mode": "DETERMINISTIC ENGINE",
                "active_startups": len(startups),
            },
        }
