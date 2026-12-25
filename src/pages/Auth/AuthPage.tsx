import React from 'react';
import { BrandIdentity } from './components/BrandIdentity';
import { IntelligenceCore } from './components/IntelligenceCore';
import { AuthPanel } from './components/AuthPanel';

export const AuthPage: React.FC = () => {
  return (
    <div className="relative w-full min-h-screen lg:h-screen bg-[#020B15] text-[#D8E3F6] flex flex-col justify-between overflow-x-hidden lg:overflow-hidden select-none font-sans">
      {/* =========================================================================
          BACKGROUND HUD GRID, DOTTED PATTERNS & RESTYLED AMBIENT LIGHTING
          ========================================================================= */}
      {/* 1. Subtle Radial Ambient Lighting */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#00F0FF]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#0077B6]/8 rounded-full blur-[120px] pointer-events-none" />

      {/* 2. Technical Aerospace Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="auth-grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00E5FF" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid-pattern)" />
        </svg>
      </div>

      {/* 3. Screen Edge Technical Corner Accents */}
      <div className="hidden lg:block absolute top-4 left-4 w-4 h-4 border-t border-l border-[#00E5FF]/40 pointer-events-none" />
      <div className="hidden lg:block absolute top-4 right-4 w-4 h-4 border-t border-r border-[#00E5FF]/40 pointer-events-none" />
      <div className="hidden lg:block absolute bottom-4 left-4 w-4 h-4 border-b border-l border-[#00E5FF]/40 pointer-events-none" />
      <div className="hidden lg:block absolute bottom-4 right-4 w-4 h-4 border-b border-r border-[#00E5FF]/40 pointer-events-none" />

      {/* 4. Peripheral Telemetry Watermark */}
      <div className="hidden lg:flex absolute top-3 left-10 items-center gap-3 font-mono text-[9px] text-[#557388] tracking-widest uppercase pointer-events-none">
        <span>SECURITY PROTOCOL: TLS 1.3 // SHA-256</span>
        <span>|</span>
        <span>NODE: US-EAST-ORBIT-09</span>
      </div>
      <div className="hidden lg:flex absolute top-3 right-10 items-center gap-2 font-mono text-[9px] text-[#557388] tracking-widest uppercase pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
        <span className="text-[#00F0FF]">SYSTEM CORE: SYNCHRONIZED</span>
      </div>

      {/* =========================================================================
          MAIN SPLIT VIEW CONTAINER: LEFT (56%) | RIGHT (44%)
          ========================================================================= */}
      <main className="relative z-10 w-full max-w-[1680px] mx-auto flex-1 flex flex-col lg:flex-row items-center justify-between px-4 sm:px-10 lg:px-14 py-4 sm:py-6 lg:py-4 gap-5 sm:gap-8">
        
        {/* =======================================================================
            LEFT SECTION (~56% WIDTH): BRANDING & CRYSTAL INTELLIGENCE CORE
            ======================================================================= */}
        <section className="w-full lg:w-[56%] flex flex-col justify-between items-center lg:items-start h-auto lg:h-full max-h-[860px] py-0 lg:py-2">
          {/* Top Left Branding */}
          <div className="w-full flex justify-center lg:justify-start">
            <BrandIdentity />
          </div>

          {/* Centerpiece: Symmetrical Crystal Cube with 3-Row Module Labels */}
          <div className="w-full flex-1 flex items-center justify-center my-2 lg:my-0">
            <div className="w-full flex items-center justify-center lg:scale-[0.85] xl:scale-100 transition-transform origin-center">
              <IntelligenceCore />
            </div>
          </div>

          {/* Bottom Left Minimal Status Indicator */}
          <div className="w-full hidden lg:flex items-center gap-3 font-mono text-[10px] text-[#557388] tracking-wider uppercase">
            <span className="text-[#00E5FF]/80">VENTRIX ENGINE V2.4</span>
            <span>//</span>
            <span>MULTI-AGENT REASONING FRAMEWORK</span>
          </div>
        </section>

        {/* =======================================================================
            RIGHT SECTION (~44% WIDTH): AUTHENTICATION PANEL
            ======================================================================= */}
        <section className="w-full lg:w-[44%] flex items-center justify-center h-auto lg:h-full max-h-[860px] py-0 lg:py-2">
          <AuthPanel />
        </section>

      </main>

      {/* =========================================================================
          BOTTOM SYSTEM STRIP
          ========================================================================= */}
      <footer className="relative z-10 w-full border-t border-[#122538] bg-[#020B15]/90 py-3 sm:py-2 px-4 sm:px-6">
        <div className="w-full max-w-[1680px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-2 font-mono text-[10px] text-[#557388] uppercase tracking-wider text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span>VENTRIX AI PLATFORM</span>
            <span>•</span>
            <span>DECODE YOUR NEXT VENTURE</span>
          </div>
          <div className="flex items-center justify-center gap-3 sm:gap-4 text-[#446074] flex-wrap">
            <span className="hover:text-[#00E5FF] cursor-pointer transition-colors">Privacy Notice</span>
            <span className="hover:text-[#00E5FF] cursor-pointer transition-colors">Security Audit</span>
            <span className="hover:text-[#00E5FF] cursor-pointer transition-colors">Operator Helpdesk</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthPage;
