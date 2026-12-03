import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CrystalCubeVisual } from '../../components/CrystalCubeVisual';
import { defaultAgents, defaultTelemetryLogs, initialStartupIdea } from '../../data/demoData';
import { TelemetryLog } from '../../types';
import { apiService } from '../../services/api';

export const WorkspacePage: React.FC = () => {
  const navigate = useNavigate();

  // State A = 'form' (New Startup Validation), State B = 'command_center' (Live AI Agent Command Center)
  const [activeState, setActiveState] = useState<'form' | 'command_center'>('form');

  // Form inputs
  const [startupName, setStartupName] = useState(initialStartupIdea.name);
  const [description, setDescription] = useState(
    'Hyperlocal meal subscription pass with scheduled 10:30 PM and 12:30 AM batch deliveries to university hostel residential dorms, partnered directly with perimeter cloud kitchens and fulfilled via verified resident student captains.'
  );
  const [industry, setIndustry] = useState('FoodTech / Micro-Logistics');
  const [targetMarket, setTargetMarket] = useState('India // Tier 1/2 University Clusters');
  const [targetIcp, setTargetIcp] = useState('Hostel Students & Collegiate Night Owls (18-24 yrs)');
  const [targetRaise, setTargetRaise] = useState('₹50 Lakhs ($60K) - Seed Round');
  const [bizModel, setBizModel] = useState('Usage + Subscription');

  // Live simulation states for State B
  const [progress, setProgress] = useState(58);
  const [isRunning, setIsRunning] = useState(true);
  const [logs, setLogs] = useState<TelemetryLog[]>(defaultTelemetryLogs);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [logFilter, setLogFilter] = useState<'ALL' | 'DATA' | 'AUDIT' | 'MODEL'>('ALL');
  const [selectedPhase, setSelectedPhase] = useState<number>(3);
  const [enabledModules, setEnabledModules] = useState<Record<string, boolean>>({
    'agent-01': true,
    'agent-02': true,
    'agent-03': true,
    'agent-04': true,
    'agent-05': true,
    'agent-06': true,
    'agent-07': true,
  });

  const toggleModule = (id: string) => {
    setEnabledModules((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Simulated live log ticker
  useEffect(() => {
    if (activeState !== 'command_center' || !isRunning) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        const next = prev + 1;
        if (next === 62) {
          setLogs((prevLogs) => [
            ...prevLogs,
            {
              id: `log-${Date.now()}`,
              timestamp: '00:44.200',
              cycle: 'MONTE_CARLO_RUN',
              agent: 'AGENT_03_FINANCIAL',
              level: 'DATA' as const,
              message: 'Stochastic variance stabilized across 5,000 trials. Convergence sigma < 0.05.',
            },
          ]);
        }
        return next;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [activeState, isRunning]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await apiService.createStartupIdea({
        id: `startup-${Date.now()}`,
        name: startupName,
        tagline: industry,
        stage: 'Idea / Pre-Seed',
        subVertical: 'Hyperlocal Campus SaaS',
        industry: industry,
        targetAudience: targetIcp,
        targetGeography: targetMarket,
        problemStatement: description,
        solutionArchitecture: 'Autonomous multi-vendor aggregation pipeline with offline campus mesh delivery.',
        revenueModel: bizModel,
        competitors: 'Swiggy, Zomato, Local Mess Operators',
        monteCarloRuns: 5000,
        consensusFloor: '80%',
        bearStressBias: 'Severe (-35%)',
        createdAt: new Date().toISOString(),
      });
      const session = await apiService.startValidationRun(created);
      if (session && session.id) {
        apiService.setActiveValidationId(session.id);
      }
    } catch {
      // Continue seamlessly to command center
    }
    setActiveState('command_center');
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-start">
      {/* State Switcher & Demo Mode Notice Strip */}
      <div className="w-full bg-[#040F1C] border-b border-[#23465E] py-1.5 px-6">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[10px] text-[#91A9BC] uppercase tracking-wider select-none">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#36C7A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
              CORE_KERNEL: V4.88-PROD
            </span>
            <span className="text-[#23465E]">|</span>
            <span>CLUSTER // US-EAST-ORBIT-09</span>
            <span className="text-[#23465E]">|</span>
            <span className="text-[#79D7FF]">
              SYNTHETIC RUNTIME: <strong>99.98% SYNC</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#E3B66B] bg-[#E3B66B]/10 px-2 py-0.5 border border-[#E3B66B]/30 font-semibold text-[9px]">
              DEMO SIMULATION ACTIVE
            </span>
            <button
              onClick={() => setActiveState(activeState === 'form' ? 'command_center' : 'form')}
              className="bg-[#122538] hover:bg-[#1A364B] text-[#79D7FF] px-2.5 py-0.5 border border-[#23465E] font-semibold text-[10px] transition-colors"
            >
              TOGGLE STATE: {activeState === 'form' ? 'VIEW LIVE COMMAND CENTER' : 'NEW VALIDATION FORM'}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STATE A: NEW STARTUP VALIDATION FORM                                      */}
      {/* ========================================================================= */}
      {activeState === 'form' && (
        <main className="w-full max-w-[1600px] mx-auto px-6 py-6 flex-1 flex flex-col justify-start">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: 65% (Startup Idea Form) */}
            <section className="lg:col-span-8 flex flex-col gap-5">
              {/* Header Strip */}
              <div className="flex flex-col gap-1.5 border-b border-[#23465E] pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-[#79D7FF] tracking-widest uppercase bg-[#122538] px-2 py-0.5 border border-[#23465E] font-medium">
                    VALIDATION WORKSPACE // NEW ANALYSIS
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#122538] font-mono text-[11px] text-[#36C7A3] border border-[#23465E]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
                    PIPELINE IDLE // READY
                  </span>
                </div>
                <h1 className="font-space text-2xl lg:text-[26px] font-bold text-[#E8F3FA] tracking-tight uppercase">
                  Initialize Startup Validation
                </h1>
                <p className="font-geist text-[14px] text-[#91A9BC] max-w-3xl leading-relaxed">
                  Submit your startup thesis for multi-agent adversarial simulation, market stress-testing, and financial forecasting.
                </p>
              </div>

              {/* Main Form Card Container */}
              <form onSubmit={handleSubmit} className="bg-[#0B1928] border border-[#23465E] p-5 lg:p-6 flex flex-col gap-5 shadow-sm">
                {/* Form Field 1: Startup Name */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium" htmlFor="startup-name">
                      Startup Name
                    </label>
                    <span className="font-mono text-[11px] text-[#79D7FF]">FIELD_ID: NAME_01</span>
                  </div>
                  <input
                    className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] px-3.5 py-2.5 rounded transition-colors placeholder:text-[#91A9BC]/50 outline-none"
                    id="startup-name"
                    placeholder="e.g. CampusBite"
                    type="text"
                    value={startupName}
                    onChange={(e) => setStartupName(e.target.value)}
                    required
                  />
                </div>

                {/* Form Field 2: Startup Idea Description */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-semibold flex items-center gap-1.5" htmlFor="startup-description">
                      <span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>
                      Startup Idea Description
                    </label>
                    <span className="font-mono text-[11px] text-[#79D7FF]">
                      {description.length} / 1,200 CHARS
                    </span>
                  </div>
                  <textarea
                    className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] p-3.5 rounded transition-colors leading-relaxed min-h-[135px] resize-y placeholder:text-[#91A9BC]/50 outline-none"
                    id="startup-description"
                    placeholder="Describe the core value proposition, underlying technology or mechanism, customer problem, and defensibility..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                  <span className="font-mono text-[11px] text-[#91A9BC]">
                    Provide deep context on technical architecture, customer pain, and structural defensibility.
                  </span>
                </div>

                {/* 2-Column Row 1: Industry + Target Market */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Industry Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium" htmlFor="industry">
                      Industry Vertical
                    </label>
                    <div className="relative">
                      <select
                        className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] px-3.5 py-2.5 rounded appearance-none cursor-pointer outline-none"
                        id="industry"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                      >
                        <option>FoodTech / Micro-Logistics</option>
                        <option>Enterprise Infrastructure &amp; DevTools</option>
                        <option>FinTech &amp; Algorithmic Payments</option>
                        <option>Healthcare &amp; BioTech Simulation</option>
                        <option>B2B Autonomous AI Agents</option>
                        <option>Cybersecurity &amp; Cryptographic Defense</option>
                      </select>
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#91A9BC] text-[18px]">
                        expand_more
                      </span>
                    </div>
                  </div>

                  {/* Target Market Field */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium" htmlFor="target-market">
                      Target Market &amp; Region
                    </label>
                    <input
                      className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] px-3.5 py-2.5 rounded transition-colors outline-none"
                      id="target-market"
                      placeholder="e.g. India // Tier 1/2 Clusters"
                      type="text"
                      value={targetMarket}
                      onChange={(e) => setTargetMarket(e.target.value)}
                    />
                  </div>
                </div>

                {/* 2-Column Row 2: Target Audience / ICP + Estimated Budget */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium" htmlFor="target-icp">
                      Target Audience / ICP
                    </label>
                    <input
                      className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] px-3.5 py-2.5 rounded transition-colors outline-none"
                      id="target-icp"
                      placeholder="e.g. University hostel students"
                      type="text"
                      value={targetIcp}
                      onChange={(e) => setTargetIcp(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium" htmlFor="target-raise">
                      Estimated Budget / Target Raise
                    </label>
                    <div className="relative">
                      <select
                        className="w-full bg-[#030810] border border-[#23465E] focus:border-[#79D7FF] focus:ring-0 text-[#E8F3FA] font-geist text-[14px] px-3.5 py-2.5 rounded appearance-none cursor-pointer outline-none"
                        id="target-raise"
                        value={targetRaise}
                        onChange={(e) => setTargetRaise(e.target.value)}
                      >
                        <option>₹50 Lakhs ($60K) - Seed Round</option>
                        <option>$500K - $1.0M (Pre-Seed)</option>
                        <option>$1.5M - $3.0M (Seed Round)</option>
                        <option>$4.0M - $8.0M (Series A)</option>
                        <option>Bootstrapped / R&amp;D Grant</option>
                      </select>
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#91A9BC] text-[18px]">
                        expand_more
                      </span>
                    </div>
                  </div>
                </div>

                {/* Business Model Archetype */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-[12px] text-[#91A9BC] uppercase tracking-wider font-medium">
                    Business Model Archetype
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Usage + Subscription', 'Pure B2B License', 'Marketplace Commission', 'Outcome Rev-Share'].map((model) => (
                      <label
                        key={model}
                        onClick={() => setBizModel(model)}
                        className={`flex items-center gap-2 p-2.5 bg-[#030810] border cursor-pointer rounded transition-colors ${
                          bizModel === model
                            ? 'border-[#79D7FF] text-[#79D7FF]'
                            : 'border-[#23465E] text-[#91A9BC] hover:border-[#79D7FF]/50'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full border flex items-center justify-center ${bizModel === model ? 'border-[#79D7FF]' : 'border-[#23465E]'}`}>
                          {bizModel === model && <span className="w-1.5 h-1.5 rounded-full bg-[#79D7FF]"></span>}
                        </span>
                        <span className="font-geist text-[13px] font-medium">{model}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Collapsible Advanced Options Toggle */}
                <details className="group bg-[#07121F] border border-[#23465E] rounded transition-all">
                  <summary className="font-mono text-[12px] text-[#91A9BC] hover:text-[#79D7FF] cursor-pointer p-3 flex items-center justify-between select-none uppercase tracking-wider font-semibold">
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px] text-[#79D7FF] group-open:rotate-90 transition-transform">
                        play_arrow
                      </span>
                      Advanced Options (Simulation Intensity, Consensus Rigor, Custom Vector Radars)
                    </span>
                    <span className="text-[10px] text-[#79D7FF] bg-[#122538] px-2 py-0.5 border border-[#23465E]">
                      CONFIG PARAMS
                    </span>
                  </summary>
                  <div className="p-4 pt-1 border-t border-[#23465E] grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                    <div className="bg-[#030810] border border-[#23465E] p-2.5 flex flex-col gap-1">
                      <span className="text-[#91A9BC] uppercase">Monte Carlo Iterations</span>
                      <span className="text-[#79D7FF] font-semibold text-[13px]">5,000 RUNS</span>
                      <span className="text-[#91A9BC]/70 text-[10px]">Variance confidence p=0.01</span>
                    </div>
                    <div className="bg-[#030810] border border-[#23465E] p-2.5 flex flex-col gap-1">
                      <span className="text-[#91A9BC] uppercase">Consensus Rigor Floor</span>
                      <span className="text-[#36C7A3] font-semibold text-[13px]">98.5% PBFT VERIFIED</span>
                      <span className="text-[#91A9BC]/70 text-[10px]">Anti-hallucination semantic check</span>
                    </div>
                    <div className="bg-[#030810] border border-[#23465E] p-2.5 flex flex-col gap-1">
                      <span className="text-[#91A9BC] uppercase">Bear-Case Stress Bias</span>
                      <span className="text-[#E3B66B] font-semibold text-[13px]">AGGRESSIVE (80%)</span>
                      <span className="text-[#91A9BC]/70 text-[10px]">Unforgiving market defense audit</span>
                    </div>
                  </div>
                </details>

                {/* Primary Action Button */}
                <div className="pt-2">
                  <button
                    className="w-full bg-[#79D7FF] hover:bg-[#9fe3ff] text-[#050D17] font-space font-bold text-[15px] uppercase tracking-wider py-3.5 px-8 rounded flex items-center justify-center gap-2.5 transition-all shadow-[0_0_20px_rgba(121,215,255,0.25)] hover:shadow-[0_0_28px_rgba(121,215,255,0.4)] cursor-pointer"
                    type="submit"
                  >
                    <span className="material-symbols-outlined text-[20px]">bolt</span>
                    <span>Initialize AI Validation</span>
                    <span className="font-mono text-[10px] bg-[#050D17] text-[#79D7FF] px-2 py-0.5 ml-1 border border-[#050D17] font-semibold rounded">
                      [RUN SIMULATION ↵]
                    </span>
                  </button>
                </div>
              </form>
            </section>

            {/* RIGHT COLUMN: 35% (Intelligence Cube & AI Agents) */}
            <aside className="lg:col-span-4 flex flex-col gap-4">
              <div className="bg-[#0B1928] border border-[#23465E] rounded shadow-sm flex flex-col overflow-hidden">
                <div className="bg-[#07121F] px-4 py-2.5 border-b border-[#23465E] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#79D7FF]"></span>
                    <span className="font-mono text-[11px] text-[#E8F3FA] uppercase tracking-wider font-semibold">
                      AUTONOMOUS REASONING CORE
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#36C7A3] bg-[#36C7A3]/10 border border-[#36C7A3]/30 px-1.5 py-0.5">
                    ACTIVE PIPELINE
                  </span>
                </div>

                {/* Intelligence Cube Showcase */}
                <div className="relative w-full py-6 px-4 bg-[#050D17] border-b border-[#23465E] flex flex-col items-center justify-center overflow-hidden">
                  <CrystalCubeVisual size="sm" showOverlays={false} showCoordinates={false} />
                  <div className="flex items-center justify-between w-full mt-3 pt-2 border-t border-[#23465E]/50 font-mono text-[10px]">
                    <span className="text-[#91A9BC] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
                      CORE_STATUS: <strong className="text-[#36C7A3]">STANDBY</strong>
                    </span>
                    <span className="text-[#79D7FF] font-medium tracking-wider">
                      READY FOR SYNTHESIS
                    </span>
                  </div>
                </div>

                {/* Assigned Simulation Modules List */}
                <div className="p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-[#23465E]/60">
                    <span className="font-mono text-[11px] text-[#91A9BC] uppercase tracking-wider font-semibold">
                      SIMULATION MODULES
                    </span>
                    <span className="font-mono text-[10px] text-[#79D7FF]">
                      {Object.values(enabledModules).filter(Boolean).length}/7 ACTIVE
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {defaultAgents.slice(0, 7).map((agent, idx) => {
                      const isEnabled = enabledModules[agent.id] ?? true;
                      return (
                        <div
                          key={agent.id}
                          onClick={() => toggleModule(agent.id)}
                          className={`bg-[#030810] border px-3 py-2 flex items-center justify-between hover:border-[#79D7FF] transition-all cursor-pointer ${
                            isEnabled ? 'border-[#23465E]' : 'border-[#23465E]/40 opacity-50'
                          }`}
                          title="Click to toggle module activation"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${
                              !isEnabled ? 'bg-[#91A9BC]' : idx === 3 ? 'bg-[#E3B66B]' : idx === 6 ? 'bg-[#79D7FF]' : 'bg-[#36C7A3]'
                            }`}></span>
                            <div className="flex flex-col truncate">
                              <span className={`font-geist text-[13px] font-medium truncate ${isEnabled ? 'text-[#E8F3FA]' : 'text-[#91A9BC]'}`}>
                                {agent.number}. {agent.name}
                              </span>
                              <span className="font-mono text-[10px] text-[#91A9BC]">
                                {agent.description}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className={`font-mono text-[10px] border px-1.5 py-0.5 shrink-0 ml-2 transition-colors cursor-pointer ${
                              isEnabled
                                ? 'text-[#36C7A3] bg-[#36C7A3]/10 border-[#36C7A3]/30'
                                : 'text-[#91A9BC] bg-[#122538] border-[#23465E]'
                            }`}
                          >
                            {isEnabled ? '● Enabled' : '○ Standby'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}

      {/* ========================================================================= */}
      {/* STATE B: LIVE AI AGENT COMMAND CENTER                                     */}
      {/* ========================================================================= */}
      {activeState === 'command_center' && (
        <main className="w-full bg-[#040F1C] min-h-[calc(100vh-7rem)] flex flex-col justify-start pb-8">
          {/* Global Header Ribbon */}
          <section className="w-full px-6 pt-4 pb-3 bg-[#040F1C] border-b border-[#23465E]/60">
            <div className="w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#79D7FF] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#79D7FF]"></span>
                  </span>
                  <span className="font-mono text-[10px] text-[#79D7FF] uppercase tracking-wider font-semibold">
                    VALIDATION RUNTIME // REAL-TIME ORCHESTRATION :: CB-IN-044
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#1F2B39] text-[#91A9BC] font-mono text-[10px]">
                    CYCLE #014
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <h1 className="font-space text-2xl uppercase text-[#E8F3FA] font-bold tracking-tight">
                    LIVE MULTI-AGENT ANALYSIS
                  </h1>
                  <span className="font-geist text-[12px] text-[#91A9BC] hidden xl:inline">
                    Autonomous multi-agent synthesis, stochastic modeling, and adversarial validation.
                  </span>
                </div>
              </div>

              {/* Startup Metadata Badge & Global Progress Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="bg-[#0B1928] border border-[#23465E] px-4 py-1.5 rounded flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC] uppercase">TARGET VENTURE</span>
                    <span className="font-mono text-[13px] text-[#79D7FF] font-semibold">{startupName}</span>
                  </div>
                  <div className="h-6 w-px bg-[#23465E]"></div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC] uppercase">GEOGRAPHY / SECTOR</span>
                    <span className="font-mono text-[11px] text-[#E8F3FA]">{targetMarket}</span>
                  </div>
                  <div className="h-6 w-px bg-[#23465E]"></div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC] uppercase">PIPELINE PHASE</span>
                    <span className="font-mono text-[11px] text-[#36C7A3] font-medium">03/06 MODELING</span>
                  </div>
                </div>

                <div className="w-52 bg-[#0B1928] border border-[#23465E] px-4 py-1.5 rounded flex flex-col justify-center">
                  <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                    <span className="text-[#91A9BC]">PROGRESS</span>
                    <span className="font-mono text-[13px] text-[#79D7FF] font-bold">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1F2B39] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#79D7FF] rounded-full shadow-[0_0_8px_rgba(121,215,255,0.75)] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-[#91A9BC] mt-1">
                    <span className="text-[#36C7A3] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
                      {isRunning ? 'RUNNING' : 'PAUSED'}
                    </span>
                    <span>ETA: {progress === 100 ? '00:00s' : '00:48s'}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Strict 3-Column Flight Deck Cockpit */}
          <div className="w-full max-w-[1600px] mx-auto px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* ======================================================== */}
            {/* LEFT COLUMN (cols 1-3 | 25%): AUTONOMOUS AGENT ORCHESTRATOR */}
            {/* ======================================================== */}
            <section className="lg:col-span-3 flex flex-col gap-2">
              <div className="bg-[#0B1928] border border-[#23465E] px-3.5 py-2 rounded-t flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">hub</span>
                  <span className="font-mono text-[11px] text-[#E8F3FA] font-semibold tracking-wider uppercase">
                    AGENT ORCHESTRATOR
                  </span>
                </div>
                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#1F2B39] text-[#79D7FF] font-semibold">
                  9 ACTIVE NODES
                </span>
              </div>

              {/* Agent Queue Scrollable List */}
              <div className="flex flex-col gap-2 max-h-[640px] overflow-y-auto pr-0.5">
                {defaultAgents.map((agent) => {
                  const isFinished = agent.status === 'completed';
                  const isCurrent = agent.status === 'running';

                  return (
                    <div
                      key={agent.id}
                      className={`p-2.5 rounded transition-all border ${
                        isCurrent
                          ? 'bg-[#0B1928] border-[#79D7FF] shadow-[inset_0_0_0_1px_rgba(121,215,255,0.4)]'
                          : isFinished
                          ? 'bg-[#07121F] border-[#23465E] hover:border-[#79D7FF]/50'
                          : 'bg-[#040F1C] border-[#23465E]/50 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-space text-[13px] font-semibold flex items-center gap-1.5 ${isCurrent ? 'text-[#79D7FF]' : 'text-[#E8F3FA]'}`}>
                          {isCurrent && <span className="inline-block w-2 h-2 rounded-full bg-[#79D7FF] animate-pulse"></span>}
                          {agent.number} {agent.name}
                        </span>
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                            isFinished
                              ? 'text-[#36C7A3] bg-[#36C7A3]/10'
                              : isCurrent
                              ? 'text-[#79D7FF] bg-[#79D7FF]/10 animate-pulse font-semibold'
                              : 'text-[#91A9BC] bg-[#1F2B39]'
                          }`}
                        >
                          {agent.statusLabel}
                        </span>
                      </div>
                      <div className="font-geist text-[11px] text-[#91A9BC] mt-1">
                        {agent.description}
                      </div>

                      {isCurrent && (
                        <>
                          <div className="w-full bg-[#1F2B39] h-1 rounded-full overflow-hidden mt-2">
                            <div className="h-full bg-[#79D7FF] w-[74%] transition-all duration-300"></div>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px]">
                            <span className="text-[#91A9BC]">ITER: 3,700 / 5,000</span>
                            <span className="text-[#79D7FF]">LATENCY: 18ms</span>
                          </div>
                        </>
                      )}

                      {isFinished && (
                        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#91A9BC]">
                          <span>CONFIDENCE: {agent.confidenceScore}%</span>
                          <span className="text-[#36C7A3] flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">check_circle</span> SYNCED
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ======================================================== */}
            {/* CENTER COLUMN (cols 4-9 | 50%): INTELLIGENCE CORE VISUAL  */}
            {/* ======================================================== */}
            <section className="lg:col-span-6 flex flex-col gap-3">
              <div className="relative w-full bg-[#07121F] border border-[#23465E] rounded p-4 overflow-hidden min-h-[440px] flex flex-col items-center justify-between">
                {/* Background Telemetry Grid */}
                <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
                  <svg height="100%" width="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern height="32" id="command-grid" patternUnits="userSpaceOnUse" width="32">
                        <path className="text-[#79D7FF]" d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5"></path>
                      </pattern>
                    </defs>
                    <rect fill="url(#command-grid)" height="100%" width="100%"></rect>
                  </svg>
                </div>

                {/* Canvas Header Bar */}
                <div className="w-full flex items-center justify-between font-mono text-[11px] z-10">
                  <div className="flex items-center gap-1.5 text-[#91A9BC]">
                    <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">memory</span>
                    <span className="text-[#E8F3FA] font-semibold">SYNAPSE CLUSTER CORE</span>
                    <span className="text-[#23465E]">/</span>
                    <span className="text-[#79D7FF]">ID: 0x8F94_KRNL</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-3 text-[#91A9BC]">
                    <span className="text-[10px]">COORD: 19.0760° N, 72.8777° E</span>
                    <span className="text-[#36C7A3] text-[10px] bg-[#36C7A3]/10 border border-[#36C7A3]/30 px-1 py-0.5 rounded">
                      LAT: 22ms
                    </span>
                  </div>
                </div>

                {/* Center Visualization Stage with Holographic Crystal Cube */}
                <div className="relative my-2 flex items-center justify-center z-10 w-full max-w-[420px]">
                  {/* Tactical Lateral HUD Left */}
                  <div className="hidden md:flex flex-col gap-3 absolute -left-2 top-8 z-20">
                    <div className="bg-[#030810]/90 border border-[#23465E] backdrop-blur px-2.5 py-1.5 rounded shadow-md flex flex-col font-mono">
                      <span className="text-[9px] text-[#36C7A3]">RESEARCH STAGE</span>
                      <span className="text-[11px] text-[#E8F3FA] font-semibold">Crawl Verified</span>
                      <span className="text-[10px] text-[#91A9BC] mt-0.5">NSSO / Zomato Base</span>
                    </div>
                    <div className="bg-[#030810]/90 border border-[#23465E] backdrop-blur px-2.5 py-1.5 rounded shadow-md flex flex-col font-mono">
                      <span className="text-[9px] text-[#79D7FF]">COMPETITION</span>
                      <span className="text-[11px] text-[#E8F3FA] font-semibold">6 Direct Peers</span>
                      <span className="text-[10px] text-[#91A9BC] mt-0.5">Overlap: 38.2%</span>
                    </div>
                  </div>

                  {/* Crystal Cube Asset */}
                  <CrystalCubeVisual size="lg" showOverlays={false} showCoordinates={false} />

                  {/* Tactical Lateral HUD Right */}
                  <div className="hidden md:flex flex-col gap-3 absolute -right-2 top-8 z-20">
                    <div className="bg-[#030810]/90 border border-[#23465E] backdrop-blur px-2.5 py-1.5 rounded shadow-md flex flex-col font-mono">
                      <span className="text-[9px] text-[#79D7FF]">FINANCIAL INGEST</span>
                      <span className="text-[11px] text-[#79D7FF] font-semibold">Active Simulation</span>
                      <span className="text-[10px] text-[#91A9BC] mt-0.5">Unit Margin: ₹34.20</span>
                    </div>
                    <div className="bg-[#030810]/90 border border-[#23465E] backdrop-blur px-2.5 py-1.5 rounded shadow-md flex flex-col font-mono">
                      <span className="text-[9px] text-[#91A9BC]">CONSENSUS</span>
                      <span className="text-[11px] text-[#E8F3FA] font-semibold">Standby Arbiter</span>
                      <span className="text-[10px] text-[#91A9BC] mt-0.5">PBFT Quorum: 7/9</span>
                    </div>
                  </div>
                </div>

                {/* Real-Time Activity Core Status Banner */}
                <div className="w-full bg-[#030810]/90 border border-[#23465E] backdrop-blur px-3.5 py-2.5 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 z-10">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-[#79D7FF] animate-spin">
                      sync
                    </span>
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] text-[#79D7FF] uppercase font-semibold">
                        CURRENT SYNTHESIS FOCUS
                      </span>
                      <span className="font-geist text-[12px] text-[#E8F3FA]">
                        Synthesizing student meal plan retention vs. cloud kitchen procurement costs across Mumbai collegiate zones.
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2 font-mono">
                    <span className="text-[10px] text-[#91A9BC]">ENGINE TEMP</span>
                    <span className="text-[12px] text-[#79D7FF] font-semibold">38.4°C</span>
                  </div>
                </div>
              </div>

              {/* Execution Phase Stepper Strip */}
              <div className="w-full bg-[#0B1928] border border-[#23465E] p-2 rounded flex items-center justify-between overflow-x-auto gap-2 font-mono text-[11px] select-none">
                {[
                  { num: 1, name: 'INPUT', done: true },
                  { num: 2, name: 'RESEARCH', done: true },
                  { num: 3, name: 'MODELING', current: true },
                  { num: 4, name: 'AUDIT' },
                  { num: 5, name: 'DEBATE' },
                  { num: 6, name: 'SYNTHESIS' },
                ].map((phase, idx) => {
                  const isSelected = selectedPhase === phase.num;
                  return (
                    <React.Fragment key={phase.num}>
                      {idx > 0 && <span className="text-[#23465E]">→</span>}
                      <button
                        type="button"
                        onClick={() => setSelectedPhase(phase.num)}
                        className={`flex items-center gap-1.5 shrink-0 px-2 py-1 rounded transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#122538] border border-[#79D7FF] text-[#79D7FF] font-semibold'
                            : phase.done
                            ? 'text-[#36C7A3] hover:text-[#78FFD8]'
                            : phase.current
                            ? 'text-[#79D7FF] font-semibold'
                            : 'text-[#91A9BC] hover:text-[#E8F3FA]'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          phase.done
                            ? 'bg-[#36C7A3]/20 text-[#36C7A3]'
                            : isSelected || phase.current
                            ? 'bg-[#79D7FF]/20 text-[#79D7FF] animate-pulse'
                            : 'bg-[#1F2B39] text-[#91A9BC]'
                        }`}>
                          {phase.done ? '✓' : phase.num}
                        </span>
                        <span>{phase.num}. {phase.name}</span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </section>

            {/* ======================================================== */}
            {/* RIGHT COLUMN (cols 10-12 | 25%): LIVE FEED & TELEMETRY */}
            {/* ======================================================== */}
            <section className="lg:col-span-3 flex flex-col gap-3">
              {/* Live Research Findings Summary Card */}
              <div className="bg-[#0B1928] border border-[#23465E] rounded p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#23465E]">
                  <span className="font-mono text-[11px] text-[#E8F3FA] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-[#36C7A3]">analytics</span>
                    LIVE RESEARCH FINDINGS
                  </span>
                  <span className="font-mono text-[9px] text-[#36C7A3] bg-[#36C7A3]/10 border border-[#36C7A3]/30 px-1 py-0.5">
                    VALIDATED
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div className="bg-[#030810] border border-[#23465E] p-2 rounded flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC]">COMPETITORS</span>
                    <span className="font-space text-[15px] text-[#79D7FF] font-bold">6 PEERS</span>
                    <span className="font-geist text-[9px] text-[#91A9BC] truncate">Swiggy Daily, TinMen...</span>
                  </div>
                  <div className="bg-[#030810] border border-[#23465E] p-2 rounded flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC]">EVIDENCE CITATIONS</span>
                    <span className="font-space text-[15px] text-[#36C7A3] font-bold">12 PRIMARY</span>
                    <span className="font-geist text-[9px] text-[#91A9BC]">NSSO &amp; FICCI Reports</span>
                  </div>
                  <div className="bg-[#030810] border border-[#23465E] p-2 rounded flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC]">KEY METRIC</span>
                    <span className="font-space text-[15px] text-[#79D7FF] font-bold">₹120/MEAL</span>
                    <span className="font-geist text-[9px] text-[#91A9BC]">Avg. Target Spend</span>
                  </div>
                  <div className="bg-[#030810] border border-[#23465E] p-2 rounded flex flex-col">
                    <span className="font-mono text-[9px] text-[#91A9BC]">STRESS SCENARIOS</span>
                    <span className="font-space text-[15px] text-[#E8F3FA] font-bold">3 READY</span>
                    <span className="font-geist text-[9px] text-[#91A9BC]">Base, Churn, Margin</span>
                  </div>
                </div>
              </div>

              {/* Real-Time Activity Log Terminal */}
              <div className="bg-[#030810] border border-[#23465E] rounded p-3 flex flex-col gap-2 flex-1">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#23465E]">
                  <span className="font-mono text-[11px] text-[#E8F3FA] font-semibold tracking-wider uppercase flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">terminal</span>
                    STREAM LOG FEED
                  </span>
                  <span className="font-mono text-[9px] text-[#91A9BC]">SECURE PIPE</span>
                </div>
                <div className="flex flex-col gap-1.5 font-mono text-[11px] leading-tight max-h-[220px] overflow-y-auto mt-1 text-[#91A9BC]">
                  {logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-2">
                      <span className="text-[#79D7FF] shrink-0 font-semibold">{log.timestamp}</span>
                      <span className="text-[#E8F3FA]">{log.message}</span>
                    </div>
                  ))}
                  <div className="flex items-start gap-2 animate-pulse text-[#79D7FF]">
                    <span className="shrink-0 font-semibold">10:43:02</span>
                    <span>Simulating monsoon logistics delivery slippage...</span>
                  </div>
                </div>
              </div>

              {/* Active Agent Specific Telemetry Matrix */}
              <div className="bg-[#0B1928] border border-[#23465E] p-2.5 rounded flex flex-col gap-1">
                <span className="font-mono text-[9px] text-[#91A9BC] uppercase">ACTIVE WORKLOAD DISPATCH</span>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#E8F3FA] font-semibold">Financial Modeling Agent</span>
                  <span className="text-[#79D7FF]">Cluster Core #4</span>
                </div>
                <p className="font-geist text-[11px] text-[#91A9BC] leading-relaxed">
                  Evaluating cash burn sensitivity under 18% semester churn vs. prepaid semester passes.
                </p>
              </div>
            </section>
          </div>

          {/* Sticky Tactical Execution Control Bar */}
          <section className="w-full px-6 py-2.5 bg-[#0B1928] border-t border-[#23465E] mt-auto">
            <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Status Indicator Pill */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="w-2.5 h-2.5 rounded-full bg-[#79D7FF] animate-ping"></div>
                <span className="font-mono text-[11px] text-[#E8F3FA] uppercase font-semibold">
                  SYSTEM ACTIVE: MULTI-THREAD SIMULATION COMMITTED
                </span>
                <span className="hidden md:inline text-[#23465E]">|</span>
                <span className="hidden md:inline font-mono text-[11px] text-[#91A9BC]">
                  MEM ALLOC: 1.42 GB // INFERENCE TIME: 00:43s
                </span>
              </div>

              {/* Tactical Control Actions */}
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setIsRunning(!isRunning)}
                  className="uppercase px-3 py-1.5 rounded bg-[#122538] hover:bg-[#1A364B] text-[#E8F3FA] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer font-semibold"
                >
                  <span className="material-symbols-outlined text-[15px]">{isRunning ? 'pause' : 'play_arrow'}</span>
                  {isRunning ? 'PAUSE ANALYSIS' : 'RESUME ANALYSIS'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLogsModal(true)}
                  className="uppercase px-3 py-1.5 rounded bg-[#122538] hover:bg-[#1A364B] text-[#E8F3FA] border border-[#23465E] transition-colors flex items-center gap-1.5 cursor-pointer font-semibold"
                >
                  <span className="material-symbols-outlined text-[15px]">terminal</span>
                  VIEW LIVE LOGS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to abort the current validation loop?')) {
                      setActiveState('form');
                    }
                  }}
                  className="uppercase px-3 py-1.5 rounded bg-[#FF5C5C]/15 text-[#FF5C5C] hover:bg-[#FF5C5C]/25 border border-[#FF5C5C]/40 transition-colors flex items-center gap-1.5 cursor-pointer font-semibold"
                >
                  <span className="material-symbols-outlined text-[15px]">close</span>
                  ABORT RUN
                </button>
                {/* Final Report Trigger */}
                <button
                  type="button"
                  onClick={() => navigate('/report')}
                  className="uppercase px-4 py-1.5 rounded bg-[#79D7FF] hover:bg-[#9fe3ff] text-[#050D17] transition-all flex items-center gap-1.5 cursor-pointer font-bold shadow-[0_0_12px_rgba(121,215,255,0.25)]"
                >
                  <span className="material-symbols-outlined text-[15px]">assessment</span>
                  VIEW VALIDATION REPORT [{progress}%]
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Real-time Telemetry Live Logs Terminal Modal */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 bg-[#050D17]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#040F1C] border border-[#23465E] shadow-2xl flex flex-col max-h-[85vh] font-mono">
            {/* Modal Header */}
            <div className="h-11 px-4 bg-[#07121F] border-b border-[#23465E] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#79D7FF]">terminal</span>
                <span className="text-[12px] text-[#E8F3FA] font-bold uppercase tracking-wider">
                  RAW MISSION CONTROL TELEMETRY FEED
                </span>
                <span className="text-[10px] text-[#36C7A3] bg-[#36C7A3]/10 border border-[#36C7A3]/30 px-1.5 py-0.5">
                  STREAMING
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const text = logs.map((l) => `[${l.timestamp}] [${l.level}] ${l.agent}: ${l.message}`).join('\n');
                    navigator.clipboard.writeText(text);
                    alert('Copied raw logs to clipboard!');
                  }}
                  className="px-2.5 py-1 bg-[#122538] hover:bg-[#1A364B] border border-[#23465E] text-[#79D7FF] text-[10px] uppercase font-semibold transition-colors cursor-pointer"
                >
                  COPY LOGS
                </button>
                <button
                  type="button"
                  onClick={() => setShowLogsModal(false)}
                  className="px-2.5 py-1 bg-[#FF5C5C]/20 hover:bg-[#FF5C5C]/30 border border-[#FF5C5C]/40 text-[#FF5C5C] text-[10px] uppercase font-bold transition-colors cursor-pointer"
                >
                  CLOSE [ESC]
                </button>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="px-4 py-2 bg-[#0B1928] border-b border-[#23465E] flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-2">
                <span className="text-[#91A9BC]">FILTER LEVEL:</span>
                {(['ALL', 'DATA', 'AUDIT', 'MODEL'] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setLogFilter(filter)}
                    className={`px-2 py-0.5 border cursor-pointer ${
                      logFilter === filter
                        ? 'bg-[#1F2B39] text-[#79D7FF] border-[#79D7FF] font-bold'
                        : 'bg-[#040F1C] text-[#91A9BC] border-[#23465E]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <span className="text-[#91A9BC]">TOTAL EVENTS: {logs.length}</span>
            </div>

            {/* Log Stream Output */}
            <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2 text-[11px] bg-[#030810] text-[#91A9BC]">
              {logs
                .filter((l) => logFilter === 'ALL' || l.level === logFilter)
                .map((log) => (
                  <div key={log.id} className="flex items-start gap-3 hover:bg-[#07121F] p-1 rounded">
                    <span className="text-[#79D7FF] shrink-0 font-semibold">{log.timestamp}</span>
                    <span className="text-[#36C7A3] text-[10px] px-1 bg-[#36C7A3]/10 border border-[#36C7A3]/30 shrink-0">
                      {log.level}
                    </span>
                    <span className="text-[#E3B66B] shrink-0">{log.agent}:</span>
                    <span className="text-[#E8F3FA]">{log.message}</span>
                  </div>
                ))}
              <div className="flex items-start gap-3 text-[#79D7FF] animate-pulse p-1">
                <span className="shrink-0 font-semibold">LIVE_STREAM</span>
                <span className="text-[10px] px-1 bg-[#79D7FF]/10 border border-[#79D7FF]/30 shrink-0">POLL</span>
                <span>Synthesizing multi-agent PBFT quorum agreement in real-time...</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="h-9 px-4 bg-[#07121F] border-t border-[#23465E] flex items-center justify-between text-[10px] text-[#91A9BC]">
              <span>CLUSTER: US-EAST-ORBIT-09 // LATENCY 18ms</span>
              <button
                type="button"
                onClick={() => setShowLogsModal(false)}
                className="text-[#79D7FF] hover:underline uppercase"
              >
                RETURN TO COCKPIT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
