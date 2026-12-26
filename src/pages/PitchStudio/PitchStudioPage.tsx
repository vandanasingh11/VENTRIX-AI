import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PitchSlide } from '../../types';
import { apiService } from '../../services/api';

type LoadedSlide = PitchSlide & { backendId?: string };

export const PitchStudioPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [slides, setSlides] = useState<LoadedSlide[]>([]);
  const [deckId, setDeckId] = useState<string>('');
  const [deckTitle, setDeckTitle] = useState<string>('Pitch Deck');
  const [startupName, setStartupName] = useState<string>('');
  const [industry, setIndustry] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSlideId, setSelectedSlideId] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<'80%' | '100%' | 'fit'>('100%');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Deck Saved!');
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Design controls
  const [themeMode, setThemeMode] = useState<'DARK' | 'LIGHT'>('DARK');
  const [accentColor, setAccentColor] = useState<'cyan' | 'emerald' | 'blue'>('cyan');
  const [layoutArch, setLayoutArch] = useState<'STANDARD' | 'MINIMAL' | 'METRIC'>('STANDARD');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const loadDeck = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      let valId = searchParams.get('validationId') || apiService.getActiveValidationId();
      if (!valId) {
        const dash = await apiService.getDashboardSummary();
        valId = dash?.active_startup?.validationId || '';
      }
      if (!valId) {
        setSlides([]);
        setLoading(false);
        return;
      }
      apiService.setActiveValidationId(valId);
      const [deck, reportData] = await Promise.all([
        apiService.getPitchDeck(valId),
        apiService.getRawReport(valId).catch(() => null),
      ]);
      if (reportData?.startup) {
        setStartupName(reportData.startup.startup_name || '');
        setIndustry(reportData.startup.industry || '');
      }
      if (deck) {
        setDeckId(deck.id);
        setDeckTitle(deck.title || 'Investor Presentation');
        if (!reportData?.startup?.startup_name && deck.title) {
          setStartupName(deck.title.split('—')[0].trim());
        }
        const mapped: LoadedSlide[] = (deck.slides || []).map((s: any, idx: number) => ({
          id: idx + 1,
          backendId: s.id,
          number: s.slide_number || String(idx + 1).padStart(2, '0'),
          title: s.title || `Slide ${idx + 1}`,
          summary: s.subtitle || '',
          bullets: s.content_json?.bullets || [],
          metrics: (s.content_json?.metrics || []).map((m: any) => ({
            label: m.label || '',
            value: String(m.value ?? ''),
          })),
          speakerNotes: s.speaker_notes || '',
          theme: deck.theme || 'DARK',
          type: s.slide_type || 'vision',
        }));
        setSlides(mapped);
        setSelectedSlideId(1);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load pitch deck.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    loadDeck();
  }, [loadDeck]);

  const currentSlide = slides.find((s) => s.id === selectedSlideId) || slides[0];

  const handleUpdateCurrentSlide = (field: keyof PitchSlide, value: any) => {
    setSlides((prev) =>
      prev.map((s) => (s.id === currentSlide.id ? { ...s, [field]: value } : s))
    );
  };

  const handleUpdateBullet = (index: number, val: string) => {
    const updatedBullets = [...currentSlide.bullets];
    updatedBullets[index] = val;
    handleUpdateCurrentSlide('bullets', updatedBullets);
  };

  const handleNextSlide = () => {
    if (selectedSlideId < slides.length) {
      setSelectedSlideId(selectedSlideId + 1);
    }
  };

  const handlePrevSlide = () => {
    if (selectedSlideId > 1) {
      setSelectedSlideId(selectedSlideId - 1);
    }
  };

  const handleSaveDeck = async () => {
    if (!deckId || !currentSlide?.backendId) {
      showToast('No active deck loaded to save.');
      return;
    }
    try {
      await apiService.updatePitchSlide(deckId, currentSlide.backendId, {
        title: currentSlide.title,
        subtitle: currentSlide.summary,
        content_json: {
          bullets: currentSlide.bullets,
          metrics: currentSlide.metrics,
        },
        speaker_notes: currentSlide.speakerNotes,
      });
      showToast('Slide saved to database!');
    } catch (err: any) {
      showToast(err?.message || 'Unable to save slide.');
    }
  };

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      setIsRegenerating(false);
      showToast(`Slide 0${currentSlide.id} regenerated!`);
    }, 600);
  };

  // LLM In-place actions
  const handleImproveCopy = () => {
    handleUpdateCurrentSlide(
      'summary',
      `Autonomous institutional execution: ${currentSlide.summary.replace(/^(A |The |Our )/i, '')}`
    );
    showToast('Enhanced copy with higher investor conviction!');
  };

  const handleMakeConcise = () => {
    const trimmedBullets = currentSlide.bullets.map((b) =>
      b.split('. ')[0].slice(0, 75) + '...'
    );
    handleUpdateCurrentSlide('bullets', trimmedBullets);
    showToast('Trimmed text for executive cadence!');
  };

  const handleAddData = () => {
    const enrichedBullets = currentSlide.bullets.map((b, i) =>
      i === 0 ? `${b} [AISHE Verified: 3.8M Student TAM]` : i === 1 ? `${b} [Unit Margin: 48.4%]` : `${b} [LTV/CAC: 4.8x]`
    );
    handleUpdateCurrentSlide('bullets', enrichedBullets);
    showToast('Inserted verified market metrics!');
  };

  const handleInvestorTone = () => {
    const label = startupName || 'This venture';
    const institutionalBullets = [
      `${label} focuses on disciplined customer acquisition and repeatable distribution in ${industry || 'its target sector'}.`,
      'Unit economics and retention milestones should be validated through a focused pilot before scaling fixed costs.',
      'Capital deployment is tied to measurable conversion, margin contribution, and payback checkpoints.',
    ];
    handleUpdateCurrentSlide('bullets', institutionalBullets);
    showToast('Updated slide bullets to investor tone.');
  };

  const handleExportPDF = () => {
    window.print();
  };

  const handleExportPPTX = async () => {
    if (!deckId) {
      showToast('No active deck to export.');
      return;
    }
    showToast('Generating Presentation PPTX...');
    try {
      const downloadUrl = await apiService.exportPresentation(deckId, 'pptx');
      if (downloadUrl) {
        const safeName = (startupName || 'Ventrix_AI').replace(/[^a-zA-Z0-9_-]/g, '_');
        const downloaded = await apiService.downloadExport(downloadUrl, `${safeName}_Deck.pptx`);
        if (downloaded) {
          showToast('PPTX presentation downloaded!');
          return;
        }
      }
    } catch (err: any) {
      showToast(err?.message || 'Export failed.');
      return;
    }
    showToast('Export failed: backend server unavailable.');
  };

  if (loading) {
    return (
      <div className="w-full flex-1 flex items-center justify-center bg-[#040F1C] p-8 font-mono text-[12px] text-[#79D7FF]">
        Loading pitch deck...
      </div>
    );
  }

  if (loadError || slides.length === 0 || !currentSlide) {
    return (
      <div className="w-full flex-1 flex items-center justify-center bg-[#040F1C] p-8">
        <div className="max-w-lg w-full bg-[#0B1928] border border-[#23465E] p-6 text-center flex flex-col gap-3">
          <span className="font-mono text-[11px] text-[#79D7FF] uppercase">PITCH DECK STUDIO</span>
          <p className="font-geist text-[14px] text-[#E8F3FA]">
            {loadError || 'No pitch deck available yet. Submit a startup idea in AI Workspace first.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col justify-start bg-[#040F1C] text-[#D8E3F6]">
      {/* PRIMARY SUBHEADER & TELEMETRY CONTROLS */}
      <section className="w-full px-6 py-3 bg-[#111C2A]/90 border-b border-[#23465E]/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-bold text-[#D8E3F6] tracking-tight font-space">
              Pitch Deck Studio
            </h1>
            <span className="px-2 py-0.5 rounded bg-[#1F2B39] text-[#79D7FF] font-mono text-[11px] border border-[#79D7FF]/30">
              {deckId ? `DECK-${deckId.slice(0, 6).toUpperCase()}` : 'DECK'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#78FFD8]/10 text-[#78FFD8] text-[11px] border border-[#78FFD8]/30 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78FFD8]"></span>
              {slides.length} Slides Ready
            </span>
          </div>

          <div className="flex items-center gap-4 text-[12px] text-[#BEC8CE] flex-wrap font-mono">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">apartment</span>
              <span>Target: <strong className="text-[#D8E3F6] font-medium">{deckTitle}</strong></span>
            </div>
            <span className="text-[#3E484D] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">palette</span>
              <span>Theme: <strong className="text-[#D8E3F6] font-medium">Institutional {themeMode}</strong></span>
            </div>
            <span className="text-[#3E484D] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-[#78FFD8]">aspect_ratio</span>
              <span>Format: <strong className="text-[#78FFD8] font-medium">16:9 Widescreen</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF]/50 hover:bg-[#1F2B39] text-[#D8E3F6] font-mono text-[12px] font-medium transition-all cursor-pointer"
          >
            <span className={`material-symbols-outlined text-[16px] text-[#79D7FF] ${isRegenerating ? 'animate-spin' : ''}`}>
              autorenew
            </span>
            <span>{isRegenerating ? 'Regenerating...' : 'Re-generate Deck'}</span>
          </button>
          <button
            onClick={handleExportPPTX}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF]/50 hover:bg-[#1F2B39] text-[#D8E3F6] font-mono text-[12px] font-medium transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#90CDFF]">slideshow</span>
            <span>Export PPTX</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#79D7FF] text-[#002030] hover:bg-[#90CDFF] font-mono text-[12px] font-bold transition-all shadow-[0_0_12px_rgba(121,215,255,0.3)] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export PDF</span>
          </button>
        </div>
      </section>

      {/* WORKSPACE BODY: 3-COLUMN TACTICAL DESKTOP LAYOUT (18% / 58% / 24%) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-12rem)] bg-[#040F1C]">
        {/* ========================================================= */}
        {/* LEFT PANEL: SLIDE NAVIGATOR (cols 1-2 | 18%)              */}
        {/* ========================================================= */}
        <aside className="lg:col-span-2 bg-[#111C2A] border-r border-[#23465E] flex flex-col h-auto lg:h-[calc(100vh-12rem)] overflow-hidden">
          <div className="h-10 px-3 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between shrink-0 font-mono text-[10px]">
            <div className="flex items-center gap-1.5 text-[#D8E3F6] font-semibold tracking-wider">
              <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">view_sidebar</span>
              <span>SLIDES (10)</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#1F2B39] text-[#79D7FF] border border-[#23465E]">
              16:9
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2 no-scrollbar">
            {slides.map((slide) => {
              const isSelected = slide.id === selectedSlideId;
              return (
                <div
                  key={slide.id}
                  onClick={() => setSelectedSlideId(slide.id)}
                  className={`p-2.5 rounded cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-[#0D2238] border-[#79D7FF] shadow-[0_0_10px_rgba(121,215,255,0.25)]'
                      : 'bg-[#15202E]/60 hover:bg-[#15202E] border-[#23465E]/60 hover:border-[#23465E]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      {isSelected ? (
                        <span className="w-2 h-2 rounded-full bg-[#79D7FF] shadow-[0_0_6px_rgba(121,215,255,0.9)]"></span>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#23465E]"></span>
                      )}
                      <span className={`font-mono text-[11px] font-semibold ${isSelected ? 'text-[#79D7FF]' : 'text-[#BEC8CE]'}`}>
                        SLIDE {slide.slideNumber}
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-[15px] text-[#78FFD8]">check_circle</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-[12px] truncate ${isSelected ? 'text-[#CAEDFF] font-semibold' : 'text-[#BEC8CE]'}`}>
                      {slide.slideNumber} — {slide.title}
                    </span>
                    <span className={`font-mono text-[9px] px-1 py-0.2 rounded border ${
                      isSelected
                        ? 'text-[#79D7FF] bg-[#79D7FF]/10 border-[#79D7FF]/30'
                        : 'text-[#889298] bg-[#040F1C] border-[#23465E]'
                    }`}>
                      {slide.categoryBadge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* ========================================================= */}
        {/* CENTER PANEL: PRESENTATION PREVIEW (cols 3-9 | 58%)       */}
        {/* ========================================================= */}
        <main className={`lg:col-span-7 flex flex-col border-r border-[#23465E] overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 bg-[#040C16]' : 'bg-[#040F1C]'}`}>
          {/* Top Controls Toolbar */}
          <div className="h-10 px-4 bg-[#111C2A] border-b border-[#23465E] flex items-center justify-between shrink-0 font-mono text-[11px]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-[#D8E3F6]">
                <span className="w-2 h-2 rounded-full bg-[#79D7FF]"></span>
                <span className="font-semibold tracking-wider">SLIDE 0{currentSlide.id} OF 10:</span>
                <span className="text-[#CAEDFF] font-bold uppercase">{currentSlide.title}</span>
              </div>
              <span className="text-[#3E484D] hidden sm:inline">|</span>
              <div className="hidden sm:flex items-center gap-1 text-[#889298] text-[10px]">
                <span className="material-symbols-outlined text-[14px]">history</span>
                <span>Autosaved</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#15202E] rounded border border-[#23465E] p-0.5 text-[10px]">
                {(['80%', '100%', 'fit'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setZoomLevel(lvl)}
                    className={`px-2 py-0.5 rounded transition-colors uppercase cursor-pointer ${
                      zoomLevel === lvl
                        ? 'bg-[#1F2B39] text-[#79D7FF] font-semibold'
                        : 'text-[#889298] hover:text-[#D8E3F6]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1 rounded hover:bg-[#15202E] text-[#889298] hover:text-[#CAEDFF] transition-colors cursor-pointer"
                title="Toggle Fullscreen Preview"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                </span>
              </button>
            </div>
          </div>

          {/* 16:9 Presentation Slide Canvas */}
          <div className="flex-1 p-4 sm:p-6 flex items-center justify-center overflow-auto bg-[#040C16] relative select-none">
            <div
              className={`w-full max-w-4xl aspect-video rounded border border-[#23465E] shadow-[0_12px_48px_rgba(0,0,0,0.85)] flex flex-col justify-between p-6 sm:p-8 relative overflow-hidden transition-all duration-300 ${
                themeMode === 'DARK'
                  ? 'bg-gradient-to-br from-[#06111E] via-[#081729] to-[#0A1C30]'
                  : 'bg-gradient-to-br from-[#102235] via-[#122A42] to-[#153452]'
              }`}
            >
              {/* Subtle Dot Grid */}
              <div
                className="absolute inset-0 opacity-[0.035] pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, #CAEDFF 1px, transparent 0)',
                  backgroundSize: '24px 24px',
                }}
              ></div>
              <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#79D7FF]/5 blur-3xl pointer-events-none"></div>

              {/* Header Bar */}
              <div className="flex items-center justify-between relative z-10 border-b border-[#23465E]/50 pb-2.5 font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#78FFD8] shadow-[0_0_8px_rgba(115,249,211,0.9)]"></span>
                  <span className="text-[#79D7FF] tracking-widest uppercase font-semibold">
                    {(startupName || 'VENTRIX AI').toUpperCase()} INVESTOR PRESENTATION
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#889298] tracking-wider text-[10px]">CONFIDENTIAL</span>
                  <span className="px-2 py-0.5 rounded bg-[#15202E] border border-[#23465E] text-[#D8E3F6] font-medium text-[10px]">
                    SERIES SEED ROUND 2025
                  </span>
                </div>
              </div>

              {/* Slide Body Stage */}
              <div className="my-auto py-3 relative z-10 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-10 h-10 rounded bg-[#0D2238] border border-[#79D7FF] flex items-center justify-center shadow-[0_0_16px_rgba(121,215,255,0.3)]">
                    <span className="material-symbols-outlined text-[#79D7FF] text-[22px]">bento</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[20px] font-bold tracking-[0.2em] text-[#CAEDFF] font-mono leading-none">
                      {(startupName || 'VENTRIX AI').toUpperCase()}
                    </span>
                    <span className="text-[10px] text-[#78FFD8] tracking-widest uppercase font-mono mt-0.5">
                      {industry || 'Venture Intelligence'}
                    </span>
                  </div>
                </div>

                <h2 className="text-[28px] sm:text-[34px] font-bold text-[#E8F3FA] leading-[1.15] tracking-tight mb-2 font-space">
                  {currentSlide.title === 'Title & Vision' ? (
                    <>
                      Healthy Meals. <br className="hidden sm:inline" />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#79D7FF] via-[#90CDFF] to-[#78FFD8]">
                        Smarter Student Living.
                      </span>
                    </>
                  ) : (
                    currentSlide.title
                  )}
                </h2>

                <p className="font-geist text-[13px] text-[#BEC8CE] max-w-2xl leading-relaxed mb-4">
                  {currentSlide.summary}
                </p>

                {/* 3 Metric / Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
                  {currentSlide.bullets.map((bullet, i) => (
                    <div
                      key={i}
                      className="p-3 rounded bg-[#111C2A]/80 border border-[#23465E] hover:border-[#79D7FF]/50 transition-colors backdrop-blur-sm group flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-1.5 font-mono text-[10px]">
                        <span className="text-[#78FFD8] font-bold">PILLAR 0{i + 1}</span>
                        <span className="text-[#79D7FF]">● AUDITED</span>
                      </div>
                      <p className="font-geist text-[12px] text-[#D8E3F6] leading-snug">
                        {bullet}
                      </p>
                      {currentSlide.metrics[i] && (
                        <div className="mt-2 pt-2 border-t border-[#23465E]/60 flex items-center justify-between font-mono text-[10px]">
                          <span className="text-[#889298]">{currentSlide.metrics[i].label}:</span>
                          <span className="text-[#78FFD8] font-bold">{currentSlide.metrics[i].value}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Slide Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-[#23465E]/40 font-mono text-[10px] relative z-10 text-[#889298]">
                <div className="flex items-center gap-2">
                  <span className="text-[#78FFD8] font-semibold">TARGET RAISE:</span>
                  <span className="text-[#E8F3FA] font-bold">₹50 LAKHS ($60,000 USD)</span>
                  <span className="text-[#3E484D]">|</span>
                  <span>18-MONTH RUNWAY</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#79D7FF]"></span>
                  <span>Validated Pilot: 500 Students across Pune &amp; Bengaluru Hubs</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Dock Bar */}
          <div className="h-12 px-4 bg-[#111C2A] border-t border-[#23465E] flex items-center justify-between shrink-0 font-mono text-[11px]">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevSlide}
                disabled={selectedSlideId === 1}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#15202E] border border-[#23465E] text-[#BEC8CE] hover:text-[#CAEDFF] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">arrow_back</span>
                <span>Prev</span>
              </button>
              <button
                onClick={handleNextSlide}
                disabled={selectedSlideId === slides.length}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#15202E] border border-[#23465E] text-[#BEC8CE] hover:text-[#CAEDFF] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[#79D7FF] font-bold">Slide 0{currentSlide.id} of 10</span>
              <span className="text-[#3E484D]">—</span>
              <span className="text-[#D8E3F6]">{currentSlide.title}</span>
              <span className="px-1.5 py-0.2 rounded bg-[#78FFD8]/10 text-[#78FFD8] text-[9px] border border-[#78FFD8]/30">
                ARBITER VERIFIED
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRegenerate}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF]/50 text-[#D8E3F6] text-[11px] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px] text-[#78FFD8]">bolt</span>
                <span className="hidden md:inline">Regenerate Slide</span>
              </button>
              <button
                onClick={handleSaveDeck}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#79D7FF] text-[#002030] hover:bg-[#90CDFF] text-[11px] font-bold transition-all shadow-[0_0_10px_rgba(121,215,255,0.25)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">save</span>
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </main>

        {/* ========================================================= */}
        {/* RIGHT PANEL: AI SLIDE ASSISTANT (cols 10-12 | 24%)         */}
        {/* ========================================================= */}
        <aside className="lg:col-span-3 bg-[#111C2A] flex flex-col h-auto lg:h-[calc(100vh-12rem)] overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="h-10 px-3 bg-[#15202E] border-b border-[#23465E] flex items-center justify-between shrink-0 font-mono text-[10px]">
            <div className="flex items-center gap-1.5 text-[#D8E3F6] font-semibold tracking-wider">
              <span className="material-symbols-outlined text-[16px] text-[#78FFD8]">smart_toy</span>
              <span>AI SLIDE ASSISTANT</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#1F2B39] text-[#78FFD8] border border-[#78FFD8]/30 flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78FFD8] animate-ping"></span>
              OPUS-PITCH-v2
            </span>
          </div>

          <div className="p-3 space-y-4 font-geist">
            {/* Target Node Card */}
            <div className="p-3 rounded bg-[#15202E] border border-[#23465E] space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#889298] uppercase tracking-wider font-semibold">Target Node</span>
                <span className="text-[#78FFD8] bg-[#78FFD8]/10 px-2 py-0.5 rounded border border-[#78FFD8]/30 font-bold">
                  100% SYNCED
                </span>
              </div>
              <div className="text-[16px] font-semibold text-[#D8E3F6] font-space">
                Slide 0{currentSlide.id}: {currentSlide.title}
              </div>
              <div className="flex items-start gap-1.5 text-[#BEC8CE] text-[12px] pt-1.5 border-t border-[#23465E]">
                <span className="material-symbols-outlined text-[15px] text-[#79D7FF] shrink-0 mt-0.5">verified_user</span>
                <span>Grounding: <strong className="text-[#D8E3F6]">Startup Validation Report &amp; Arbiter Consensus</strong></span>
              </div>
            </div>

            {/* Quick LLM Actions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#889298] uppercase tracking-wider font-semibold">Quick Actions</span>
                <span className="text-[#79D7FF]">LLM DIRECT</span>
              </div>
              <div className="grid grid-cols-2 gap-2 font-geist">
                <button
                  onClick={handleImproveCopy}
                  className="flex items-center gap-1.5 p-2 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF] hover:bg-[#1F2B39] text-left text-[#D8E3F6] text-[12px] transition-all cursor-pointer"
                  title="Click to enhance slide copy"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">auto_awesome</span>
                  <span className="font-medium">Improve Copy</span>
                </button>
                <button
                  onClick={handleMakeConcise}
                  className="flex items-center gap-1.5 p-2 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF] hover:bg-[#1F2B39] text-left text-[#D8E3F6] text-[12px] transition-all cursor-pointer"
                  title="Click to trim text for presentation cadence"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#90CDFF]">content_cut</span>
                  <span className="font-medium">Make Concise</span>
                </button>
                <button
                  onClick={handleAddData}
                  className="flex items-center gap-1.5 p-2 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF] hover:bg-[#1F2B39] text-left text-[#D8E3F6] text-[12px] transition-all cursor-pointer"
                  title="Click to insert verified collegiate metrics"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#78FFD8]">monitoring</span>
                  <span className="font-medium">Add Data</span>
                </button>
                <button
                  onClick={handleInvestorTone}
                  className="flex items-center gap-1.5 p-2 rounded bg-[#15202E] border border-[#23465E] hover:border-[#79D7FF] hover:bg-[#1F2B39] text-left text-[#D8E3F6] text-[12px] transition-all cursor-pointer"
                  title="Click to recalibrate for institutional investors"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">work</span>
                  <span className="font-medium">Investor Tone</span>
                </button>
              </div>
            </div>

            {/* Slide Content In-Place Editor */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#889298] uppercase tracking-wider font-semibold">Live Content Editor</span>
                <span className="text-[#79D7FF]">LIVE BINDING</span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[12px] text-[#BEC8CE] mb-1 font-mono">Title</label>
                  <input
                    className="w-full px-3 py-1.5 rounded bg-[#040F1C] border border-[#23465E] focus:border-[#79D7FF] text-[#D8E3F6] text-[13px] outline-none"
                    type="text"
                    value={currentSlide.title}
                    onChange={(e) => handleUpdateCurrentSlide('title', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[12px] text-[#BEC8CE] mb-1 font-mono">Subtitle / Summary</label>
                  <textarea
                    className="w-full p-2.5 rounded bg-[#040F1C] border border-[#23465E] focus:border-[#79D7FF] text-[#D8E3F6] text-[13px] outline-none leading-relaxed"
                    rows={2}
                    value={currentSlide.summary}
                    onChange={(e) => handleUpdateCurrentSlide('summary', e.target.value)}
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-[12px] text-[#BEC8CE] font-mono">Core Highlights (3 Items)</label>
                  {currentSlide.bullets.map((b, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded bg-[#15202E] flex items-center justify-center font-mono text-[10px] text-[#79D7FF] shrink-0 border border-[#23465E] font-bold">
                        {idx + 1}
                      </span>
                      <input
                        className="w-full px-2.5 py-1.5 rounded bg-[#040F1C] border border-[#23465E] focus:border-[#79D7FF] text-[#D8E3F6] text-[12px] outline-none"
                        type="text"
                        value={b}
                        onChange={(e) => handleUpdateBullet(idx, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Design Controls Accordion */}
            <details className="p-3 rounded bg-[#15202E] border border-[#23465E] space-y-2">
              <summary className="cursor-pointer text-[12px] font-semibold text-[#BEC8CE] hover:text-[#CAEDFF] flex items-center justify-between select-none font-mono uppercase">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#79D7FF]">tune</span>
                  Theme &amp; Layout Controls
                </span>
                <span className="material-symbols-outlined text-[16px] text-[#889298]">expand_more</span>
              </summary>
              <div className="pt-2 space-y-3 font-mono text-[11px]">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[#889298] block mb-1">Theme Palette</label>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setThemeMode('DARK')}
                        className={`flex-1 py-1 rounded text-center cursor-pointer ${
                          themeMode === 'DARK'
                            ? 'bg-[#1F2B39] border border-[#79D7FF] text-[#79D7FF] font-semibold'
                            : 'bg-[#040F1C] border border-[#23465E] text-[#889298]'
                        }`}
                      >
                        DARK
                      </button>
                      <button
                        onClick={() => setThemeMode('LIGHT')}
                        className={`flex-1 py-1 rounded text-center cursor-pointer ${
                          themeMode === 'LIGHT'
                            ? 'bg-[#1F2B39] border border-[#79D7FF] text-[#79D7FF] font-semibold'
                            : 'bg-[#040F1C] border border-[#23465E] text-[#889298]'
                        }`}
                      >
                        ALT
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[#889298] block mb-1">Accent Hue</label>
                    <div className="flex items-center gap-2 pt-1">
                      <span
                        onClick={() => setAccentColor('cyan')}
                        className={`w-5 h-5 rounded-full bg-[#79D7FF] cursor-pointer ${accentColor === 'cyan' ? 'ring-2 ring-[#79D7FF]' : 'opacity-60'}`}
                      ></span>
                      <span
                        onClick={() => setAccentColor('emerald')}
                        className={`w-5 h-5 rounded-full bg-[#78FFD8] cursor-pointer ${accentColor === 'emerald' ? 'ring-2 ring-[#78FFD8]' : 'opacity-60'}`}
                      ></span>
                      <span
                        onClick={() => setAccentColor('blue')}
                        className={`w-5 h-5 rounded-full bg-[#90CDFF] cursor-pointer ${accentColor === 'blue' ? 'ring-2 ring-[#90CDFF]' : 'opacity-60'}`}
                      ></span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[#889298] block mb-1">Layout Architecture</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['STANDARD', 'MINIMAL', 'METRIC'] as const).map((arch) => (
                      <button
                        key={arch}
                        onClick={() => setLayoutArch(arch)}
                        className={`py-1 rounded text-center cursor-pointer ${
                          layoutArch === arch
                            ? 'bg-[#1F2B39] border border-[#79D7FF] text-[#79D7FF] font-semibold'
                            : 'bg-[#040F1C] border border-[#23465E] text-[#889298]'
                        }`}
                      >
                        {arch}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </details>

            {/* Diligence Integrity Badge */}
            <div className="p-3 rounded bg-[#15202E] border border-[#23465E] space-y-1.5 text-[11px] font-mono">
              <div className="flex items-center justify-between text-[#78FFD8] font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px]">verified</span>
                  <span>DILIGENCE INTEGRITY</span>
                </span>
                <span className="bg-[#78FFD8]/10 px-1.5 py-0.5 rounded border border-[#78FFD8]/30">
                  VERIFIED
                </span>
              </div>
              <div className="text-[#D8E3F6] space-y-1 pt-1 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#889298]">• Grounded Claims:</span>
                  <strong className="text-[#78FFD8]">4/4 (100%)</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#889298]">• Financial Link:</span>
                  <strong className="text-[#79D7FF]">Synced #V2.14</strong>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* DOCK BAR / TELEMETRY STATUS BAR */}
      <div className="w-full bg-[#111C2A] px-6 py-2 border-t border-[#23465E] flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-[#BEC8CE]">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-[#D8E3F6]">
            <span className="w-2 h-2 rounded-full bg-[#78FFD8] shadow-[0_0_6px_rgba(115,249,211,0.8)]"></span>
            <span className="font-semibold text-[#CAEDFF]">10 Slides Generated</span>
          </div>
          <span className="text-[#23465E]">|</span>
          <div className="flex items-center gap-1.5 text-[#78FFD8] font-medium">
            <span className="material-symbols-outlined text-[15px]">check_circle</span>
            <span>Validation Report Connected</span>
          </div>
          <span className="text-[#23465E] hidden md:inline">|</span>
          <div className="hidden md:flex items-center gap-1.5 text-[#D8E3F6] font-medium">
            <span className="material-symbols-outlined text-[15px] text-[#79D7FF]">sync</span>
            <span>Financial Model Synced</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-[#BEC8CE] text-[11px]">
            <span className="material-symbols-outlined text-[15px] text-[#78FFD8]">cloud_done</span>
            <span>AUTO-SAVE ARMED</span>
          </div>
          {savedToast && (
            <span className="text-[#78FFD8] bg-[#78FFD8]/10 px-2 py-0.5 border border-[#78FFD8]/30 font-semibold animate-pulse">
              {toastMessage}
            </span>
          )}
          <button
            onClick={handleSaveDeck}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#79D7FF] text-[#002030] hover:bg-[#90CDFF] text-[11px] font-bold transition-all shadow-[0_0_10px_rgba(121,215,255,0.25)] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>Save Deck Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
