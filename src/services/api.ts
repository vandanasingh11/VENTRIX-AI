import {
  StartupIdea,
  ValidationSession,
  ValidationReport,
  FinancialAssumptions,
  SimulationResult,
  PitchSlide,
} from '../types';
import {
  initialStartupIdea,
  defaultAgents,
  defaultTelemetryLogs,
  defaultValidationReport,
  defaultSimulationResult,
} from '../data/demoData';

const metaEnv = (import.meta as any).env || {};
const API_BASE = (metaEnv.VITE_API_URL || '').replace(/\/$/, '') + '/api/v1';

/**
 * Ventrix AI Real SQLite-backed API Client
 * Seamlessly interfaces with the FastAPI backend while providing robust fallback for offline inspection.
 */
class VentrixApiService {
  private currentIdea: StartupIdea = { ...initialStartupIdea };
  private report: ValidationReport = { ...defaultValidationReport };

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
    try {
      const token = localStorage.getItem('ventrix_access_token');
      const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
          ...options.headers,
        },
      });
      if (!res.ok) {
        if (res.status === 401 && token) {
          this.logout();
        }
        return null;
      }
      return await res.json();
    } catch {
      // Backend offline or unreachable - return null to allow graceful fallback
      return null;
    }
  }

  private emitAuthChange(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ventrix-auth-change'));
    }
  }

  private isTokenExpired(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const payload = JSON.parse(atob(padded));
      if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
        return true;
      }
      return false;
    } catch {
      return true;
    }
  }

  // Authentication Methods
  async login(email: string, password: string): Promise<{ success: boolean; error?: string; user?: any; token?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.detail || 'Authentication failed. Please verify your credentials.' };
      }
      if (data.access_token) {
        localStorage.setItem('ventrix_access_token', data.access_token);
        if (data.user) {
          localStorage.setItem('ventrix_user', JSON.stringify(data.user));
        }
        this.emitAuthChange();
        return { success: true, token: data.access_token, user: data.user };
      }
      return { success: false, error: 'Malformed token received from authentication server.' };
    } catch {
      return { success: false, error: 'Connection to authentication service failed. Ensure backend is running.' };
    }
  }

  async register(fullName: string, email: string, password: string): Promise<{ success: boolean; error?: string; user?: any }> {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.detail || 'Registration failed. A user with this email may already exist.' };
      }
      return { success: true, user: data };
    } catch {
      return { success: false, error: 'Registration service unreachable. Check backend connection.' };
    }
  }

  getCurrentUser(): any | null {
    try {
      const stored = localStorage.getItem('ventrix_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem('ventrix_access_token');
    localStorage.removeItem('ventrix_user');
    this.emitAuthChange();
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('ventrix_access_token');
    if (!token || !token.trim() || token === 'demo-session-token') {
      if (token) {
        localStorage.removeItem('ventrix_access_token');
        localStorage.removeItem('ventrix_user');
      }
      return false;
    }
    if (this.isTokenExpired(token)) {
      localStorage.removeItem('ventrix_access_token');
      localStorage.removeItem('ventrix_user');
      return false;
    }
    return true;
  }

  // Dashboard Aggregation
  async getDashboardSummary() {
    const data = await this.request<any>('/dashboard');
    if (data) return data;
    // Fallback to local demo summary
    return {
      active_startup: {
        id: this.currentIdea.id,
        name: this.currentIdea.name,
        code: 'TARGET_ID: CB-884',
        tagline: this.currentIdea.tagline,
        stage: 'STAGE 03: LIVE VALIDATION',
        moat: 'HIGH LOCK (8.6/10)',
        ltvCac: '4.8x EXPANSION',
        displacementRisk: 'MINIMAL (12%)',
        description: this.currentIdea.problemStatement,
      },
      viability_index: this.report.viabilityScore,
      confidence_score: this.report.confidenceScore,
      agents_summary: defaultAgents,
      recent_validations: [],
      cash_trajectory: [
        { month: 'M1', burn: -48000, runway: 18.2, revenue: 0 },
        { month: 'M4', burn: -12000, runway: 15.8, revenue: 145000 },
        { month: 'M12', burn: 195000, runway: 26.8, revenue: 1152000 },
      ],
      system_telemetry: {
        kernel: 'v4.88-PROD',
        cluster: 'US-EAST-ORBIT-09',
        runtimeSync: '99.98% SYNC',
        temperature: '38.4°C',
      },
    };
  }

  // Fetch current startup idea metadata
  async getStartupIdea(): Promise<StartupIdea> {
    const list = await this.request<any[]>('/startups');
    if (list && list.length > 0) {
      const s = list[0];
      this.currentIdea = {
        ...this.currentIdea,
        id: s.id,
        name: s.startup_name,
        problemStatement: s.description,
        industry: s.industry,
        targetAudience: s.target_audience,
        targetGeography: s.target_market,
        revenueModel: s.business_model,
      };
    }
    return { ...this.currentIdea };
  }

  // Save new startup idea to SQLite backend
  async createStartupIdea(idea: StartupIdea): Promise<any> {
    const payload = {
      startup_name: idea.name,
      description: idea.problemStatement || idea.tagline,
      industry: idea.industry,
      target_audience: idea.targetAudience,
      target_market: idea.targetGeography,
      business_model: idea.revenueModel,
      estimated_budget: '₹50 Lakhs ($60K) - Seed Round',
      currency: 'INR',
    };
    const created = await this.request<any>('/startups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (created) {
      this.currentIdea = { ...idea, id: created.id };
      return created;
    }
    this.currentIdea = { ...idea };
    return this.currentIdea;
  }

  // Initialize a multi-agent validation session
  async startValidationRun(idea: StartupIdea): Promise<ValidationSession> {
    this.currentIdea = { ...idea };
    let valId = `run-${Date.now()}`;

    // Attempt backend persistence
    if (idea.id) {
      const sessionRes = await this.request<any>(`/startups/${idea.id}/validations`, {
        method: 'POST',
      });
      if (sessionRes && sessionRes.id) {
        valId = sessionRes.id;
        this.setActiveValidationId(valId);
      }
    }

    return {
      id: valId,
      runNumber: '#1,402.B',
      cycleNumber: 'CYCLE #014',
      kernelVersion: 'V4.88-PROD',
      cluster: 'US-EAST-ORBIT-09',
      runtimeSync: '99.98% SYNC',
      targetVenture: idea.name,
      geographySector: `${idea.targetGeography.split('(')[0]} // ${idea.industry.split('/')[0]}`,
      pipelinePhase: '03/06 MODELING',
      overallProgress: 58,
      eta: '00:48s',
      status: 'running',
      currentFocus: 'Synthesizing student meal plan retention vs. cloud kitchen procurement costs.',
      engineTemp: '38.4°C',
      agents: defaultAgents,
      logs: defaultTelemetryLogs,
    };
  }

  // Manage Active Session in LocalStorage
  getActiveValidationId(): string {
    return localStorage.getItem('ventrix_active_val_id') || '30084331-e271-4aa1-b816-cc97d3e54798';
  }

  setActiveValidationId(id: string): void {
    localStorage.setItem('ventrix_active_val_id', id);
  }

  // Fetch agent execution telemetry from SQLite
  async getAgentExecutions(validationId?: string): Promise<any[]> {
    const valId = validationId || this.getActiveValidationId();
    const data = await this.request<any[]>(`/validations/${valId}/agents`);
    if (data && data.length > 0) {
      return data;
    }
    return defaultAgents;
  }

  // Retrieve comprehensive report from SQLite
  async getValidationReport(validationId?: string): Promise<ValidationReport> {
    const valId = validationId || this.getActiveValidationId();
    const data = await this.request<any>(`/reports/${valId}`);
    if (data && data.report) {
      return {
        ...this.report,
        id: data.report.id,
        startupName: data.report.startup_name || this.report.startupName,
        viabilityScore: data.report.viability_score,
        executiveSummary: data.report.executive_summary,
      };
    }
    return { ...this.report };
  }

  // Retrieve financial model from SQLite
  async getFinancialModel(validationId?: string): Promise<any> {
    const valId = validationId || this.getActiveValidationId();
    const data = await this.request<any>(`/financial-models/${valId}`);
    return data;
  }

  // Update financial assumptions & recalculate projections
  async updateFinancialAssumptions(
    assumptions: Partial<FinancialAssumptions>,
    validationId?: string
  ): Promise<ValidationReport> {
    const valId = validationId || this.getActiveValidationId();
    await this.request<any>(`/financial-models/${valId}/assumptions`, {
      method: 'PUT',
      body: JSON.stringify({
        subscription_price: assumptions.mealPriceInr,
        expected_customers: assumptions.dailyMealsTarget,
        fixed_monthly_cost: assumptions.headcountOpexInr,
        variable_cost_per_customer: assumptions.logisticsTechOpexInr,
        marketing_budget: assumptions.marketingCacInr,
      }),
    });
    this.report = {
      ...this.report,
      financials: {
        ...this.report.financials,
        ...assumptions,
      },
    };
    return { ...this.report };
  }

  // Fetch AI Debate Session from SQLite
  async getDebate(validationId?: string): Promise<any> {
    const valId = validationId || this.getActiveValidationId();
    let data = await this.request<any>(`/debates/${valId}`);
    if (!data) {
      data = await this.request<any>('/debates', {
        method: 'POST',
        body: JSON.stringify({ validation_id: valId }),
      });
    }
    return data;
  }

  // Append new debate argument to SQLite
  async addDebateMessage(debateId: string, msg: any): Promise<any> {
    return await this.request<any>(`/debates/${debateId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        agent_role: msg.agentRole?.toLowerCase() === 'bear' || msg.agentRole?.toLowerCase() === 'skeptic' ? 'skeptic' : 'optimist',
        message_type: 'argument',
        content: msg.argument || msg.headline || '',
        evidence_references: msg.supportingData || [],
        sequence_number: msg.round,
      }),
    });
  }

  // Retrieve pitch deck from SQLite
  async getPitchDeck(deckOrValId?: string): Promise<any> {
    const id = deckOrValId || this.getActiveValidationId();
    return await this.request<any>(`/decks/${id}`);
  }

  // Trigger real NumPy Monte Carlo simulation on SQLite backend
  async runMonteCarloSimulation(iterations: number, validationId?: string): Promise<SimulationResult> {
    const valId = validationId || this.getActiveValidationId();
    const res = await this.request<any>('/simulations', {
      method: 'POST',
      body: JSON.stringify({
        validation_id: valId,
        simulation_count: iterations,
        random_seed: 42,
      }),
    });
    if (res) {
      return {
        ...defaultSimulationResult,
        iterations: res.simulation_count,
        breakEvenProbability: res.probability_of_break_even * 100,
        medianEbitdaMonthlyInr: res.median_revenue,
        tailRiskP10Inr: res.downside_exposure,
        bullUpsideP90Inr: res.confidence_interval?.p90 || 180000,
        distributionData: res.distribution_data.map((d: any) => ({
          ebitdaRange: d.bin_label,
          frequency: d.frequency,
          cumulativeProb: d.percentage,
        })),
      };
    }
    return {
      ...defaultSimulationResult,
      iterations,
    };
  }

  // Save modified pitch deck slide to SQLite backend
  async updatePitchSlide(updatedSlide: PitchSlide, deckId?: string): Promise<PitchSlide[]> {
    const id = deckId || this.getActiveValidationId();
    if (updatedSlide.id) {
      await this.request<any>(`/decks/${id}/slides/${updatedSlide.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: updatedSlide.title,
          subtitle: updatedSlide.summary,
          speaker_notes: updatedSlide.speakerNotes,
        }),
      });
    }
    this.report.pitchDeck = this.report.pitchDeck.map((slide) =>
      slide.id === updatedSlide.id ? updatedSlide : slide
    );
    return [...this.report.pitchDeck];
  }

  // Export presentation to PPTX file
  async exportPresentation(deckId?: string, exportType: string = 'pptx'): Promise<string | null> {
    const id = deckId || this.getActiveValidationId();
    const res = await this.request<any>(`/decks/${id}/exports`, {
      method: 'POST',
      body: JSON.stringify({ deck_id: id, export_type: exportType }),
    });
    if (res && res.download_url) {
      return res.download_url;
    }
    return null;
  }
}

export const apiService = new VentrixApiService();
