from datetime import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, ConfigDict


# ==============================================================================
# AUTH SCHEMAS
# ==============================================================================
class UserBase(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    full_name: str


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(UserBase):
    id: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class TokenPayload(BaseModel):
    sub: Optional[str] = None
    exp: Optional[int] = None


# ==============================================================================
# STARTUP IDEA SCHEMAS
# ==============================================================================
class StartupCreate(BaseModel):
    startup_name: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=10)
    industry: str
    target_audience: str
    target_market: str
    business_model: str
    estimated_budget: Optional[str] = "₹50 Lakhs ($60K) - Seed Round"
    currency: Optional[str] = "INR"
    additional_information: Optional[str] = None


class StartupUpdate(BaseModel):
    startup_name: Optional[str] = None
    description: Optional[str] = None
    industry: Optional[str] = None
    target_audience: Optional[str] = None
    target_market: Optional[str] = None
    business_model: Optional[str] = None
    estimated_budget: Optional[str] = None
    currency: Optional[str] = None
    additional_information: Optional[str] = None
    status: Optional[str] = None


class StartupResponse(BaseModel):
    id: str
    user_id: str
    startup_name: str
    description: str
    industry: str
    target_audience: str
    target_market: str
    business_model: str
    estimated_budget: str
    currency: str
    additional_information: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# VALIDATION SESSION SCHEMAS
# ==============================================================================
class ValidationSessionCreate(BaseModel):
    startup_id: str


class ValidationSessionResponse(BaseModel):
    id: str
    startup_id: str
    status: str
    progress_percentage: int
    current_stage: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# AI AGENT & EXECUTION SCHEMAS
# ==============================================================================
class AIAgentResponse(BaseModel):
    id: str
    agent_name: str
    agent_type: str
    description: str
    is_enabled: bool

    model_config = ConfigDict(from_attributes=True)


class AgentExecutionResponse(BaseModel):
    id: str
    validation_id: str
    agent_id: str
    agent_name: Optional[str] = None
    agent_type: Optional[str] = None
    status: str
    progress_percentage: int
    input_data: Dict[str, Any]
    output_data: Dict[str, Any]
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# RESEARCH & EVIDENCE SCHEMAS
# ==============================================================================
class ResearchSourceResponse(BaseModel):
    id: str
    validation_id: str
    source_title: str
    source_url: str
    publisher: str
    published_at: Optional[datetime] = None
    retrieved_at: datetime
    source_type: str
    reliability_status: str
    metadata_json: Dict[str, Any]

    model_config = ConfigDict(from_attributes=True)


class EvidenceClaimResponse(BaseModel):
    id: str
    validation_id: str
    claim_text: str
    source_id: Optional[str] = None
    source_title: Optional[str] = None
    source_url: Optional[str] = None
    evidence_status: str
    confidence_score: float
    verification_notes: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# REPORT & SUB-SYSTEM SCHEMAS
# ==============================================================================
class MarketAnalysisResponse(BaseModel):
    id: str
    validation_id: str
    market_summary: str
    tam_value: str
    sam_value: str
    som_value: str
    currency: str
    growth_rate: float
    target_segments: List[str]
    market_opportunities: List[Dict[str, Any]]
    market_challenges: List[Dict[str, Any]]
    recommendations: List[str]
    assumptions: List[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CompetitorResponse(BaseModel):
    id: str
    competitor_name: str
    website: Optional[str] = None
    description: str
    pricing_model: str
    strengths: List[str]
    weaknesses: List[str]
    market_position: str
    source_references: List[str]

    model_config = ConfigDict(from_attributes=True)


class CompetitorAnalysisResponse(BaseModel):
    id: str
    validation_id: str
    summary: str
    competitive_position: str
    differentiation_strategy: str
    recommendations: List[str]
    competitors: List[CompetitorResponse] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SWOTAnalysisResponse(BaseModel):
    id: str
    validation_id: str
    strengths: List[Dict[str, Any]]
    weaknesses: List[Dict[str, Any]]
    opportunities: List[Dict[str, Any]]
    threats: List[Dict[str, Any]]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RiskAssessmentResponse(BaseModel):
    id: str
    validation_id: str
    risk_name: str
    category: str
    description: str
    likelihood: str
    impact: str
    priority: str
    mitigation_strategy: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ValidationReportResponse(BaseModel):
    id: str
    validation_id: str
    startup_name: Optional[str] = None
    viability_score: float
    executive_summary: str
    market_summary: str
    competitor_summary: str
    financial_summary: str
    risk_summary: str
    evidence_summary: str
    recommendations: List[str]
    scoring_breakdown: Dict[str, float]
    generated_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# FINANCIAL & SCENARIOS SCHEMAS
# ==============================================================================
class FinancialAssumptionsUpdate(BaseModel):
    subscription_price: Optional[float] = Field(default=None, ge=0)
    expected_customers: Optional[int] = Field(default=None, ge=0)
    monthly_growth_rate: Optional[float] = Field(default=None, ge=-100, le=1000)
    monthly_churn_rate: Optional[float] = Field(default=None, ge=0, le=100)
    customer_acquisition_cost: Optional[float] = Field(default=None, ge=0)
    fixed_monthly_cost: Optional[float] = Field(default=None, ge=0)
    variable_cost_per_customer: Optional[float] = Field(default=None, ge=0)
    marketing_budget: Optional[float] = Field(default=None, ge=0)
    initial_investment: Optional[float] = Field(default=None, ge=0)
    currency: Optional[str] = Field(default=None, max_length=10)


class FinancialAssumptionsResponse(BaseModel):
    id: str
    validation_id: str
    subscription_price: float
    expected_customers: int
    monthly_growth_rate: float
    monthly_churn_rate: float
    customer_acquisition_cost: float
    fixed_monthly_cost: float
    variable_cost_per_customer: float
    marketing_budget: float
    initial_investment: float
    currency: str
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FinancialScenarioResponse(BaseModel):
    id: str
    validation_id: str
    scenario_name: str
    assumptions_json: Dict[str, Any]
    revenue_projection: List[float]
    cost_projection: List[float]
    profit_projection: List[float]
    break_even_month: Optional[int] = None
    cash_flow_projection: List[float]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# SIMULATION SCHEMAS (MONTE CARLO)
# ==============================================================================
class SimulationCreateRequest(BaseModel):
    validation_id: str
    simulation_count: Optional[int] = 5000
    random_seed: Optional[int] = 42
    scenario_name: Optional[str] = "base"


class SimulationResultResponse(BaseModel):
    id: str
    validation_id: str
    financial_scenario_id: Optional[str] = None
    simulation_count: int
    random_seed: int
    input_parameters: Dict[str, Any]
    probability_of_profitability: float
    probability_of_break_even: float
    median_revenue: float
    downside_exposure: float
    confidence_interval: Dict[str, float]
    distribution_data: List[Dict[str, Any]]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# DEBATE SCHEMAS
# ==============================================================================
class DebateCreateRequest(BaseModel):
    validation_id: str


class DebateMessageCreate(BaseModel):
    agent_role: str
    message_type: str = "argument"
    content: str
    evidence_references: List[str] = []
    sequence_number: Optional[int] = None


class DebateMessageResponse(BaseModel):
    id: str
    debate_session_id: str
    agent_role: str
    message_type: str
    content: str
    evidence_references: List[str]
    sequence_number: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DebateSessionResponse(BaseModel):
    id: str
    validation_id: str
    simulation_id: Optional[str] = None
    status: str
    judge_verdict: str
    final_recommendations: List[str]
    messages: List[DebateMessageResponse] = []
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# PITCH DECK & EXPORT SCHEMAS
# ==============================================================================
class PitchSlideUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    content_json: Optional[Dict[str, Any]] = None
    speaker_notes: Optional[str] = None
    layout_type: Optional[str] = None


class PitchSlideResponse(BaseModel):
    id: str
    pitch_deck_id: str
    slide_number: str
    slide_type: str
    title: str
    subtitle: Optional[str] = None
    content_json: Dict[str, Any]
    speaker_notes: Optional[str] = None
    layout_type: str
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PitchDeckResponse(BaseModel):
    id: str
    validation_id: str
    title: str
    theme: str
    status: str
    slides: List[PitchSlideResponse] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExportJobCreate(BaseModel):
    deck_id: str
    export_type: str = "pptx"  # pptx or pdf


class ExportJobResponse(BaseModel):
    id: str
    pitch_deck_id: str
    export_type: str
    file_path: str
    file_size: int
    download_url: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# DASHBOARD SUMMARY SCHEMA
# ==============================================================================
class DashboardSummaryResponse(BaseModel):
    active_startup: Optional[Dict[str, Any]] = None
    viability_index: float
    confidence_score: float
    agents_summary: List[Dict[str, Any]]
    recent_validations: List[Dict[str, Any]]
    cash_trajectory: List[Dict[str, Any]]
    monte_carlo_preview: List[Dict[str, Any]]
    system_telemetry: Dict[str, Any]
