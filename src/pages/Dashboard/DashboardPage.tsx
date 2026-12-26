import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { SystemTelemetryStrip } from '../../components/SystemTelemetryStrip';
import { CrystalCubeVisual } from '../../components/CrystalCubeVisual';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/currency';

interface RecentValidation {
  id: string;
  validationId?: string | null;
  code: string;
  name: string;
  tagline: string;
  stage: string;
  score: number;
  status: string;
  statusColor: string;
  industry?: string;
  targetMarket?: string;
  currency?: string;
}

interface DashboardSummary {
  active_startup: {
    id: string;
    validationId?: string | null;
    name: string;
    code: string;
    tagline: string;
    stage: string;
    industry?: string;
    targetAudience?: string;
    targetMarket?: string;
    businessModel?: string;
    estimatedBudget?: string;
    currency?: string;
    description?: string;
  } | null;
  viability_index: number;
  confidence_score: number;
  agents_summary: {
    number: string;
    name: string;
    status: string;
    statusLabel: string;
    description: string;
    confidenceScore: number;
  }[];
  recent_validations: RecentValidation[];
  cash_trajectory: { month: string; burn: number; runway: number; revenue: number }[];
  monte_carlo_preview: { range: string; frequency: number }[];
  system_telemetry: {
    kernel?: string;
    mode?: string;
    active_startups?: number;
  };
}

function buildPolylinePoints(values: number[], width: number, height: number, pad = 6): string {
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((v, i) => {
      const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * width;
      const y = height - pad - ((v - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [selectedValidation, setSelectedValidation] = useState<RecentValidation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getDashboardSummary();
      setSummary(data);
      const list: RecentValidation[] = data?.recent_validations || [];
      if (list.length > 0) {
        const storedValId = apiService.getActiveValidationId();
        const matched = storedValId ? list.find((item) => item.validationId === storedValId) : null;
        const chosen = matched || list[0];
        setSelectedValidation(chosen);
        apiService.setActiveStartupId(chosen.id);
        if (chosen.validationId) {
          apiService.setActiveValidationId(chosen.validationId);
        }
      } else {
        setSelectedValidation(null);
        apiService.setActiveStartupId('');
        apiService.setActiveValidationId('');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load dashboard summary from the server.');
      setSummary(null);
      setSelectedValidation(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, user?.id]);

  const handleSelectValidation = (val: RecentValidation) => {
    setSelectedValidation(val);
    apiService.setActiveStartupId(val.id);
    if (val.validationId) {
      apiService.setActiveValidationId(val.validationId);
    }
  };

  const recentList = summary?.recent_validations || [];
  const totalStartups = summary?.system_telemetry?.active_startups ?? recentList.length;
  const avgViability =
    recentList.length > 0
      ? recentList.reduce((acc, item) => acc + (Number(item.score) || 0), 0) / recentList.length
      : 0;
  const agents = summary?.agents_summary || [];
  const cashSeries = summary?.cash_trajectory || [];
  const mcSeries = summary?.monte_carlo_preview || [];
  const activeCurrency = selectedValidation?.currency || summary?.active_startup?.currency || 'INR';
  const activeValId = selectedValidation?.validationId || summary?.active_startup?.validationId || '';
  const valQuery = activeValId ? `?validationId=${encodeURIComponent(activeValId)}` : '';

  const cashValues = cashSeries.map((c) => c.revenue);
  const cashPoints = buildPolylinePoints(cashValues, 200, 50);
  const m12Revenue = cashSeries.length > 0 ? cashSeries[cashSeries.length - 1].revenue : null;
  const mcMaxFreq = mcSeries.length > 0 ? Math.max(...mcSeries.map((b) => b.frequency), 1) : 1;

  if (loading) {
    return (
      <main className="w-full max-w-[1600px] mx-auto px-6 flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 font-mono text-[12px] text-[#79D7FF] uppercase tracking-wider">
          <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
          <span>Loading your dashboard...</span>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="w-full max-w-[1600px] mx-auto px-6 flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md w-full bg-[#0B1928] border border-[#FF5C5C]/50 p-6 flex flex-col gap-3">
          <span className="font-mono text-[11px] text-[#FFB4AB] uppercase tracking-wider">Dashboard Error</span>
          <p className="font-geist text-[14px] text-[#E8F3FA]">{error}</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={loadDashboard}
              className="px-4 py-2 bg-[#79D7FF] text-[#050D17] font-mono text-[11px] font-bold uppercase cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('/workspace')}
              className="px-4 py-2 bg-[#050D17] border border-[#23465E] text-[#E8F3FA] font-mono text-[11px] uppercase cursor-pointer"
            >
              New Validation
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Proper empty state for new users who have not submitted any startup yet
  if (!selectedValidation && recentList.length === 0) {
    return (
      <main className="w-full max-w-[1600px] mx-auto px-6 flex-1 flex flex-col justify-start">
        <SystemTelemetryStrip />
        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 py-10">
          <div className="max-w-lg w-full bg-[#0B1928] border border-[#23465E] p-7 flex flex-col gap-4">
            <span className="font-mono text-[10px] text-[#79D7FF] uppercase tracking-widest bg-[#122538] px-2 py-0.5 border border-[#23465E] self-start">
              WORKSPACE READY // 0 VALIDATIONS
            </span>
            <h1 className="font-space text-2xl font-bold text-[#E8F3FA] tracking-tight">
              Welcome to Ventrix AI
            </h1>
            <p className="font-geist text-[14px] text-[#91A9BC] leading-relaxed">
              You have not submitted any startup ideas yet. Launch your first validation to generate a startup-specific report, deterministic 12-month financial projections, a seeded Monte Carlo simulation, and a pitch deck.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => navigate('/workspace')}
                className="px-5 py-2.5 bg-[#79D7FF] hover:bg-[#9fe3ff] text-[#050D17] font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                Initialize First Validation
              </button>
              <button
                onClick={loadDashboard}
                className="px-4 py-2.5 bg-[#050D17] border border-[#23465E] hover:border-[#79D7FF] text-[#91A9BC] hover:text-[#E8F3FA] font-mono text-[11px] uppercase cursor-pointer"
              >
                Refresh
              </button>
            </div>
          </div>
          <div className="cube-stage relative w-full max-w-[420px] min-h-[320px] bg-gradient-to-b from-[#071321] via-[#050D17] to-[#050D17] border border-[#23465E] flex items-center justify-center overflow-hidden">
            <CrystalCubeVisual size="sm" showOverlays={false} showCoordinates={false} />
          </div>
        </div>
      </main>
    );
  }

  const active = selectedValidation || recentList[0];

  return (
    <main className="w-full max-w-[1600px] mx-auto px-6 flex-1 flex flex-col justify-start">
      {/* System Telemetry Ticker Ribbon */}
      <SystemTelemetryStrip />

      {/* 3-Column Layout: Exactly 20% | 60% | 20% */}
      <div className="w-full flex flex-col xl:flex-row gap-5 my-4 items-stretch flex-1">
        {/* ==================== LEFT COLUMN (20%) ==================== */}
        <aside className="w-full xl:w-[20%] flex flex-col gap-3 shrink-0">
          {/* Panel 1: Startup Intelligence */}
          <div className="bg-[#0B1928] border border-[#23465E] flex flex-col">
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold">
                  Startup Intelligence
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#79D7FF]">SYS.01</span>
            </div>
            <div className="p-3 flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] text-[#91A9BC] uppercase">Ideas Analyzed</span>
                <span className="font-space text-[20px] font-bold text-[#E8F3FA] font-mono leading-none">
                  {totalStartups}
                </span>
              </div>
              <div className="flex flex-col gap-1 bg-[#050D17] p-2 border border-[#23465E]">
                <div className="flex justify-between items-center font-mono text-[10px]">
                  <span className="text-[#91A9BC] uppercase">Avg Viability Index</span>
                  <span className="text-[#79D7FF] font-bold">{avgViability.toFixed(1)} / 100</span>
                </div>
                <div className="w-full h-1.5 bg-[#07121F] overflow-hidden">
                  <div
                    className="h-1.5 bg-[#79D7FF]"
                    style={{ width: `${Math.max(0, Math.min(100, avgViability))}%` }}
                  ></div>
                </div>
              </div>
              <div className="p-2 bg-[#050D17] border border-[#23465E] flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#91A9BC] uppercase">Engine Mode</span>
                <span className="font-mono text-[10px] text-[#36C7A3] font-bold">
                  {summary?.system_telemetry?.mode || 'DETERMINISTIC'}
                </span>
              </div>
            </div>
          </div>

          {/* Panel 2: Analysis Modules Status */}
          <div className="bg-[#0B1928] border border-[#23465E] flex flex-col">
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">smart_toy</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold">
                  Analysis Modules
                </span>
              </div>
              <span className="font-mono text-[8px] text-[#36C7A3] bg-[#36C7A3]/10 px-1 border border-[#36C7A3]/30">
                {agents.length} MODULES
              </span>
            </div>
            <div className="divide-y divide-[#23465E]/50 font-mono">
              {agents.slice(0, 4).map((agent) => (
                <div
                  key={agent.number}
                  onClick={() => navigate(`/report${valQuery}`)}
                  className="p-2 px-3 flex items-center justify-between gap-1 hover:bg-[#122538] transition-colors cursor-pointer group"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-semibold text-[#E8F3FA] group-hover:text-[#79D7FF] truncate">
                      {agent.name}
                    </span>
                    <span className="text-[9px] text-[#91A9BC] truncate">{agent.description}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#36C7A3] text-[#36C7A3] bg-[#36C7A3]/10 text-[8px] uppercase tracking-wider shrink-0">
                    {agent.statusLabel}
                  </span>
                </div>
              ))}
              {agents.length === 0 && (
                <div className="p-3 text-[10px] text-[#91A9BC]">No module executions yet.</div>
              )}
            </div>
          </div>

          {/* Panel 3: Recent Validations with Clickable Switcher */}
          <div className="bg-[#0B1928] border border-[#23465E] flex flex-col flex-1">
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">history</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold">
                  Recent Validations
                </span>
              </div>
              <button
                onClick={() => navigate('/workspace')}
                className="font-mono text-[9px] text-[#79D7FF] hover:underline uppercase flex items-center gap-1 cursor-pointer"
                title="Initialize New Validation"
              >
                + NEW RUN
              </button>
            </div>
            <div className="divide-y divide-[#23465E]/50 font-mono p-1">
              {recentList.map((val) => {
                const isSelected = active.id === val.id;
                return (
                  <div
                    key={val.id}
                    onClick={() => handleSelectValidation(val)}
                    className={`p-2 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#122538]/80 border-l-2 border-[#79D7FF]'
                        : 'hover:bg-[#07121F]/60'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] text-[#E8F3FA] font-semibold truncate">{val.name}</span>
                      <span className="text-[9px] text-[#79D7FF] uppercase truncate">{val.code}</span>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-[13px] font-bold text-[#79D7FF]">{Number(val.score).toFixed(1)}</span>
                      <span className="block text-[8px]" style={{ color: val.statusColor }}>
                        {val.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ==================== CENTER COLUMN (60%) ==================== */}
        <section className="w-full xl:w-[60%] flex flex-col gap-3 shrink-0">
          {/* Active Validation Header Banner */}
          <div className="bg-[#0B1928] border border-[#23465E] p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[9px] text-[#79D7FF] bg-[#122538] px-1.5 py-0.5 border border-[#23465E] uppercase font-semibold">
                  {active.code}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3]"></span>
                <span className="font-mono text-[10px] text-[#91A9BC] uppercase tracking-wider">
                  {active.stage}
                </span>
              </div>
              <h1 className="font-space text-[17px] font-bold text-[#E8F3FA] mt-0.5 tracking-tight truncate">
                {active.name} // {active.industry || active.tagline}
              </h1>
            </div>
            <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
              <div className="flex flex-col text-right">
                <span className="font-mono text-[9px] text-[#91A9BC] uppercase tracking-wider">Viability Index</span>
                <span className="font-mono text-[18px] font-bold text-[#79D7FF] leading-none">
                  {Number(active.score).toFixed(1)}
                  <span className="text-[11px] text-[#91A9BC] font-normal">/100</span>
                </span>
              </div>
              <div className="px-2.5 py-1 border border-[#36C7A3] bg-[#36C7A3]/10 text-[#36C7A3] font-mono text-[10px] tracking-wider uppercase font-semibold">
                {active.status}
              </div>
            </div>
          </div>

          {/* Dominant Floating Intelligence Cube Centerpiece Area */}
          <div className="cube-stage relative w-full flex-1 min-h-[460px] bg-gradient-to-b from-[#071321] via-[#050D17] to-[#050D17] border border-[#23465E] overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-[radial-gradient(#23465E_1px,transparent_1px)] [background-size:20px_20px] opacity-25 pointer-events-none"></div>
            <div className="absolute top-2.5 left-3 font-mono text-[9px] text-[#79D7FF]/60 tracking-wider">
              VENTURE: {active.name.toUpperCase()}
            </div>
            <div className="absolute top-2.5 right-3 font-mono text-[9px] text-[#79D7FF]/60 tracking-wider">
              CURRENCY: {activeCurrency}
            </div>
            <div className="absolute bottom-2.5 left-3 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
              MARKET: {(active.targetMarket || 'N/A').toUpperCase()}
            </div>
            <div className="absolute bottom-2.5 right-3 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
              MODE: DETERMINISTIC SYNTHESIS
            </div>
            <div className="absolute w-[440px] h-[440px] bg-[#79D7FF]/15 rounded-full blur-3xl pointer-events-none"></div>
            <CrystalCubeVisual size="dominant" showOverlays={true} showCoordinates={false} />
          </div>

          {/* Validation Command Center: Metrics & Action Bar Strip */}
          <div className="bg-[#0B1928] border border-[#23465E] p-3 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-4 flex-wrap font-mono">
              <div className="flex items-center gap-2 border-r border-[#23465E] pr-3">
                <span className="text-[9px] text-[#91A9BC] uppercase">Industry:</span>
                <span className="text-[11px] text-[#36C7A3] font-bold">{active.industry || '—'}</span>
              </div>
              <div className="flex items-center gap-2 border-r border-[#23465E] pr-3">
                <span className="text-[9px] text-[#91A9BC] uppercase">Market:</span>
                <span className="text-[11px] text-[#79D7FF] font-bold">{active.targetMarket || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-[#91A9BC] uppercase">Currency:</span>
                <span className="text-[11px] text-[#E8F3FA] font-bold">{activeCurrency}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => navigate(`/decision-lab${valQuery ? `${valQuery}&tab=debate` : '?tab=debate'}`)}
                className="px-3.5 py-1.5 bg-[#79D7FF] hover:bg-[#4DA8E8] text-[#050D17] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(121,215,255,0.3)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">swords</span>
                Open Debate Arena
              </button>
              <button
                onClick={() => navigate(`/pitch-studio${valQuery}`)}
                className="px-3 py-1.5 bg-[#050D17] hover:bg-[#122538] border border-[#23465E] hover:border-[#79D7FF] text-[#E8F3FA] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">slideshow</span>
                Pitch Deck Studio
              </button>
              <button
                onClick={() => navigate(`/report${valQuery}`)}
                className="px-3 py-1.5 bg-[#050D17] hover:bg-[#122538] border border-[#23465E] text-[#91A9BC] hover:text-[#E8F3FA] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">description</span>
                View Full Report
              </button>
            </div>
          </div>
        </section>

        {/* ==================== RIGHT COLUMN (20%) ==================== */}
        <aside className="w-full xl:w-[20%] flex flex-col gap-3 shrink-0">
          {/* Panel 1: Viability Score */}
          <div
            onClick={() => navigate(`/report${valQuery}`)}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col group"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">analytics</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Viability Score
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#36C7A3] font-bold">REPORT ↗</span>
            </div>
            <div className="p-3 flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between bg-[#050D17] p-2 border border-[#23465E]">
                <div className="flex flex-col">
                  <span className="font-mono text-[9px] text-[#91A9BC] uppercase">Composite Viability</span>
                  <span className="font-space text-[24px] font-bold text-[#79D7FF] leading-tight font-mono">
                    {Number(active.score).toFixed(1)}
                    <span className="text-[12px] text-[#91A9BC] font-normal"> / 100</span>
                  </span>
                </div>
                <span className="px-2 py-0.5 border border-[#36C7A3] bg-[#36C7A3]/10 text-[#36C7A3] font-mono text-[9px] uppercase font-semibold">
                  {active.status}
                </span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-[#91A9BC]">
                <span>Profitability Prob.</span>
                <span className="text-[#36C7A3] font-semibold">
                  {(summary?.confidence_score ?? 0).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Panel 2: Financial Projection */}
          <div
            onClick={() => navigate(`/decision-lab${valQuery ? `${valQuery}&tab=financial` : '?tab=financial'}`)}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col group"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">ssid_chart</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Financial Projection
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#79D7FF]">LAB ↗</span>
            </div>
            <div className="p-3 flex flex-col gap-2">
              <div className="p-2 bg-[#050D17] border border-[#23465E] font-mono">
                <div className="text-[9px] text-[#91A9BC] uppercase">M12 Revenue (Modeled)</div>
                <div className="text-[14px] text-[#79D7FF] font-bold">
                  {m12Revenue !== null ? formatCurrency(m12Revenue, activeCurrency) : '—'}
                </div>
              </div>
              <div className="bg-[#050D17] p-2 border border-[#23465E] flex flex-col gap-1">
                <div className="flex justify-between text-[8px] font-mono text-[#91A9BC] uppercase">
                  <span>12-Month Revenue Curve</span>
                  <span className="text-[#36C7A3]">{cashSeries.length} Mos</span>
                </div>
                {cashPoints ? (
                  <svg className="w-full h-12 text-[#79D7FF]" fill="none" viewBox="0 0 200 50">
                    <line stroke="#23465E" strokeDasharray="2 2" strokeWidth="0.75" x1="0" x2="200" y1="25" y2="25" />
                    <polyline points={cashPoints} fill="none" stroke="#79D7FF" strokeWidth="1.75" />
                  </svg>
                ) : (
                  <div className="h-12 flex items-center justify-center font-mono text-[9px] text-[#91A9BC]">
                    No projection yet
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Panel 3: Monte Carlo Simulation */}
          <div
            onClick={() => navigate(`/decision-lab${valQuery ? `${valQuery}&tab=risk` : '?tab=risk'}`)}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col flex-1 group"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">hub</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Monte Carlo Simulation
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#36C7A3]">SIM ↗</span>
            </div>
            <div className="p-3 flex flex-col gap-2 font-mono flex-1 justify-between">
              <div className="flex items-center justify-between bg-[#050D17] p-2 border border-[#23465E]">
                <span className="text-[9px] text-[#91A9BC] uppercase">Profit Probability</span>
                <span className="text-[12px] text-[#36C7A3] font-bold">
                  {(summary?.confidence_score ?? 0).toFixed(1)}%
                </span>
              </div>
              <div className="bg-[#050D17] p-2 border border-[#23465E] flex flex-col gap-1">
                <div className="flex justify-between text-[8px] text-[#91A9BC] uppercase">
                  <span>Outcome Distribution</span>
                  <span>{mcSeries.length} Bins</span>
                </div>
                {mcSeries.length > 0 ? (
                  <div className="flex items-end gap-0.5 h-14">
                    {mcSeries.map((bin, idx) => (
                      <div
                        key={idx}
                        title={`${bin.range}: ${bin.frequency}`}
                        className="flex-1 bg-[#79D7FF]/70"
                        style={{ height: `${Math.max(4, (bin.frequency / mcMaxFreq) * 100)}%` }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="h-14 flex items-center justify-center text-[9px] text-[#91A9BC]">
                    No simulation run yet
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between text-[9px] text-[#91A9BC] pt-1 border-t border-[#23465E]">
                <span>ENGINE</span>
                <span className="text-[#36C7A3] font-semibold">NUMPY SEEDED</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
