export type ValidationStatus = 'idle' | 'running' | 'completed' | 'paused' | 'failed';

export type AgentStatusType = 'idle' | 'running' | 'completed' | 'standby' | 'queued' | 'pbft_lock';

export interface AgentStatus {
  id: string;
  number: string;
  name: string;
  role: string;
  status: AgentStatusType;
  statusLabel: string;
  latencyMs: number;
  confidenceScore: number;
  description: string;
  details?: string;
  progress?: number;
  metrics?: Record<string, string | number>;
}

export interface StartupIdea {
  id: string;
  name: string;
  tagline: string;
  stage: 'Idea / Pre-Seed' | 'Seed' | 'Series A' | 'Growth';
  industry: string;
  subVertical: string;
  targetGeography: string;
  problemStatement: string;
  solutionArchitecture: string;
  targetAudience: string;
  revenueModel: string;
  competitors: string;
  monteCarloRuns: number;
  consensusFloor: string;
  bearStressBias: string;
  createdAt: string;
}

export interface ValidationSession {
  id: string;
  runNumber: string;
  cycleNumber: string;
  kernelVersion: string;
  cluster: string;
  runtimeSync: string;
  targetVenture: string;
  geographySector: string;
  pipelinePhase: string;
  overallProgress: number;
  eta: string;
  status: ValidationStatus;
  currentFocus: string;
  engineTemp: string;
  agents: AgentStatus[];
  logs: TelemetryLog[];
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  cycle: string;
  agent: string;
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'DATA';
  message: string;
  metadata?: Record<string, string | number>;
}

export interface MarketAnalysis {
  tam: string;
  tamValue: number;
  sam: string;
  samValue: number;
  som: string;
  somValue: number;
  cagr: string;
  targetSegment: string;
  growthDrivers: string[];
  marketRisks: string[];
  demographics: {
    label: string;
    value: string;
    percentage: number;
  }[];
}

export interface CompetitorItem {
  id: string;
  name: string;
  threatLevel: 'Low' | 'Moderate' | 'High' | 'Severe';
  marketShare: string;
  overlap: string;
  strengths: string;
  vulnerabilities: string;
  moatAssessment: string;
}

export interface CompetitorAnalysis {
  directPeersCount: number;
  overallOverlap: string;
  moatScore: number;
  competitors: CompetitorItem[];
  competitiveAdvantages: string[];
  defensibilityRating: string;
}

export interface SWOTAnalysis {
  strengths: { point: string; impact: string }[];
  weaknesses: { point: string; severity: string }[];
  opportunities: { point: string; potential: string }[];
  threats: { point: string; probability: string }[];
  institutionalRiskScore: number;
  regulatoryHurdles: string[];
}

export interface EvidenceClaim {
  id: string;
  claim: string;
  source: string;
  sourceType: 'Government Data' | 'Market Research' | 'Competitor Filings' | 'Industry Benchmark' | 'User Survey';
  confidenceScore: number;
  status: 'VERIFIED' | 'HIGH_CONFIDENCE' | 'AUDITED' | 'FLAGGED';
  timestamp: string;
  hash: string;
}

export interface FinancialAssumptions {
  mealPriceInr: number;
  dailyMealsTarget: number;
  daysPerMonth: number;
  cogsPercentage: number;
  headcountOpexInr: number;
  logisticsTechOpexInr: number;
  marketingCacInr: number;
  userRetentionMonths: number;
  initialCapitalInr: number;
}

export interface FinancialScenario {
  id: 'conservative' | 'baseline' | 'aggressive';
  name: string;
  description: string;
  monthlyRevenueInr: number;
  monthlyOpexInr: number;
  netMarginPercentage: number;
  breakEvenMonth: number;
  cashRunwayMonths: number;
  unitMarginInr: number;
}

export interface SimulationResult {
  iterations: number;
  breakEvenProbability: number;
  medianEbitdaMonthlyInr: number;
  tailRiskP10Inr: number;
  bullUpsideP90Inr: number;
  varConfidence: string;
  capitalReserveRequiredInr: number;
  distributionData: {
    ebitdaRange: string;
    frequency: number;
    cumulativeProb: number;
    isP10?: boolean;
    isMedian?: boolean;
    isP90?: boolean;
  }[];
  sensitivityRankings: {
    parameter: string;
    impactScore: number;
    elasticity: string;
    correlation: string;
  }[];
}

export interface DebateMessage {
  id: string;
  agentRole: 'Optimist' | 'Skeptic' | 'Judge';
  agentName: string;
  round: number;
  timestamp: string;
  headline: string;
  argument: string;
  supportingData: string[];
  rebuttalTargetId?: string;
  sentimentScore: number;
}

export interface DebateVerdict {
  arbiterConsensusScore: number;
  bullProbability: number;
  bearProbability: number;
  verdictSummary: string;
  recommendedAction: 'PROCEED WITH MVP PILOT' | 'PIVOT TARGET MODEL' | 'HALT RUN';
  strategicConditions: string[];
  concurrenceRatio: string;
}

export interface PitchSlide {
  id: number;
  slideNumber: string;
  title: string;
  category: string;
  categoryBadge: string;
  summary: string;
  bullets: string[];
  metrics: { label: string; value: string; change?: string }[];
  speakerNotes: string;
  aiPromptRecommendation: string;
}

export interface ValidationReport {
  id: string;
  refCode: string;
  startupName: string;
  industry: string;
  marketCluster: string;
  viabilityScore: number;
  confidenceScore: number;
  recommendation: 'STRONG PROCEED' | 'PROCEED TO MVP WITH CONDITIONS' | 'HIGH RISK PIVOT';
  executiveSummary: string;
  tam: string;
  sam: string;
  som: string;
  cac: string;
  ltv: string;
  paybackPeriod: string;
  breakEvenTimeline: string;
  strategicPillars: string[];
  criticalRisks: string[];
  evidenceScore: number;
  claimsAuditedCount: number;
  market: MarketAnalysis;
  competitors: CompetitorAnalysis;
  swot: SWOTAnalysis;
  evidence: EvidenceClaim[];
  financials: FinancialAssumptions;
  scenarios: Record<string, FinancialScenario>;
  simulation: SimulationResult;
  debate: {
    messages: DebateMessage[];
    verdict: DebateVerdict;
  };
  pitchDeck: PitchSlide[];
}
