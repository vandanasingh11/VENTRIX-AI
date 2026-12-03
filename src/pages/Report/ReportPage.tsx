import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { defaultValidationReport } from '../../data/demoData';

export const ReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'competitors' | 'swot' | 'evidence'>('overview');
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({ 0: true });
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const report = defaultValidationReport;

  const toggleAction = (idx: number) => {
    setCheckedActions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-start bg-[#081421]">
      {/* SHARED REPORT TELEMETRY HEADER */}
      <section className="w-full bg-[#040F1C] border-b border-[#23465E] px-6 py-4">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Title & Target Details */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-space text-2xl text-[#CAEDFF] tracking-tight font-bold">
                Startup Intelligence Report
              </span>
              <span className="px-2 py-0.5 bg-[#59E2BC]/10 text-[#78FFD8] font-mono text-[10px] uppercase tracking-wider border border-[#59E2BC]/30">
                SYNTH_AUDIT_PASS // CONF: {report.confidenceScore}%
              </span>
              <span className="font-mono text-[10px] text-[#91A9BC]">
                REF: {report.refCode}
              </span>
            </div>
            <p className="font-geist text-[13px] text-[#91A9BC]">
              Comprehensive AI-powered startup feasibility assessment &amp; multi-agent validation synthesis.
            </p>

            {/* Dynamic Target Context Strip */}
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Startup:</span>
                <span className="text-[#CAEDFF] font-semibold">{report.startupName}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Industry:</span>
                <span className="text-[#90CDFF]">{report.industry}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Market:</span>
                <span className="text-[#D8E3F6]">{report.marketCluster}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#111C2A] text-[#D8E3F6] border border-[#23465E]/60 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Validation:</span>
                <span className="text-[#78FFD8] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#78FFD8]"></span>
                  Analysis Complete
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1F2B39] text-[#CAEDFF] border border-[#79D7FF]/40 text-[11px] font-mono">
                <span className="text-[#889298] uppercase">Viability Score:</span>
                <span className="text-[#78FFD8] font-bold">{report.viabilityScore} / 100</span>
                <span className="text-[#73F9D3] font-medium">[Strong Proceed]</span>
              </div>
            </div>
          </div>

          {/* Header Action Controls */}
          <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
            <button
              onClick={() => navigate('/decision-lab')}
              className="px-3.5 py-2 bg-[#15202E] text-[#D8E3F6] font-mono text-[11px] hover:bg-[#1F2B39] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">compare_arrows</span>
              <span>COMPARE SCENARIOS</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-[#15202E] text-[#D8E3F6] font-mono text-[11px] hover:bg-[#1F2B39] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
              <span>EXPORT [PDF]</span>
            </button>
            <button
              onClick={() => navigate('/pitch-studio')}
              className="px-4 py-2 bg-[#79D7FF] text-[#002030] font-mono text-[11px] font-bold hover:bg-[#90CDFF] transition-colors flex items-center gap-1.5 shadow-[0_0_12px_rgba(121,215,255,0.3)] cursor-pointer uppercase"
            >
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              <span>GENERATE PITCH DECK [v2.4]</span>
            </button>
          </div>
        </div>
      </section>

      {/* SHARED SUB-NAVIGATION HORIZONTAL TAB BAR */}
      <nav aria-label="Intelligence Modules" className="w-full bg-[#111C2A] border-b border-[#23465E] px-6 sticky top-14 z-40">
        <div className="w-full max-w-[1600px] mx-auto flex items-center gap-1 overflow-x-auto no-scrollbar font-mono text-[11px]">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
            }`}
          >
            <span className="text-[#78FFD8] font-bold">01</span>
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('market')}
            className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'market'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
            }`}
          >
            <span className="text-[#889298]">02</span>
            <span>Market Intelligence</span>
          </button>

          <button
            onClick={() => setActiveTab('competitors')}
            className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'competitors'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
            }`}
          >
            <span className="text-[#889298]">03</span>
            <span>Competitor Analysis</span>
          </button>

          <button
            onClick={() => setActiveTab('swot')}
            className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'swot'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
            }`}
          >
            <span className="text-[#889298]">04</span>
            <span>SWOT &amp; Risk</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#3898D7]"></span>
          </button>

          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-4 py-3 uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'evidence'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'text-[#BEC8CE] hover:text-[#D8E3F6] hover:bg-[#15202E]'
            }`}
          >
            <span className="text-[#889298]">05</span>
            <span>Evidence Audit</span>
          </button>
        </div>
      </nav>

      {/* TAB CONTENT VIEWPORT */}
      <div className="w-full max-w-[1600px] mx-auto px-6 py-6 flex flex-col gap-6">
        {/* ========================================================================= */}
        {/* TAB 01: OVERVIEW PANE                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-6">
            {/* TOP KPI SUMMARY ROW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* KPI 1 */}
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#889298] uppercase">
                  <span>Overall Viability</span>
                  <span className="material-symbols-outlined text-[16px] text-[#78FFD8]">speed</span>
                </div>
                <div className="flex items-center gap-4 my-2">
                  <div className="relative w-12 h-12 shrink-0">
                    <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                      <path className="text-[#2A3644]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
                      <path className="text-[#78FFD8]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="78, 100" strokeLinecap="round" strokeWidth="3"></path>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[14px] text-[#CAEDFF] font-bold">78</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[11px] text-[#78FFD8] uppercase font-bold">Strong Proceed</span>
                    <span className="font-geist text-[11px] text-[#BEC8CE]">Pilot ready (Cohort: 500)</span>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#889298]">Confidence: High (94.2%)</span>
              </div>

              {/* KPI 2 */}
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#889298] uppercase">
                  <span>Evidence Score</span>
                  <span className="material-symbols-outlined text-[16px] text-[#CAEDFF]">fact_check</span>
                </div>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-space text-2xl text-[#CAEDFF] font-bold">86</span>
                    <span className="font-mono text-[12px] text-[#889298]">/100</span>
                  </div>
                  <div className="w-full bg-[#2A3644] h-1.5 mt-1 rounded-full overflow-hidden">
                    <div className="bg-[#CAEDFF] h-1.5 w-[86%]"></div>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#78FFD8]">42 Claims Audited // 0 Hallucinations</span>
              </div>

              {/* KPI 3 */}
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#889298] uppercase">
                  <span>Market Opportunity</span>
                  <span className="material-symbols-outlined text-[16px] text-[#90CDFF]">trending_up</span>
                </div>
                <div className="my-2">
                  <span className="font-space text-2xl text-[#90CDFF] font-bold">Promising</span>
                  <span className="font-geist text-[11px] text-[#BEC8CE] mt-0.5 block">Tier-1 uni-cluster focus</span>
                </div>
                <span className="font-mono text-[10px] text-[#90CDFF]">CAGR: +18.4% (2024-2029)</span>
              </div>

              {/* KPI 4 */}
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#889298] uppercase">
                  <span>Competition Level</span>
                  <span className="material-symbols-outlined text-[16px] text-[#BEC8CE]">shield</span>
                </div>
                <div className="my-2">
                  <span className="font-space text-2xl text-[#CAEDFF] font-bold">Moderate</span>
                  <span className="font-geist text-[11px] text-[#BEC8CE] mt-0.5 block">Unorganized tiffins vs apps</span>
                </div>
                <span className="font-mono text-[10px] text-[#889298]">4 High-Moat Spaces</span>
              </div>

              {/* KPI 5 */}
              <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#889298] uppercase">
                  <span>Financial Risk</span>
                  <span className="material-symbols-outlined text-[16px] text-[#FFB4AB]">warning</span>
                </div>
                <div className="my-2">
                  <span className="font-space text-2xl text-[#FFB4AB] font-bold">Medium</span>
                  <span className="font-geist text-[11px] text-[#BEC8CE] mt-0.5 block">Sensitivity: Summer Recess</span>
                </div>
                <span className="font-mono text-[10px] text-[#FFB4AB]">Payback: 14 Months</span>
              </div>
            </div>

            {/* MAIN OVERVIEW SPLIT LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 8 Cols (Executive Synthesis, Key Opportunities, Risks) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {/* Executive Synthesis Panel */}
                <div className="bg-[#111C2A] border border-[#23465E] p-5">
                  <div className="flex items-center justify-between pb-3 border-b border-[#23465E]">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#CAEDFF] text-[18px]">terminal</span>
                      <span className="font-space text-[18px] text-[#D8E3F6] font-semibold">Executive Synthesis</span>
                    </div>
                    <span className="font-mono text-[10px] text-[#78FFD8]">SYNTH_ID: AGENT_ORCH_V3</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5">
                      <span className="font-mono text-[10px] text-[#889298] uppercase block mb-1">Business Concept</span>
                      <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">
                        Batch-delivered, subscription meal plan targeting university hostel clusters at ₹120/meal flat rate.
                      </p>
                    </div>
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5">
                      <span className="font-mono text-[10px] text-[#889298] uppercase block mb-1">Target Audience</span>
                      <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">
                        Hostel residents (18-24 yrs) chronically dissatisfied with college mess quality and high delivery surcharges.
                      </p>
                    </div>
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5">
                      <span className="font-mono text-[10px] text-[#889298] uppercase block mb-1">Monetization</span>
                      <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">
                        Pre-paid monthly &amp; semester dining passes (₹2,499 - ₹4,800/mo) with automated rollover tokens and zero delivery fee.
                      </p>
                    </div>
                  </div>

                  {/* Validated Opportunities */}
                  <div className="mt-5">
                    <span className="font-mono text-[11px] text-[#CAEDFF] uppercase tracking-wider block mb-3 font-semibold">
                      Key Validated Opportunities
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] text-[#78FFD8] font-bold">OPP_01</span>
                          <span className="font-mono text-[10px] text-[#78FFD8]">92% CONF</span>
                        </div>
                        <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Chronic Mess Dissatisfaction</span>
                        <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                          78% of surveyed hostelers report skipping mess meals 3+ times weekly due to hygiene and monotony.
                        </p>
                      </div>
                      <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] text-[#78FFD8] font-bold">OPP_02</span>
                          <span className="font-mono text-[10px] text-[#78FFD8]">88% CONF</span>
                        </div>
                        <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Dense Term Retention</span>
                        <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                          Academic semester calendars allow predictable 90-day subscription lock-ins with negligible CAC after day 14.
                        </p>
                      </div>
                      <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] text-[#78FFD8] font-bold">OPP_03</span>
                          <span className="font-mono text-[10px] text-[#78FFD8]">84% CONF</span>
                        </div>
                        <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Micro-Kitchen Hubs</span>
                        <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                          Drop locations within 400m of campus gates bypass aggregator delivery fee inflation (₹35-₹50 saved/drop).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Critical Failure Risks */}
                <div className="bg-[#111C2A] border border-[#23465E] p-5">
                  <div className="flex items-center justify-between pb-3 border-b border-[#23465E]">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#FFB4AB] text-[18px]">warning</span>
                      <span className="font-space text-[18px] text-[#D8E3F6] font-semibold">Critical Failure Risks &amp; Mitigation</span>
                    </div>
                    <span className="font-mono text-[10px] text-[#FFB4AB]">ADVERSARIAL STRESS TEST</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
                        <span className="text-[#FFB4AB] font-bold">RISK_01</span>
                        <span className="text-[#FFB4AB]">HIGH SEVERITY</span>
                      </div>
                      <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Annual 90-Day Summer Churn</span>
                      <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                        Campuses completely vacate for June-July, dropping revenue by ~95% while kitchen lease overhead persists.
                      </p>
                      <div className="mt-2 pt-2 border-t border-[#23465E] font-mono text-[10px] text-[#78FFD8]">
                        MITIGATION: Flexible 9-month kitchen contracts + ₹2.2L cash reserve.
                      </div>
                    </div>
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
                        <span className="text-[#E3B66B] font-bold">RISK_02</span>
                        <span className="text-[#E3B66B]">MEDIUM SEVERITY</span>
                      </div>
                      <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Hostel Warden Entry Bans</span>
                      <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                        Hostel administrations restrict third-party commercial couriers past security gates after 10:00 PM.
                      </p>
                      <div className="mt-2 pt-2 border-t border-[#23465E] font-mono text-[10px] text-[#78FFD8]">
                        MITIGATION: Student resident captains with official hall passes.
                      </div>
                    </div>
                    <div className="bg-[#15202E] border border-[#23465E] p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
                        <span className="text-[#E3B66B] font-bold">RISK_03</span>
                        <span className="text-[#E3B66B]">MEDIUM SEVERITY</span>
                      </div>
                      <span className="font-geist text-[13px] text-[#D8E3F6] font-medium">Kitchen Partner Hygiene Drift</span>
                      <p className="font-geist text-[11px] text-[#BEC8CE] mt-1">
                        Subcontracted cloud kitchens may drift in ingredient consistency or quality during peak volume surges.
                      </p>
                      <div className="mt-2 pt-2 border-t border-[#23465E] font-mono text-[10px] text-[#78FFD8]">
                        MITIGATION: Weekly automated QA spot-checks &amp; FSSAI audits.
                      </div>
                    </div>
                  </div>
                </div>
                {/* Consensus Directive Box */}
                <div className="p-4 bg-[#15202E] border border-[#23465E] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#78FFD8] text-[24px]">verified</span>
                    <div>
                      <span className="font-mono text-[10px] text-[#78FFD8] uppercase tracking-wider block">CONSENSUS DIRECTIVE</span>
                      <p className="font-geist text-[13px] text-[#E8F3FA] font-medium">
                        "Proceed with controlled 500-student pilot in Bangalore South student cluster. Prioritize institutional gate-drop logistics before scaling kitchen capacity."
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('swot')}
                    className="px-3.5 py-1.5 bg-[#0B1928] text-[#79D7FF] border border-[#23465E] font-mono text-[11px] hover:bg-[#102235] transition-colors shrink-0 cursor-pointer uppercase font-semibold"
                    type="button"
                  >
                    VIEW RISK MITIGATION
                  </button>
                </div>

                {/* Deep-Dive Quick Jump Links */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={() => setActiveTab('market')}
                    className="p-3 bg-[#111C2A] border border-[#23465E] text-left hover:border-[#79D7FF] transition-colors flex flex-col justify-between h-20 cursor-pointer"
                    type="button"
                  >
                    <span className="font-mono text-[9px] text-[#889298] uppercase">Module 02</span>
                    <div className="flex items-center justify-between">
                      <span className="font-space text-[14px] text-[#79D7FF] font-semibold">Market Intel</span>
                      <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">arrow_forward</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('competitors')}
                    className="p-3 bg-[#111C2A] border border-[#23465E] text-left hover:border-[#79D7FF] transition-colors flex flex-col justify-between h-20 cursor-pointer"
                    type="button"
                  >
                    <span className="font-mono text-[9px] text-[#889298] uppercase">Module 03</span>
                    <div className="flex items-center justify-between">
                      <span className="font-space text-[14px] text-[#79D7FF] font-semibold">Competitors</span>
                      <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">arrow_forward</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('swot')}
                    className="p-3 bg-[#111C2A] border border-[#23465E] text-left hover:border-[#79D7FF] transition-colors flex flex-col justify-between h-20 cursor-pointer"
                    type="button"
                  >
                    <span className="font-mono text-[9px] text-[#889298] uppercase">Module 04</span>
                    <div className="flex items-center justify-between">
                      <span className="font-space text-[14px] text-[#79D7FF] font-semibold">SWOT &amp; Risk</span>
                      <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">arrow_forward</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('evidence')}
                    className="p-3 bg-[#111C2A] border border-[#23465E] text-left hover:border-[#79D7FF] transition-colors flex flex-col justify-between h-20 cursor-pointer"
                    type="button"
                  >
                    <span className="font-mono text-[9px] text-[#889298] uppercase">Module 05</span>
                    <div className="flex items-center justify-between">
                      <span className="font-space text-[14px] text-[#79D7FF] font-semibold">Audit Log</span>
                      <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">arrow_forward</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Right 4 Cols (Sub-System Scoring, Recommended Actions, 14-Day Roadmap) */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Sub-System Scoring */}
                <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#23465E]">
                    <span className="font-space text-[14px] font-semibold text-[#E8F3FA]">Sub-System Scoring</span>
                    <span className="font-mono text-[9px] text-[#78FFD8] bg-[#78FFD8]/10 border border-[#78FFD8]/30 px-1.5 py-0.5">
                      WEIGHTED
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5 font-mono text-[11px]">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#E8F3FA]">Market Demand</span>
                        <span className="text-[#78FFD8] font-bold">82 / 100</span>
                      </div>
                      <div className="w-full bg-[#1F2B39] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#78FFD8] h-2 w-[82%]"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#E8F3FA]">Operational Feasibility</span>
                        <span className="text-[#79D7FF] font-bold">77 / 100</span>
                      </div>
                      <div className="w-full bg-[#1F2B39] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#79D7FF] h-2 w-[77%]"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#E8F3FA]">Financial Feasibility</span>
                        <span className="text-[#90CDFF] font-bold">73 / 100</span>
                      </div>
                      <div className="w-full bg-[#1F2B39] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#90CDFF] h-2 w-[73%]"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#E8F3FA]">Risk Resilience</span>
                        <span className="text-[#90CDFF] font-bold">72 / 100</span>
                      </div>
                      <div className="w-full bg-[#1F2B39] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#90CDFF] h-2 w-[72%]"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#E8F3FA]">Competition Moat</span>
                        <span className="text-[#889298] font-bold">68 / 100</span>
                      </div>
                      <div className="w-full bg-[#1F2B39] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#889298] h-2 w-[68%]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recommended Actions Checklist */}
                <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#23465E]">
                    <span className="font-space text-[14px] font-semibold text-[#E8F3FA]">Recommended Actions</span>
                    <span className="font-mono text-[9px] text-[#79D7FF]">
                      {4 - Object.values(checkedActions).filter(Boolean).length} PENDING // {Object.values(checkedActions).filter(Boolean).length} DONE
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 font-geist text-[11px]">
                    {[
                      { title: 'Pre-sell 100 Founder Meal Passes', desc: 'Validate deposit willingness at ₹2,999 lock-in.' },
                      { title: 'Establish Campus Warden Clearance', desc: 'Secure approved drop table access inside security gates.' },
                      { title: 'Stress-Test Summer Kitchen Subletting', desc: 'Confirm backup B2B corporate catering contracts for May-July.' },
                      { title: 'Pilot Daily 2-Hour Batch Delivery Window', desc: 'Test temperature integrity in insulated tote-racks.' },
                    ].map((item, idx) => {
                      const isDone = !!checkedActions[idx];
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleAction(idx)}
                          className={`p-2.5 bg-[#15202E] border transition-colors flex items-start gap-2.5 cursor-pointer ${
                            isDone ? 'border-[#36C7A3]/50' : 'border-[#23465E] hover:border-[#79D7FF]/50'
                          }`}
                          title="Click to toggle completion status"
                        >
                          <span className={`material-symbols-outlined text-[16px] shrink-0 mt-0.5 ${isDone ? 'text-[#78FFD8]' : 'text-[#889298]'}`}>
                            {isDone ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <div>
                            <span className={`font-semibold block ${isDone ? 'text-[#78FFD8] line-through' : 'text-[#E8F3FA]'}`}>
                              {item.title}
                            </span>
                            <span className="text-[#889298] text-[10px]">{item.desc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 14-Day Validation Roadmap */}
                <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#23465E]">
                    <span className="font-space text-[14px] font-semibold text-[#E8F3FA]">14-Day Validation Roadmap</span>
                    <span className="font-mono text-[9px] text-[#79D7FF]">AGILE SPRINT</span>
                  </div>
                  <div className="flex flex-col gap-1.5 font-mono text-[10px]">
                    <div className="flex items-center gap-2 py-1 border-b border-[#23465E]/40">
                      <span className="text-[#78FFD8] font-bold shrink-0">DAYS 01-03</span>
                      <span className="text-[#E8F3FA] font-geist text-[11px]">50 In-Depth Mess Dissatisfaction Audits</span>
                    </div>
                    <div className="flex items-center gap-2 py-1 border-b border-[#23465E]/40">
                      <span className="text-[#78FFD8] font-bold shrink-0">DAYS 04-07</span>
                      <span className="text-[#E8F3FA] font-geist text-[11px]">Launch ₹99 Smoke Test Landing Page</span>
                    </div>
                    <div className="flex items-center gap-2 py-1 border-b border-[#23465E]/40">
                      <span className="text-[#79D7FF] font-bold shrink-0">DAYS 08-11</span>
                      <span className="text-[#E8F3FA] font-geist text-[11px]">Live Campus Gate Tasting Booth (200 portions)</span>
                    </div>
                    <div className="flex items-center gap-2 py-1">
                      <span className="text-[#889298] font-bold shrink-0">DAYS 12-14</span>
                      <span className="text-[#E8F3FA] font-geist text-[11px]">Finalize 3-Hub Cloud Kitchen SLA</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 02: MARKET INTELLIGENCE                                               */}
        {/* ========================================================================= */}
        {activeTab === 'market' && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#111C2A] border border-[#23465E] p-4">
                <span className="font-mono text-[10px] text-[#889298] uppercase block">Opportunity CAGR</span>
                <span className="font-space text-3xl text-[#CAEDFF] font-bold mt-1 block">+18.4%</span>
                <span className="font-geist text-[11px] text-[#78FFD8]">FY24-FY29 Student Micro-Logistics</span>
              </div>
              <div className="bg-[#111C2A] border border-[#23465E] p-4">
                <span className="font-mono text-[10px] text-[#889298] uppercase block">Hostelers Target Pool</span>
                <span className="font-space text-3xl text-[#90CDFF] font-bold mt-1 block">3.8M</span>
                <span className="font-geist text-[11px] text-[#BEC8CE]">Tier-1 &amp; Tier-2 Education Hubs</span>
              </div>
              <div className="bg-[#111C2A] border border-[#23465E] p-4">
                <span className="font-mono text-[10px] text-[#889298] uppercase block">Demand Pulse Index</span>
                <span className="font-space text-3xl text-[#78FFD8] font-bold mt-1 block">82 / 100</span>
                <span className="font-geist text-[11px] text-[#78FFD8]">High Structural Propensity</span>
              </div>
              <div className="bg-[#111C2A] border border-[#23465E] p-4">
                <span className="font-mono text-[10px] text-[#889298] uppercase block">Research Confidence</span>
                <span className="font-space text-3xl text-[#CAEDFF] font-bold mt-1 block">94.2%</span>
                <span className="font-geist text-[11px] text-[#889298]">NRAI + AISHE Data Correlated</span>
              </div>
            </div>

            {/* TAM SAM SOM Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-[#111C2A] border border-[#23465E] p-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[12px] text-[#79D7FF] font-bold">TAM: $2.40 Billion</span>
                  <span className="font-mono text-[9px] text-[#889298] bg-[#15202E] px-1.5 py-0.5">PAN-INDIA</span>
                </div>
                <p className="font-geist text-[13px] text-[#BEC8CE] leading-relaxed">
                  12.8M urban college students spending an average of ₹14,000 annually on outside hostel meals and tiffin subscriptions.
                </p>
              </div>

              <div className="bg-[#111C2A] border border-[#23465E] p-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[12px] text-[#90CDFF] font-bold">SAM: $620 Million</span>
                  <span className="font-mono text-[9px] text-[#90CDFF] bg-[#15202E] px-1.5 py-0.5">TIER 1/2 HUBS</span>
                </div>
                <p className="font-geist text-[13px] text-[#BEC8CE] leading-relaxed">
                  3.8M student hostelers residing in concentrated clusters (Bengaluru, Pune, Delhi-NCR, Hyderabad, Chennai, Kota, Manipal).
                </p>
              </div>

              <div className="bg-[#111C2A] border border-[#23465E] p-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[12px] text-[#78FFD8] font-bold">SOM: $45 Million</span>
                  <span className="font-mono text-[9px] text-[#78FFD8] bg-[#15202E] px-1.5 py-0.5">24-MO TARGET</span>
                </div>
                <p className="font-geist text-[13px] text-[#BEC8CE] leading-relaxed">
                  Capture across initial 15 university clusters within 24 months, servicing 42,000 recurring subscribers.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 03: COMPETITOR ANALYSIS                                               */}
        {/* ========================================================================= */}
        {activeTab === 'competitors' && (
          <div className="flex flex-col gap-6">
            <div className="bg-[#111C2A] border border-[#23465E] p-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#23465E] mb-4">
                <span className="font-space text-[18px] text-[#D8E3F6] font-semibold">
                  Direct Competitors &amp; Moat Radar
                </span>
                <span className="font-mono text-[10px] text-[#78FFD8]">OVERLAP INDEX: 38.2%</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {report.competitors.competitors.map((comp) => (
                  <div key={comp.id} className="bg-[#15202E] border border-[#23465E] p-4 flex flex-col justify-between gap-3">
                    <div className="flex justify-between items-start">
                      <span className="font-space text-[16px] text-[#CAEDFF] font-bold">{comp.name}</span>
                      <span className={`font-mono text-[9px] px-2 py-0.5 border ${comp.threatLevel === 'High' ? 'text-[#FFB4AB] border-[#FFB4AB]/40' : 'text-[#E3B66B] border-[#E3B66B]/40'}`}>
                        {comp.threatLevel} Threat
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 font-geist text-[12px]">
                      <div>
                        <strong className="text-[#889298] font-mono text-[10px] block uppercase">Strengths</strong>
                        <span className="text-[#D8E3F6]">{comp.strengths}</span>
                      </div>
                      <div>
                        <strong className="text-[#889298] font-mono text-[10px] block uppercase">Vulnerabilities</strong>
                        <span className="text-[#FFB4AB]">{comp.vulnerabilities}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#23465E] font-mono text-[10px] text-[#78FFD8]">
                      MOAT: {comp.moatAssessment}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 04: SWOT & RISK MATRIX                                                */}
        {/* ========================================================================= */}
        {activeTab === 'swot' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="bg-[#111C2A] border border-[#23465E] p-5">
              <span className="font-mono text-[12px] text-[#78FFD8] uppercase tracking-wider font-bold block mb-3">
                Strengths [Internal]
              </span>
              <ul className="flex flex-col gap-2.5 font-geist text-[13px] text-[#D8E3F6]">
                {report.swot.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#15202E] p-2.5 border border-[#23465E]">
                    <span className="text-[#78FFD8]">●</span>
                    <div>
                      <span>{s.point}</span>
                      <span className="block font-mono text-[10px] text-[#78FFD8] mt-0.5">Impact: {s.impact}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="bg-[#111C2A] border border-[#23465E] p-5">
              <span className="font-mono text-[12px] text-[#E3B66B] uppercase tracking-wider font-bold block mb-3">
                Weaknesses [Internal]
              </span>
              <ul className="flex flex-col gap-2.5 font-geist text-[13px] text-[#D8E3F6]">
                {report.swot.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#15202E] p-2.5 border border-[#23465E]">
                    <span className="text-[#E3B66B]">●</span>
                    <div>
                      <span>{w.point}</span>
                      <span className="block font-mono text-[10px] text-[#E3B66B] mt-0.5">Severity: {w.severity}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="bg-[#111C2A] border border-[#23465E] p-5">
              <span className="font-mono text-[12px] text-[#90CDFF] uppercase tracking-wider font-bold block mb-3">
                Opportunities [External]
              </span>
              <ul className="flex flex-col gap-2.5 font-geist text-[13px] text-[#D8E3F6]">
                {report.swot.opportunities.map((o, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#15202E] p-2.5 border border-[#23465E]">
                    <span className="text-[#90CDFF]">●</span>
                    <div>
                      <span>{o.point}</span>
                      <span className="block font-mono text-[10px] text-[#90CDFF] mt-0.5">Potential: {o.potential}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="bg-[#111C2A] border border-[#23465E] p-5">
              <span className="font-mono text-[12px] text-[#FFB4AB] uppercase tracking-wider font-bold block mb-3">
                Threats [External]
              </span>
              <ul className="flex flex-col gap-2.5 font-geist text-[13px] text-[#D8E3F6]">
                {report.swot.threats.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 bg-[#15202E] p-2.5 border border-[#23465E]">
                    <span className="text-[#FFB4AB]">●</span>
                    <div>
                      <span>{t.point}</span>
                      <span className="block font-mono text-[10px] text-[#FFB4AB] mt-0.5">Probability: {t.probability}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 05: EVIDENCE AUDIT & CITATIONS                                        */}
        {/* ========================================================================= */}
        {activeTab === 'evidence' && (
          <div className="bg-[#111C2A] border border-[#23465E] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#23465E]">
              <span className="font-space text-[18px] text-[#D8E3F6] font-semibold">
                Cryptographic Evidence Audit &amp; Source Citations
              </span>
              <span className="font-mono text-[10px] text-[#78FFD8]">
                42 CLAIMS AUDITED // 0 HALLUCINATIONS
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {report.evidence.map((claim) => (
                <div key={claim.id} className="bg-[#15202E] border border-[#23465E] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-col gap-1 max-w-4xl">
                    <span className="font-geist text-[13px] text-[#D8E3F6] font-medium leading-relaxed">
                      "{claim.claim}"
                    </span>
                    <span className="font-mono text-[10px] text-[#90CDFF]">
                      Source: {claim.source}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => handleCopyHash(claim.hash)}
                      className="text-[#889298] hover:text-[#79D7FF] bg-[#040F1C] border border-[#23465E] px-2 py-0.5 rounded flex items-center gap-1 transition-colors cursor-pointer"
                      title="Click to copy SHA-256 evidence hash"
                    >
                      <span className="material-symbols-outlined text-[13px]">
                        {copiedHash === claim.hash ? 'done' : 'content_copy'}
                      </span>
                      <span>{copiedHash === claim.hash ? 'COPIED!' : claim.hash}</span>
                    </button>
                    <span className="px-2 py-0.5 bg-[#59E2BC]/10 text-[#78FFD8] border border-[#59E2BC]/30 font-bold">
                      {claim.status} ({claim.confidenceScore}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
