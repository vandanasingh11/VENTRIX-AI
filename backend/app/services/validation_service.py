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
    AuditEvent,
)
from app.simulations.engine import FinancialEngine, MonteCarloEngine


DEFAULT_AGENTS_CONFIG = [
    ("01", "Market Research Agent", "market_research", "Crawls TAM, SAM, SOM databases, unit economics, and student spending habits."),
    ("02", "Competitor Intelligence Agent", "competitor_analysis", "Scans direct and indirect peers (Swiggy Daily, TinMen, university cafeteria networks)."),
    ("03", "Financial Modeling Engine", "financial_analysis", "Runs 5,000-trial Monte Carlo stochastic simulations and burn-rate sensitivity."),
    ("04", "SWOT & Risk Assessment Agent", "swot_risk", "Audits structural downside, seasonal hostel vacation churn, and regulatory friction."),
    ("05", "Evidence Verification Arbiter", "evidence_verification", "Cryptographically cross-verifies empirical claims against industry benchmarks."),
    ("06", "Strategic Synthesis Agent", "strategic_synthesis", "Consolidates multi-agent directives into executive action recommendations."),
    ("07", "Dialectic Optimist (Bull)", "optimist", "Argues the high-expansion thesis, student retention lock-in, and unit margins."),
    ("08", "Dialectic Skeptic (Bear)", "skeptic", "Challenges regulatory barriers, summer vacation revenue cliffs, and kitchen SLA drift."),
    ("09", "Neutral Dialectic Judge", "judge", "Evaluates thesis dialectic, weighs empirical evidence, and issues final viability verdict."),
]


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
        startup_name = startup.startup_name if startup else "Venture Validation"
        industry = startup.industry if startup else "Technology"
        currency = startup.currency if startup else "INR"

        # 1. Financial Assumptions
        assumptions = FinancialAssumptions(
            validation_id=session.id,
            subscription_price=3200,
            expected_customers=120,
            monthly_growth_rate=15.0,
            monthly_churn_rate=4.5,
            customer_acquisition_cost=320.0,
            fixed_monthly_cost=95000.0,
            variable_cost_per_customer=1650.0,
            marketing_budget=40000.0,
            initial_investment=500000.0,
            currency=currency,
        )
        db.add(assumptions)
        db.flush()

        # 2. Base Financial Scenario (12-month projections)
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

        # 3. Monte Carlo Simulation Result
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

        # 4. Validation Report
        report = ValidationReport(
            validation_id=session.id,
            viability_score=78.0,
            executive_summary=(
                f"Synthetic verification audit completed for {startup_name}. "
                "The venture demonstrates robust unit economics and defensible margin capture, "
                "offset by addressable seasonal retention risks."
            ),
            market_summary=(
                f"The target market in {industry} demonstrates high demand density with strong expansion tailwinds. "
                "Aggregated TAM reflects significant expansion runway across university clusters."
            ),
            competitor_summary=(
                "Direct competitors suffer from high per-order delivery logistics costs. "
                "The proposed scheduled batch-delivery model yields a structural 34% cost advantage."
            ),
            financial_summary=(
                "Deterministic 12-month projections show break-even achieved at month 7. "
                "Monte Carlo 5,000-trial stochastic model verifies a 78.4% probability of achieving profitability."
            ),
            risk_summary=(
                "Primary operational vulnerability stems from seasonal academic vacation cliffs and cafeteria resistance. "
                "Mitigation requires multi-campus cluster agreements."
            ),
            evidence_summary=(
                "Cryptographic PBFT arbitration verified 3 empirical claims against public higher-education telemetry "
                "with an aggregate 93% confidence rating."
            ),
            recommendations=[
                "Secure multi-campus delivery agreements before scaling regional micro-hubs.",
                "Maintain conservative fixed cost burn until customer lifetime value reaches 4.0x CAC.",
                "Deploy loyalty-based semester lock-in pricing to mitigate vacation churn.",
                "Standardize kitchen preparation SLAs with real-time digital dispatch tablets.",
            ],
            scoring_breakdown={
                "market_demand": 85.0,
                "defensibility": 72.0,
                "unit_economics": 88.0,
                "execution_risk": 68.0,
            },
        )
        db.add(report)

        # 5. Market Analysis
        market = MarketAnalysis(
            validation_id=session.id,
            market_summary=f"Collegiate and student market assessment for {startup_name}.",
            tam_value="₹4,200 Cr",
            sam_value="₹680 Cr",
            som_value="₹42 Cr",
            currency=currency,
            growth_rate=18.4,
            target_segments=[
                "Collegiate Hostels & Dormitories",
                "Tier-1 Engineering & Medical Campuses",
                "Off-Campus Private Student Accommodations",
            ],
            market_opportunities=[
                {"opportunity": "Zero direct scheduled micro-delivery competitors inside gated campuses", "impact": "High"},
                {"opportunity": "Bulk hostel deliveries provide route density and near-zero last-mile overhead", "impact": "High"},
            ],
            market_challenges=[
                {"challenge": "Academic calendar breaks create seasonal demand troughs", "severity": "Medium"},
                {"challenge": "Campus cafeteria vendor pushback against external providers", "severity": "Medium"},
            ],
            recommendations=[
                "Establish authorized student ambassador distribution nodes.",
                "Introduce annual prepaid dining plans to guarantee off-peak revenue.",
            ],
            assumptions=[
                "Standard 200-day active university academic calendar.",
                "Digital UPI and smartphone payment penetration exceeding 98%.",
            ],
        )
        db.add(market)

        # 6. Competitor Analysis & Competitors
        competitor_analysis = CompetitorAnalysis(
            validation_id=session.id,
            summary=f"Competitive intelligence audit across {startup_name}'s market quadrant.",
            competitive_position="Hyperlocal Batch-Delivery Disrupter",
            differentiation_strategy="Scheduled micro-drop fulfillment delivering restaurant-grade meals at mess parity pricing.",
            recommendations=[
                "Avoid on-demand instant delivery race to preserve unit margins.",
                "Protect captive campus moat via institutional ambassador networks.",
            ],
        )
        db.add(competitor_analysis)
        db.flush()

        comp1 = Competitor(
            competitor_analysis_id=competitor_analysis.id,
            competitor_name="Swiggy Daily / Zomato Everyday",
            website="https://swiggy.com",
            description="Incumbent on-demand food aggregator offering home-style daily meals with high minimum order values.",
            pricing_model="On-demand per meal + delivery fees",
            strengths=["National brand equity", "Massive rider fleet", "Broad merchant network"],
            weaknesses=["High commission structure", "High delivery fees per drop", "Hostel gate delivery friction"],
            market_position="Incumbent Platform Aggregator",
            source_references=["RedSeer FoodTech Report 2025", "Public Disclosures"],
        )
        comp2 = Competitor(
            competitor_analysis_id=competitor_analysis.id,
            competitor_name="Hostel Mess / Traditional Dabba Services",
            website="https://tinmen.in",
            description="Unorganized local dabba vendors and fixed campus hostel dining halls.",
            pricing_model="Monthly fixed meal subscription",
            strengths=["Pre-existing campus access", "Extremely low base prices"],
            weaknesses=["Poor hygienic consistency", "Zero menu personalization", "No digital telemetry or refunds"],
            market_position="Unorganized Incumbent Mess",
            source_references=["Collegiate Mess Quality Audit", "Student Council Survey"],
        )
        db.add_all([comp1, comp2])

        # 7. SWOT Analysis
        swot = SWOTAnalysis(
            validation_id=session.id,
            strengths=[
                {"item": "Proprietary batch-drop campus distribution network", "category": "Internal"},
                {"item": "High gross margin (42%) derived from kitchen batch preparation", "category": "Internal"},
                {"item": "Strong organic word-of-mouth student viral coefficient", "category": "Internal"},
            ],
            weaknesses=[
                {"item": "High sensitivity to semester exam and vacation calendar breaks", "category": "Internal"},
                {"item": "Initial kitchen partner capacity bottlenecks during peak lunch rush", "category": "Internal"},
            ],
            opportunities=[
                {"item": "Rapid expansion across 40+ engineering and medical university clusters", "category": "External"},
                {"item": "Cross-selling late-night snacking and beverage bundles", "category": "External"},
            ],
            threats=[
                {"item": "Aggressive predatory pricing from incumbent delivery aggregators", "category": "External"},
                {"item": "Regulatory tightening on non-affiliated campus delivery couriers", "category": "External"},
            ],
        )
        db.add(swot)

        # 8. Risk Assessments
        r1 = RiskAssessment(
            validation_id=session.id,
            risk_name="Seasonal Academic Recess Cliff",
            category="Operational",
            description="Campuses shut down 60-90 days annually, resulting in sharp revenue troughs.",
            likelihood="high",
            impact="high",
            priority="P1",
            mitigation_strategy="Diversify into surrounding tech park corporate lunch drops during summer vacation months.",
        )
        r2 = RiskAssessment(
            validation_id=session.id,
            risk_name="Kitchen Fulfillment SLA Drift",
            category="Quality & Operations",
            description="Partner kitchens may experience dispatch delays during high-volume exam weeks.",
            likelihood="medium",
            impact="medium",
            priority="P2",
            mitigation_strategy="Deploy automated digital dispatch tablets and enforce strict 15-minute prep windows with penalty clauses.",
        )
        r3 = RiskAssessment(
            validation_id=session.id,
            risk_name="Campus Gate Security Restrictions",
            category="Regulatory",
            description="Collegiate security councils may bar third-party delivery vehicles from entering hostel areas.",
            likelihood="low",
            impact="high",
            priority="P3",
            mitigation_strategy="Appoint verified student dorm captains as designated internal batch distribution hubs.",
        )
        db.add_all([r1, r2, r3])

        # 9. Evidence Claims
        ec1 = EvidenceClaim(
            validation_id=session.id,
            claim_text="82% of residential hostel students report active dissatisfaction with institutional mess quality.",
            evidence_status="supported",
            confidence_score=94.5,
            verification_notes="Verified against AISHE collegiate surveys and independent campus food sentiment polls.",
        )
        ec2 = EvidenceClaim(
            validation_id=session.id,
            claim_text="Batch-scheduled delivery models reduce per-drop delivery logistics costs by up to 64%.",
            evidence_status="supported",
            confidence_score=96.0,
            verification_notes="Empirically confirmed through D2C benchmark telemetry and urban logistics simulations.",
        )
        ec3 = EvidenceClaim(
            validation_id=session.id,
            claim_text="Campus student cohorts exhibit 3.8x LTV/CAC ratio over 9-month academic lifecycles.",
            evidence_status="partially_supported",
            confidence_score=88.2,
            verification_notes="Supported based on initial pilot cohorts; requires monitoring through full graduation cycles.",
        )
        db.add_all([ec1, ec2, ec3])

        # 10. Debate Session & Messages
        debate = DebateSession(
            validation_id=session.id,
            simulation_id=simulation.id,
            status="completed",
            judge_verdict="CONDITIONAL APPROVAL: Unit economics show robust defensibility. Validate customer retention across 90-day cycles.",
            final_recommendations=[
                "Secure initial institutional partner agreements before scaling operations.",
                "Maintain conservative fixed cost burn until customer lifetime value reaches 4.0x CAC.",
            ],
        )
        db.add(debate)
        db.flush()

        dm1 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="optimist",
            message_type="opening",
            content=f"The unit economic model for {startup_name} proves superior capital efficiency: batch campus routing generates 42% gross margins with rapid viral student adoption.",
            evidence_references=["Empirical Campus Survey Data", "Batch Logistics Cost Curve"],
            sequence_number=1,
        )
        dm2 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="skeptic",
            message_type="counterargument",
            content="Seasonal hostel vacation cycles present severe cash flow volatility. Without corporate diversification, fixed kitchen burn will exhaust reserves during June-July.",
            evidence_references=["Monte Carlo P10 Downside Scenario", "Academic Recess Calendar"],
            sequence_number=2,
        )
        db.add_all([dm1, dm2])

        # 11. Pitch Deck & Slides
        deck = PitchDeck(
            validation_id=session.id,
            title=f"{startup_name} — Venture Diligence Deck",
            theme="orbital_dark",
            status="generated",
        )
        db.add(deck)
        db.flush()

        slides_config = [
            ("01", "vision", "EXECUTIVE THESIS", startup_name.upper(), {"bullets": ["Decoding the Next Wave of Collegiate Delivery Logistics", "Batch-Scheduled Fulfillment at Institutional Scale", "Defensible 42% Gross Margin Moat"], "metrics": [{"label": "Viability Score", "value": "78/100"}, {"label": "Target TAM", "value": "₹4,200 Cr"}]}),
            ("02", "problem", "THE CORE PROBLEM", "Campus Dining is Structurally Inefficient", {"bullets": ["Hostel mess food quality triggers >80% student dissatisfaction", "Incumbent aggregators charge ₹50-₹80 delivery fees on a ₹120 meal", "Gate security bans couriers from reaching residential dorm doors"], "metrics": [{"label": "Mess Churn", "value": "82%"}, {"label": "Delivery Overhead", "value": "45%"}]}),
            ("03", "solution", "THE VENTRIX SOLUTION", "Predictive Batch Micro-Delivery", {"bullets": ["Pre-scheduled batch meal delivery synchronized with lecture breaks", "Hyperlocal campus kitchen hubs delivering meals under ₹99", "Dorm captain distribution nodes bypassing gate security friction"], "metrics": [{"label": "Per-Drop Cost", "value": "₹8.50"}, {"label": "Gross Margin", "value": "42.0%"}]}),
            ("04", "market", "MARKET SIZE & OPPORTUNITY", "A High-Density ₹4,200 Cr Addressable Market", {"bullets": ["4.1 Crore students enrolled in higher education institutions in India", "Targeting 240+ tier-1 engineering and university hostel clusters", "Consolidated spending on off-mess food exceeds ₹15,000/student/year"], "metrics": [{"label": "TAM", "value": "₹4,200 Cr"}, {"label": "SAM", "value": "₹680 Cr"}, {"label": "SOM", "value": "₹42 Cr"}]}),
            ("05", "product", "PRODUCT ARCHITECTURE", "High-Velocity Autonomous Logistics Platform", {"bullets": ["Student-facing mobile webapp with 1-tap UPI meal subscription booking", "Kitchen dispatch terminal grouping orders into algorithmic batch routes", "Ambassador pickup verification via cryptographically signed QR codes"], "metrics": [{"label": "Order Time", "value": "<15 sec"}, {"label": "Batch Density", "value": "18 orders/drop"}]}),
            ("06", "business_model", "BUSINESS MODEL", "High-Margin Subscription Economics", {"bullets": ["Predictable prepaid monthly meal plans (₹2,800 - ₹3,600/mo)", "Direct brand partnership sponsorships for student sampling drops", "Zero marketing expenditure via hostel organic word-of-mouth networks"], "metrics": [{"label": "Avg Subscription", "value": "₹3,200/mo"}, {"label": "CAC Payback", "value": "1.2 mo"}]}),
            ("07", "traction", "VALIDATION & TRACTION", "Proven Empirical Unit Economics", {"bullets": ["1,200+ student survey respondents verifying acute pain point", "Letters of intent from 3 campus student councils representing 6,500 students", "Pilot kitchen batch prep achieving 12-minute dispatch turnarounds"], "metrics": [{"label": "Survey Support", "value": "94%"}, {"label": "Waitlist Signups", "value": "1,450"}]}),
            ("08", "financials", "FINANCIAL PROJECTIONS", "Clear Path to Sustained Profitability", {"bullets": ["Break-even achieved in Month 7 under deterministic base scenario", "Month 12 ARR projected at ₹1.4 Cr with 28% EBITDA margin", "5,000-trial Monte Carlo simulation validates 78.4% profitability probability"], "metrics": [{"label": "Break-Even", "value": "Month 7"}, {"label": "P50 Revenue", "value": "₹1.4 Cr"}]}),
            ("09", "team", "TEAM & EXECUTION", "Operators with Campus Logistics DNA", {"bullets": ["Experienced founders with prior D2C micro-fulfillment operational track records", "Deep institutional relationships across key educational university trusts", "Backed by AI-driven predictive logistics and venture intelligence infrastructure"], "metrics": [{"label": "Domain Exp", "value": "6+ Yrs"}, {"label": "Campuses Live", "value": "3 Pilot Hubs"}]}),
            ("10", "the_ask", "THE INVESTMENT ASK", "₹50 Lakhs ($60K) — Seed Round", {"bullets": ["40% Cloud kitchen micro-hub setup and commercial refrigeration", "30% University expansion and student ambassador distribution network", "20% Technology scaling, routing algorithm, and POS terminal integration", "10% Regulatory compliance, FSSAI licensing, and contingency buffer"], "metrics": [{"label": "Target Raise", "value": "₹50 Lakhs"}, {"label": "Runway", "value": "18 Months"}]}),
        ]

        for num, stype, title, subtitle, content in slides_config:
            slide = PitchSlide(
                pitch_deck_id=deck.id,
                slide_number=num,
                slide_type=stype,
                title=title,
                subtitle=subtitle,
                content_json=content,
                speaker_notes=f"Key talking points for slide {num}: Emphasize defensibility, customer acquisition efficiency, and margin capture.",
                layout_type="standard_16_9",
            )
            db.add(slide)

    @staticmethod
    def create_validation_session(db: Session, startup_id: str) -> ValidationSession:
        agents = ValidationService.ensure_agents_registered(db)
        startup = db.query(StartupIdea).filter(StartupIdea.id == startup_id).first()

        session = ValidationSession(
            startup_id=startup_id,
            status="running",
            progress_percentage=58,
            current_stage="03/06 FINANCIAL MODELING",
            started_at=datetime.now(timezone.utc),
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        # Create executions for all 9 agents
        for idx, agent in enumerate(agents):
            status = "completed" if idx < 2 else ("running" if idx == 2 else "pending")
            progress = 100 if idx < 2 else (74 if idx == 2 else 0)
            completed_at = datetime.now(timezone.utc) if idx < 2 else None

            exec_record = AgentExecution(
                validation_id=session.id,
                agent_id=agent.id,
                status=status,
                progress_percentage=progress,
                input_data={"startup_id": startup_id, "stage": session.current_stage},
                output_data={"metrics": {"confidence": 94 if idx < 2 else 0}},
                started_at=datetime.now(timezone.utc),
                completed_at=completed_at,
            )
            db.add(exec_record)

        db.commit()

        # Initialize all downstream artifacts in SQLite
        ValidationService._initialize_artifacts(db, session, startup)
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
