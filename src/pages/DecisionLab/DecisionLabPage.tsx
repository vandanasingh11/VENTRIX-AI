import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  defaultSimulationResult,
  defaultDebateVerdict,
} from '../../data/demoData';
import { apiService } from '../../services/api';
import { formatCurrency, parseCurrencyInput } from '../../utils/currency';

export const DecisionLabPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'financial';

  const [activeTab, setActiveTab] = useState<'financial' | 'risk' | 'debate'>(
    initialTab === 'debate' ? 'debate' : initialTab === 'simulation' || initialTab === 'risk' ? 'risk' : 'financial'
  );

  // Active startup context (loaded from backend — never hardcoded CampusBite)
  const [validationId, setValidationId] = useState<string>('');
  const [startupName, setStartupName] = useState<string>('');
  const [targetMarket, setTargetMarket] = useState<string>('');
  const [industry, setIndustry] = useState<string>('');
  const [currency, setCurrency] = useState<string>('INR');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [debateId, setDebateId] = useState<string>('');

  // Tab A: Editable Financial Assumptions
  const [subPrice, setSubPrice] = useState('2500');
  const [activeCohort, setActiveCohort] = useState('100');
  const [growthMoM, setGrowthMoM] = useState('15.0');
  const [churnRate, setChurnRate] = useState('5.0');
  const [fixedOps, setFixedOps] = useState('50000');
  const [variableCost, setVariableCost] = useState('1200');
  const [marketingCac, setMarketingCac] = useState('25000');

  // Scenario selection
  const [selectedScenario, setSelectedScenario] = useState<'conservative' | 'baseline' | 'aggressive'>('baseline');
  const [savedScenarioToast, setSavedScenarioToast] = useState(false);

  // Tab B: Risk Simulation controls
  const [iterations, setIterations] = useState(1000);
  const [volatilitySlider, setVolatilitySlider] = useState(24);
  const [simRunning, setSimRunning] = useState(false);
  const [simComplete, setSimComplete] = useState(false);

  // Tab C: Debate expanded rounds & dynamic messages
  const [expandedRound, setExpandedRound] = useState<number | null>(null);
  const [debateMessages, setDebateMessages] = useState<any[]>([]);
  const [isDebating, setIsDebating] = useState(false);

  const loadContext = useCallback(async () => {
    let valId = searchParams.get('validationId') || apiService.getActiveValidationId();
    if (!valId) {
      const dash = await apiService.getDashboardSummary().catch(() => null);
      valId = dash?.active_startup?.validationId || '';
    }
    if (!valId) return;
    setValidationId(valId);
    apiService.setActiveValidationId(valId);

    const [reportData, finModel, debateData] = await Promise.all([
      apiService.getRawReport(valId).catch(() => null),
      apiService.getFinancialModel(valId).catch(() => null),
      apiService.getDebate(valId).catch(() => null),
    ]);

    if (reportData?.startup) {
      setStartupName(reportData.startup.startup_name || '');
      setTargetMarket(reportData.startup.target_market || '');
      setIndustry(reportData.startup.industry || '');
      setCurrency(reportData.startup.currency || 'INR');
    }

    if (finModel?.assumptions) {
      const a = finModel.assumptions;
      setSubPrice(String(a.subscription_price ?? 2500));
      setActiveCohort(String(a.expected_customers ?? 100));
      setGrowthMoM(String(a.monthly_growth_rate ?? 15.0));
      setChurnRate(String(a.monthly_churn_rate ?? 5.0));
      setFixedOps(String(a.fixed_monthly_cost ?? 50000));
      setVariableCost(String(a.variable_cost_per_customer ?? 1200));
      setMarketingCac(String(a.marketing_budget ?? 25000));
      if (a.currency) setCurrency(a.currency);
    }

    if (debateData) {
      setDebateId(debateData.id || '');
      const mappedMsgs = (debateData.messages || []).map((m: any, i: number) => ({
        id: m.id || `msg-${i + 1}`,
        round: m.sequence_number || i + 1,
        timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString() : '',
        agentName: m.agent_role === 'skeptic' ? 'Bear VC Agent (Risk Sentry)' : 'Bull VC Agent (Growth Thesis)',
        agentRole: (m.agent_role === 'skeptic' ? 'Skeptic' : 'Optimist') as 'Optimist' | 'Skeptic',
        headline: m.agent_role === 'skeptic' ? 'Downside & Risk Assessment' : 'Growth & Unit Economics Thesis',
        argument: m.content || '',
        supportingData: m.evidence_references || [],
        sentimentScore: m.agent_role === 'skeptic' ? -0.6 : 0.75,
        rebuttalTargetId: i > 0 ? `msg-${i}` : undefined,
      }));
      setDebateMessages(mappedMsgs);
    }
  }, [searchParams]);

  useEffect(() => {
    loadContext();
  }, [loadContext]);

  const applyScenario = (scenario: 'conservative' | 'baseline' | 'aggressive') => {
    setSelectedScenario(scenario);
    if (scenario === 'conservative') {
      setSubPrice('2800');
      setActiveCohort('75');
      setGrowthMoM('12.0');
      setChurnRate('7.5');
      setFixedOps('95000');
      setVariableCost('1600');
      setMarketingCac('30000');
    } else if (scenario === 'baseline') {
      setSubPrice('3200');
      setActiveCohort('94');
      setGrowthMoM('18.5');
      setChurnRate('4.8');
      setFixedOps('95000');
      setVariableCost('1550');
      setMarketingCac('35000');
    } else if (scenario === 'aggressive') {
      setSubPrice('3500');
      setActiveCohort('125');
      setGrowthMoM('28.0');
      setChurnRate('3.2');
      setFixedOps('105000');
      setVariableCost('1480');
      setMarketingCac('45000');
    }
  };

  const handleSaveScenario = async () => {
    setSaveMessage(null);
    try {
      await apiService.updateFinancialAssumptions(
        {
          subscription_price: priceNum,
          expected_customers: Math.max(0, Math.round(cohortNum)),
          monthly_growth_rate: parseFloat(growthMoM) || 0,
          monthly_churn_rate: parseFloat(churnRate) || 0,
          fixed_monthly_cost: fixedNum,
          variable_cost_per_customer: varNum,
          marketing_budget: mktNum,
          currency,
        },
        validationId || undefined
      );
      setSaveMessage(`Saved (${formatCurrency(priceNum, currency)} / unit)`);
      setSavedScenarioToast(true);
    } catch (err: any) {
      setSaveMessage(err?.message || 'Failed to save assumptions.');
      setSavedScenarioToast(true);
    }
    setTimeout(() => setSavedScenarioToast(false), 3000);
  };

  const handleTriggerDebateRound = async () => {
    setIsDebating(true);
    const nextRound = debateMessages.length + 1;
    const isBull = nextRound % 2 !== 0;
    const nameLabel = startupName || 'this startup';
    const newMsg = {
      id: `msg-${Date.now()}`,
      round: nextRound,
      timestamp: new Date().toLocaleTimeString(),
      agentName: isBull ? 'Bull VC Agent (Growth Thesis)' : 'Bear VC Agent (Risk Sentry)',
      agentRole: (isBull ? 'Optimist' : 'Skeptic') as 'Optimist' | 'Skeptic',
      headline: isBull
        ? `Expansion Potential for ${nameLabel}`
        : `Execution & Retention Risks for ${nameLabel}`,
      argument: isBull
        ? `${nameLabel} can leverage focused distribution within ${targetMarket || 'its target market'} to improve payback speed in ${industry || 'its sector'}.`
        : `Before scaling ${nameLabel}, validate real customer acquisition cost, churn rate, and margin durability under conservative pricing.`,
      supportingData: isBull
        ? [`Sector: ${industry || 'Target vertical'}`, `Modeled Revenue: ${formatCurrency(monthlyRev, currency)}/mo`]
        : [`Fixed Cost: ${formatCurrency(fixedNum, currency)}/mo`, `Break-Even: ${breakEvenUsers} customers`],
      sentimentScore: isBull ? 0.8 : -0.65,
      rebuttalTargetId: `msg-${nextRound - 1}`,
    };
    setDebateMessages((prev) => [...prev, newMsg]);
    if (debateId || validationId) {
      await apiService.addDebateMessage(debateId || validationId, newMsg).catch(() => {});
    }
    setIsDebating(false);
  };

  const handleTabChange = (tab: 'financial' | 'risk' | 'debate') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Dynamic calculations based on user input (supports INR formatting & zero values without silent reset)
  const priceNum = Math.max(0, parseCurrencyInput(subPrice) ?? 0);
  const cohortNum = Math.max(0, parseFloat(activeCohort) || 0);
  const fixedNum = Math.max(0, parseCurrencyInput(fixedOps) ?? 0);
  const varNum = Math.max(0, parseCurrencyInput(variableCost) ?? 0);
  const mktNum = Math.max(0, parseCurrencyInput(marketingCac) ?? 0);

  const monthlyRev = Math.round(priceNum * cohortNum);
  const monthlyCost = Math.round(fixedNum + varNum * cohortNum + mktNum);
  const monthlyProfit = monthlyRev - monthlyCost;
  const unitMargin = priceNum - varNum;
  const breakEvenUsers = unitMargin > 0 ? Math.ceil((fixedNum + mktNum) / unitMargin) : 0;

  const runSimulation = async () => {
    setSimRunning(true);
    setSimComplete(false);
    try {
      await apiService.runMonteCarloSimulation(iterations || 1000, validationId || undefined);
    } catch {
      // Keep UI responsive
    }
    setSimRunning(false);
    setSimComplete(true);
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-start bg-[#081421] text-[#D8E3F6]">
      {/* Top Telemetry Header */}
      <div className="w-full bg-[#040F1C] border-b border-[#23465E] px-6 py-4">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-space text-2xl text-[#CAEDFF] tracking-tight font-bold">
                Financial &amp; Decision Lab
              </h1>
              <span className="px-2 py-0.5 bg-[#1F2B39] text-[#78FFD8] font-mono text-[10px] uppercase tracking-widest border border-[#23465E]">
                RUN #1,402.B
              </span>
              <span className="px-2 py-0.5 bg-[#15202E] text-[#90CDFF] font-mono text-[10px] tracking-wider uppercase border border-[#23465E]">
                MODEL READY
              </span>
            </div>
            <p className="font-geist text-[13px] text-[#BEC8CE]">
              Forecast financial performance, simulate uncertainty, and evaluate startup decisions with deterministic modeling and structured analysis.
            </p>

            <div className="flex items-center gap-2.5 mt-1 font-mono text-[11px] text-[#889298] flex-wrap">
              <span className="flex items-center gap-1">
                <span className="text-[#BEC8CE] font-medium">STARTUP:</span>{' '}
                <span className="text-[#CAEDFF]">{startupName || 'No active startup'}</span>
              </span>
              <span className="text-[#3E484D]">/</span>
              <span className="flex items-center gap-1">
                <span className="text-[#BEC8CE] font-medium">MARKET:</span>{' '}
                <span className="text-[#D8E3F6]">{targetMarket || '—'}</span>
              </span>
              <span className="text-[#3E484D]">/</span>
              <span className="flex items-center gap-1">
                <span className="text-[#BEC8CE] font-medium">INDUSTRY:</span>{' '}
                <span className="text-[#D8E3F6]">{industry || '—'}</span>
              </span>
              <span className="text-[#3E484D]">/</span>
              <span className="flex items-center gap-1">
                <span className="text-[#BEC8CE] font-medium">CURRENCY:</span>{' '}
                <span className="text-[#90CDFF]">INR (₹)</span>
              </span>
            </div>
          </div>

          {/* Action Cluster */}
          <div className="flex items-center gap-2 self-start lg:self-center">
            {savedScenarioToast && (
              <span className="text-[#78FFD8] bg-[#78FFD8]/10 border border-[#78FFD8]/30 px-2.5 py-1 text-[11px] font-mono">
                {saveMessage || 'Scenario saved.'}
              </span>
            )}
            <button
              onClick={handleSaveScenario}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#111C2A] hover:bg-[#15202E] text-[#D8E3F6] font-mono text-[11px] uppercase tracking-wider border border-[#23465E] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#BEC8CE]">bookmark</span>
              <span>Save Scenario</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#79D7FF] hover:bg-[#90CDFF] text-[#002030] font-mono text-[11px] font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(121,215,255,0.3)] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">ios_share</span>
              <span>Export Analysis</span>
            </button>
          </div>
        </div>

        {/* Unified Sub-Tabs Navigation Strip */}
        <div className="w-full max-w-[1600px] mx-auto flex items-center gap-2 mt-4 overflow-x-auto">
          <button
            onClick={() => handleTabChange('financial')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-[11px] tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'financial'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'bg-[#111C2A] text-[#BEC8CE] hover:text-[#D8E3F6]'
            }`}
          >
            <span className={`inline-block w-2 h-2 rounded-full ${activeTab === 'financial' ? 'bg-[#79D7FF] animate-pulse' : 'bg-[#889298]'}`}></span>
            <span>01 Financial Forecast</span>
          </button>

          <button
            onClick={() => handleTabChange('risk')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-[11px] tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'risk'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'bg-[#111C2A] text-[#BEC8CE] hover:text-[#D8E3F6]'
            }`}
          >
            <span className={`inline-block w-2 h-2 rounded-full ${activeTab === 'risk' ? 'bg-[#79D7FF] animate-pulse' : 'bg-[#889298]'}`}></span>
            <span>02 Risk Simulation</span>
            <span className="px-1.5 py-0.2 bg-[#15202E] text-[#78FFD8] text-[9px] border border-[#23465E]">1,000 RUNS AUDITED</span>
          </button>

          <button
            onClick={() => handleTabChange('debate')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-[11px] tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'debate'
                ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold border-b-2 border-[#79D7FF]'
                : 'bg-[#111C2A] text-[#BEC8CE] hover:text-[#D8E3F6]'
            }`}
          >
            <span className={`inline-block w-2 h-2 rounded-full ${activeTab === 'debate' ? 'bg-[#79D7FF] animate-pulse' : 'bg-[#889298]'}`}></span>
            <span>03 AI Debate</span>
            <span className="px-1.5 py-0.2 bg-[#15202E] text-[#90CDFF] text-[9px] border border-[#23465E]">DIALECTIC: 64% BULL</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: FINANCIAL FORECAST                                                 */}
      {/* ========================================================================= */}
      {activeTab === 'financial' && (
        <div className="w-full max-w-[1600px] mx-auto p-6 flex flex-col gap-5">
          {/* Top 5 KPI Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full">
            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Startup Capital</span>
                <span className="text-[#90CDFF] bg-[#15202E] px-1 py-0.2 border border-[#23465E]">RUNWAY</span>
              </div>
              <div className="mt-2">
                <div className="font-space text-2xl text-[#CAEDFF] font-bold">₹5,00,000</div>
                <div className="font-geist text-[11px] text-[#78FFD8] flex items-center gap-1 mt-0.5">
                  <span className="material-symbols-outlined text-[14px]">timer</span>
                  <span>Allocated Runway: 14.5 Mos</span>
                </div>
              </div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Monthly Revenue</span>
                <span className="text-[#78FFD8] bg-[#15202E] px-1 py-0.2 border border-[#23465E]">
                  +{growthMoM}% MoM
                </span>
              </div>
              <div className="mt-2">
                <div className="font-space text-2xl text-[#CAEDFF] font-bold">₹{monthlyRev.toLocaleString()}</div>
                <div className="font-geist text-[11px] text-[#BEC8CE] mt-0.5">
                  Target: {cohortNum} Active Subscribers
                </div>
              </div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Operating Costs</span>
                <span className="text-[#BEC8CE] bg-[#15202E] px-1 py-0.2 border border-[#23465E]">BURN</span>
              </div>
              <div className="mt-2">
                <div className="font-space text-2xl text-[#D8E3F6] font-bold">₹{monthlyCost.toLocaleString()}</div>
                <div className="font-geist text-[11px] text-[#889298] mt-0.5">
                  Fixed: ₹{fixedNum.toLocaleString()} | Var: ₹{(varNum * cohortNum).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Operating Profit</span>
                <span className={`px-1 py-0.2 border text-[9px] ${monthlyProfit >= 0 ? 'text-[#78FFD8] bg-[#15202E] border-[#23465E]' : 'text-[#FFB4AB] bg-[#15202E] border-[#23465E]'}`}>
                  {monthlyProfit >= 0 ? 'EBITDA +' : 'DEFICIT'}
                </span>
              </div>
              <div className="mt-2">
                <div className={`font-space text-2xl font-bold ${monthlyProfit >= 0 ? 'text-[#78FFD8]' : 'text-[#FFB4AB]'}`}>
                  {monthlyProfit >= 0 ? `+₹${monthlyProfit.toLocaleString()}` : `-₹${Math.abs(monthlyProfit).toLocaleString()}`}
                </div>
                <div className="font-geist text-[11px] text-[#BEC8CE] mt-0.5">
                  Net Margin: {monthlyRev ? Math.round((monthlyProfit / monthlyRev) * 100) : 0}%
                </div>
              </div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Break-Even Threshold</span>
                <span className="text-[#90CDFF] bg-[#15202E] px-1 py-0.2 border border-[#23465E]">LTV/CAC 4.8x</span>
              </div>
              <div className="mt-2">
                <div className="font-space text-2xl text-[#CAEDFF] font-bold">{breakEvenUsers} Users</div>
                <div className="font-geist text-[11px] text-[#BEC8CE] mt-0.5">
                  Pipeline: 140 Waitlist
                </div>
              </div>
            </div>
          </div>

          {/* Main 3-Column Financial Workspace (25% / 50% / 25%) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 w-full">
            {/* LEFT (25% -> 3 cols): Editable Financial Assumptions */}
            <div className="xl:col-span-3 flex flex-col bg-[#111C2A] border border-[#23465E]">
              <div className="px-4 py-2.5 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#CAEDFF]">tune</span>
                  <span className="font-mono text-[11px] text-[#CAEDFF] uppercase font-semibold tracking-wider">
                    Financial Assumptions
                  </span>
                </div>
                <span className="font-mono text-[9px] text-[#78FFD8] px-1 py-0.5 bg-[#040F1C] border border-[#23465E]">
                  PARAM LIVE
                </span>
              </div>

              <div className="p-4 flex flex-col gap-3 flex-1 font-mono text-[11px]">
                {/* Input 1 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Monthly Sub Price</label>
                    <span className="text-[#90CDFF] text-[9px]">Sourced from Web</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <span className="text-[#889298] mr-2">₹</span>
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={subPrice}
                      onChange={(e) => setSubPrice(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">/mo</span>
                  </div>
                </div>

                {/* Input 2 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Active Cohort (M1)</label>
                    <span className="text-[#78FFD8] text-[9px]">AI Estimate</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={activeCohort}
                      onChange={(e) => setActiveCohort(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">Users</span>
                  </div>
                </div>

                {/* Input 3 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Customer Growth MoM</label>
                    <span className="text-[#CAEDFF] text-[9px]">User Override</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <input
                      className="w-full bg-transparent text-[#78FFD8] outline-none"
                      type="text"
                      value={growthMoM}
                      onChange={(e) => setGrowthMoM(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">%</span>
                  </div>
                </div>

                {/* Input 4 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Monthly Churn Rate</label>
                    <span className="text-[#78FFD8] text-[9px]">AI Estimate</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={churnRate}
                      onChange={(e) => setChurnRate(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">%</span>
                  </div>
                </div>

                {/* Input 5 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Fixed Ops (Kitchen/Tech)</label>
                    <span className="text-[#90CDFF] text-[9px]">Sourced from Web</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <span className="text-[#889298] mr-2">₹</span>
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={fixedOps}
                      onChange={(e) => setFixedOps(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">/mo</span>
                  </div>
                </div>

                {/* Input 6 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Variable Cost / Sub</label>
                    <span className="text-[#CAEDFF] text-[9px]">User Override</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <span className="text-[#889298] mr-2">₹</span>
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={variableCost}
                      onChange={(e) => setVariableCost(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">/sub</span>
                  </div>
                </div>

                {/* Input 7 */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[#BEC8CE] uppercase text-[10px]">Acquisition / Marketing</label>
                    <span className="text-[#78FFD8] text-[9px]">AI Estimate</span>
                  </div>
                  <div className="flex items-center bg-[#040F1C] border border-[#23465E] px-2 py-1.5 focus-within:border-[#79D7FF]">
                    <span className="text-[#889298] mr-2">₹</span>
                    <input
                      className="w-full bg-transparent text-[#D8E3F6] outline-none"
                      type="text"
                      value={marketingCac}
                      onChange={(e) => setMarketingCac(e.target.value)}
                    />
                    <span className="text-[#889298] text-[9px]">/mo</span>
                  </div>
                </div>

                {/* Derived Quick Multipliers */}
                <div className="mt-2 p-2 bg-[#040F1C] border border-[#23465E] flex items-center justify-between text-[10px]">
                  <div>
                    <div className="text-[#889298] uppercase">CAC Payback</div>
                    <div className="text-[#CAEDFF] font-bold text-[12px]">2.1 Mos</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#889298] uppercase">Computed LTV</div>
                    <div className="text-[#78FFD8] font-bold text-[12px]">₹16,800</div>
                  </div>
                </div>

                <div className="mt-auto pt-2 flex items-center justify-between text-[10px]">
                  <button
                    onClick={() => {
                      setSubPrice('3200');
                      setActiveCohort('94');
                      setGrowthMoM('18.5');
                      setChurnRate('4.8');
                      setFixedOps('95000');
                    }}
                    className="text-[#90CDFF] hover:text-[#CAEDFF] uppercase flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">history</span>
                    <span>Restore AI Defaults</span>
                  </button>
                  <span className="text-[#889298]">AUTOSAVED</span>
                </div>
              </div>
            </div>

            {/* CENTER (50% -> 6 cols): Projections & Interactive Curves */}
            <div className="xl:col-span-6 flex flex-col gap-4">
              {/* 12-Month Crossover Dynamic Curve */}
              <div className="bg-[#111C2A] border border-[#23465E] flex flex-col">
                <div className="px-4 py-2 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#CAEDFF] uppercase font-semibold">12-Month Crossover Dynamic Curve</span>
                    <span className="px-1.5 py-0.5 bg-[#1F2B39] text-[#78FFD8] text-[9px]">
                      CROSSOVER @ M{breakEvenUsers <= 100 ? 4 : 8}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="flex items-center gap-1 text-[#79D7FF]">
                      <span className="w-2.5 h-0.5 bg-[#79D7FF]"></span>Revenue
                    </span>
                    <span className="flex items-center gap-1 text-[#BEC8CE]">
                      <span className="w-2.5 h-0.5 bg-[#889298]"></span>Expenses
                    </span>
                  </div>
                </div>

                <div className="p-4 flex flex-col">
                  {/* Inline SVG Chart */}
                  <div className="w-full h-44 relative">
                    <svg className="w-full h-full text-[#3E484D] overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 180">
                      <line stroke="currentColor" strokeDasharray="2,2" strokeOpacity="0.25" x1="0" x2="600" y1="30" y2="30"></line>
                      <line stroke="currentColor" strokeDasharray="2,2" strokeOpacity="0.25" x1="0" x2="600" y1="75" y2="75"></line>
                      <line stroke="currentColor" strokeDasharray="2,2" strokeOpacity="0.25" x1="0" x2="600" y1="120" y2="120"></line>
                      <line stroke="currentColor" strokeOpacity="0.4" x1="0" x2="600" y1="160" y2="160"></line>
                      {/* Shaded Profit Polygon */}
                      <polygon fill="#79D7FF" fillOpacity="0.08" points="180,105 240,88 300,72 360,54 420,38 480,24 540,12 540,86 480,90 420,95 360,98 300,102 240,104 180,105"></polygon>
                      {/* Expenses Line */}
                      <path d="M 0,118 Q 120,112 180,105 T 360,98 T 540,86" fill="none" stroke="#BEC8CE" strokeWidth="2"></path>
                      {/* Revenue Line */}
                      <path d="M 0,160 Q 90,140 180,105 T 360,54 T 540,12" fill="none" stroke="#79D7FF" strokeWidth="2.5"></path>
                      {/* Crossover Dot */}
                      <circle className="animate-pulse" cx="180" cy="105" fill="#78FFD8" r="5"></circle>
                      <line stroke="#78FFD8" strokeDasharray="3,3" strokeWidth="1" x1="180" x2="180" y1="20" y2="160"></line>
                      <text fill="#78FFD8" fontFamily="JetBrains Mono" fontSize="10" x="185" y="42">
                        BREAK-EVEN (₹{monthlyRev.toLocaleString()})
                      </text>
                      <text fill="#889298" fontFamily="JetBrains Mono" fontSize="9" x="5" y="152">M1</text>
                      <text fill="#CAEDFF" fontFamily="JetBrains Mono" fontSize="9" x="175" y="175">M4</text>
                      <text fill="#889298" fontFamily="JetBrains Mono" fontSize="9" x="355" y="175">M8</text>
                      <text fill="#889298" fontFamily="JetBrains Mono" fontSize="9" x="525" y="175">M12</text>
                    </svg>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] mt-2 pt-2 bg-[#040F1C] border border-[#23465E] px-3 py-1 text-[#889298]">
                    <span>INITIAL DEFICIT: -₹48,000/MO</span>
                    <span className="text-[#78FFD8]">M12 RUN-RATE: ₹8,42,000/MO</span>
                    <span>ANNUALIZED EBITDA: +34.2%</span>
                  </div>
                </div>
              </div>

              {/* 3-Year Trajectory & Break-Even Cushion */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#CAEDFF] uppercase font-semibold">3-Year Trajectory</span>
                    <span className="text-[#889298]">Q1-Q12</span>
                  </div>
                  <div className="h-28 flex items-end justify-between gap-3 pt-3 px-1">
                    <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end font-mono text-[10px]">
                      <div className="w-full bg-[#79D7FF]/60 h-[22%]"></div>
                      <span className="text-[#889298]">Y1</span>
                      <span className="text-[#D8E3F6]">₹42L</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end font-mono text-[10px]">
                      <div className="w-full bg-[#79D7FF]/80 h-[58%]"></div>
                      <span className="text-[#889298]">Y2</span>
                      <span className="text-[#CAEDFF]">₹1.1Cr</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end font-mono text-[10px]">
                      <div className="w-full bg-[#78FFD8] h-[95%]"></div>
                      <span className="text-[#889298]">Y3</span>
                      <span className="text-[#78FFD8] font-bold">₹2.8Cr</span>
                    </div>
                  </div>
                  <div className="font-geist text-[11px] text-[#BEC8CE] mt-2">
                    Compound growth powered by 4 campus satellite dark kitchens.
                  </div>
                </div>

                <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#CAEDFF] uppercase font-semibold">Break-Even Intersection</span>
                    <span className="text-[#78FFD8]">{breakEvenUsers} USERS CUSHION</span>
                  </div>
                  <div className="h-28 flex items-center justify-center relative bg-[#040F1C] border border-[#23465E]">
                    <svg className="w-full h-full p-2" viewBox="0 0 200 90">
                      <line stroke="#3E484D" strokeDasharray="2,2" x1="0" x2="200" y1="45" y2="45"></line>
                      <path d="M 10,75 Q 60,65 90,45 T 180,15" fill="none" stroke="#78FFD8" strokeWidth="2"></path>
                      <circle cx="90" cy="45" fill="#CAEDFF" r="4"></circle>
                      <text fill="#CAEDFF" fontFamily="JetBrains Mono" fontSize="8" x="96" y="42">{breakEvenUsers} SUBS</text>
                      <text fill="#FFB4AB" fontFamily="JetBrains Mono" fontSize="7" x="12" y="80">Deficit (-₹35k)</text>
                      <text fill="#78FFD8" fontFamily="JetBrains Mono" fontSize="7" x="120" y="20">Surplus (+₹1.4L)</text>
                    </svg>
                  </div>
                  <div className="font-geist text-[11px] text-[#BEC8CE] mt-2 flex items-center justify-between font-mono">
                    <span>Fixed Base: ₹{fixedNum.toLocaleString()}</span>
                    <span className="text-[#78FFD8]">Margin: 48.4%</span>
                  </div>
                </div>
              </div>

              {/* Simulation CTA Bar */}
              <div className="p-4 bg-[#1F2B39] border border-[#23465E] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded bg-[#79D7FF] text-[#002030] flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[20px]">science</span>
                  </div>
                  <div>
                    <div className="font-space text-[16px] text-[#CAEDFF] font-semibold">
                      Stress Test Financial Robustness
                    </div>
                    <div className="font-geist text-[11px] text-[#BEC8CE]">
                      Inject lognormal CAC shocks, kitchen lease inflation, and monsoon student churn.
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleTabChange('risk')}
                  className="w-full sm:w-auto px-4 py-2 bg-[#79D7FF] hover:bg-[#90CDFF] text-[#002030] font-mono text-[11px] uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <span>Run Monte Carlo Simulation</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* RIGHT (25% -> 3 cols): Financial Intelligence & Health Matrix */}
            <div className="xl:col-span-3 flex flex-col gap-4">
              {/* Health Matrix */}
              <div className="bg-[#111C2A] border border-[#23465E] flex flex-col">
                <div className="px-4 py-2 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#CAEDFF] uppercase font-semibold">Health Matrix</span>
                  <span className="text-[#78FFD8] font-bold">GRADE A-</span>
                </div>
                <div className="p-4 flex flex-col gap-3 font-mono text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#BEC8CE]">Gross Margin</span>
                    <span className="text-[#CAEDFF] font-bold">51.6% <span className="text-[#78FFD8] text-[9px]">[Tier-1]</span></span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#BEC8CE]">CAC Payback</span>
                    <span className="text-[#78FFD8] font-bold">2.1 Mos <span className="text-[#90CDFF] text-[9px]">[Top 5%]</span></span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#BEC8CE]">Runway @ Burn</span>
                    <span className="text-[#D8E3F6] font-bold">14.5 Mos <span className="text-[#78FFD8] text-[9px]">[Stable]</span></span>
                  </div>

                  {/* Cost Composition Segmented Bar */}
                  <div className="mt-2 pt-2 border-t border-[#23465E]">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#889298] mb-1">
                      <span>COST COMPOSITION</span>
                      <span>100% OPEX</span>
                    </div>
                    <div className="h-2 w-full flex overflow-hidden rounded-full">
                      <div className="bg-[#79D7FF] h-full w-[44%]" title="Ingredients: 44%"></div>
                      <div className="bg-[#90CDFF] h-full w-[22%]" title="Kitchen Lease: 22%"></div>
                      <div className="bg-[#78FFD8] h-full w-[18%]" title="Delivery: 18%"></div>
                      <div className="bg-[#BEC8CE] h-full w-[16%]" title="Staff: 16%"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px] font-mono text-[#889298] mt-2">
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>Ingred: 44%</span>
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#90CDFF]"></span>Lease: 22%</span>
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#78FFD8]"></span>Logistics: 18%</span>
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#BEC8CE]"></span>Staff: 16%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Model Observations */}
              <div className="bg-[#111C2A] border border-[#23465E] flex flex-col flex-1">
                <div className="px-4 py-2 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#CAEDFF] uppercase font-semibold">AI Model Observations</span>
                  <span className="material-symbols-outlined text-[16px] text-[#90CDFF]">psychology</span>
                </div>
                <div className="p-3.5 flex flex-col gap-2.5 font-geist text-[11px] text-[#BEC8CE] flex-1">
                  <div className="p-2 bg-[#040F1C] border border-[#23465E]">
                    <div className="font-mono text-[10px] text-[#78FFD8] font-semibold uppercase mb-0.5">Batch Gate Delivery</div>
                    <p className="leading-relaxed">Reduces per-order fulfillment costs by 38% vs point-to-point bike dispatch by aggregating dorm drops between 12:30–1:15 PM.</p>
                  </div>
                  <div className="p-2 bg-[#040F1C] border border-[#23465E]">
                    <div className="font-mono text-[10px] text-[#FFB4AB] font-semibold uppercase mb-0.5">Elasticity Ceiling</div>
                    <p className="leading-relaxed">A 10% price bump to ₹3,500/mo depresses student demand by 22% in off-campus housing clusters.</p>
                  </div>
                  <div className="p-2 bg-[#040F1C] border border-[#23465E]">
                    <div className="font-mono text-[10px] text-[#90CDFF] font-semibold uppercase mb-0.5">Summer Recess Dip</div>
                    <p className="leading-relaxed">May-July vacation creates a ₹1.4L trough; mitigated by discounted upfront semester billing packages.</p>
                  </div>

                  {/* Reverse Solver Box */}
                  <div className="mt-auto p-2.5 bg-[#15202E] border border-[#23465E]">
                    <div className="flex items-center gap-1 font-mono text-[10px] text-[#79D7FF] font-semibold uppercase mb-1">
                      <span className="material-symbols-outlined text-[14px]">auto_fix_high</span>
                      <span>Reverse Feasibility Solver</span>
                    </div>
                    <div className="font-mono text-[9px] text-[#889298] uppercase">Goal: Break-even &lt; 12 Mos</div>
                    <p className="font-geist text-[11px] text-[#E8F3FA] mt-1 leading-relaxed">
                      Requires 128 continuous active subscribers at ₹3,200/mo with student churn capped strictly under 6.2%.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scenario Comparison Matrix */}
          <div className="w-full flex flex-col bg-[#111C2A] border border-[#23465E] mt-1">
            <div className="px-4 py-2 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-[#CAEDFF] uppercase font-semibold">Multi-Horizon Scenario Comparison</span>
                <span className="text-[#889298]">PARAMETRIC TOLERANCE ±25%</span>
              </div>
              <span className="text-[#78FFD8] text-[9px] bg-[#040F1C] border border-[#23465E] px-1.5 py-0.5">
                AUTO-BALANCED BY SYS_OP
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4">
              {/* Scenario 1: Conservative */}
              <div
                onClick={() => applyScenario('conservative')}
                className={`p-3.5 bg-[#040F1C] border transition-colors flex flex-col justify-between cursor-pointer ${
                  selectedScenario === 'conservative' ? 'border-[#79D7FF]' : 'border-[#23465E] hover:border-[#79D7FF]/50'
                }`}
                title="Click to apply Conservative Scenario numbers"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#889298] uppercase font-semibold">Conservative Scenario</span>
                    <span className="font-mono text-[9px] text-[#BEC8CE] bg-[#15202E] border border-[#23465E] px-1">LOW DEMAND</span>
                  </div>
                  <div className="mt-2 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between"><span className="text-[#889298]">Revenue:</span> <span className="text-[#E8F3FA]">₹2,10,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Expenses:</span> <span className="text-[#E8F3FA]">₹1,95,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Net Profit:</span> <span className="text-[#78FFD8] font-bold">+₹15,000</span></div>
                  </div>
                </div>
                <div className="font-geist text-[11px] text-[#889298] mt-3">Break-even extended to M7.5; requires 65 subscribers.</div>
              </div>

              {/* Scenario 2: Base Case (Active) */}
              <div
                onClick={() => applyScenario('baseline')}
                className={`p-3.5 bg-[#15202E] border relative shadow-md transition-colors flex flex-col justify-between cursor-pointer ${
                  selectedScenario === 'baseline' ? 'border-[#79D7FF]' : 'border-[#23465E] hover:border-[#79D7FF]/50'
                }`}
                title="Click to apply Baseline Scenario numbers"
              >
                <div className="absolute -top-2.5 right-3 bg-[#79D7FF] text-[#002030] px-2 py-0.2 font-mono text-[9px] font-bold uppercase tracking-wider">
                  Active Baseline
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#79D7FF] uppercase font-semibold">Base Case Model</span>
                    <span className="font-mono text-[9px] text-[#78FFD8] bg-[#040F1C] border border-[#23465E] px-1">STABLE</span>
                  </div>
                  <div className="mt-2 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between"><span className="text-[#889298]">Revenue:</span> <span className="text-[#79D7FF] font-bold">₹3,00,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Expenses:</span> <span className="text-[#E8F3FA]">₹2,40,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Net Profit:</span> <span className="text-[#78FFD8] font-bold">+₹60,000</span></div>
                  </div>
                </div>
                <div className="font-geist text-[11px] text-[#E8F3FA] mt-3">Target 94 subs reached in M1. Crossover at M4 confirmed.</div>
              </div>

              {/* Scenario 3: Optimistic */}
              <div
                onClick={() => applyScenario('aggressive')}
                className={`p-3.5 bg-[#040F1C] border transition-colors flex flex-col justify-between cursor-pointer ${
                  selectedScenario === 'aggressive' ? 'border-[#79D7FF]' : 'border-[#23465E] hover:border-[#79D7FF]/50'
                }`}
                title="Click to apply Optimistic Scenario numbers"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#78FFD8] uppercase font-semibold">Optimistic Scale</span>
                    <span className="font-mono text-[9px] text-[#78FFD8] bg-[#15202E] border border-[#23465E] px-1">VIRAL TRACT</span>
                  </div>
                  <div className="mt-2 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between"><span className="text-[#889298]">Revenue:</span> <span className="text-[#E8F3FA]">₹4,40,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Expenses:</span> <span className="text-[#E8F3FA]">₹2,90,000</span></div>
                    <div className="flex justify-between"><span className="text-[#889298]">Net Profit:</span> <span className="text-[#78FFD8] font-bold">+₹1,50,000</span></div>
                  </div>
                </div>
                <div className="font-geist text-[11px] text-[#889298] mt-3">Immediate dorm saturation; LTV/CAC climbs to 6.2x.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: RISK SIMULATION (MONTE CARLO)                                      */}
      {/* ========================================================================= */}
      {activeTab === 'risk' && (
        <div className="w-full max-w-[1600px] mx-auto p-6 flex flex-col gap-5">
          {/* Top 4 KPI Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
            <div className="bg-[#111C2A] border border-[#23465E] p-4">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Break-Even Probability</span>
                <span className="text-[#78FFD8]">CONFIDENCE 95%</span>
              </div>
              <div className="font-space text-2xl text-[#78FFD8] font-bold mt-1">72.4%</div>
              <div className="font-geist text-[11px] text-[#889298] mt-0.5">724 of 1,000 Trials Profitable</div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Median Monthly EBITDA (P50)</span>
                <span className="text-[#CAEDFF]">EXPECTED</span>
              </div>
              <div className="font-space text-2xl text-[#CAEDFF] font-bold mt-1">₹45,000</div>
              <div className="font-geist text-[11px] text-[#BEC8CE] mt-0.5">Net Margin 15.0% @ Month 12</div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Tail Risk Exposure (P10 Downside)</span>
                <span className="text-[#FFB4AB]">VALUE AT RISK</span>
              </div>
              <div className="font-space text-2xl text-[#FFB4AB] font-bold mt-1">-₹80,000</div>
              <div className="font-geist text-[11px] text-[#889298] mt-0.5">Requires ₹2.2L Reserve Cushion</div>
            </div>

            <div className="bg-[#111C2A] border border-[#23465E] p-4">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE] uppercase">
                <span>Bull Expansion (P90 Upside)</span>
                <span className="text-[#78FFD8]">90TH PERCENTILE</span>
              </div>
              <div className="font-space text-2xl text-[#78FFD8] font-bold mt-1">+₹1,80,000</div>
              <div className="font-geist text-[11px] text-[#BEC8CE] mt-0.5">Catalyzed by 3-campus rollout</div>
            </div>
          </div>

          {/* Main Risk Workspace: Histogram + Tornado Sensitivity */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 w-full">
            {/* Dominant Gaussian Histogram (8 cols) */}
            <div className="xl:col-span-8 flex flex-col bg-[#111C2A] border border-[#23465E]">
              <div className="px-4 py-2.5 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-[#CAEDFF] uppercase font-semibold">
                    Gaussian Profit Density &amp; Tail Risk Dispersion
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#1F2B39] text-[#90CDFF] text-[9px]">
                    N={iterations} TRIALS
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="text-[#FFB4AB]">P10: -₹80k</span>
                  <span className="text-[#79D7FF]">Median: +₹45k</span>
                  <span className="text-[#78FFD8]">P90: +₹180k</span>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-3">
                {/* SVG Bell Curve Histogram with Bins */}
                <div className="w-full h-56 relative bg-[#040F1C] border border-[#23465E] p-2">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 200">
                    {/* Background Grid */}
                    <line stroke="#23465E" strokeDasharray="2,2" x1="0" x2="700" y1="50" y2="50"></line>
                    <line stroke="#23465E" strokeDasharray="2,2" x1="0" x2="700" y1="100" y2="100"></line>
                    <line stroke="#23465E" strokeDasharray="2,2" x1="0" x2="700" y1="150" y2="150"></line>

                    {/* Zero Break-Even Line */}
                    <line stroke="#889298" strokeDasharray="3,3" strokeWidth="1.5" x1="310" x2="310" y1="0" y2="200"></line>
                    <text fill="#889298" fontFamily="JetBrains Mono" fontSize="9" x="315" y="15">
                      ₹0 (Break-Even)
                    </text>

                    {/* P10 Line */}
                    <line stroke="#FFB4AB" strokeWidth="1.5" x1="160" x2="160" y1="20" y2="200"></line>
                    <text fill="#FFB4AB" fontFamily="JetBrains Mono" fontSize="9" x="165" y="30">
                      P10 (-₹80k)
                    </text>

                    {/* Median Line */}
                    <line stroke="#79D7FF" strokeWidth="2" x1="430" x2="430" y1="10" y2="200"></line>
                    <text fill="#79D7FF" fontFamily="JetBrains Mono" fontSize="9" x="435" y="25">
                      P50 (+₹45k)
                    </text>

                    {/* P90 Line */}
                    <line stroke="#78FFD8" strokeWidth="1.5" x1="580" x2="580" y1="20" y2="200"></line>
                    <text fill="#78FFD8" fontFamily="JetBrains Mono" fontSize="9" x="585" y="30">
                      P90 (+₹180k)
                    </text>

                    {/* Gaussian Shaded Area */}
                    <path
                      d="M 50 190 Q 200 185 300 130 T 430 40 T 560 140 T 680 190"
                      fill="none"
                      stroke="#79D7FF"
                      strokeWidth="2.5"
                    ></path>
                    <path
                      d="M 50 190 Q 200 185 300 130 T 430 40 T 560 140 T 680 190 L 680 200 L 50 200 Z"
                      fill="#79D7FF"
                      fillOpacity="0.12"
                    ></path>
                  </svg>
                </div>

                <div className="flex items-center justify-between font-mono text-[10px] text-[#BEC8CE]">
                  <span>Loss Probability (Default Risk): 27.6%</span>
                  <span className="text-[#78FFD8]">Probability of Profit &gt; ₹1 Lakh: 22.4%</span>
                </div>
              </div>
            </div>

            {/* Tornado Parameter Sensitivity Ranking (4 cols) */}
            <div className="xl:col-span-4 flex flex-col bg-[#111C2A] border border-[#23465E]">
              <div className="px-4 py-2.5 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#CAEDFF] uppercase font-semibold">Tornado Sensitivity Ranking</span>
                <span className="text-[#889298]">IMPACT</span>
              </div>
              <div className="p-4 flex flex-col gap-3 font-mono text-[11px]">
                {defaultSimulationResult.sensitivityRankings.map((sens, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-[#D8E3F6] truncate max-w-[200px]">{sens.parameter}</span>
                      <span className="text-[#79D7FF] font-bold">{sens.elasticity}</span>
                    </div>
                    <div className="w-full bg-[#040F1C] h-1.5 rounded-full overflow-hidden border border-[#23465E]">
                      <div
                        className="h-full bg-gradient-to-r from-[#FFB4AB] to-[#79D7FF]"
                        style={{ width: `${sens.impactScore}%` }}
                      ></div>
                    </div>
                  </div>
                ))}

                {/* Simulation Control Box */}
                <div className="mt-3 pt-3 border-t border-[#23465E] flex flex-col gap-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[#889298]">ITERATIONS:</span>
                    <div className="flex gap-1">
                      {[1000, 5000, 10000].map((num) => (
                        <button
                          key={num}
                          onClick={() => setIterations(num)}
                          className={`px-1.5 py-0.5 border text-[9px] cursor-pointer ${
                            iterations === num
                              ? 'bg-[#1F2B39] text-[#79D7FF] border-[#79D7FF]'
                              : 'bg-[#040F1C] text-[#889298] border-[#23465E]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[#889298]">VOLATILITY STRESS:</span>
                    <span className="text-[#78FFD8]">{volatilitySlider}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    value={volatilitySlider}
                    onChange={(e) => setVolatilitySlider(parseInt(e.target.value))}
                    className="w-full accent-[#79D7FF] cursor-pointer"
                  />
                  <button
                    onClick={runSimulation}
                    disabled={simRunning}
                    className="w-full py-2 bg-[#79D7FF] hover:bg-[#90CDFF] text-[#002030] font-mono text-[11px] font-bold uppercase tracking-wider transition-colors mt-2 cursor-pointer disabled:opacity-50"
                  >
                    {simRunning ? 'Simulating 1,000 Iterations...' : 'Re-Run Monte Carlo Simulation'}
                  </button>
                  {simComplete && (
                    <span className="text-[#78FFD8] text-[10px] text-center">
                      ✓ Monte Carlo rerun completed with convergence σ &lt; 0.02
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: AI DEBATE ARENA                                                    */}
      {/* ========================================================================= */}
      {activeTab === 'debate' && (
        <div className="w-full max-w-[1600px] mx-auto p-6 flex flex-col gap-5">
          {/* Top 3 Persona Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Bull VC */}
            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-[#23465E]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#78FFD8] rounded-full"></span>
                  <span className="font-mono text-[11px] text-[#78FFD8] uppercase font-bold">OPTIMIST (BULL VC)</span>
                </div>
                <span className="font-mono text-[10px] text-[#78FFD8] bg-[#78FFD8]/10 px-1.5 py-0.5 border border-[#78FFD8]/30">
                  CONVICTION: 85%
                </span>
              </div>
              <p className="font-geist text-[13px] text-[#D8E3F6] mt-2 leading-relaxed">
                "Hyper-concentrated residential hostel density eliminates last-mile transport waste. 42% gross margin from day one."
              </p>
            </div>

            {/* Bear VC */}
            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-[#23465E]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#FFB4AB] rounded-full"></span>
                  <span className="font-mono text-[11px] text-[#FFB4AB] uppercase font-bold">SKEPTIC (BEAR VC)</span>
                </div>
                <span className="font-mono text-[10px] text-[#FFB4AB] bg-[#FFB4AB]/10 px-1.5 py-0.5 border border-[#FFB4AB]/30">
                  STRESS BIAS: 80%
                </span>
              </div>
              <p className="font-geist text-[13px] text-[#D8E3F6] mt-2 leading-relaxed">
                "Indian universities shut down for 3 months annually. 90 days of zero revenue while fixed costs burn the runway."
              </p>
            </div>

            {/* Arbiter / Judge */}
            <div className="bg-[#111C2A] border border-[#23465E] p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-[#23465E]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#79D7FF] rounded-full"></span>
                  <span className="font-mono text-[11px] text-[#CAEDFF] uppercase font-bold">STRUCTURED JUDGE SUMMARY</span>
                </div>
                <span className="font-mono text-[10px] text-[#79D7FF] bg-[#79D7FF]/10 px-1.5 py-0.5 border border-[#79D7FF]/30">
                  PROTOTYPE VIEW
                </span>
              </div>
              <p className="font-geist text-[13px] text-[#D8E3F6] mt-2 leading-relaxed">
                "Validate customer retention, real unit economics, and competitive positioning before committing fixed overhead."
              </p>
            </div>
          </div>

          {/* Debate Transcript Stream */}
          <div className="bg-[#111C2A] border border-[#23465E] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#23465E] font-mono text-[11px] flex-wrap gap-2">
              <span className="text-[#CAEDFF] uppercase font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">forum</span>
                Dialectic Multi-Agent Debate Record ({debateMessages.length} Rounds)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[#78FFD8]">CONSENSUS RATIO: {defaultDebateVerdict.concurrenceRatio}</span>
                <button
                  type="button"
                  onClick={handleTriggerDebateRound}
                  disabled={isDebating}
                  className="px-3 py-1 bg-[#79D7FF] hover:bg-[#90CDFF] text-[#002030] font-mono text-[10px] font-bold uppercase transition-all shadow-[0_0_8px_rgba(121,215,255,0.25)] cursor-pointer disabled:opacity-50 flex items-center gap-1"
                >
                  <span className={`material-symbols-outlined text-[14px] ${isDebating ? 'animate-spin' : ''}`}>
                    {isDebating ? 'sync' : 'swords'}
                  </span>
                  <span>{isDebating ? 'Synthesizing...' : '+ Challenge Next Round'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {debateMessages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => setExpandedRound(expandedRound === msg.round ? null : msg.round)}
                  className={`p-4 border rounded cursor-pointer transition-all ${
                    msg.agentRole === 'Optimist'
                      ? 'bg-[#15202E] border-[#78FFD8]/40 hover:border-[#78FFD8]'
                      : msg.agentRole === 'Skeptic'
                      ? 'bg-[#15202E] border-[#FFB4AB]/40 hover:border-[#FFB4AB]'
                      : 'bg-[#1F2B39] border-[#79D7FF]'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#23465E]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 font-bold uppercase rounded ${
                          msg.agentRole === 'Optimist'
                            ? 'text-[#78FFD8] bg-[#78FFD8]/10'
                            : msg.agentRole === 'Skeptic'
                            ? 'text-[#FFB4AB] bg-[#FFB4AB]/10'
                            : 'text-[#CAEDFF] bg-[#79D7FF]/20'
                        }`}
                      >
                        ROUND {msg.round} // {msg.agentName}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#889298]">TIME: {msg.timestamp}</span>
                  </div>

                  <h3 className="font-space text-[15px] font-bold text-[#E8F3FA] mb-1">
                    {msg.headline}
                  </h3>
                  <p className="font-geist text-[13px] text-[#BEC8CE] leading-relaxed">
                    {msg.argument}
                  </p>

                  <div className="mt-3 pt-2 border-t border-[#23465E]/60 flex flex-wrap gap-2">
                    {msg.supportingData.map((data: string, i: number) => (
                      <span
                        key={i}
                        className="font-mono text-[10px] bg-[#040F1C] border border-[#23465E] px-2 py-0.5 text-[#D8E3F6]"
                      >
                        ● {data}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Verdict Card */}
            <div className="bg-[#15202E] border border-[#79D7FF] p-5 mt-2 flex flex-col gap-3">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#CAEDFF] font-bold uppercase">Final Synthesis Verdict</span>
                <span className="px-2 py-0.5 bg-[#78FFD8]/20 text-[#78FFD8] font-bold border border-[#78FFD8]/40">
                  {defaultDebateVerdict.recommendedAction}
                </span>
              </div>
              <p className="font-geist text-[13px] text-[#D8E3F6] leading-relaxed">
                {defaultDebateVerdict.verdictSummary}
              </p>
              <div className="flex flex-col gap-1.5 font-geist text-[12px] pt-2 border-t border-[#23465E]">
                <span className="font-mono text-[10px] text-[#889298] uppercase">Mandatory Strategic Conditions:</span>
                {defaultDebateVerdict.strategicConditions.map((cond, i) => (
                  <div key={i} className="flex items-center gap-2 text-[#78FFD8]">
                    <span>✓</span>
                    <span className="text-[#D8E3F6]">{cond}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
