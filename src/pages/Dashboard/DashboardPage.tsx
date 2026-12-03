import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SystemTelemetryStrip } from '../../components/SystemTelemetryStrip';
import { CrystalCubeVisual } from '../../components/CrystalCubeVisual';

interface RecentValidation {
  id: string;
  code: string;
  name: string;
  tagline: string;
  stage: string;
  score: number;
  status: 'PASS' | 'STRONG' | 'REVISE';
  statusColor: string;
  moat: string;
  ltvCac: string;
  risk: string;
}

const recentValidationsData: RecentValidation[] = [
  {
    id: 'cb-884',
    code: 'ACTIVE // CB-884',
    name: 'CampusBite',
    tagline: 'Hyperlocal Late-Night Campus Food Subscriptions',
    stage: 'SEED-STAGE RUN #04',
    score: 78.0,
    status: 'PASS',
    statusColor: '#36C7A3',
    moat: 'MODERATE-HIGH (7.8/10)',
    ltvCac: '4.8x EXPANSION',
    risk: 'SEASONAL CHURN (14%)',
  },
  {
    id: 'nv-990',
    code: 'ACTIVE // NV-990',
    name: 'NovaScale',
    tagline: 'Autonomous Cloud Optimization Engine',
    stage: 'Series A Validation Track',
    score: 88.4,
    status: 'PASS',
    statusColor: '#36C7A3',
    moat: 'HIGH LOCK (8.6/10)',
    ltvCac: '4.8x EXPANSION',
    risk: 'MINIMAL (12%)',
  },
  {
    id: 'hv-204',
    code: 'SERIES-SEED // HV-204',
    name: 'HyperVector',
    tagline: 'Distributed Real-time Embeddings Indexer',
    stage: 'Seed Round Validation',
    score: 91.2,
    status: 'STRONG',
    statusColor: '#36C7A3',
    moat: 'VERY HIGH (9.2/10)',
    ltvCac: '5.4x EXPANSION',
    risk: 'LOW (8%)',
  },
  {
    id: 'sy-102',
    code: 'PRE-SEED // SY-102',
    name: 'SynapseAI',
    tagline: 'Edge Neuromorphic Inference Platform',
    stage: 'Pre-Seed Architectural Track',
    score: 76.0,
    status: 'REVISE',
    statusColor: '#E3B66B',
    moat: 'PATENT PROTECTED',
    ltvCac: '3.1x EXPANSION',
    risk: 'CAPITAL INTENSIVE (34%)',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedValidation, setSelectedValidation] = useState<RecentValidation>(recentValidationsData[0]);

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
                <div className="flex items-baseline gap-1">
                  <span className="font-space text-[20px] font-bold text-[#E8F3FA] font-mono leading-none">142</span>
                  <span className="font-mono text-[9px] text-[#36C7A3] font-semibold">+12% wk</span>
                </div>
              </div>
              <div className="flex flex-col gap-1 bg-[#050D17] p-2 border border-[#23465E]">
                <div className="flex justify-between items-center font-mono text-[10px]">
                  <span className="text-[#91A9BC] uppercase">Avg Viability Index</span>
                  <span className="text-[#79D7FF] font-bold">74 / 100</span>
                </div>
                <div className="w-full h-1.5 bg-[#07121F] flex gap-0.5">
                  <div className="w-[30%] bg-[#36C7A3]"></div>
                  <div className="w-[44%] bg-[#79D7FF]"></div>
                  <div className="w-[18%] bg-[#E3B66B]"></div>
                  <div className="w-[8%] bg-[#FF5C5C]/70"></div>
                </div>
              </div>
              <div className="p-2 bg-[#050D17] border border-[#23465E] flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#91A9BC] uppercase">Active Pipelines</span>
                <span className="font-mono text-[11px] text-[#36C7A3] font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
                  9 Agents
                </span>
              </div>
            </div>
          </div>

          {/* Panel 2: AI Agent Status */}
          <div className="bg-[#0B1928] border border-[#23465E] flex flex-col">
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">smart_toy</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold">
                  AI Agent Status
                </span>
              </div>
              <span className="font-mono text-[8px] text-[#36C7A3] bg-[#36C7A3]/10 px-1 border border-[#36C7A3]/30">
                4 RUNNING
              </span>
            </div>
            <div className="divide-y divide-[#23465E]/50 font-mono">
              {/* Agent 1 */}
              <div
                onClick={() => navigate('/report')}
                className="p-2 px-3 flex items-center justify-between gap-1 hover:bg-[#122538] transition-colors cursor-pointer group"
                title="View Market Research Report"
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-[#E8F3FA] group-hover:text-[#79D7FF] truncate">Market Research</span>
                  <span className="text-[9px] text-[#91A9BC] truncate">TAM &amp; Competitor Scan</span>
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#36C7A3] text-[#36C7A3] bg-[#36C7A3]/10 text-[8px] uppercase tracking-wider">
                  <span className="w-1 h-1 rounded-full bg-[#36C7A3]"></span> ACTIVE
                </span>
              </div>
              {/* Agent 2 */}
              <div
                onClick={() => navigate('/decision-lab?tab=financial')}
                className="p-2 px-3 flex items-center justify-between gap-1 hover:bg-[#122538] transition-colors cursor-pointer group"
                title="Open Financial Modeling Engine"
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-[#E8F3FA] group-hover:text-[#79D7FF] truncate">Financial Modeling</span>
                  <span className="text-[9px] text-[#91A9BC] truncate">DCF &amp; Unit Economics</span>
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#36C7A3] text-[#36C7A3] bg-[#36C7A3]/10 text-[8px] uppercase tracking-wider">
                  <span className="w-1 h-1 rounded-full bg-[#36C7A3]"></span> ACTIVE
                </span>
              </div>
              {/* Agent 3 */}
              <div
                onClick={() => navigate('/report')}
                className="p-2 px-3 flex items-center justify-between gap-1 hover:bg-[#122538] transition-colors cursor-pointer group"
                title="View Evidence Audit"
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-[#E8F3FA] group-hover:text-[#79D7FF] truncate">Evidence Auditor</span>
                  <span className="text-[9px] text-[#91A9BC] truncate">Citation Verification</span>
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#E3B66B] text-[#E3B66B] bg-[#E3B66B]/10 text-[8px] uppercase tracking-wider">
                  <span className="w-1 h-1 rounded-full bg-[#E3B66B]"></span> SYNCING
                </span>
              </div>
              {/* Agent 4 */}
              <div
                onClick={() => navigate('/decision-lab?tab=debate')}
                className="p-2 px-3 flex items-center justify-between gap-1 hover:bg-[#122538] transition-colors cursor-pointer group"
                title="Open Adversarial Multi-Agent Debate"
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-[#E8F3FA] group-hover:text-[#79D7FF] truncate">Adversarial Persona</span>
                  <span className="text-[9px] text-[#91A9BC] truncate">Bear Stress-Testing</span>
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#23465E] text-[#91A9BC] bg-[#050D17] text-[8px] uppercase tracking-wider">
                  LAUNCH
                </span>
              </div>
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
                className="font-mono text-[9px] text-[#79D7FF] hover:underline uppercase flex items-center gap-1"
                title="Initialize New Validation"
              >
                + NEW RUN
              </button>
            </div>
            <div className="divide-y divide-[#23465E]/50 font-mono p-1">
              {recentValidationsData.map((val) => {
                const isSelected = selectedValidation.id === val.id;
                return (
                  <div
                    key={val.id}
                    onClick={() => setSelectedValidation(val)}
                    className={`p-2 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#122538]/80 border-l-2 border-[#79D7FF]'
                        : 'hover:bg-[#07121F]/60'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] text-[#E8F3FA] font-semibold truncate">{val.name}</span>
                      <span className="text-[9px] text-[#79D7FF] uppercase">{val.code}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[13px] font-bold text-[#79D7FF]">{val.score.toFixed(1)}</span>
                      <span
                        className="block text-[8px]"
                        style={{ color: val.statusColor }}
                      >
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
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] text-[#79D7FF] bg-[#122538] px-1.5 py-0.5 border border-[#23465E] uppercase font-semibold">
                  TARGET_ID: {selectedValidation.code.split('// ')[1] || 'CB-884'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3]"></span>
                <span className="font-mono text-[10px] text-[#91A9BC] uppercase tracking-wider">
                  {selectedValidation.stage}
                </span>
              </div>
              <h1 className="font-space text-[17px] font-bold text-[#E8F3FA] mt-0.5 tracking-tight">
                {selectedValidation.name} // {selectedValidation.tagline}
              </h1>
            </div>
            <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
              <div className="flex flex-col text-right">
                <span className="font-mono text-[9px] text-[#91A9BC] uppercase tracking-wider">Viability Index</span>
                <span className="font-mono text-[18px] font-bold text-[#79D7FF] leading-none">
                  {selectedValidation.score.toFixed(1)}
                  <span className="text-[11px] text-[#91A9BC] font-normal">/100</span>
                </span>
              </div>
              <div className="px-2.5 py-1 border border-[#36C7A3] bg-[#36C7A3]/10 text-[#36C7A3] font-mono text-[10px] tracking-wider uppercase font-semibold">
                STRESS TEST PASS
              </div>
            </div>
          </div>

          {/* Dominant Floating Intelligence Cube Centerpiece Area (Preserves Cool Dark Stage in Light Mode) */}
          <div className="cube-stage relative w-full flex-1 min-h-[460px] bg-gradient-to-b from-[#071321] via-[#050D17] to-[#050D17] border border-[#23465E] overflow-hidden flex items-center justify-center">
            {/* Outer HUD Reticles */}
            <div className="absolute inset-0 bg-[radial-gradient(#23465E_1px,transparent_1px)] [background-size:20px_20px] opacity-25 pointer-events-none"></div>
            <div className="absolute top-2.5 left-3 font-mono text-[9px] text-[#79D7FF]/60 tracking-wider">
              COORD: 37.7749° N, 122.4194° W // CORE-MATRIX
            </div>
            <div className="absolute top-2.5 right-3 font-mono text-[9px] text-[#79D7FF]/60 tracking-wider">
              REFRACTIVE_CORE // SPECTRAL_LOCK: TRUE
            </div>
            <div className="absolute bottom-2.5 left-3 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
              ZONE: ZERO_TRUST_SYNTHESIS
            </div>
            <div className="absolute bottom-2.5 right-3 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
              CYCLE RATE: 120 FPS // STABLE
            </div>

            {/* Ambient Cyan Glow Emitter behind the floating crystal */}
            <div className="absolute w-[440px] h-[440px] bg-[#79D7FF]/15 rounded-full blur-3xl pointer-events-none"></div>

            {/* DOMINANT SEAMLESSLY BLENDED INTELLIGENCE CUBE */}
            <CrystalCubeVisual size="dominant" showOverlays={true} showCoordinates={false} />
          </div>

          {/* Validation Command Center: Metrics & Action Bar Strip */}
          <div className="bg-[#0B1928] border border-[#23465E] p-3 flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Spacious Metrics summary */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2 border-r border-[#23465E] pr-3 font-mono">
                <span className="text-[9px] text-[#91A9BC] uppercase">Moat Rating:</span>
                <span className="text-[12px] text-[#36C7A3] font-bold">{selectedValidation.moat}</span>
              </div>
              <div className="flex items-center gap-2 border-r border-[#23465E] pr-3 font-mono">
                <span className="text-[9px] text-[#91A9BC] uppercase">LTV / CAC:</span>
                <span className="text-[12px] text-[#79D7FF] font-bold">{selectedValidation.ltvCac}</span>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <span className="text-[9px] text-[#91A9BC] uppercase">Displacement Risk:</span>
                <span className="text-[12px] text-[#36C7A3] font-bold">{selectedValidation.risk}</span>
              </div>
            </div>

            {/* Action Command Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigate('/decision-lab?tab=debate')}
                className="px-3.5 py-1.5 bg-[#79D7FF] hover:bg-[#4DA8E8] text-[#050D17] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(121,215,255,0.3)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">swords</span>
                Launch Multi-Agent Debate
              </button>
              <button
                onClick={() => navigate('/pitch-studio')}
                className="px-3 py-1.5 bg-[#050D17] hover:bg-[#122538] border border-[#23465E] hover:border-[#79D7FF] text-[#E8F3FA] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">slideshow</span>
                Generate Deck v2.4
              </button>
              <button
                onClick={() => navigate('/report')}
                className="px-3 py-1.5 bg-[#050D17] hover:bg-[#122538] border border-[#23465E] text-[#91A9BC] hover:text-[#E8F3FA] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">download</span>
                View Full Report
              </button>
            </div>
          </div>
        </section>

        {/* ==================== RIGHT COLUMN (20%) ==================== */}
        <aside className="w-full xl:w-[20%] flex flex-col gap-3 shrink-0">
          {/* Panel 1: Viability Score Breakdown */}
          <div
            onClick={() => navigate('/report')}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col group"
            title="Click to view detailed Viability Score in Intelligence Report"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">analytics</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Viability Score
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#36C7A3] font-bold">
                {selectedValidation.code.split('// ')[1] || 'NV-990'}
              </span>
            </div>
            <div className="p-3 flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between bg-[#050D17] p-2 border border-[#23465E]">
                <div className="flex flex-col">
                  <span className="font-mono text-[9px] text-[#91A9BC] uppercase">Composite Viability</span>
                  <span className="font-space text-[24px] font-bold text-[#79D7FF] leading-tight font-mono">
                    {selectedValidation.score.toFixed(1)}
                    <span className="text-[12px] text-[#91A9BC] font-normal"> / 100</span>
                  </span>
                </div>
                <span className="px-2 py-0.5 border border-[#36C7A3] bg-[#36C7A3]/10 text-[#36C7A3] font-mono text-[9px] uppercase font-semibold">
                  PASS
                </span>
              </div>
              {/* Core Pillar Breakdown */}
              <div className="flex flex-col gap-2 font-mono text-[10px]">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[#E8F3FA]">Market Opportunity</span>
                    <span className="text-[#79D7FF] font-semibold">91 / 100</span>
                  </div>
                  <div className="w-full h-1 bg-[#050D17] overflow-hidden">
                    <div className="h-full bg-[#79D7FF] w-[91%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[#E8F3FA]">Tech Moat</span>
                    <span className="text-[#36C7A3] font-semibold">86 / 100</span>
                  </div>
                  <div className="w-full h-1 bg-[#050D17] overflow-hidden">
                    <div className="h-full bg-[#36C7A3] w-[86%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[#E8F3FA]">Defensibility</span>
                    <span className="text-[#36C7A3] font-semibold">88 / 100</span>
                  </div>
                  <div className="w-full h-1 bg-[#050D17] overflow-hidden">
                    <div className="h-full bg-[#36C7A3] w-[88%]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Panel 2: Financial Projection */}
          <div
            onClick={() => navigate('/decision-lab?tab=financial')}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col group"
            title="Click to launch Interactive Financial Modeling"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">ssid_chart</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Financial Projection
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#79D7FF]">CAPEX ↗</span>
            </div>
            <div className="p-3 flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="p-2 bg-[#050D17] border border-[#23465E]">
                  <div className="text-[9px] text-[#91A9BC] uppercase">Breakeven</div>
                  <div className="text-[13px] text-[#E8F3FA] font-bold">14 Mos</div>
                </div>
                <div className="p-2 bg-[#050D17] border border-[#23465E]">
                  <div className="text-[9px] text-[#91A9BC] uppercase">Peak Need</div>
                  <div className="text-[13px] text-[#79D7FF] font-bold">₹5.0L</div>
                </div>
              </div>
              {/* Cash Trajectory SVG Curve */}
              <div className="bg-[#050D17] p-2 border border-[#23465E] flex flex-col gap-1">
                <div className="flex justify-between text-[8px] font-mono text-[#91A9BC] uppercase">
                  <span>Cash Trajectory</span>
                  <span className="text-[#36C7A3]">Optimal</span>
                </div>
                <svg className="w-full h-12 text-[#79D7FF]" fill="none" viewBox="0 0 200 50">
                  <line stroke="#23465E" strokeDasharray="2 2" strokeWidth="0.75" x1="0" x2="200" y1="12" y2="12"></line>
                  <line stroke="#23465E" strokeDasharray="2 2" strokeWidth="0.75" x1="0" x2="200" y1="32" y2="32"></line>
                  <path d="M 0,16 C 45,22 75,42 110,42 C 145,42 170,14 200,6" fill="none" stroke="#79D7FF" strokeWidth="1.75"></path>
                  <circle cx="110" cy="42" fill="#E3B66B" r="2.5"></circle>
                </svg>
                <div className="flex justify-between text-[8px] font-mono text-[#91A9BC]">
                  <span>M0: ₹5.0L</span>
                  <span className="text-[#E3B66B]">Trough: M14</span>
                  <span>M24: Breakeven</span>
                </div>
              </div>
            </div>
          </div>

          {/* Panel 3: Monte Carlo Simulation */}
          <div
            onClick={() => navigate('/decision-lab?tab=risk')}
            className="bg-[#0B1928] border border-[#23465E] hover:border-[#79D7FF]/50 transition-all cursor-pointer flex flex-col flex-1 group"
            title="Click to launch Monte Carlo Stochastic Engine"
          >
            <div className="h-8 bg-[#07121F] border-b border-[#23465E] px-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[13px] text-[#79D7FF]">hub</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#E8F3FA] font-semibold group-hover:text-[#79D7FF]">
                  Monte Carlo Simulation
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#36C7A3]">PASS ↗</span>
            </div>
            <div className="p-3 flex flex-col gap-2 font-mono flex-1 justify-between">
              <div className="flex items-center justify-between bg-[#050D17] p-2 border border-[#23465E]">
                <span className="text-[9px] text-[#91A9BC] uppercase">Confidence Interval</span>
                <span className="text-[12px] text-[#36C7A3] font-bold">94.2%</span>
              </div>
              {/* Probabilistic Distribution Curve SVG */}
              <div className="bg-[#050D17] p-2 border border-[#23465E] flex flex-col gap-1">
                <div className="flex justify-between text-[8px] text-[#91A9BC] uppercase">
                  <span>Probability Density</span>
                  <span>1,000 Iterations</span>
                </div>
                <svg className="w-full h-14 text-[#79D7FF]" fill="none" viewBox="0 0 200 55">
                  <line stroke="#23465E" strokeDasharray="2 2" strokeWidth="0.75" x1="110" x2="110" y1="0" y2="55"></line>
                  <path d="M 10 50 C 40 50 65 48 85 28 C 95 16 105 8 115 8 C 125 8 135 18 145 32 C 165 48 185 50 195 50" fill="none" stroke="#79D7FF" strokeWidth="1.75"></path>
                  <path d="M 10 50 C 40 50 65 48 85 28 C 95 16 105 8 115 8 C 125 8 135 18 145 32 C 165 48 185 50 195 50 L 195 55 L 10 55 Z" fill="#79D7FF" fillOpacity="0.1"></path>
                </svg>
                <div className="flex justify-between text-[8px] font-mono text-[#91A9BC]">
                  <span>P10: 71.4</span>
                  <span className="text-[#79D7FF]">Median: 88.4</span>
                  <span>P90: 95.8</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-[9px] text-[#91A9BC] pt-1 border-t border-[#23465E]">
                <span>SAMPLE CONVERGENCE</span>
                <span className="text-[#36C7A3] font-semibold">SIGMA &lt; 0.05</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};
