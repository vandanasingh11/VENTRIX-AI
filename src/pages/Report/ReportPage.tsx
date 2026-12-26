import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '../../services/api';
import { formatCurrency } from '../../utils/currency';

interface ReportApiPayload {
  startup: {
    id: string;
    startup_name: string;
    description: string;
    industry: string;
    target_audience: string;
    target_market: string;
    business_model: string;
    estimated_budget: string;
    currency: string;
  } | null;
  validation_id: string;
  validation_status: string;
  report: {
    id: string;
    validation_id: string;
    startup_name?: string;
    viability_score: number;
    executive_summary: string;
    market_summary: string;
    competitor_summary: string;
    financial_summary: string;
    risk_summary: string;
    evidence_summary: string;
    recommendations: string[];
    scoring_breakdown: Record<string, number>;
    generated_at: string;
  } | null;
  market: {
    market_summary: string;
    tam_value: string;
    sam_value: string;
    som_value: string;
    currency: string;
    growth_rate: number;
    target_segments: string[];
    market_opportunities: { opportunity: string; impact: string }[];
    market_challenges: { challenge: string; severity: string }[];
    recommendations: string[];
    assumptions: string[];
  } | null;
  competitor: {
    summary: string;
    competitive_position: string;
    differentiation_strategy: string;
    recommendations: string[];
    competitors?: {
      id: string;
      competitor_name: string;
      website?: string;
      description: string;
      pricing_model: string;
      strengths: string[];
      weaknesses: string[];
      market_position: string;
      source_references: string[];
    }[];
  } | null;
  swot: {
    strengths: { item: string; category?: string }[];
    weaknesses: { item: string; category?: string }[];
    opportunities: { item: string; category?: string }[];
    threats: { item: string; category?: string }[];
  } | null;
  risks: {
    id: string;
    risk_name: string;
    category: string;
    description: string;
    likelihood: string;
    impact: string;
    priority: string;
    mitigation_strategy: string;
  }[];
  evidence_claims: {
    id: string;
    claim_text: string;
    evidence_status: string;
    confidence_score: number;
    verification_notes: string;
  }[];
}

export const ReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'competitors' | 'swot' | 'evidence'>('overview');
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReportApiPayload | null>(null);

  const requestedValId = searchParams.get('validationId') || apiService.getActiveValidationId();

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let targetValId = searchParams.get('validationId') || apiService.getActiveValidationId();
      if (!targetValId) {
        // Check if the authenticated user already has a startup/validation
        const dash = await apiService.getDashboardSummary();
        targetValId = dash?.active_startup?.validationId || '';
      }
      if (!targetValId) {
        setData(null);
        setLoading(false);
        return;
      }
      const res = await apiService.getRawReport(targetValId);
      apiService.setActiveValidationId(targetValId);
      if (res?.startup?.id) {
        apiService.setActiveStartupId(res.startup.id);
      }
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load validation report.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const toggleAction = (idx: number) => {
    setCheckedActions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  if (loading) {
    return (
      <div className="w-full flex-1 flex items-center justify-center bg-[#081421] p-8">
        <div className="flex items-center gap-3 font-mono text-[12px] text-[#79D7FF] uppercase tracking-wider">
          <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
          <span>Loading validation report...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex-1 flex items-center justify-center bg-[#081421] p-8">
        <div className="max-w-lg w-full bg-[#0B1928] border border-[#FF5C5C]/50 p-6 flex flex-col gap-3">
          <span className="font-mono text-[11px] text-[#FFB4AB] uppercase tracking-wider">REPORT LOAD ERROR</span>
          <p className="font-geist text-[14px] text-[#E8F3FA]">{error}</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={loadReport}
              className="px-4 py-2 bg-[#79D7FF] text-[#050D17] font-mono text-[11px] font-bold uppercase cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('/workspace')}
              className="px-4 py-2 bg-[#15202E] text-[#D8E3F6] border border-[#23465E] font-mono text-[11px] uppercase cursor-pointer"
            >
              New Validation
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.report) {
    return (
      <div className="w-full flex-1 flex items-center justify-center bg-[#081421] p-8">
        <div className="max-w-lg w-full bg-[#0B1928] border border-[#23465E] p-6 flex flex-col gap-3 text-center">
          <span className="font-mono text-[11px] text-[#79D7FF] uppercase tracking-wider">NO ACTIVE REPORT</span>
          <h2 className="font-space text-xl text-[#E8F3FA] font-bold">No Validation Report Found</h2>
          <p className="font-geist text-[13px] text-[#91A9BC]">
            Submit a startup idea in the AI Workspace to generate a startup-specific intelligence report.
          </p>
          <button
            onClick={() => navigate('/workspace')}
            className="mt-2 px-5 py-2.5 bg-[#79D7FF] text-[#050D17] font-mono text-[11px] font-bold uppercase cursor-pointer self-center"
          >
            Initialize Startup Validation
          </button>
        </div>
      </div>
    );
  }

  const startup = data.startup;
  const report = data.report;
  const startupName = startup?.startup_name || report.startup_name || 'Startup';
  const currency = startup?.currency || data.market?.currency || 'INR';
  const viability = Math.round(report.viability_score || 0);
  const scoreLabel = viability >= 75 ? 'Strong Proceed' : viability >= 55 ? 'Conditional Proceed' : 'Validate Further';
  const breakdown = report.scoring_breakdown || {};
  const valQuery = `?validationId=${encodeURIComponent(data.validation_id || requestedValId)}`;
  const competitors = data.competitor?.competitors || [];
  const riskCount = data.risks?.length || 0;
  const evidenceCount = data.evidence_claims?.length || 0;

  return (
    <div className="w-full flex-1 flex flex-col justify-start bg-[#081421]">
      {/* SHARED REPORT TELEMETRY HEADER */}
      <section className="w-full bg-[#040F1C] border-b border-[#23465E] px-6 py-4">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-space text-2xl text-[#CAEDFF] tracking-tight font-bold">
                Startup Intelligence Report
              </span>
              <span className="px-2 py-0.5 bg-[#59E2BC]/10 text-[#78FFD8] font-mono text-[10px] uppercase tracking-wider border border-[#59E2BC]/30">
                {data.validation_status.toUpperCase()}
              </span>
              <span className="font-mono text-[10px] text-[#91A9BC]">
                ID: {data.validation_id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <p className="font-geist text-[13px] text-[#91A9BC]">
              Structured startup feasibility report grounded in your submitted idea and deterministic financial modeling.
            </p>

            {/* Dynamic Target Context Strip */}
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Startup:</span>
                <span className="text-[#CAEDFF] font-semibold">{startupName}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Industry:</span>
                <span className="text-[#90CDFF]">{startup?.industry || 'Not specified'}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Market:</span>
                <span className="text-[#D8E3F6]">{startup?.target_market || 'Not specified'}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Budget:</span>
                <span className="text-[#78FFD8]">
                  {startup?.estimated_budget ? formatCurrency(startup.estimated_budget, currency) : 'Not specified'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1F2B39] text-[#CAEDFF] border border-[#79D7FF]/40 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Viability:</span>
                <span className="text-[#78FFD8] font-bold">{report.viability_score} / 100</span>
                <span className="text-[#73F9D3] font-medium">[{scoreLabel}]</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-center shrink-0 flex-wrap">
            <button
              onClick={() => navigate(`/decision-lab${valQuery}`)}
              className="px-3.5 py-2 bg-[#15202E] text-[#D8E3F6] font-mono text-[11px] hover:bg-[#1F2B39] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">compare_arrows</span>
              <span>DECISION LAB</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-[#15202E] text-[#D8E3F6] font-mono text-[11px] hover:bg-[#1F2B39] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
              <span>EXPORT [PDF]</span>
            </button>
            <button
              onClick={() => navigate(`/pitch-studio${valQuery}`)}
              className="px-4 py-2 bg-[#79D7FF] text-[#002030] font-mono text-[11px] font-bold hover:bg-[#90CDFF] transition-colors flex items-center gap-1.5 shadow-[0_0_12px_rgba(121,215,255,0.3)] cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              <span>PITCH DECK</span>
            </button>
          </div>
        </div>
      </section>

      {/* SUB-NAVIGATION TABS */}
      <nav aria-label="Intelligence Modules" className="w-full bg-[#111C2A] border-b border-[#23465E] px-6 sticky top-14 z-40">
        <div className="w-full max-w-[1600px] mx-auto flex items-center gap-1 overflow-x-auto no-scrollbar font-mono text-[11px]">
          {[
            { id: 'overview', num: '01', label: 'Overview' },
            { id: 'market', num: '02', label: 'Market Intelligence' },
            { id: 'competitors', num: '03', label: 'Competitor Analysis' },
            { id: 'swot', num: '04', label: 'SWOT & Risk' },
            { id: 'evidence', num: '05', label: 'Evidence Audit' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                  : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-[#78FFD8] font-bold' : 'text-[#889298]'}>{tab.num}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* TAB CONTENT */}
      <div className="w-full max-w-[1600px] mx-auto px-6 py-6 flex flex-col gap-6">
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <span className="font-mono text-[10px] text-[#889298] uppercase">Overall Viability</span>
                <div className="flex items-baseline gap-1 my-2">
                  <span className="font-space text-3xl text-[#78FFD8] font-bold">{report.viability_score}</span>
                  <span className="font-mono text-[12px] text-[#889298]">/100</span>
                </div>
                <span className="font-mono text-[10px] text-[#73F9D3] uppercase">{scoreLabel}</span>
              </div>

              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <span className="font-mono text-[10px] text-[#889298] uppercase">Business Model</span>
                <span className="font-space text-lg text-[#CAEDFF] font-bold my-2">{startup?.business_model || 'Not specified'}</span>
                <span className="font-mono text-[10px] text-[#91A9BC]">Currency: {currency}</span>
              </div>

              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <span className="font-mono text-[10px] text-[#889298] uppercase">Identified Risks</span>
                <span className="font-space text-3xl text-[#E3B66B] font-bold my-2">{riskCount}</span>
                <span className="font-mono text-[10px] text-[#91A9BC]">Review in SWOT &amp; Risk</span>
              </div>

              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <span className="font-mono text-[10px] text-[#889298] uppercase">Evidence Claims</span>
                <span className="font-space text-3xl text-[#90CDFF] font-bold my-2">{evidenceCount}</span>
                <span className="font-mono text-[10px] text-[#91A9BC]">Primary audit pending</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 flex flex-col gap-4">
                <div className="bg-[#0B1928] border border-[#23465E] p-5">
                  <h2 className="font-mono text-[11px] text-[#79D7FF] uppercase tracking-wider font-semibold mb-2">
                    Executive Summary — {startupName}
                  </h2>
                  <p className="font-geist text-[14px] text-[#E8F3FA] leading-relaxed">{report.executive_summary}</p>
                  {startup?.description && (
                    <div className="mt-4 pt-3 border-t border-[#23465E]/70">
                      <span className="font-mono text-[10px] text-[#91A9BC] uppercase">Submitted Business Concept</span>
                      <p className="font-geist text-[13px] text-[#D8E3F6] mt-1 leading-relaxed">{startup.description}</p>
                    </div>
                  )}
                </div>

                <div className="bg-[#0B1928] border border-[#23465E] p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-mono text-[11px] text-[#79D7FF] uppercase mb-1.5">Financial Summary</h3>
                    <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">{report.financial_summary}</p>
                  </div>
                  <div>
                    <h3 className="font-mono text-[11px] text-[#E3B66B] uppercase mb-1.5">Risk Summary</h3>
                    <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">{report.risk_summary}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="bg-[#0B1928] border border-[#23465E] p-5">
                  <h2 className="font-mono text-[11px] text-[#79D7FF] uppercase tracking-wider font-semibold mb-3">
                    Scoring Breakdown
                  </h2>
                  <div className="flex flex-col gap-3">
                    {Object.entries(breakdown).map(([key, val]) => (
                      <div key={key} className="flex flex-col gap-1">
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="text-[#91A9BC] uppercase">{key.replace(/_/g, ' ')}</span>
                          <span className="text-[#CAEDFF] font-semibold">{val} / 100</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#050D17] overflow-hidden">
                          <div className="h-1.5 bg-[#79D7FF]" style={{ width: `${Math.max(0, Math.min(100, Number(val)))}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#0B1928] border border-[#23465E] p-5">
                  <h2 className="font-mono text-[11px] text-[#36C7A3] uppercase tracking-wider font-semibold mb-3">
                    Recommended Next Actions
                  </h2>
                  <div className="flex flex-col gap-2">
                    {(report.recommendations || []).map((rec, idx) => (
                      <label key={idx} className="flex items-start gap-2.5 cursor-pointer text-[13px] font-geist text-[#D8E3F6]">
                        <input
                          type="checkbox"
                          checked={!!checkedActions[idx]}
                          onChange={() => toggleAction(idx)}
                          className="mt-1 accent-[#36C7A3]"
                        />
                        <span className={checkedActions[idx] ? 'line-through text-[#91A9BC]' : ''}>{rec}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'market' && (
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B1928] border border-[#23465E] p-5">
              <h2 className="font-mono text-[11px] text-[#79D7FF] uppercase mb-2">Market Summary — {startupName}</h2>
              <p className="font-geist text-[14px] text-[#E8F3FA] leading-relaxed">{data.market?.market_summary || report.market_summary}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'TAM (Total Addressable)', val: data.market?.tam_value || 'Pending verified research' },
                { label: 'SAM (Serviceable Available)', val: data.market?.sam_value || 'Pending verified research' },
                { label: 'SOM (Serviceable Obtainable)', val: data.market?.som_value || 'Pending verified research' },
              ].map((m) => (
                <div key={m.label} className="bg-[#111C2A] border border-[#23465E] p-4">
                  <span className="font-mono text-[10px] text-[#91A9BC] uppercase">{m.label}</span>
                  <div className="font-space text-lg text-[#CAEDFF] font-bold mt-2">{m.val}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#0B1928] border border-[#23465E] p-5">
                <h3 className="font-mono text-[11px] text-[#36C7A3] uppercase mb-3">Target Segments</h3>
                <ul className="flex flex-col gap-2 font-geist text-[13px] text-[#D8E3F6]">
                  {(data.market?.target_segments || []).map((seg, i) => (
                    <li key={i} className="border-l-2 border-[#36C7A3] pl-3">{seg}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#0B1928] border border-[#23465E] p-5">
                <h3 className="font-mono text-[11px] text-[#E3B66B] uppercase mb-3">Market Challenges</h3>
                <ul className="flex flex-col gap-2 font-geist text-[13px] text-[#D8E3F6]">
                  {(data.market?.market_challenges || []).map((c, i) => (
                    <li key={i} className="border-l-2 border-[#E3B66B] pl-3">{c.challenge}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'competitors' && (
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B1928] border border-[#23465E] p-5">
              <h2 className="font-mono text-[11px] text-[#79D7FF] uppercase mb-2">Competitive Landscape — {startupName}</h2>
              <p className="font-geist text-[14px] text-[#E8F3FA] leading-relaxed">{data.competitor?.summary || report.competitor_summary}</p>
              {data.competitor?.differentiation_strategy && (
                <p className="font-geist text-[13px] text-[#91A9BC] mt-2">{data.competitor.differentiation_strategy}</p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competitors.map((comp) => (
                <div key={comp.id} className="bg-[#111C2A] border border-[#23465E] p-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-space text-lg text-[#CAEDFF] font-bold">{comp.competitor_name}</h3>
                    <span className="font-mono text-[10px] text-[#79D7FF] uppercase">{comp.market_position}</span>
                  </div>
                  <p className="font-geist text-[13px] text-[#D8E3F6]">{comp.description}</p>
                  <span className="font-mono text-[11px] text-[#91A9BC]">Pricing: {comp.pricing_model}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'swot' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Strengths', color: '#36C7A3', items: data.swot?.strengths || [] },
                { title: 'Weaknesses', color: '#E3B66B', items: data.swot?.weaknesses || [] },
                { title: 'Opportunities', color: '#79D7FF', items: data.swot?.opportunities || [] },
                { title: 'Threats', color: '#FFB4AB', items: data.swot?.threats || [] },
              ].map((quad) => (
                <div key={quad.title} className="bg-[#0B1928] border border-[#23465E] p-5">
                  <h3 className="font-mono text-[11px] uppercase font-semibold mb-3" style={{ color: quad.color }}>
                    {quad.title}
                  </h3>
                  <ul className="flex flex-col gap-2 font-geist text-[13px] text-[#D8E3F6]">
                    {quad.items.map((entry, idx) => (
                      <li key={idx}>• {entry.item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="bg-[#0B1928] border border-[#23465E] p-5">
              <h3 className="font-mono text-[11px] text-[#FFB4AB] uppercase font-semibold mb-3">Risk Register — {startupName}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-geist text-[13px]">
                  <thead className="font-mono text-[10px] text-[#91A9BC] uppercase border-b border-[#23465E]">
                    <tr>
                      <th className="py-2 pr-4">Priority</th>
                      <th className="py-2 pr-4">Risk</th>
                      <th className="py-2 pr-4">Impact</th>
                      <th className="py-2">Mitigation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.risks || []).map((r) => (
                      <tr key={r.id} className="border-b border-[#23465E]/40 text-[#D8E3F6]">
                        <td className="py-2.5 pr-4 font-mono text-[11px] text-[#E3B66B]">{r.priority}</td>
                        <td className="py-2.5 pr-4 font-medium">{r.risk_name}</td>
                        <td className="py-2.5 pr-4 font-mono text-[11px] uppercase">{r.impact}</td>
                        <td className="py-2.5">{r.mitigation_strategy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="flex flex-col gap-4">
            <div className="bg-[#0B1928] border border-[#23465E] p-5">
              <h2 className="font-mono text-[11px] text-[#79D7FF] uppercase mb-2">Evidence Audit — {startupName}</h2>
              <p className="font-geist text-[13px] text-[#D8E3F6]">{report.evidence_summary}</p>
            </div>
            {(data.evidence_claims || []).map((claim) => (
              <div key={claim.id} className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#050D17] border border-[#23465E] text-[#E3B66B]">
                    {claim.evidence_status.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-[10px] text-[#91A9BC]">Confidence: {claim.confidence_score}%</span>
                </div>
                <p className="font-geist text-[14px] text-[#E8F3FA]">{claim.claim_text}</p>
                <p className="font-geist text-[12px] text-[#91A9BC]">{claim.verification_notes}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
