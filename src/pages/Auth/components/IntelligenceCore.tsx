import React from 'react';
import {
  BarChart2,
  Users,
  ShieldCheck,
  BarChart3,
  Scale,
  Layers,
} from 'lucide-react';
import { IntelligenceModuleLabel } from './IntelligenceModuleLabel';

export const IntelligenceCore: React.FC = () => {
  return (
    <div className="relative w-full max-w-[720px] h-[280px] sm:h-[360px] lg:h-[500px] flex items-center justify-center select-none overflow-hidden lg:overflow-visible">
      {/* =========================================================================
          BACKGROUND HUD FLOOR, CONCENTRIC RINGS & RESTRAINED AMBIENT ILLUMINATION
          ========================================================================= */}
      {/* Concentric Cyan Elliptical Rings on Floor - Elevated spacing below bottom row */}
      <div className="absolute bottom-0 lg:bottom-1 left-1/2 -translate-x-1/2 scale-[0.62] sm:scale-[0.78] lg:scale-100 w-[420px] h-[85px] pointer-events-none flex items-center justify-center">
        {/* Soft Blue/Cyan Floor Glow */}
        <div className="absolute w-[300px] h-[50px] bg-[#00F0FF]/15 rounded-full blur-2xl" />

        {/* Outer Elliptical Ring */}
        <div className="absolute w-[380px] h-[64px] rounded-[100%] border border-[#00F0FF]/35 shadow-[0_0_10px_rgba(0,240,255,0.2)]" />
        
        {/* Middle Elliptical Ring */}
        <div className="absolute w-[290px] h-[48px] rounded-[100%] border border-[#00F0FF]/50 shadow-[0_0_8px_rgba(0,240,255,0.25)]" />

        {/* Inner Core Elliptical Ring */}
        <div className="absolute w-[190px] h-[32px] rounded-[100%] border border-[#00F0FF]/70 shadow-[0_0_6px_rgba(0,240,255,0.3)]" />

        {/* Grid reflection lines */}
        <div className="absolute bottom-0 w-[420px] h-[36px] opacity-20">
          <svg className="w-full h-full" viewBox="0 0 420 36" fill="none">
            <line x1="0" y1="18" x2="420" y2="18" stroke="#00F0FF" strokeWidth="0.8" />
            <line x1="40" y1="30" x2="380" y2="30" stroke="#00F0FF" strokeWidth="0.5" />
            <line x1="80" y1="6" x2="340" y2="6" stroke="#00F0FF" strokeWidth="0.5" />
            <line x1="160" y1="0" x2="120" y2="36" stroke="#00F0FF" strokeWidth="0.8" />
            <line x1="210" y1="0" x2="210" y2="36" stroke="#00F0FF" strokeWidth="0.8" />
            <line x1="260" y1="0" x2="300" y2="36" stroke="#00F0FF" strokeWidth="0.8" />
          </svg>
        </div>
      </div>

      {/* Restrained Ambient Radial Backlight behind the Cube */}
      <div className="absolute w-[190px] h-[190px] sm:w-[240px] sm:h-[240px] lg:w-[300px] lg:h-[300px] rounded-full bg-[#00F0FF]/10 blur-3xl pointer-events-none" />

      {/* =========================================================================
          SVG CONNECTOR LINES (PRECISE VECTOR PATHS FROM LABELS TO CUBE FACES)
          ========================================================================= */}
      <svg
        className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-10"
        viewBox="0 0 720 500"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="subtle-cyan-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. TOP-LEFT: Market Analysis (from X=195, Y=101) -> Cube Upper Left */}
        <path
          d="M 195 101 L 245 101 L 272 135"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="272" cy="135" r="2.5" fill="#00E5FF" />

        {/* 2. MID-LEFT: Competitor Intelligence (from X=195, Y=241) -> Cube Mid Left */}
        <path
          d="M 195 241 L 255 241"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="255" cy="241" r="2.5" fill="#00E5FF" />

        {/* 3. BOT-LEFT: Evidence Audit (from X=195, Y=381) -> Cube Lower Left */}
        <path
          d="M 195 381 L 245 381 L 272 347"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="272" cy="347" r="2.5" fill="#00E5FF" />

        {/* 4. TOP-RIGHT: Financial Modeling (from X=525, Y=101) -> Cube Upper Right */}
        <path
          d="M 525 101 L 475 101 L 448 135"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="448" cy="135" r="2.5" fill="#00E5FF" />

        {/* 5. MID-RIGHT: AI Debate (from X=525, Y=241) -> Cube Mid Right */}
        <path
          d="M 525 241 L 465 241"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="465" cy="241" r="2.5" fill="#00E5FF" />

        {/* 6. BOT-RIGHT: Pitch Generation (from X=525, Y=381) -> Cube Lower Right */}
        <path
          d="M 525 381 L 475 381 L 448 347"
          stroke="#00E5FF"
          strokeWidth="1.25"
          filter="url(#subtle-cyan-glow)"
        />
        <circle cx="448" cy="347" r="2.5" fill="#00E5FF" />
      </svg>

      {/* =========================================================================
          LEFT COLUMN: 3 BALANCED ROWS
          ========================================================================= */}
      <div className="hidden lg:flex absolute left-0 top-0 bottom-0 w-[195px] flex-col justify-between py-[75px] z-20 pointer-events-auto">
        {/* ROW 1 TOP: Market Analysis */}
        <IntelligenceModuleLabel
          icon={BarChart2}
          line1="MARKET"
          line2="ANALYSIS"
        />

        {/* ROW 2 MIDDLE: Competitor Intelligence */}
        <IntelligenceModuleLabel
          icon={Users}
          line1="COMPETITOR"
          line2="INTELLIGENCE"
        />

        {/* ROW 3 BOTTOM: Evidence Audit */}
        <IntelligenceModuleLabel
          icon={ShieldCheck}
          line1="EVIDENCE"
          line2="AUDIT"
        />
      </div>

      {/* =========================================================================
          CENTER REALISTIC TRANSPARENT CRYSTAL GLASS CUBE
          (Completely isolated, no rectangular boundary, natural blend)
          ========================================================================= */}
      <div className="relative z-10 flex items-center justify-center pointer-events-none">
        <div className="relative w-[220px] h-[220px] sm:w-[280px] sm:h-[280px] lg:w-[340px] lg:h-[340px] flex items-center justify-center">
          <img
            src="/crystal-cube-isolated.png"
            alt="Ventrix AI Crystal Intelligence Cube"
            className="w-full h-full object-contain select-none cube-blend filter drop-shadow-[0_0_24px_rgba(0,229,255,0.3)]"
            onError={(e) => {
              // Fallback to original cube asset with screen blend
              (e.target as HTMLImageElement).src = '/crystal-cube.png';
            }}
          />
        </div>
      </div>

      {/* =========================================================================
          RIGHT COLUMN: 3 BALANCED ROWS
          ========================================================================= */}
      <div className="hidden lg:flex absolute right-0 top-0 bottom-0 w-[195px] flex-col justify-between py-[75px] z-20 pointer-events-auto items-end">
        {/* ROW 1 TOP: Financial Modeling */}
        <IntelligenceModuleLabel
          icon={BarChart3}
          line1="FINANCIAL"
          line2="MODELING"
        />

        {/* ROW 2 MIDDLE: AI Debate */}
        <IntelligenceModuleLabel
          icon={Scale}
          line1="AI"
          line2="DEBATE"
        />

        {/* ROW 3 BOTTOM: Pitch Generation */}
        <IntelligenceModuleLabel
          icon={Layers}
          line1="PITCH"
          line2="GENERATION"
        />
      </div>
    </div>
  );
};
