import uuid
from datetime import datetime, timezone
from typing import List, Optional, Any, Dict
from sqlalchemy import (
    String,
    Text,
    Boolean,
    Integer,
    Float,
    DateTime,
    ForeignKey,
    JSON,
    Index,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


# ==============================================================================
# 1. USER ENTITY
# ==============================================================================
class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    startup_ideas: Mapped[List["StartupIdea"]] = relationship(
        "StartupIdea", back_populates="user", cascade="all, delete-orphan"
    )
    audit_events: Mapped[List["AuditEvent"]] = relationship(
        "AuditEvent", back_populates="user", cascade="all, delete-orphan"
    )


# ==============================================================================
# 2. STARTUP IDEA ENTITY
# ==============================================================================
class StartupIdea(Base):
    __tablename__ = "startup_ideas"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    startup_name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    industry: Mapped[str] = mapped_column(String(100), nullable=False)
    target_audience: Mapped[str] = mapped_column(String(200), nullable=False)
    target_market: Mapped[str] = mapped_column(String(200), nullable=False)
    business_model: Mapped[str] = mapped_column(String(100), nullable=False)
    estimated_budget: Mapped[str] = mapped_column(String(100), default="₹50 Lakhs ($60K) - Seed Round", nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="INR", nullable=False)
    additional_information: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="active", nullable=False)  # draft, active, archived
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="startup_ideas")
    validation_sessions: Mapped[List["ValidationSession"]] = relationship(
        "ValidationSession", back_populates="startup", cascade="all, delete-orphan", order_by="desc(ValidationSession.created_at)"
    )


# ==============================================================================
# 3. VALIDATION SESSION ENTITY
# ==============================================================================
class ValidationSession(Base):
    __tablename__ = "validation_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    startup_id: Mapped[str] = mapped_column(String(36), ForeignKey("startup_ideas.id", ondelete="CASCADE"), index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="pending", index=True, nullable=False)  # pending, running, completed, failed, cancelled
    progress_percentage: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    current_stage: Mapped[str] = mapped_column(String(100), default="01. INGESTION", nullable=False)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, default=now_utc, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    startup: Mapped["StartupIdea"] = relationship("StartupIdea", back_populates="validation_sessions")
    agent_executions: Mapped[List["AgentExecution"]] = relationship(
        "AgentExecution", back_populates="validation_session", cascade="all, delete-orphan"
    )
    research_sources: Mapped[List["ResearchSource"]] = relationship(
        "ResearchSource", back_populates="validation_session", cascade="all, delete-orphan"
    )
    market_analysis: Mapped[Optional["MarketAnalysis"]] = relationship(
        "MarketAnalysis", back_populates="validation_session", uselist=False, cascade="all, delete-orphan"
    )
    competitor_analysis: Mapped[Optional["CompetitorAnalysis"]] = relationship(
        "CompetitorAnalysis", back_populates="validation_session", uselist=False, cascade="all, delete-orphan"
    )
    swot_analysis: Mapped[Optional["SWOTAnalysis"]] = relationship(
        "SWOTAnalysis", back_populates="validation_session", uselist=False, cascade="all, delete-orphan"
    )
    risk_assessments: Mapped[List["RiskAssessment"]] = relationship(
        "RiskAssessment", back_populates="validation_session", cascade="all, delete-orphan"
    )
    evidence_claims: Mapped[List["EvidenceClaim"]] = relationship(
        "EvidenceClaim", back_populates="validation_session", cascade="all, delete-orphan"
    )
    financial_assumptions: Mapped[Optional["FinancialAssumptions"]] = relationship(
        "FinancialAssumptions", back_populates="validation_session", uselist=False, cascade="all, delete-orphan"
    )
    financial_scenarios: Mapped[List["FinancialScenario"]] = relationship(
        "FinancialScenario", back_populates="validation_session", cascade="all, delete-orphan"
    )
    simulation_results: Mapped[List["SimulationResult"]] = relationship(
        "SimulationResult", back_populates="validation_session", cascade="all, delete-orphan"
    )
    debate_sessions: Mapped[List["DebateSession"]] = relationship(
        "DebateSession", back_populates="validation_session", cascade="all, delete-orphan"
    )
    validation_reports: Mapped[List["ValidationReport"]] = relationship(
        "ValidationReport", back_populates="validation_session", cascade="all, delete-orphan"
    )
    pitch_decks: Mapped[List["PitchDeck"]] = relationship(
        "PitchDeck", back_populates="validation_session", cascade="all, delete-orphan"
    )


# ==============================================================================
# 4. AI AGENTS ENTITY
# ==============================================================================
class AIAgent(Base):
    __tablename__ = "ai_agents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    agent_name: Mapped[str] = mapped_column(String(100), nullable=False)
    agent_type: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    executions: Mapped[List["AgentExecution"]] = relationship("AgentExecution", back_populates="agent")


# ==============================================================================
# 5. AGENT EXECUTIONS ENTITY
# ==============================================================================
class AgentExecution(Base):
    __tablename__ = "agent_executions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    agent_id: Mapped[str] = mapped_column(String(36), ForeignKey("ai_agents.id", ondelete="CASCADE"), index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False)  # pending, running, completed, failed
    progress_percentage: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    input_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    output_data: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="agent_executions")
    agent: Mapped["AIAgent"] = relationship("AIAgent", back_populates="executions")


# ==============================================================================
# 6. RESEARCH SOURCES ENTITY
# ==============================================================================
class ResearchSource(Base):
    __tablename__ = "research_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    source_title: Mapped[str] = mapped_column(String(255), nullable=False)
    source_url: Mapped[str] = mapped_column(String(500), nullable=False)
    publisher: Mapped[str] = mapped_column(String(150), nullable=False)
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    source_type: Mapped[str] = mapped_column(String(50), default="industry_report", nullable=False)
    reliability_status: Mapped[str] = mapped_column(String(30), default="verified", nullable=False)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="research_sources")
    evidence_claims: Mapped[List["EvidenceClaim"]] = relationship("EvidenceClaim", back_populates="source")


# ==============================================================================
# 7. MARKET ANALYSES ENTITY
# ==============================================================================
class MarketAnalysis(Base):
    __tablename__ = "market_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    market_summary: Mapped[str] = mapped_column(Text, nullable=False)
    tam_value: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g. "$2.4B"
    sam_value: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g. "$850M"
    som_value: Mapped[str] = mapped_column(String(50), nullable=False)  # e.g. "$45M"
    currency: Mapped[str] = mapped_column(String(10), default="USD", nullable=False)
    growth_rate: Mapped[float] = mapped_column(Float, default=18.4, nullable=False)  # CAGR %
    target_segments: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    market_opportunities: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    market_challenges: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    recommendations: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    assumptions: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="market_analysis")


# ==============================================================================
# 8. COMPETITOR ANALYSES ENTITY
# ==============================================================================
class CompetitorAnalysis(Base):
    __tablename__ = "competitor_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    competitive_position: Mapped[str] = mapped_column(String(100), default="Direct Disruption", nullable=False)
    differentiation_strategy: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="competitor_analysis")
    competitors: Mapped[List["Competitor"]] = relationship("Competitor", back_populates="competitor_analysis", cascade="all, delete-orphan")


# ==============================================================================
# 9. COMPETITORS ENTITY
# ==============================================================================
class Competitor(Base):
    __tablename__ = "competitors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    competitor_analysis_id: Mapped[str] = mapped_column(String(36), ForeignKey("competitor_analyses.id", ondelete="CASCADE"), index=True, nullable=False)
    competitor_name: Mapped[str] = mapped_column(String(150), nullable=False)
    website: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    pricing_model: Mapped[str] = mapped_column(String(100), nullable=False)
    strengths: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    weaknesses: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    market_position: Mapped[str] = mapped_column(String(100), default="Incumbent Aggregator", nullable=False)
    source_references: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)

    # Relationships
    competitor_analysis: Mapped["CompetitorAnalysis"] = relationship("CompetitorAnalysis", back_populates="competitors")


# ==============================================================================
# 10. SWOT ANALYSES ENTITY
# ==============================================================================
class SWOTAnalysis(Base):
    __tablename__ = "swot_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    strengths: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    weaknesses: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    opportunities: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    threats: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="swot_analysis")


# ==============================================================================
# 11. RISK ASSESSMENTS ENTITY
# ==============================================================================
class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    risk_name: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(100), default="Operational", nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    likelihood: Mapped[str] = mapped_column(String(20), default="medium", nullable=False)  # low, medium, high
    impact: Mapped[str] = mapped_column(String(20), default="high", nullable=False)  # low, medium, high, severe
    priority: Mapped[str] = mapped_column(String(10), default="P1", nullable=False)  # P1, P2, P3, P4
    mitigation_strategy: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="risk_assessments")


# ==============================================================================
# 12. EVIDENCE CLAIMS ENTITY
# ==============================================================================
class EvidenceClaim(Base):
    __tablename__ = "evidence_claims"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    source_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("research_sources.id", ondelete="SET NULL"), nullable=True, index=True)
    evidence_status: Mapped[str] = mapped_column(String(30), default="supported", nullable=False)  # supported, partially_supported, unsupported, contradicted, unverified
    confidence_score: Mapped[float] = mapped_column(Float, default=95.0, nullable=False)
    verification_notes: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="evidence_claims")
    source: Mapped[Optional["ResearchSource"]] = relationship("ResearchSource", back_populates="evidence_claims")


# ==============================================================================
# 13. FINANCIAL ASSUMPTIONS ENTITY
# ==============================================================================
class FinancialAssumptions(Base):
    __tablename__ = "financial_assumptions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    subscription_price: Mapped[int] = mapped_column(Integer, default=3200, nullable=False)  # in integer minor/major units
    expected_customers: Mapped[int] = mapped_column(Integer, default=120, nullable=False)
    monthly_growth_rate: Mapped[float] = mapped_column(Float, default=15.0, nullable=False)  # %
    monthly_churn_rate: Mapped[float] = mapped_column(Float, default=4.5, nullable=False)  # %
    customer_acquisition_cost: Mapped[float] = mapped_column(Float, default=320.0, nullable=False)
    fixed_monthly_cost: Mapped[float] = mapped_column(Float, default=95000.0, nullable=False)
    variable_cost_per_customer: Mapped[float] = mapped_column(Float, default=1650.0, nullable=False)
    marketing_budget: Mapped[float] = mapped_column(Float, default=40000.0, nullable=False)
    initial_investment: Mapped[float] = mapped_column(Float, default=500000.0, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="INR", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="financial_assumptions")


# ==============================================================================
# 14. FINANCIAL SCENARIOS ENTITY
# ==============================================================================
class FinancialScenario(Base):
    __tablename__ = "financial_scenarios"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    scenario_name: Mapped[str] = mapped_column(String(50), nullable=False)  # conservative, base, optimistic, custom
    assumptions_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    revenue_projection: Mapped[List[float]] = mapped_column(JSON, default=list, nullable=False)  # 12-month series
    cost_projection: Mapped[List[float]] = mapped_column(JSON, default=list, nullable=False)     # 12-month series
    profit_projection: Mapped[List[float]] = mapped_column(JSON, default=list, nullable=False)   # 12-month series
    break_even_month: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    cash_flow_projection: Mapped[List[float]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="financial_scenarios")
    simulation_results: Mapped[List["SimulationResult"]] = relationship("SimulationResult", back_populates="financial_scenario")


# ==============================================================================
# 15. SIMULATION RESULTS ENTITY (MONTE CARLO)
# ==============================================================================
class SimulationResult(Base):
    __tablename__ = "simulation_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    financial_scenario_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("financial_scenarios.id", ondelete="SET NULL"), nullable=True, index=True)
    simulation_count: Mapped[int] = mapped_column(Integer, default=5000, nullable=False)
    random_seed: Mapped[int] = mapped_column(Integer, default=42, nullable=False)
    input_parameters: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    probability_of_profitability: Mapped[float] = mapped_column(Float, nullable=False)
    probability_of_break_even: Mapped[float] = mapped_column(Float, nullable=False)
    median_revenue: Mapped[float] = mapped_column(Float, nullable=False)
    downside_exposure: Mapped[float] = mapped_column(Float, nullable=False)  # VaR P10
    confidence_interval: Mapped[Dict[str, float]] = mapped_column(JSON, default=dict, nullable=False)  # {"p10": ..., "p50": ..., "p90": ...}
    distribution_data: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)  # histogram bins: [{"bin": ..., "frequency": ...}]
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="simulation_results")
    financial_scenario: Mapped[Optional["FinancialScenario"]] = relationship("FinancialScenario", back_populates="simulation_results")
    debate_sessions: Mapped[List["DebateSession"]] = relationship("DebateSession", back_populates="simulation")


# ==============================================================================
# 16. DEBATE SESSIONS ENTITY
# ==============================================================================
class DebateSession(Base):
    __tablename__ = "debate_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    simulation_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("simulation_results.id", ondelete="SET NULL"), nullable=True, index=True)
    status: Mapped[str] = mapped_column(String(30), default="completed", nullable=False)
    judge_verdict: Mapped[str] = mapped_column(Text, nullable=False)
    final_recommendations: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="debate_sessions")
    simulation: Mapped[Optional["SimulationResult"]] = relationship("SimulationResult", back_populates="debate_sessions")
    messages: Mapped[List["DebateMessage"]] = relationship(
        "DebateMessage", back_populates="debate_session", cascade="all, delete-orphan", order_by="DebateMessage.sequence_number"
    )


# ==============================================================================
# 17. DEBATE MESSAGES ENTITY
# ==============================================================================
class DebateMessage(Base):
    __tablename__ = "debate_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    debate_session_id: Mapped[str] = mapped_column(String(36), ForeignKey("debate_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    agent_role: Mapped[str] = mapped_column(String(50), nullable=False)  # optimist, skeptic, judge
    message_type: Mapped[str] = mapped_column(String(50), default="argument", nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_references: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    sequence_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    debate_session: Mapped["DebateSession"] = relationship("DebateSession", back_populates="messages")


# ==============================================================================
# 18. VALIDATION REPORTS ENTITY
# ==============================================================================
class ValidationReport(Base):
    __tablename__ = "validation_reports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    viability_score: Mapped[float] = mapped_column(Float, default=78.0, nullable=False)
    executive_summary: Mapped[str] = mapped_column(Text, nullable=False)
    market_summary: Mapped[str] = mapped_column(Text, nullable=False)
    competitor_summary: Mapped[str] = mapped_column(Text, nullable=False)
    financial_summary: Mapped[str] = mapped_column(Text, nullable=False)
    risk_summary: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_summary: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    scoring_breakdown: Mapped[Dict[str, float]] = mapped_column(JSON, default=dict, nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="validation_reports")


# ==============================================================================
# 19. PITCH DECKS ENTITY
# ==============================================================================
class PitchDeck(Base):
    __tablename__ = "pitch_decks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    validation_id: Mapped[str] = mapped_column(String(36), ForeignKey("validation_sessions.id", ondelete="CASCADE"), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), default="Ventrix AI Diligence Deck", nullable=False)
    theme: Mapped[str] = mapped_column(String(50), default="orbital_dark", nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="generated", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    validation_session: Mapped["ValidationSession"] = relationship("ValidationSession", back_populates="pitch_decks")
    slides: Mapped[List["PitchSlide"]] = relationship(
        "PitchSlide", back_populates="pitch_deck", cascade="all, delete-orphan", order_by="PitchSlide.slide_number"
    )
    exports: Mapped[List["GeneratedExport"]] = relationship(
        "GeneratedExport", back_populates="pitch_deck", cascade="all, delete-orphan"
    )


# ==============================================================================
# 20. PITCH SLIDES ENTITY
# ==============================================================================
class PitchSlide(Base):
    __tablename__ = "pitch_slides"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    pitch_deck_id: Mapped[str] = mapped_column(String(36), ForeignKey("pitch_decks.id", ondelete="CASCADE"), index=True, nullable=False)
    slide_number: Mapped[str] = mapped_column(String(10), nullable=False)  # "01", "02"
    slide_type: Mapped[str] = mapped_column(String(50), nullable=False)    # vision, problem, solution
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    content_json: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)  # bullets, metrics
    speaker_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    layout_type: Mapped[str] = mapped_column(String(50), default="standard_16_9", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, onupdate=now_utc, nullable=False)

    # Relationships
    pitch_deck: Mapped["PitchDeck"] = relationship("PitchDeck", back_populates="slides")


# ==============================================================================
# 21. GENERATED EXPORTS ENTITY
# ==============================================================================
class GeneratedExport(Base):
    __tablename__ = "generated_exports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    pitch_deck_id: Mapped[str] = mapped_column(String(36), ForeignKey("pitch_decks.id", ondelete="CASCADE"), index=True, nullable=False)
    export_type: Mapped[str] = mapped_column(String(20), nullable=False)  # pptx, pdf
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    file_size: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, nullable=False)

    # Relationships
    pitch_deck: Mapped["PitchDeck"] = relationship("PitchDeck", back_populates="exports")


# ==============================================================================
# 22. AUDIT EVENT ENTITY (Security & Traceability)
# ==============================================================================
class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    resource_type: Mapped[str] = mapped_column(String(100), nullable=False)
    resource_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc, index=True, nullable=False)

    # Relationships
    user: Mapped[Optional["User"]] = relationship("User", back_populates="audit_events")
