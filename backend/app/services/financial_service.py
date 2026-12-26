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
        return db.query(FinancialAssumptions).filter(
            FinancialAssumptions.validation_id == validation_id
        ).first()

    @staticmethod
    def update_assumptions(
        db: Session, validation_id: str, updates: FinancialAssumptionsUpdate
    ) -> FinancialAssumptions:
        assumptions = FinancialService.get_assumptions(db, validation_id)
        update_data = updates.model_dump(exclude_unset=True)
        if "subscription_price" in update_data and update_data["subscription_price"] is not None:
            update_data["subscription_price"] = int(round(float(update_data["subscription_price"])))

        if not assumptions:
            assumptions = FinancialAssumptions(
                validation_id=validation_id,
                subscription_price=update_data.get("subscription_price") if update_data.get("subscription_price") is not None else 2500,
                expected_customers=update_data.get("expected_customers") if update_data.get("expected_customers") is not None else 100,
                monthly_growth_rate=update_data.get("monthly_growth_rate") if update_data.get("monthly_growth_rate") is not None else 15.0,
                monthly_churn_rate=update_data.get("monthly_churn_rate") if update_data.get("monthly_churn_rate") is not None else 5.0,
                customer_acquisition_cost=update_data.get("customer_acquisition_cost") if update_data.get("customer_acquisition_cost") is not None else 300.0,
                fixed_monthly_cost=update_data.get("fixed_monthly_cost") if update_data.get("fixed_monthly_cost") is not None else 50000.0,
                variable_cost_per_customer=update_data.get("variable_cost_per_customer") if update_data.get("variable_cost_per_customer") is not None else 1200.0,
                marketing_budget=update_data.get("marketing_budget") if update_data.get("marketing_budget") is not None else 25000.0,
                initial_investment=update_data.get("initial_investment") if update_data.get("initial_investment") is not None else 500000.0,
                currency=update_data.get("currency") or "INR",
            )
            db.add(assumptions)
        else:
            for field, val in update_data.items():
                if val is not None:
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
