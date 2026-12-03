import numpy as np
from typing import Dict, Any, List, Tuple, Optional


class FinancialEngine:
    """
    Deterministic financial projection calculation service.
    Produces 12-month series for revenue, costs, net profit, and cumulative cash flow.
    """

    @staticmethod
    def calculate_12_month_projection(
        subscription_price: int,
        initial_customers: int,
        growth_rate_pct: float,
        churn_rate_pct: float,
        fixed_cost: float,
        variable_cost_per_customer: float,
        marketing_budget: float,
        initial_investment: float = 500000.0,
    ) -> Dict[str, Any]:
        months = 12
        revenue_series: List[float] = []
        cost_series: List[float] = []
        profit_series: List[float] = []
        cash_flow_series: List[float] = []
        customer_series: List[int] = []

        current_customers = float(initial_customers)
        current_cash = float(initial_investment)
        break_even_month: Optional[int] = None

        net_monthly_growth = (growth_rate_pct - churn_rate_pct) / 100.0

        for m in range(1, months + 1):
            if m > 1:
                current_customers = max(0.0, current_customers * (1.0 + net_monthly_growth))

            active_cust = int(round(current_customers))
            customer_series.append(active_cust)

            rev = active_cust * float(subscription_price)
            costs = fixed_cost + (active_cust * variable_cost_per_customer) + marketing_budget
            profit = rev - costs

            current_cash += profit

            revenue_series.append(round(rev, 2))
            cost_series.append(round(costs, 2))
            profit_series.append(round(profit, 2))
            cash_flow_series.append(round(current_cash, 2))

            if profit > 0 and break_even_month is None:
                break_even_month = m

        return {
            "customer_trajectory": customer_series,
            "revenue_projection": revenue_series,
            "cost_projection": cost_series,
            "profit_projection": profit_series,
            "cash_flow_projection": cash_flow_series,
            "break_even_month": break_even_month,
            "m12_revenue": revenue_series[-1],
            "m12_profit": profit_series[-1],
        }


class MonteCarloEngine:
    """
    NumPy seeded stochastic Monte Carlo simulation engine.
    Ensures mathematical reproducibility, downside risk quantification, and distribution analysis.
    """

    @staticmethod
    def run_simulation(
        subscription_price: int,
        initial_customers: int,
        base_growth_rate: float,
        base_churn_rate: float,
        fixed_cost: float,
        variable_cost: float,
        iterations: int = 5000,
        random_seed: int = 42,
    ) -> Dict[str, Any]:
        # Seed NumPy RNG for guaranteed reproducibility
        rng = np.random.default_rng(random_seed)

        # Generate stochastic parameter perturbations
        # Growth rate lognormal variation around base
        growth_draws = rng.normal(loc=base_growth_rate / 100.0, scale=0.04, size=iterations)
        # Churn rate beta distribution centered near expected churn
        churn_draws = rng.normal(loc=base_churn_rate / 100.0, scale=0.015, size=iterations)
        churn_draws = np.clip(churn_draws, 0.005, 0.25)
        # Fixed cost inflation shock (0 to 15%)
        fixed_draws = fixed_cost * rng.uniform(0.95, 1.15, size=iterations)

        m12_profits = np.zeros(iterations)
        m12_revenues = np.zeros(iterations)
        achieved_breakeven_count = 0
        profitable_count = 0

        # Simulate 12-month trajectory for every iteration vectorially
        for i in range(iterations):
            net_growth = growth_draws[i] - churn_draws[i]
            # Compound customers to month 12
            cust_m12 = max(1.0, initial_customers * ((1.0 + net_growth) ** 11))
            rev_m12 = cust_m12 * float(subscription_price)
            cost_m12 = fixed_draws[i] + (cust_m12 * variable_cost)
            profit_m12 = rev_m12 - cost_m12

            m12_revenues[i] = rev_m12
            m12_profits[i] = profit_m12

            if profit_m12 > 0:
                achieved_breakeven_count += 1
                profitable_count += 1

        prob_profit = round(float(profitable_count / iterations), 4)
        prob_breakeven = round(float(achieved_breakeven_count / iterations), 4)

        p10 = float(np.percentile(m12_profits, 10))
        p50 = float(np.percentile(m12_profits, 50))
        p90 = float(np.percentile(m12_profits, 90))
        median_rev = float(np.percentile(m12_revenues, 50))

        # Generate 20-bin histogram for visual chart rendering
        hist, bin_edges = np.histogram(m12_profits, bins=20)
        distribution_data = []
        for b in range(len(hist)):
            distribution_data.append({
                "bin_start": round(float(bin_edges[b]), 2),
                "bin_end": round(float(bin_edges[b + 1]), 2),
                "bin_label": f"₹{int(bin_edges[b]/1000)}k",
                "frequency": int(hist[b]),
                "percentage": round(float(hist[b] / iterations * 100), 2),
            })

        return {
            "simulation_count": iterations,
            "random_seed": random_seed,
            "probability_of_profitability": prob_profit,
            "probability_of_break_even": prob_breakeven,
            "median_revenue": round(median_rev, 2),
            "downside_exposure": round(p10, 2),  # Value-at-Risk P10
            "confidence_interval": {
                "p10": round(p10, 2),
                "p50": round(p50, 2),
                "p90": round(p90, 2),
            },
            "distribution_data": distribution_data,
        }
