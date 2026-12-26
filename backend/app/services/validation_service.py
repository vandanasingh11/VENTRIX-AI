import re
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.models import (
    ValidationSession,
    AIAgent,
    AgentExecution,
    StartupIdea,
    FinancialAssumptions,
    FinancialScenario,
    SimulationResult,
    ValidationReport,
    MarketAnalysis,
    CompetitorAnalysis,
    Competitor,
    SWOTAnalysis,
    RiskAssessment,
    EvidenceClaim,
    DebateSession,
    DebateMessage,
    PitchDeck,
    PitchSlide,
)
from app.simulations.engine import FinancialEngine, MonteCarloEngine


DEFAULT_AGENTS_CONFIG = [
    ("01", "Market Research Agent", "market_research", "Evaluates target market segments, growth drivers, and regional demand structure."),
    ("02", "Competitor Intelligence Agent", "competitor_analysis", "Maps direct and indirect incumbents, pricing structures, and positioning gaps."),
    ("03", "Financial Modeling Engine", "financial_analysis", "Runs deterministic 12-month projections and seeded Monte Carlo risk simulations."),
    ("04", "SWOT & Risk Assessment Agent", "swot_risk", "Audits operational risks, retention sensitivity, and mitigation strategies."),
    ("05", "Evidence Verification Arbiter", "evidence_verification", "Flags claims requiring primary customer or market evidence before investment."),
    ("06", "Strategic Synthesis Agent", "strategic_synthesis", "Consolidates analysis outputs into actionable validation milestones."),
    ("07", "Dialectic Optimist (Bull)", "optimist", "Evaluates upside expansion thesis, distribution leverage, and margin potential."),
    ("08", "Dialectic Skeptic (Bear)", "skeptic", "Stress-tests execution bottlenecks, acquisition costs, and downside risks."),
    ("09", "Neutral Dialectic Judge", "judge", "Synthesizes thesis arguments and issues a structured go/no-go recommendation."),
]


def _currency_symbol(currency: str) -> str:
    symbols = {"INR": "₹", "USD": "$", "EUR": "€", "GBP": "£"}
    return symbols.get((currency or "INR").upper(), f"{currency} ")


def _format_money(amount: float, currency: str = "INR") -> str:
    sym = _currency_symbol(currency)
    rounded = round(float(amount), 2)
    is_whole = abs(rounded - int(rounded)) < 0.005
    if (currency or "INR").upper() == "INR":
        sign = "-" if rounded < 0 else ""
        abs_val = abs(rounded)
        int_part = int(abs_val)
        dec_part = f".{int(round((abs_val - int_part) * 100)):02d}" if not is_whole else ""
        s = str(int_part)
        if len(s) > 3:
            last3 = s[-3:]
            rest = s[:-3]
            groups = []
            while len(rest) > 2:
                groups.insert(0, rest[-2:])
                rest = rest[:-2]
            if rest:
                groups.insert(0, rest)
            formatted = ",".join(groups) + "," + last3
        else:
            formatted = s
        return f"{sign}{sym}{formatted}{dec_part}"
    return f"{sym}{rounded:,.0f}" if is_whole else f"{sym}{rounded:,.2f}"


def _parse_budget_amount(budget_str: Optional[str], default: float = 500000.0) -> float:
    """Safely extracts a numeric budget value from flexible strings like '₹1,00,000', '50 Lakhs', '100000.50'."""
    if not budget_str:
        return default
    raw = str(budget_str).strip()
    lower = raw.lower()
    # Match first numeric token (with commas/decimals)
    m = re.search(r"([0-9][0-9,]*(?:\.[0-9]+)?)", raw)
    if not m:
        return default
    try:
        value = float(m.group(1).replace(",", ""))
    except ValueError:
        return default
    if value <= 0:
        return default
    if "crore" in lower or " cr" in lower:
        return round(value * 10_000_000, 2)
    if "lakh" in lower:
        return round(value * 100_000, 2)
    if re.search(r"\b\d+(?:\.\d+)?\s*m\b", lower) or "million" in lower:
        return round(value * 1_000_000, 2)
    if re.search(r"\b\d+(?:\.\d+)?\s*k\b", lower):
        return round(value * 1_000, 2)
    return round(value, 2)


class ValidationService:
    @staticmethod
    def ensure_agents_registered(db: Session) -> List[AIAgent]:
        agents: List[AIAgent] = []
        for num, name, agent_type, desc in DEFAULT_AGENTS_CONFIG:
            agent = db.query(AIAgent).filter(AIAgent.agent_type == agent_type).first()
            if not agent:
                agent = AIAgent(
                    agent_name=name,
                    agent_type=agent_type,
                    description=desc,
                    is_enabled=True,
                )
                db.add(agent)
                db.commit()
                db.refresh(agent)
            agents.append(agent)
        return agents

    @staticmethod
    def _initialize_artifacts(db: Session, session: ValidationSession, startup: Optional[StartupIdea]):
        if not startup:
            raise ValueError("Cannot initialize validation artifacts without an associated startup idea.")

        startup_name = startup.startup_name.strip()
        description = startup.description.strip()
        industry = startup.industry.strip()
        target_audience = startup.target_audience.strip()
        target_market = startup.target_market.strip()
        business_model = startup.business_model.strip()
        estimated_budget = startup.estimated_budget.strip() if startup.estimated_budget else "Not specified"
        currency = (startup.currency or "INR").upper()
        additional_info = (startup.additional_information or "").strip()

        initial_investment = _parse_budget_amount(estimated_budget, default=500000.0)
        # Scale sensible default operating assumptions relative to currency & submitted investment
        if currency == "INR":
            default_price = 2500
            default_fixed = max(15000.0, round(min(initial_investment * 0.15, 150000.0), 2))
            default_var = 1200.0
            default_mkt = max(5000.0, round(min(initial_investment * 0.06, 50000.0), 2))
        else:
            default_price = 49
            default_fixed = max(500.0, round(min(initial_investment * 0.12, 8000.0), 2))
            default_var = 18.0
            default_mkt = max(250.0, round(min(initial_investment * 0.05, 3000.0), 2))

        # 1. Financial Assumptions (grounded in startup currency & budget)
        assumptions = FinancialAssumptions(
            validation_id=session.id,
            subscription_price=default_price,
            expected_customers=100,
            monthly_growth_rate=15.0,
            monthly_churn_rate=5.0,
            customer_acquisition_cost=round(default_mkt / 100.0, 2),
            fixed_monthly_cost=default_fixed,
            variable_cost_per_customer=default_var,
            marketing_budget=default_mkt,
            initial_investment=initial_investment,
            currency=currency,
        )
        db.add(assumptions)
        db.flush()

        # 2. Base Financial Scenario (real deterministic 12-month projections)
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
        scenario = FinancialScenario(
            validation_id=session.id,
            scenario_name="base",
            assumptions_json={
                "subscription_price": assumptions.subscription_price,
                "expected_customers": assumptions.expected_customers,
                "monthly_growth_rate": assumptions.monthly_growth_rate,
                "monthly_churn_rate": assumptions.monthly_churn_rate,
                "fixed_monthly_cost": assumptions.fixed_monthly_cost,
                "variable_cost_per_customer": assumptions.variable_cost_per_customer,
                "marketing_budget": assumptions.marketing_budget,
                "initial_investment": assumptions.initial_investment,
                "currency": currency,
            },
            revenue_projection=base_calc["revenue_projection"],
            cost_projection=base_calc["cost_projection"],
            profit_projection=base_calc["profit_projection"],
            break_even_month=base_calc["break_even_month"],
            cash_flow_projection=base_calc["cash_flow_projection"],
        )
        db.add(scenario)
        db.flush()

        # 3. Real Seeded NumPy Monte Carlo Simulation Result
        sim_data = MonteCarloEngine.run_simulation(
            subscription_price=assumptions.subscription_price,
            initial_customers=assumptions.expected_customers,
            base_growth_rate=assumptions.monthly_growth_rate,
            base_churn_rate=assumptions.monthly_churn_rate,
            fixed_cost=assumptions.fixed_monthly_cost,
            variable_cost=assumptions.variable_cost_per_customer,
            iterations=5000,
            random_seed=42,
        )
        simulation = SimulationResult(
            validation_id=session.id,
            financial_scenario_id=scenario.id,
            simulation_count=5000,
            random_seed=42,
            input_parameters={
                "subscription_price": assumptions.subscription_price,
                "expected_customers": assumptions.expected_customers,
                "growth_rate": assumptions.monthly_growth_rate,
                "churn_rate": assumptions.monthly_churn_rate,
                "fixed_cost": assumptions.fixed_monthly_cost,
                "variable_cost": assumptions.variable_cost_per_customer,
                "currency": currency,
            },
            probability_of_profitability=sim_data["probability_of_profitability"],
            probability_of_break_even=sim_data["probability_of_break_even"],
            median_revenue=sim_data["median_revenue"],
            downside_exposure=sim_data["downside_exposure"],
            confidence_interval=sim_data["confidence_interval"],
            distribution_data=sim_data["distribution_data"],
        )
        db.add(simulation)
        db.flush()

        # Dynamic summary calculations from real engine outputs
        break_even_label = (
            f"Month {base_calc['break_even_month']}"
            if base_calc["break_even_month"] is not None
            else "Beyond Month 12 (adjust pricing or costs in Decision Lab)"
        )
        prob_pct = round(sim_data["probability_of_profitability"] * 100, 1)
        m12_rev_str = _format_money(base_calc["m12_revenue"], currency)
        budget_str = _format_money(initial_investment, currency)

        # Deterministic score grounded in completeness & simulated profitability probability
        completeness_score = 55.0
        if len(description) >= 60:
            completeness_score += 8.0
        if target_audience:
            completeness_score += 5.0
        if target_market:
            completeness_score += 5.0
        if additional_info:
            completeness_score += 4.0
        viability_score = round(min(92.0, max(35.0, completeness_score * 0.55 + prob_pct * 0.45)), 1)

        # 4. Validation Report (100% dynamic — grounded in submitted startup idea)
        report = ValidationReport(
            validation_id=session.id,
            viability_score=viability_score,
            executive_summary=(
                f"Structured validation baseline generated for {startup_name} ({industry}) targeting {target_audience} "
                f"in {target_market} using a {business_model} model. Initial budget parsed as {budget_str}. "
                f"Note: External live LLM market research is not connected; review and refine financial assumptions in Decision Lab."
            ),
            market_summary=(
                f"{startup_name} operates in {industry}, serving {target_audience} across {target_market}. "
                f"Core concept: {description[:280]}{'...' if len(description) > 280 else ''} "
                "Primary TAM/SAM/SOM figures require verified industry reports before investor fundraising."
            ),
            competitor_summary=(
                f"Competitive positioning for {startup_name} should benchmark direct {industry} providers and "
                f"status-quo alternatives used by {target_audience} in {target_market}. "
                f"Validate pricing sensitivity and switching friction for the {business_model} model."
            ),
            financial_summary=(
                f"Deterministic 12-month projection ({currency}) estimates Month 12 revenue of {m12_rev_str} "
                f"with projected break-even at {break_even_label}. "
                f"Seeded 5,000-trial Monte Carlo simulation estimates a {prob_pct}% probability of profitability."
            ),
            risk_summary=(
                f"Key execution risks for {startup_name} include customer acquisition efficiency for {target_audience}, "
                f"retention under the {business_model} model, and operating runway within the {budget_str} budget."
            ),
            evidence_summary=(
                f"Evidence claims for {startup_name} are marked unverified until linked to primary customer interviews, "
                "pilot metrics, or cited external market reports. No fabricated URLs or mock verification claims are generated."
            ),
            recommendations=[
                f"Interview 20–30 prospective {target_audience} in {target_market} to validate willingness to pay for {startup_name}.",
                f"Update default pricing, customer volume, and cost inputs in Decision Lab to match {startup_name}'s real unit economics.",
                f"Run a focused pilot within the {budget_str} budget before committing to fixed overhead expansion.",
                f"Attach verified competitor benchmarks and primary survey citations for {industry} before external pitching.",
            ],
            scoring_breakdown={
                "market_clarity": round(min(95.0, 60.0 + (15.0 if target_market else 0.0) + (10.0 if target_audience else 0.0)), 1),
                "model_definition": round(min(95.0, 65.0 + (15.0 if business_model else 0.0) + (10.0 if len(description) >= 80 else 0.0)), 1),
                "simulated_viability": round(prob_pct, 1),
                "evidence_readiness": 35.0,
            },
        )
        db.add(report)

        # 5. Market Analysis (zero hardcoded TAM/SAM/SOM or unrelated vertical claims)
        market = MarketAnalysis(
            validation_id=session.id,
            market_summary=(
                f"Target market profile for {startup_name} in {industry} focusing on {target_audience} across {target_market}."
            ),
            tam_value="Pending verified research",
            sam_value="Pending verified research",
            som_value="Pending verified research",
            currency=currency,
            growth_rate=0.0,
            target_segments=[
                f"Primary: {target_audience}",
                f"Region: {target_market}",
                f"Vertical: {industry}",
            ],
            market_opportunities=[
                {"opportunity": f"Direct product-solution fit tailored to {target_audience} in {target_market}", "impact": "High"},
                {"opportunity": f"Structured monetization opportunity via {business_model}", "impact": "Medium"},
            ],
            market_challenges=[
                {"challenge": f"Requires empirical validation of demand density and acquisition cost in {target_market}", "severity": "High"},
                {"challenge": f"Must differentiate {startup_name} clearly against existing {industry} alternatives", "severity": "Medium"},
            ],
            recommendations=[
                f"Collect regional sizing data for {industry} in {target_market} to replace placeholder TAM/SAM/SOM fields.",
                f"Test early adoption offers with a small {target_audience} cohort.",
            ],
            assumptions=[
                f"Target geography submitted: {target_market}.",
                f"Monetization model submitted: {business_model}.",
                f"Estimated budget submitted: {estimated_budget}.",
            ],
        )
        db.add(market)

        # 6. Competitor Analysis & Generic Placeholder Categories (zero unrelated brands!)
        competitor_analysis = CompetitorAnalysis(
            validation_id=session.id,
            summary=f"Competitive framework for {startup_name} ({industry}) serving {target_audience} in {target_market}.",
            competitive_position=f"{startup_name} — {business_model} challenger in {industry}",
            differentiation_strategy=f"Differentiate on core value proposition: {description[:180]}{'...' if len(description) > 180 else ''}",
            recommendations=[
                f"Identify 3–5 direct {industry} competitors operating in {target_market}.",
                f"Compare pricing, fulfillment speed, and customer support against {startup_name}'s {business_model} model.",
            ],
        )
        db.add(competitor_analysis)
        db.flush()

        comp1 = Competitor(
            competitor_analysis_id=competitor_analysis.id,
            competitor_name=f"Direct {industry} Incumbents (To Verify)",
            website="",
            description=f"Established providers currently serving {target_audience} in {target_market}.",
            pricing_model="Varies by incumbent (research required)",
            strengths=["Existing customer trust and distribution channels", "Established supply/operations network"],
            weaknesses=["Potentially slower innovation for underserved segments", "Higher legacy overhead"],
            market_position="Direct Incumbent Category",
            source_references=["Primary competitor research pending"],
        )
        comp2 = Competitor(
            competitor_analysis_id=competitor_analysis.id,
            competitor_name="Manual / Status-Quo Alternatives (To Verify)",
            website="",
            description=f"Informal or existing workflows {target_audience} rely on prior to adopting {startup_name}.",
            pricing_model="Low direct fee / high time or friction cost",
            strengths=["Zero onboarding or switching cost", "Familiar to target customers"],
            weaknesses=["Fragmented reliability and poor user experience", "Limited scalability"],
            market_position="Indirect Substitute Category",
            source_references=["Customer discovery interviews pending"],
        )
        db.add_all([comp1, comp2])

        # 7. SWOT Analysis (dynamic to submitted startup)
        swot = SWOTAnalysis(
            validation_id=session.id,
            strengths=[
                {"item": f"Clear problem focus for {target_audience} in {target_market}", "category": "Internal"},
                {"item": f"Defined monetization direction via {business_model}", "category": "Internal"},
            ],
            weaknesses=[
                {"item": f"Early-stage evidence gap — primary customer metrics not yet linked for {startup_name}", "category": "Internal"},
                {"item": f"Financial baseline defaults should be calibrated to {startup_name}'s actual unit costs", "category": "Internal"},
            ],
            opportunities=[
                {"item": f"Expand across underserved {target_audience} segments in {target_market}", "category": "External"},
                {"item": f"Build repeatable distribution advantages tailored to {industry}", "category": "External"},
            ],
            threats=[
                {"item": f"Competitive response from established {industry} operators", "category": "External"},
                {"item": "Rising customer acquisition cost or slower-than-modeled retention", "category": "External"},
            ],
        )
        db.add(swot)

        # 8. Risk Assessments
        r1 = RiskAssessment(
            validation_id=session.id,
            risk_name="Unvalidated Customer Willingness to Pay",
            category="Market Validation",
            description=f"Pricing assumptions for {startup_name} under {business_model} have not yet been verified with paying {target_audience}.",
            likelihood="medium",
            impact="high",
            priority="P1",
            mitigation_strategy=f"Run paid pre-order or pilot tests with target {target_audience} in {target_market} before full launch.",
        )
        r2 = RiskAssessment(
            validation_id=session.id,
            risk_name="Unit Economics & Runway Compression",
            category="Financial",
            description=f"Operating burn could outpace revenue within the {budget_str} budget if acquisition costs exceed baseline estimates.",
            likelihood="medium",
            impact="high",
            priority="P1",
            mitigation_strategy="Monitor monthly burn closely in Decision Lab and keep fixed costs flexible until break-even is validated.",
        )
        r3 = RiskAssessment(
            validation_id=session.id,
            risk_name="Competitive & Execution Friction",
            category="Operational",
            description=f"Scaling {startup_name} inside {industry} requires reliable fulfillment, customer retention, and defensible differentiation.",
            likelihood="medium",
            impact="medium",
            priority="P2",
            mitigation_strategy=f"Document key SLA metrics and gather recurring feedback from early {target_audience} users.",
        )
        db.add_all([r1, r2, r3])

        # 9. Evidence Claims (honestly marked unverified — never fabricated)
        ec1 = EvidenceClaim(
            validation_id=session.id,
            claim_text=f"Target segment ({target_audience} in {target_market}) experiences sufficient pain to adopt {startup_name}.",
            evidence_status="unverified",
            confidence_score=0.0,
            verification_notes="Requires primary customer interviews, surveys, or pilot usage data.",
        )
        ec2 = EvidenceClaim(
            validation_id=session.id,
            claim_text=f"The proposed {business_model} model supports sustainable gross margins in {industry}.",
            evidence_status="unverified",
            confidence_score=0.0,
            verification_notes="Calibrate pricing, COGS, and churn in the Financial & Decision Lab using real quotes.",
        )
        ec3 = EvidenceClaim(
            validation_id=session.id,
            claim_text=f"Deterministic 5,000-trial Monte Carlo simulation projects {prob_pct}% profitability probability using current assumptions.",
            evidence_status="partially_supported",
            confidence_score=round(prob_pct, 1),
            verification_notes="Computed by seeded NumPy simulation engine; output accuracy depends on real input assumptions.",
        )
        db.add_all([ec1, ec2, ec3])

        # 10. Debate Session & Dynamic Messages
        debate = DebateSession(
            validation_id=session.id,
            simulation_id=simulation.id,
            status="completed",
            judge_verdict=(
                f"CONDITIONAL PROCEED: {startup_name} shows structured concept clarity for {industry} in {target_market}. "
                "Validate customer retention and real unit economics before scaling."
            ),
            final_recommendations=[
                f"Validate {business_model} pricing directly with early {target_audience} in {target_market}.",
                f"Track cash runway against the {budget_str} budget and update Decision Lab assumptions with pilot actuals.",
            ],
        )
        db.add(debate)
        db.flush()

        dm1 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="optimist",
            message_type="opening",
            content=(
                f"{startup_name} addresses a focused problem for {target_audience} in {target_market}. "
                f"With a {business_model} model and disciplined execution in {industry}, early traction can compound quickly."
            ),
            evidence_references=["Submitted Startup Brief", "Baseline Projection Model"],
            sequence_number=1,
        )
        dm2 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="skeptic",
            message_type="counterargument",
            content=(
                f"Key risks for {startup_name} remain unverified: acquisition cost, competitive response in {industry}, "
                f"and retention under {business_model}. Operating within {budget_str} leaves limited room for unvalidated burn."
            ),
            evidence_references=["Monte Carlo P10 Downside", "Unverified Evidence Audit"],
            sequence_number=2,
        )
        db.add_all([dm1, dm2])

        # 11. Pitch Deck & Dynamic Slides
        deck = PitchDeck(
            validation_id=session.id,
            title=f"{startup_name} — Venture Diligence Deck",
            theme="orbital_dark",
            status="generated",
        )
        db.add(deck)
        db.flush()

        slides_config = [
            ("01", "vision", "EXECUTIVE THESIS", startup_name.upper(), {"bullets": [f"{industry} venture targeting {target_market}", f"Primary audience: {target_audience}", f"Business model: {business_model}"], "metrics": [{"label": "Viability Score", "value": f"{viability_score}/100"}, {"label": "Budget", "value": budget_str}]}),
            ("02", "problem", "THE CORE PROBLEM", f"Pain Point Facing {target_audience}", {"bullets": [description[:140], f"Affects customers across {target_market}", "Validate severity via direct customer interviews"], "metrics": [{"label": "Sector", "value": industry}, {"label": "Status", "value": "Validate"}]}),
            ("03", "solution", "THE SOLUTION", f"How {startup_name} Solves It", {"bullets": [description[:160], f"Built specifically for {target_audience}", f"Monetized through {business_model}"], "metrics": [{"label": "Model", "value": business_model}, {"label": "Currency", "value": currency}]}),
            ("04", "market", "MARKET OPPORTUNITY", f"Targeting {target_market}", {"bullets": [f"Industry vertical: {industry}", f"Core segment: {target_audience}", "Insert verified TAM/SAM/SOM research figures"], "metrics": [{"label": "TAM", "value": "Pending"}, {"label": "SAM", "value": "Pending"}, {"label": "SOM", "value": "Pending"}]}),
            ("05", "product", "PRODUCT & EXECUTION", f"{startup_name} Operating Blueprint", {"bullets": [f"Deliver reliable value to {target_audience}", additional_info[:120] if additional_info else "Define core product workflow and pilot KPIs", "Track conversion, fulfillment quality, and retention"], "metrics": [{"label": "Region", "value": target_market[:18]}, {"label": "Stage", "value": "Pilot"}]}),
            ("06", "business_model", "BUSINESS MODEL", business_model, {"bullets": [f"Primary monetization: {business_model}", f"Baseline price assumption: {_format_money(default_price, currency)}", "Refine pricing and CAC using real customer cohorts"], "metrics": [{"label": "Base Price", "value": _format_money(default_price, currency)}, {"label": "Initial Cust.", "value": str(assumptions.expected_customers)}]}),
            ("07", "traction", "VALIDATION & EVIDENCE", "Evidence Readiness Checklist", {"bullets": ["Run 20–30 structured discovery interviews", "Record waitlist signups or paid pilot commitments", "Replace placeholder assumptions with empirical data"], "metrics": [{"label": "Verified Claims", "value": "0 (Pending)"}, {"label": "Sim Trials", "value": "5,000"}]}),
            ("08", "financials", "FINANCIAL PROJECTIONS", "12-Month Deterministic Model", {"bullets": [f"Projected Month 12 revenue: {m12_rev_str}", f"Break-even timing: {break_even_label}", f"Simulated profitability probability: {prob_pct}%"], "metrics": [{"label": "M12 Revenue", "value": m12_rev_str}, {"label": "Profit Prob.", "value": f"{prob_pct}%"}]}),
            ("09", "team", "TEAM & EXECUTION PLAN", "Founder & Execution Milestones", {"bullets": ["Add founder backgrounds and relevant domain experience", "Define 90-day pilot goals and key operational hires", "Establish weekly metrics review cadence"], "metrics": [{"label": "Target Market", "value": target_market[:18]}, {"label": "Vertical", "value": industry[:18]}]}),
            ("10", "the_ask", "THE INVESTMENT ASK", f"{budget_str} — Initial Capital Plan", {"bullets": ["Allocate capital across product, customer acquisition, and operations", f"Maintain disciplined runway until {target_market} pilot proves retention", "Tie future fundraising milestones to verified unit economics"], "metrics": [{"label": "Budget / Raise", "value": budget_str}, {"label": "Currency", "value": currency}]}),
        ]

        for num, stype, title, subtitle, content in slides_config:
            slide = PitchSlide(
                pitch_deck_id=deck.id,
                slide_number=num,
                slide_type=stype,
                title=title,
                subtitle=subtitle,
                content_json=content,
                speaker_notes=f"Customize slide {num} for {startup_name} ({industry}) with verified traction and customer quotes.",
                layout_type="standard_16_9",
            )
            db.add(slide)

    @staticmethod
    def create_validation_session(db: Session, startup_id: str) -> ValidationSession:
        agents = ValidationService.ensure_agents_registered(db)
        startup = db.query(StartupIdea).filter(StartupIdea.id == startup_id).first()
        if not startup:
            raise ValueError(f"Startup idea '{startup_id}' not found.")

        session = ValidationSession(
            startup_id=startup_id,
            status="running",
            progress_percentage=100,
            current_stage="06/06 REPORT READY",
            started_at=datetime.now(timezone.utc),
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        startup_context = {
            "startup_id": startup.id,
            "startup_name": startup.startup_name,
            "industry": startup.industry,
            "target_market": startup.target_market,
            "target_audience": startup.target_audience,
            "business_model": startup.business_model,
            "estimated_budget": startup.estimated_budget,
            "currency": startup.currency,
        }

        # Create independent agent execution records bound strictly to this startup & validation
        for agent in agents:
            now = datetime.now(timezone.utc)
            exec_record = AgentExecution(
                validation_id=session.id,
                agent_id=agent.id,
                status="completed",
                progress_percentage=100,
                input_data=startup_context,
                output_data={
                    "startup_name": startup.startup_name,
                    "mode": "deterministic_baseline",
                    "summary": f"Completed structured {agent.agent_type.replace('_', ' ')} baseline for {startup.startup_name}.",
                },
                started_at=now,
                completed_at=now,
            )
            db.add(exec_record)

        db.commit()

        # Initialize all downstream artifacts dynamically grounded in this startup idea
        ValidationService._initialize_artifacts(db, session, startup)
        session.status = "completed"
        session.completed_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(session)
        return session

    @staticmethod
    def get_validation(db: Session, validation_id: str) -> Optional[ValidationSession]:
        return db.query(ValidationSession).filter(ValidationSession.id == validation_id).first()

    @staticmethod
    def cancel_validation(db: Session, validation_id: str) -> Optional[ValidationSession]:
        session = ValidationService.get_validation(db, validation_id)
        if not session:
            return None

        session.status = "cancelled"
        session.error_message = "Validation aborted by operator request."
        session.completed_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(session)
        return session

    @staticmethod
    def get_agent_executions(db: Session, validation_id: str) -> List[AgentExecution]:
        return db.query(AgentExecution).filter(
            AgentExecution.validation_id == validation_id
        ).all()
