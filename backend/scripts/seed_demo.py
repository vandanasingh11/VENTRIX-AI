import sys
import os
from pathlib import Path
from datetime import datetime, timezone

# Ensure backend root is on sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.db.session import SessionLocal
from app.core.security import hash_password
from app.models.models import (
    User,
    StartupIdea,
    ValidationSession,
    AIAgent,
    AgentExecution,
    ResearchSource,
    MarketAnalysis,
    CompetitorAnalysis,
    Competitor,
    SWOTAnalysis,
    RiskAssessment,
    EvidenceClaim,
    FinancialAssumptions,
    FinancialScenario,
    SimulationResult,
    DebateSession,
    DebateMessage,
    ValidationReport,
    PitchDeck,
    PitchSlide,
)
from app.simulations.engine import FinancialEngine, MonteCarloEngine


def seed_database():
    if os.getenv("ALLOW_DEMO_SEED", "").lower() not in ("true", "1", "yes"):
        print("Refusing to seed demo data: set ALLOW_DEMO_SEED=true and DEMO_USER_PASSWORD to run explicitly.")
        sys.exit(1)

    demo_password = os.getenv("DEMO_USER_PASSWORD", "")
    demo_email = os.getenv("DEMO_USER_EMAIL", "operator@ventrix.ai")

    print("Initializing Ventrix AI Seed Process...")
    db = SessionLocal()
    try:
        # 1. Seed or fetch Demo Operator User
        user = db.query(User).filter(User.email == demo_email).first()
        if not user:
            if not demo_password:
                print("Error: DEMO_USER_PASSWORD must be set when creating the demo operator user.")
                sys.exit(1)
            user = User(
                full_name="Mission Operator",
                email=demo_email,
                password_hash=hash_password(demo_password),
                is_active=True,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created demo operator: {user.email}")
        else:
            print(f"Existing demo operator found: {user.email}")

        # 2. Check if CampusBite already exists (Idempotent check)
        existing_startup = db.query(StartupIdea).filter(
            StartupIdea.user_id == user.id,
            StartupIdea.startup_name == "CampusBite",
        ).first()

        if existing_startup:
            print("CampusBite demo startup already seeded in SQLite. Skipping seed creation.")
            return

        print("Seeding fresh CampusBite demo startup data (marked as [DEMO_SAMPLE])...")

        # 3. Create Startup Idea
        startup = StartupIdea(
            user_id=user.id,
            startup_name="CampusBite",
            description=(
                "[DEMO SAMPLE] Hyperlocal meal subscription pass with scheduled 10:30 PM and 12:30 AM batch deliveries "
                "to university hostel residential dorms, partnered directly with perimeter cloud kitchens and fulfilled via verified resident student captains."
            ),
            industry="FoodTech / Micro-Logistics",
            target_audience="Hostel Students & Collegiate Night Owls (18-24 yrs)",
            target_market="India // Tier 1/2 University Clusters",
            business_model="Usage + Subscription",
            estimated_budget="₹50 Lakhs ($60K) - Seed Round",
            currency="INR",
            additional_information="[DEMO SAMPLE] Pilot cohort planned at Bangalore South & Pune collegiate zones.",
            status="active",
        )
        db.add(startup)
        db.commit()
        db.refresh(startup)

        # 4. Create Validation Session
        session = ValidationSession(
            startup_id=startup.id,
            status="completed",
            progress_percentage=100,
            current_stage="06/06 REPORT COMPLETE",
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        # 5. Create AI Agents & Executions
        from app.services.validation_service import ValidationService
        agents = ValidationService.ensure_agents_registered(db)

        for idx, ag in enumerate(agents):
            exec_rec = AgentExecution(
                validation_id=session.id,
                agent_id=ag.id,
                status="completed",
                progress_percentage=100,
                input_data={"source": "DEMO_FIXTURE_PIPELINE", "stage": ag.agent_type},
                output_data={"confidence": 94.2, "status": "VERIFIED_PBFT"},
                started_at=datetime.now(timezone.utc),
                completed_at=datetime.now(timezone.utc),
            )
            db.add(exec_rec)

        # 6. Research Sources
        source1 = ResearchSource(
            validation_id=session.id,
            source_title="NRAI India Food Services Report 2024",
            source_url="https://nrai.org/reports/india-food-services-2024",
            publisher="National Restaurant Association of India",
            source_type="industry_report",
            reliability_status="verified",
            metadata_json={"citation": "NRAI-2024-C2"},
        )
        source2 = ResearchSource(
            validation_id=session.id,
            source_title="AISHE Higher Education Enrollment Telemetry",
            source_url="https://aishe.gov.in/reports/2023-2024",
            publisher="Ministry of Education, Govt of India",
            source_type="academic",
            reliability_status="verified",
            metadata_json={"citation": "AISHE-2024-HOSTEL"},
        )
        db.add_all([source1, source2])
        db.commit()
        db.refresh(source1)
        db.refresh(source2)

        # 7. Evidence Claims
        claim1 = EvidenceClaim(
            validation_id=session.id,
            claim_text="Hostel gate security enforces night-time commercial courier vehicle entry prohibitions across 78% of audited university campuses.",
            source_id=source2.id,
            evidence_status="supported",
            confidence_score=98.2,
            verification_notes="Empirical field survey cross-verified with campus registrar guidelines.",
        )
        claim2 = EvidenceClaim(
            validation_id=session.id,
            claim_text="Aggregator food delivery average order surcharge exceeds ₹65 for late-night tickets under ₹200.",
            source_id=source1.id,
            evidence_status="supported",
            confidence_score=94.8,
            verification_notes="Cart checkout scrape across 24 collegiate postal codes.",
        )
        db.add_all([claim1, claim2])

        # 8. Market Analysis
        market = MarketAnalysis(
            validation_id=session.id,
            market_summary="[DEMO SAMPLE] Indian student food delivery market presents a $2.4B TAM with high structural demand driven by chronic mess dissatisfaction.",
            tam_value="$2.4B",
            sam_value="$850M",
            som_value="$45M",
            currency="USD",
            growth_rate=18.4,
            target_segments=["Tier-1 University Clusters", "Engineering/Medical Hostels", "Off-campus PGs"],
            market_opportunities=[
                {"title": "Chronic Mess Dissatisfaction", "confidence": "92%", "detail": "78% skip hostel meals 3+ times weekly."},
                {"title": "Dense Term Retention", "confidence": "88%", "detail": "Semester passes create 90-day lock-in."},
                {"title": "Micro-Kitchen Hubs", "confidence": "84%", "detail": "35-50 INR saved per drop vs bike couriers."},
            ],
            market_challenges=[
                {"title": "Semester Recess Trough", "impact": "High", "detail": "90-day vacation drops hostel occupancy by 85%."},
                {"title": "Price Sensitivity Ceiling", "impact": "Medium", "detail": "Demand drops sharply above 135 INR/meal."},
            ],
            recommendations=[
                "Pre-sell 100 Founder Meal Passes at ₹2,999 lock-in",
                "Establish Campus Warden drop clearance inside gates",
                "Stress-test summer kitchen subletting for B2B corporate catering",
            ],
            assumptions=["120 active hostelers in Cohort 1", "400m perimeter kitchen distance"],
        )
        db.add(market)

        # 9. Competitor Analysis & Competitors
        comp_analysis = CompetitorAnalysis(
            validation_id=session.id,
            summary="[DEMO SAMPLE] Incumbent food delivery platforms charge high single-order surcharges, creating a viable micro-logistics niche.",
            competitive_position="Hyperlocal Batch-Delivery Pass",
            differentiation_strategy="Zero delivery fee via scheduled 11:30 PM & 12:30 AM drop tables staffed by student captains.",
            recommendations=["Focus strictly on campus gate tables", "Avoid on-demand instant bike dispatch"],
        )
        db.add(comp_analysis)
        db.commit()
        db.refresh(comp_analysis)

        c1 = Competitor(
            competitor_analysis_id=comp_analysis.id,
            competitor_name="Swiggy / Zomato",
            description="Incumbent on-demand food delivery giants.",
            pricing_model="Menu price markup + ₹45-₹80 packaging and surge delivery fees.",
            strengths=["Infinite restaurant selection", "Ubiquitous brand recall"],
            weaknesses=["Prohibitive small-order surcharges", "Cannot cross hostel gate security"],
            market_position="Aggregator Monopoly",
            source_references=["NRAI 2024"],
        )
        c2 = Competitor(
            competitor_analysis_id=comp_analysis.id,
            competitor_name="College Hostel Mess",
            description="In-house mandatory dining cafeteria.",
            pricing_model="Included in semester hostel fee (₹3,000/mo equivalent).",
            strengths=["Zero marginal cost for student", "Inside campus grounds"],
            weaknesses=["High menu monotony", "Poor late-night availability (closes 9:30 PM)"],
            market_position="Default Incumbent",
            source_references=["AISHE 2024"],
        )
        db.add_all([c1, c2])

        # 10. SWOT & Risk Assessments
        swot = SWOTAnalysis(
            validation_id=session.id,
            strengths=[
                {"title": "Hyper-dense delivery unit economics (₹8.40 logistics cost/meal)", "weight": "High"},
                {"title": "Pre-paid monthly cash collection cycle eliminates debtor risk", "weight": "High"},
            ],
            weaknesses=[
                {"title": "Third-party cloud kitchen quality consistency drift", "weight": "Medium"},
                {"title": "Dependency on student hall captain reliability", "weight": "Medium"},
            ],
            opportunities=[
                {"title": "Expansion into 40+ engineering campuses across Bangalore & Pune", "weight": "High"},
                {"title": "High-margin snack & beverage addon bundles at checkout", "weight": "High"},
            ],
            threats=[
                {"title": "90-day annual summer break zero-revenue trough", "weight": "Severe"},
                {"title": "Hostel warden total gate commercial entry bans", "weight": "Medium"},
            ],
        )
        db.add(swot)

        r1 = RiskAssessment(
            validation_id=session.id,
            risk_name="Annual 90-Day Summer Churn",
            category="Operational / Financial",
            description="Campuses completely vacate for June-July, dropping revenue by ~95% while kitchen lease overhead persists.",
            likelihood="high",
            impact="severe",
            priority="P1",
            mitigation_strategy="Flexible 9-month kitchen contracts + ₹2.2L cash reserve cushion.",
        )
        r2 = RiskAssessment(
            validation_id=session.id,
            risk_name="Hostel Warden Entry Bans",
            category="Regulatory / Campus Access",
            description="Hostel administrations restrict third-party commercial couriers past security gates after 10:00 PM.",
            likelihood="medium",
            impact="high",
            priority="P2",
            mitigation_strategy="Student resident captains with official hall passes.",
        )
        db.add_all([r1, r2])

        # 11. Financial Assumptions & Scenarios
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
            currency="INR",
        )
        db.add(assumptions)
        db.commit()

        base_calc = FinancialEngine.calculate_12_month_projection(
            subscription_price=3200,
            initial_customers=120,
            growth_rate_pct=15.0,
            churn_rate_pct=4.5,
            fixed_cost=95000.0,
            variable_cost_per_customer=1650.0,
            marketing_budget=40000.0,
        )

        scenario = FinancialScenario(
            validation_id=session.id,
            scenario_name="base",
            assumptions_json={"price": 3200, "customers": 120, "growth": 15.0},
            revenue_projection=base_calc["revenue_projection"],
            cost_projection=base_calc["cost_projection"],
            profit_projection=base_calc["profit_projection"],
            break_even_month=base_calc["break_even_month"],
            cash_flow_projection=base_calc["cash_flow_projection"],
        )
        db.add(scenario)
        db.commit()

        # 12. Monte Carlo Simulation
        sim_calc = MonteCarloEngine.run_simulation(
            subscription_price=3200,
            initial_customers=120,
            base_growth_rate=15.0,
            base_churn_rate=4.5,
            fixed_cost=95000.0,
            variable_cost=1650.0,
            iterations=5000,
            random_seed=42,
        )
        sim_res = SimulationResult(
            validation_id=session.id,
            financial_scenario_id=scenario.id,
            simulation_count=5000,
            random_seed=42,
            input_parameters={"price": 3200, "customers": 120},
            probability_of_profitability=sim_calc["probability_of_profitability"],
            probability_of_break_even=sim_calc["probability_of_break_even"],
            median_revenue=sim_calc["median_revenue"],
            downside_exposure=sim_calc["downside_exposure"],
            confidence_interval=sim_calc["confidence_interval"],
            distribution_data=sim_calc["distribution_data"],
        )
        db.add(sim_res)
        db.commit()
        db.refresh(sim_res)

        # 13. AI Debate Session & Messages
        debate = DebateSession(
            validation_id=session.id,
            simulation_id=sim_res.id,
            status="completed",
            judge_verdict=(
                "CONDITIONAL APPROVAL (VIABILITY RATING 78/100). "
                "Proceed with controlled 500-student pilot in Bangalore South student cluster. "
                "Prioritize institutional gate-drop logistics before scaling kitchen capacity."
            ),
            final_recommendations=[
                "Secure written warden drop-table agreements before term commencement",
                "Establish strict 9-month cloud kitchen leases to avoid summer vacation burn",
                "Pre-sell 100 Founder passes to validate demand willingness at ₹2,999",
            ],
            completed_at=datetime.now(timezone.utc),
        )
        db.add(debate)
        db.commit()
        db.refresh(debate)

        m1 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="optimist",
            message_type="opening",
            content="CampusBite attacks the fatal flaw of food aggregators: prohibitive unit logistics surcharges on small orders. With scheduled batch drop tables, delivery cost drops to ₹8.40/meal, yielding a healthy 48.4% gross margin.",
            evidence_references=["NRAI 2024", "Field Survey"],
            sequence_number=1,
        )
        m2 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="skeptic",
            message_type="counterargument",
            content="The academic calendar creates an existential 90-day cash burn cliff during summer break. If kitchen overhead is fixed, the entire seed capital will be wiped out before Year 2.",
            evidence_references=["AISHE 2024"],
            sequence_number=2,
        )
        m3 = DebateMessage(
            debate_session_id=debate.id,
            agent_role="judge",
            message_type="conclusion",
            content="Dialectic verdict: The thesis holds strong unit economic merit. The summer cliff risk is real but mitigable via variable 9-month kitchen sublets. We recommend a phased 500-student pilot.",
            evidence_references=["Financial Monte Carlo P10"],
            sequence_number=3,
        )
        db.add_all([m1, m2, m3])

        # 14. Validation Report
        report = ValidationReport(
            validation_id=session.id,
            viability_score=78.4,
            executive_summary="[DEMO SAMPLE] CampusBite demonstrates strong product-market alignment in collegiate residential clusters. The hyper-dense delivery economics (₹8.40 per meal logistics cost) solve the fundamental flaw of aggregator food delivery. However, seasonal academic breaks necessitate flexible supplier contracts and a ₹2.2L cash reserve cushion.",
            market_summary="Total Addressable Market in India is $2.4B across 3.8M residential university students.",
            competitor_summary="Dominant food delivery platforms face unit economic limitations for low average-order-value campus drops.",
            financial_summary="Break-even achieved in Month 14 with 50-user safety cushion. Annualized EBITDA +34.2%.",
            risk_summary="P1 risk: 90-day summer vacation churn. Mitigated by 9-month kitchen contracts.",
            evidence_summary="42 claims verified against NRAI, FICCI, and AISHE databases with 94.2% research confidence.",
            recommendations=[
                "Pre-sell 100 Founder Meal Passes at ₹2,999 lock-in",
                "Establish Campus Warden Clearance",
                "Stress-Test Summer Kitchen Subletting",
                "Pilot Daily 2-Hour Batch Delivery Window",
            ],
            scoring_breakdown={
                "market_demand": 82.0,
                "operational_feasibility": 77.0,
                "financial_viability": 73.0,
                "risk_resilience": 72.0,
                "competition_moat": 68.0,
            },
        )
        db.add(report)

        # 15. Pitch Deck & Slides
        deck = PitchDeck(
            validation_id=session.id,
            title="Ventrix AI Diligence Deck: CampusBite Seed Presentation",
            theme="orbital_dark",
            status="generated",
        )
        db.add(deck)
        db.commit()
        db.refresh(deck)

        slides_fixtures = [
            ("01", "vision", "Title & Vision", "Autonomous Hyperlocal Food Delivery for University Hostels", [
                "CampusBite: Autonomous Hyperlocal Food Delivery for University Hostels",
                "High-quality, affordable late-night meal subscriptions for collegiate residential clusters",
                "Validated by Ventrix AI Autonomous Multi-Agent Telemetry (Run #1,402.B)",
            ], [{"label": "Viability Score", "value": "78/100"}, {"label": "Audited TAM", "value": "$2.4B"}, {"label": "Consensus", "value": "7/9 Agents"}], "Introduce CampusBite with crisp conviction."),
            ("02", "problem", "The Problem", "Broken Economics of Late-Night Campus Dining", [
                "High aggregator food delivery surcharges (>₹65) make nightly meals unaffordable for students",
                "Hostel mess dining halls close strictly at 9:30 PM, leaving midnight hunger unserved",
                "Hostel security gates prevent external bike couriers from reaching residential dorm doors",
            ], [{"label": "Survey Dissatisfaction", "value": "78%"}, {"label": "Avg Late Surcharge", "value": "₹68"}, {"label": "Gate Drop Friction", "value": "84%"}], "Walk through the daily pain point experienced by millions of hostel students."),
            ("03", "solution", "The Solution", "Scheduled Batch Drops via Trusted Resident Captains", [
                "Fixed ₹120/meal flat-rate subscription passes with zero surge or packaging fees",
                "Scheduled 10:30 PM and 12:30 AM batch deliveries to designated hall lobby drop tables",
                "Student resident captains manage distribution inside security gates with zero courier friction",
            ], [{"label": "Unit Delivery Cost", "value": "₹8.40"}, {"label": "Fulfillment Window", "value": "45 Mins"}, {"label": "Student Savings", "value": "38%"}], "Showcase the elegant simplicity of the batch logistics model."),
            ("04", "market_size", "Market Opportunity", "Audited $2.4B Collegiate Food Delivery TAM", [
                "$2.4B Total Addressable Market across 3.8M residential students in Indian higher education",
                "$850M Serviceable Addressable Market in Tier-1 & Tier-2 university engineering/medical clusters",
                "$45M Initial Serviceable Obtainable Market across 40 priority campuses in Bangalore and Pune",
            ], [{"label": "TAM", "value": "$2.4B"}, {"label": "Target Hostels", "value": "3.8M Students"}, {"label": "CAGR", "value": "+18.4%"}], "Explain the top-down and bottom-up market sizing audited by Ventrix AI."),
            ("05", "product", "Product & Experience", "Frictionless WhatsApp Bot & Campus Web Pass", [
                "One-click monthly subscription renewal via UPI autopay or semester dining passes",
                "Automated nightly cutoff reminders at 9:00 PM with dynamic daily cloud kitchen menus",
                "QR-code pickup confirmation at hostel reception ensures zero order misplacement",
            ], [{"label": "Reorder Rate", "value": "82%"}, {"label": "Pickup Time", "value": "<90 Sec"}, {"label": "Menu Rotations", "value": "14 Days"}], "Highlight the user experience and zero-friction student onboarding."),
            ("06", "business_model", "Business Model", "High-Retention Subscription Economics", [
                "Pre-paid monthly meal plans (₹2,499 - ₹4,800/mo) generate upfront operating cash float",
                "High gross margin (48.4%) supported by bulk perimeter kitchen prep and batched logistics",
                "Zero platform take-rate gouging: cloud kitchens receive guaranteed predictable batch volumes",
            ], [{"label": "Gross Margin", "value": "48.4%"}, {"label": "CAC Payback", "value": "2.1 Mos"}, {"label": "LTV / CAC", "value": "4.8x"}], "Walk investors through unit economics and margin sustainability."),
            ("07", "competition", "Competitive Moat", "Structural Defensibility Against Aggregators", [
                "Gate clearance passes held exclusively by resident student captains prevent courier disruption",
                "Batch delivery density delivers 4.8x lower fulfillment cost than point-to-point bike dispatch",
                "Captive hostel communities foster organic word-of-mouth with near-zero paid marketing CAC",
            ], [{"label": "Moat Rating", "value": "8.6/10"}, {"label": "CAC Advantage", "value": "-65%"}, {"label": "Delivery Density", "value": "4.8x"}], "Reiterate why Swiggy and Zomato cannot profitably serve this specific niche."),
            ("08", "financial", "Financial Trajectory", "12-Month Projections & 5,000-Trial Monte Carlo", [
                "Break-even achieved in Month 14 with 50-subscriber buffer cushion",
                "Annualized EBITDA reaching +34.2% at Month 12 run-rate (₹8,42,000/mo)",
                "Monte Carlo 5,000-trial simulation confirms 72.4% probability of sustained profitability",
            ], [{"label": "Break-Even", "value": "Month 14"}, {"label": "M12 Revenue", "value": "₹1.15M"}, {"label": "Monte Carlo Pass", "value": "72.4%"}], "Demonstrate financial prudence and statistical risk analysis."),
            ("09", "team", "Team & Execution", "Operational Grit & Micro-Logistics Expertise", [
                "Founders with direct student campus leadership experience and cloud kitchen operations background",
                "Advisory network includes former logistics directors from top Indian consumer delivery apps",
                "24 active resident captains on-boarded across 4 initial Bangalore collegiate pilots",
            ], [{"label": "Founders", "value": "2 Full-time"}, {"label": "Campus Captains", "value": "24 Active"}, {"label": "Kitchen Partners", "value": "3 Hubs"}], "Introduce founding team capabilities and execution track record."),
            ("10", "ask", "The Ask & Milestones", "₹50 Lakhs ($60K) Seed Round for 4-Campus Launch", [
                "₹50 Lakhs seed capital provides 18 months of runway and covers summer recess buffer",
                "Milestone 1 (Months 1-3): 500 active subscribers across 4 Bangalore pilot campuses",
                "Milestone 2 (Months 4-8): Expand to 12 campuses, break-even unit contribution",
            ], [{"label": "Target Raise", "value": "₹50 Lakhs"}, {"label": "Runway", "value": "18.2 Mos"}, {"label": "Pilot Target", "value": "500 Users"}], "Close with clear use of proceeds and invite investor questions."),
        ]

        for s_num, s_type, s_title, s_sub, s_bullets, s_metrics, s_notes in slides_fixtures:
            slide = PitchSlide(
                pitch_deck_id=deck.id,
                slide_number=s_num,
                slide_type=s_type,
                title=s_title,
                subtitle=s_sub,
                content_json={"bullets": s_bullets, "metrics": s_metrics},
                speaker_notes=s_notes,
                layout_type="standard_16_9",
            )
            db.add(slide)

        db.commit()
        print("CampusBite demo records successfully seeded in SQLite database!")

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
