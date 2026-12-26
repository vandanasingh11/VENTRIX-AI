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
const API_ORIGIN = (metaEnv.VITE_API_URL || '').replace(/\/$/, '');
const API_BASE = `${API_ORIGIN}/api/v1`;
const REQUEST_TIMEOUT_MS = 60000; // Accommodates Render free-tier cold starts

/**
 * Ventrix AI API Client
 * Interfaces with the FastAPI backend (Neon PostgreSQL / local SQLite).
 */
class VentrixApiService {
  private currentIdea: StartupIdea = { ...initialStartupIdea };
  private report: ValidationReport = { ...defaultValidationReport };

  private async fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
    try {
      const token = localStorage.getItem('ventrix_access_token');
      const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await this.fetchWithTimeout(`${API_BASE}${endpoint}`, {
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
      const res = await this.fetchWithTimeout(`${API_BASE}/auth/login`, {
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
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return { success: false, error: 'Server timed out while waking up. Please wait a moment and try again.' };
      }
      return { success: false, error: 'Unable to reach the authentication server. It may be starting up or offline.' };
    }
  }

  async register(fullName: string, email: string, password: string): Promise<{ success: boolean; error?: string; user?: any }> {
    try {
      const res = await this.fetchWithTimeout(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.detail || 'Registration failed. A user with this email may already exist.' };
      }
      return { success: true, user: data };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return { success: false, error: 'Server timed out while waking up. Please try again shortly.' };
      }
      return { success: false, error: 'Registration service unreachable. Check backend connection.' };
    }
  }

  async verifySession(): Promise<'valid' | 'unauthorized' | 'offline'> {
    const token = localStorage.getItem('ventrix_access_token');
    if (!token) return 'unauthorized';
    try {
      const res = await this.fetchWithTimeout(
        `${API_BASE}/auth/me`,
        { headers: { Authorization: `Bearer ${token}` } },
        15000
      );
      if (res.status === 401) {
        this.logout();
        return 'unauthorized';
      }
      if (!res.ok) return 'offline';
      const user = await res.json();
      localStorage.setItem('ventrix_user', JSON.stringify(user));
      return 'valid';
    } catch {
      return 'offline';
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

  // Stream SSE validation events using Authorization header (never exposes JWT in URL)
  async streamValidationEvents(
    validationId: string,
    onEvent: (payload: any) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const token = localStorage.getItem('ventrix_access_token');
    if (!token) {
      throw new Error('Authentication required to stream validation events.');
    }
    const res = await fetch(`${API_BASE}/validations/${validationId}/events`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'text/event-stream',
      },
      signal,
    });
    if (res.status === 401) {
      this.logout();
      throw new Error('Session expired.');
    }
    if (!res.ok || !res.body) {
      throw new Error(`Failed to open validation event stream (HTTP ${res.status}).`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const chunks = buffer.split('\n\n');
      buffer = chunks.pop() || '';
      for (const chunk of chunks) {
        const line = chunk.split('\n').find((l) => l.startsWith('data: '));
        if (line) {
          try {
            onEvent(JSON.parse(line.slice(6)));
          } catch {
            // Skip malformed SSE event line
          }
        }
      }
    }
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

  // Export presentation to PPTX/PDF file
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

  async downloadExport(downloadUrl: string, fallbackFilename: string): Promise<boolean> {
    try {
      const fullUrl = downloadUrl.startsWith('http') ? downloadUrl : `${API_ORIGIN}${downloadUrl}`;
      const token = localStorage.getItem('ventrix_access_token');
      const res = await this.fetchWithTimeout(fullUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        return false;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = fallbackFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
      return true;
    } catch {
      return false;
    }
  }
}

export const apiService = new VentrixApiService();
