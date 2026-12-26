import {
  StartupIdea,
  ValidationSession,
  ValidationReport,
  SimulationResult,
} from '../types';
import { defaultAgents, defaultTelemetryLogs } from '../data/demoData';

const metaEnv = (import.meta as any).env || {};
const API_ORIGIN = (metaEnv.VITE_API_URL || '').replace(/\/$/, '');
const API_BASE = `${API_ORIGIN}/api/v1`;
const REQUEST_TIMEOUT_MS = 60000; // Accommodates Render free-tier cold starts

const ACTIVE_VAL_KEY = 'ventrix_active_val_id';
const ACTIVE_STARTUP_KEY = 'ventrix_active_startup_id';

/**
 * Ventrix AI API Client
 * Interfaces strictly with the FastAPI backend (Neon PostgreSQL / local SQLite).
 * Never substitutes unrelated demo startups on real user validation/report requests.
 */
class VentrixApiService {
  private async fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeoutMs = REQUEST_TIMEOUT_MS
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  }

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('ventrix_access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async requestJson<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('ventrix_access_token');
    let res: Response;
    try {
      res = await this.fetchWithTimeout(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
          ...options.headers,
        },
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        throw new Error('Request timed out while waiting for the server. Please try again.');
      }
      throw new Error('Unable to reach the backend server. Please check your connection and try again.');
    }

    if (res.status === 401 && token) {
      this.logout();
      throw new Error('Your session has expired. Please log in again.');
    }

    if (!res.ok) {
      let detail = `Request failed (HTTP ${res.status}).`;
      try {
        const body = await res.json();
        if (typeof body?.detail === 'string') {
          detail = body.detail;
        } else if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
          detail = body.detail.map((d: any) => d.msg).join('; ');
        }
      } catch {
        // Ignore non-JSON error body
      }
      throw new Error(detail);
    }

    return await res.json();
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
    try {
      return await this.requestJson<T>(endpoint, options);
    } catch {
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
  async login(
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; user?: any; token?: string }> {
    try {
      const res = await this.fetchWithTimeout(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          error: data.detail || 'Authentication failed. Please verify your credentials.',
        };
      }
      if (data.access_token) {
        // Clear any stale active validation from a previous user before storing the new session
        localStorage.removeItem(ACTIVE_VAL_KEY);
        localStorage.removeItem(ACTIVE_STARTUP_KEY);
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
        return {
          success: false,
          error: 'Server timed out while waking up. Please wait a moment and try again.',
        };
      }
      return {
        success: false,
        error: 'Unable to reach the authentication server. It may be starting up or offline.',
      };
    }
  }

  async register(
    fullName: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; user?: any }> {
    try {
      const res = await this.fetchWithTimeout(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          error: data.detail || 'Registration failed. A user with this email may already exist.',
        };
      }
      return { success: true, user: data };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return {
          success: false,
          error: 'Server timed out while waking up. Please try again shortly.',
        };
      }
      return {
        success: false,
        error: 'Registration service unreachable. Check backend connection.',
      };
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
    localStorage.removeItem(ACTIVE_VAL_KEY);
    localStorage.removeItem(ACTIVE_STARTUP_KEY);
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

  // Active Session Management (never falls back to another user's or hardcoded UUID)
  getActiveValidationId(): string {
    return localStorage.getItem(ACTIVE_VAL_KEY) || '';
  }

  setActiveValidationId(id: string): void {
    if (id) {
      localStorage.setItem(ACTIVE_VAL_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_VAL_KEY);
    }
  }

  getActiveStartupId(): string {
    return localStorage.getItem(ACTIVE_STARTUP_KEY) || '';
  }

  setActiveStartupId(id: string): void {
    if (id) {
      localStorage.setItem(ACTIVE_STARTUP_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_STARTUP_KEY);
    }
  }

  // Dashboard Aggregation
  async getDashboardSummary() {
    return await this.requestJson<any>('/dashboard');
  }

  // List authenticated user's startups
  async listStartups(): Promise<any[]> {
    return await this.requestJson<any[]>('/startups');
  }

  // Fetch active startup idea metadata (or null if none exists)
  async getStartupIdea(): Promise<StartupIdea | null> {
    const list = await this.request<any[]>('/startups');
    if (!list || list.length === 0) return null;
    const activeId = this.getActiveStartupId();
    const s = (activeId && list.find((item) => item.id === activeId)) || list[0];
    return {
      id: s.id,
      name: s.startup_name,
      tagline: s.industry,
      stage: 'Idea / Pre-Seed',
      subVertical: s.industry,
      industry: s.industry,
      targetAudience: s.target_audience,
      targetGeography: s.target_market,
      problemStatement: s.description,
      solutionArchitecture: s.additional_information || '',
      revenueModel: s.business_model,
      competitors: '',
      monteCarloRuns: 5000,
      consensusFloor: '80%',
      bearStressBias: 'Standard',
      createdAt: s.created_at,
    };
  }

  // Save new startup idea to backend (throws real error on failure)
  async createStartupIdea(payload: {
    startup_name: string;
    description: string;
    industry: string;
    target_audience: string;
    target_market: string;
    business_model: string;
    estimated_budget: string;
    currency: string;
    additional_information?: string;
  }): Promise<any> {
    const created = await this.requestJson<any>('/startups', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (created?.id) {
      this.setActiveStartupId(created.id);
    }
    return created;
  }

  // Initialize a validation session on backend (throws real error on failure)
  async createValidation(startupId: string): Promise<any> {
    const session = await this.requestJson<any>(`/startups/${startupId}/validations`, {
      method: 'POST',
    });
    if (session?.id) {
      this.setActiveValidationId(session.id);
    }
    return session;
  }

  // Combined helper retained for compatibility
  async startValidationRun(idea: StartupIdea): Promise<ValidationSession> {
    if (!idea.id) {
      throw new Error('Startup must be saved before starting validation.');
    }
    const sessionRes = await this.createValidation(idea.id);
    return {
      id: sessionRes.id,
      runNumber: sessionRes.id.slice(0, 8).toUpperCase(),
      cycleNumber: 'CYCLE #001',
      kernelVersion: 'V2.4-PROD',
      cluster: 'CLOUD-API',
      runtimeSync: 'SYNCED',
      targetVenture: idea.name,
      geographySector: `${idea.targetGeography} // ${idea.industry}`,
      pipelinePhase: sessionRes.current_stage || '06/06 REPORT READY',
      overallProgress: sessionRes.progress_percentage ?? 100,
      eta: '00:00s',
      status: sessionRes.status || 'completed',
      currentFocus: `Completed structured validation baseline for ${idea.name}.`,
      engineTemp: 'NOMINAL',
      agents: defaultAgents,
      logs: defaultTelemetryLogs,
    };
  }

  // Fetch real validation record
  async getValidation(validationId: string): Promise<any | null> {
    if (!validationId) return null;
    return await this.request<any>(`/validations/${validationId}`);
  }

  // Fetch real agent executions for a validation
  async getAgentExecutions(validationId?: string): Promise<any[]> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) return [];
    const data = await this.request<any[]>(`/validations/${valId}/agents`);
    return data || [];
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

  // Retrieve full structured report bound to a specific validation_id
  async getRawReport(validationId: string): Promise<any> {
    return await this.requestJson<any>(`/reports/${validationId}`);
  }

  async getValidationReport(validationId?: string): Promise<ValidationReport | null> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) return null;
    const data = await this.request<any>(`/reports/${valId}`);
    if (!data?.report) return null;
    return data.report;
  }

  // Retrieve financial model from backend
  async getFinancialModel(validationId?: string): Promise<any | null> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) return null;
    return await this.requestJson<any>(`/financial-models/${valId}`);
  }

  // Update financial assumptions & recalculate projections
  async updateFinancialAssumptions(
    assumptions: {
      subscription_price?: number;
      expected_customers?: number;
      monthly_growth_rate?: number;
      monthly_churn_rate?: number;
      fixed_monthly_cost?: number;
      variable_cost_per_customer?: number;
      marketing_budget?: number;
      initial_investment?: number;
      currency?: string;
    },
    validationId?: string
  ): Promise<any> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) {
      throw new Error('No active validation session found. Please submit a startup idea first.');
    }
    return await this.requestJson<any>(`/financial-models/${valId}/assumptions`, {
      method: 'PUT',
      body: JSON.stringify(assumptions),
    });
  }

  // Fetch AI Debate Session from backend
  async getDebate(validationId?: string): Promise<any | null> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) return null;
    const existing = await this.request<any>(`/debates/${valId}`);
    if (existing) return existing;
    return await this.requestJson<any>('/debates', {
      method: 'POST',
      body: JSON.stringify({ validation_id: valId }),
    });
  }

  // Append new debate argument to backend
  async addDebateMessage(debateId: string, msg: any): Promise<any> {
    return await this.requestJson<any>(`/debates/${debateId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        agent_role:
          msg.agentRole?.toLowerCase() === 'bear' || msg.agentRole?.toLowerCase() === 'skeptic'
            ? 'skeptic'
            : 'optimist',
        message_type: 'argument',
        content: msg.argument || msg.content || msg.headline || '',
        evidence_references: msg.supportingData || [],
        sequence_number: msg.round,
      }),
    });
  }

  // Retrieve pitch deck from backend
  async getPitchDeck(deckOrValId?: string): Promise<any | null> {
    const id = deckOrValId || this.getActiveValidationId();
    if (!id) return null;
    return await this.requestJson<any>(`/decks/${id}`);
  }

  // Trigger real NumPy Monte Carlo simulation on backend
  async runMonteCarloSimulation(
    iterations: number,
    validationId?: string,
    randomSeed: number = 42
  ): Promise<SimulationResult> {
    const valId = validationId || this.getActiveValidationId();
    if (!valId) {
      throw new Error('No active validation session found. Please submit a startup idea first.');
    }
    const res = await this.requestJson<any>('/simulations', {
      method: 'POST',
      body: JSON.stringify({
        validation_id: valId,
        simulation_count: iterations,
        random_seed: randomSeed,
      }),
    });
    return {
      iterations: res.simulation_count,
      breakEvenProbability: Math.round(res.probability_of_break_even * 1000) / 10,
      medianEbitdaMonthlyInr: res.median_revenue,
      tailRiskP10Inr: res.downside_exposure,
      bullUpsideP90Inr: res.confidence_interval?.p90 ?? 0,
      varConfidence: '95%',
      capitalReserveRequiredInr: Math.max(0, Math.round(-(res.downside_exposure || 0) * 3)),
      distributionData: (res.distribution_data || []).map((d: any) => ({
        ebitdaRange: d.bin_label,
        frequency: d.frequency,
        cumulativeProb: d.percentage,
      })),
      sensitivityRankings: [],
    };
  }

  // Save modified pitch deck slide to backend
  async updatePitchSlide(
    deckId: string,
    slideId: string,
    updates: {
      title?: string;
      subtitle?: string;
      content_json?: Record<string, any>;
      speaker_notes?: string;
    }
  ): Promise<any> {
    return await this.requestJson<any>(`/decks/${deckId}/slides/${slideId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Export presentation to PPTX/PDF file
  async exportPresentation(deckId?: string, exportType: string = 'pptx'): Promise<string> {
    const id = deckId || this.getActiveValidationId();
    if (!id) {
      throw new Error('No active pitch deck found.');
    }
    const res = await this.requestJson<any>(`/decks/${id}/exports`, {
      method: 'POST',
      body: JSON.stringify({ deck_id: id, export_type: exportType }),
    });
    if (!res?.download_url) {
      throw new Error('Export did not return a download link.');
    }
    return res.download_url;
  }

  async downloadExport(downloadUrl: string, fallbackFilename: string): Promise<boolean> {
    try {
      const fullUrl = downloadUrl.startsWith('http') ? downloadUrl : `${API_ORIGIN}${downloadUrl}`;
      const res = await this.fetchWithTimeout(fullUrl, {
        headers: this.getAuthHeaders(),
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
