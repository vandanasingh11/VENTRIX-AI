from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from app.models.models import (
    FinancialAssumptions,
    FinancialScenario,
    SimulationResult,
    ValidationSession,
)
from app.schemas.schemas import FinancialAssumptionsUpdate
from app.simulations.engine import FinancialEngine, MonteCarloEngine


class FinancialService:
    @staticmethod
    def get_assumptions(db: Session, validation_id: str) -> Optional[FinancialAssumptions]:
        res = db.query(FinancialAssumptions).filter(
            FinancialAssumptions.validation_id == validation_id
        ).first()
        if not res and (validation_id.startswith("demo") or "cb" in validation_id.lower()):
            res = db.query(FinancialAssumptions).first()
        return res

    @staticmethod
    def update_assumptions(
        db: Session, validation_id: str, updates: FinancialAssumptionsUpdate
    ) -> FinancialAssumptions:
        assumptions = FinancialService.get_assumptions(db, validation_id)
        if not assumptions:
            assumptions = FinancialAssumptions(
                validation_id=validation_id,
                subscription_price=updates.subscription_price or 3200,
                expected_customers=updates.expected_customers or 120,
                monthly_growth_rate=updates.monthly_growth_rate or 15.0,
                monthly_churn_rate=updates.monthly_churn_rate or 4.5,
                customer_acquisition_cost=updates.customer_acquisition_cost or 320.0,
                fixed_monthly_cost=updates.fixed_monthly_cost or 95000.0,
                variable_cost_per_customer=updates.variable_cost_per_customer or 1650.0,
                marketing_budget=updates.marketing_budget or 40000.0,
                initial_investment=updates.initial_investment or 500000.0,
                currency=updates.currency or "INR",
            )
            db.add(assumptions)
        else:
            for field, val in updates.model_dump(exclude_unset=True).items():
                setattr(assumptions, field, val)

        db.commit()
        db.refresh(assumptions)

        # Recalculate deterministic base scenario
        FinancialService.recalculate_scenarios(db, validation_id)
        return assumptions

    @staticmethod
    def recalculate_scenarios(db: Session, validation_id: str) -> List[FinancialScenario]:
        assumptions = FinancialService.get_assumptions(db, validation_id)
        if not assumptions:
            return []

        # Baseline calculation
        base_calc = FinancialEngine.calculate_12_month_projection(
            subscription_price=assumptions.subscription_price,
            initial_customers=assumptions.expected_customers,
            growth_rate_pct=assumptions.monthly_growth_rate,
            churn_rate_pct=assumptions.monthly_churn_rate,
            fixed_cost=assumptions.fixed_monthly_cost,
            variable_cost_per_customer=assumptions.variable_cost_per_customer,
            marketing_budget=assumptions.marketing_budget,
            initial_investment=assumptions.initial_investment,
        )

        # Update or create base scenario
        scenario = db.query(FinancialScenario).filter(
            FinancialScenario.validation_id == validation_id,
            FinancialScenario.scenario_name == "base",
        ).first()

        if not scenario:
            scenario = FinancialScenario(
                validation_id=validation_id,
                scenario_name="base",
                assumptions_json={
                    "subscription_price": assumptions.subscription_price,
                    "expected_customers": assumptions.expected_customers,
                    "monthly_growth_rate": assumptions.monthly_growth_rate,
                    "monthly_churn_rate": assumptions.monthly_churn_rate,
                    "fixed_monthly_cost": assumptions.fixed_monthly_cost,
                    "variable_cost_per_customer": assumptions.variable_cost_per_customer,
                    "currency": assumptions.currency,
                },
                revenue_projection=base_calc["revenue_projection"],
                cost_projection=base_calc["cost_projection"],
                profit_projection=base_calc["profit_projection"],
                break_even_month=base_calc["break_even_month"],
                cash_flow_projection=base_calc["cash_flow_projection"],
            )
            db.add(scenario)
        else:
            scenario.revenue_projection = base_calc["revenue_projection"]
            scenario.cost_projection = base_calc["cost_projection"]
            scenario.profit_projection = base_calc["profit_projection"]
            scenario.break_even_month = base_calc["break_even_month"]
            scenario.cash_flow_projection = base_calc["cash_flow_projection"]
            scenario.updated_at = datetime.now(timezone.utc)

        db.commit()
        return [scenario]

    @staticmethod
    def run_monte_carlo(
        db: Session,
        validation_id: str,
        iterations: int = 5000,
        random_seed: int = 42,
    ) -> SimulationResult:
        assumptions = FinancialService.get_assumptions(db, validation_id)
        sub_price = assumptions.subscription_price if assumptions else 3200
        customers = assumptions.expected_customers if assumptions else 120
        growth = assumptions.monthly_growth_rate if assumptions else 15.0
        churn = assumptions.monthly_churn_rate if assumptions else 4.5
        fixed = assumptions.fixed_monthly_cost if assumptions else 95000.0
        var_cost = assumptions.variable_cost_per_customer if assumptions else 1650.0

        sim_output = MonteCarloEngine.run_simulation(
            subscription_price=sub_price,
            initial_customers=customers,
            base_growth_rate=growth,
            base_churn_rate=churn,
            fixed_cost=fixed,
            variable_cost=var_cost,
            iterations=iterations,
            random_seed=random_seed,
        )

        sim_record = SimulationResult(
            validation_id=validation_id,
            simulation_count=iterations,
            random_seed=random_seed,
            input_parameters={
                "subscription_price": sub_price,
                "initial_customers": customers,
                "growth": growth,
                "churn": churn,
                "fixed_cost": fixed,
            },
            probability_of_profitability=sim_output["probability_of_profitability"],
            probability_of_break_even=sim_output["probability_of_break_even"],
            median_revenue=sim_output["median_revenue"],
            downside_exposure=sim_output["downside_exposure"],
            confidence_interval=sim_output["confidence_interval"],
            distribution_data=sim_output["distribution_data"],
        )
        db.add(sim_record)
        db.commit()
        db.refresh(sim_record)
        return sim_record
