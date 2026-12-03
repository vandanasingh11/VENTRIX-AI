import React from 'react';

interface CrystalCubeVisualProps {
  size?: 'sm' | 'md' | 'lg' | 'dominant';
  showOverlays?: boolean;
  showCoordinates?: boolean;
  statusText?: string;
  className?: string;
}

export const CrystalCubeVisual: React.FC<CrystalCubeVisualProps> = ({
  size = 'dominant',
  showOverlays = true,
  showCoordinates = true,
  statusText = 'READY FOR SYNTHESIS',
  className = '',
}) => {
  const cubeImageSrc = '/crystal-cube.png';

  const sizeClasses = {
    sm: 'w-[180px] h-[180px]',
    md: 'w-[260px] h-[260px]',
    lg: 'w-[340px] h-[340px]',
    dominant: 'w-[360px] h-[360px] sm:w-[420px] sm:h-[420px] lg:w-[460px] lg:h-[460px]',
  };

  return (
    <div className={`cube-stage relative flex items-center justify-center overflow-hidden select-none ${className}`}>
      {/* Background Coordinate Markings & Crosshairs */}
      {showCoordinates && (
        <>
          <div className="absolute top-3 left-4 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
            GRID // 0x4F.991 // ELEVATION +42.1°
          </div>
          <div className="absolute top-3 right-4 font-mono text-[9px] text-[#79D7FF]/60 tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#79D7FF] animate-pulse"></span>
            HOLOGRAPHIC PROJECTION
          </div>
          <div className="absolute bottom-3 left-4 font-mono text-[9px] text-[#91A9BC]/50 tracking-wider">
            VECTOR_SYNC: 99.4% // AZIMUTH 128.4°
          </div>
          <div className="absolute bottom-3 right-4 font-mono text-[9px] text-[#36C7A3] tracking-wider">
            {statusText}
          </div>
        </>
      )}

      {/* Ambient Cyan Glow Emitter behind the floating crystal */}
      <div className="absolute w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] bg-[#79D7FF]/15 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      {/* Subtle Aerospace Coordinate Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
        <svg height="100%" width="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern height="32" id="cube-grid-pattern" patternUnits="userSpaceOnUse" width="32">
              <path className="text-[#79D7FF]" d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5"></path>
            </pattern>
          </defs>
          <rect fill="url(#cube-grid-pattern)" height="100%" width="100%"></rect>
        </svg>
      </div>

      {/* Dominant Seamlessly Blended & Animated Intelligence Cube Core */}
      <div className="relative z-10 flex items-center justify-center animate-cube-float">
        {/* Subtle Cyan Energy Core Pulse */}
        <div className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] bg-[#00F0FF]/15 rounded-full blur-2xl pointer-events-none animate-core-pulse"></div>

        {/* Ambient Slow-Drifting Cyan Energy Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-visible">
          <div className="absolute top-[22%] left-[24%] w-1.5 h-1.5 rounded-full bg-[#79D7FF] shadow-[0_0_8px_#79D7FF] animate-mote-1"></div>
          <div className="absolute top-[34%] right-[22%] w-1 h-1 rounded-full bg-[#00F0FF] shadow-[0_0_6px_#00F0FF] animate-mote-2"></div>
          <div className="absolute bottom-[28%] left-[28%] w-1 h-1 rounded-full bg-[#78FFD8] shadow-[0_0_6px_#78FFD8] animate-mote-3"></div>
          <div className="absolute bottom-[20%] right-[30%] w-1.5 h-1.5 rounded-full bg-[#79D7FF] shadow-[0_0_8px_#79D7FF] animate-mote-4"></div>
          <div className="absolute top-[52%] left-[16%] w-1 h-1 rounded-full bg-[#00F0FF] shadow-[0_0_6px_#00F0FF] animate-mote-2"></div>
          <div className="absolute bottom-[44%] right-[18%] w-1 h-1 rounded-full bg-[#78FFD8] shadow-[0_0_6px_#78FFD8] animate-mote-1"></div>
        </div>

        {/* Realistic Cube Image with Optical Light Sheen */}
        <div className="relative flex items-center justify-center">
          <img
            alt="Ventrix AI Optical Crystal Intelligence Cube"
            className={`${sizeClasses[size]} object-contain cube-blend select-none transition-transform duration-700 hover:scale-[1.02] drop-shadow-[0_0_32px_rgba(121,215,255,0.3)]`}
            src={cubeImageSrc}
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/crystal-cube-isolated.png';
            }}
          />

          {/* Subtle Diagonal Moving Light Sheen / Glass Reflection */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute w-[180%] h-[180%] -top-[40%] -left-[40%] bg-gradient-to-r from-transparent via-[#79D7FF]/25 to-transparent animate-light-sheen pointer-events-none"></div>
          </div>
        </div>

        {/* Sci-Fi Corner HUD Brackets */}
        <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#79D7FF]/60 pointer-events-none"></div>
        <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#79D7FF]/60 pointer-events-none"></div>
        <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#79D7FF]/60 pointer-events-none"></div>
        <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#79D7FF]/60 pointer-events-none"></div>
      </div>

      {/* OVERLAID TECHNICAL AGENT HUD LABELS WITH CYAN CONNECTOR LINES */}
      {showOverlays && (
        <>
          {/* Top Left Annotation */}
          <div className="hidden sm:flex absolute top-6 sm:top-8 left-4 sm:left-6 z-20 flex-col items-start font-mono pointer-events-none">
            <div className="bg-[#0B1928]/90 border border-[#79D7FF]/60 px-2.5 py-1.5 backdrop-blur-sm shadow-[0_0_15px_rgba(121,215,255,0.15)]">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>
                <span className="text-[10px] text-[#79D7FF] font-semibold uppercase tracking-wider">SYNTHESIS MATRIX // MULTI-MODAL</span>
              </div>
              <div className="text-[9px] text-[#91A9BC] mt-0.5">CONTEXT: 128k vTokens | REASONING: DENSE</div>
            </div>
            {/* Hairline SVG Connector */}
            <svg className="w-24 h-12 text-[#79D7FF]/70" fill="none" viewBox="0 0 96 48">
              <path d="M 0 0 L 50 0 L 90 40" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.25"></path>
              <circle cx="90" cy="40" fill="#79D7FF" r="2.5"></circle>
            </svg>
          </div>

          {/* Bottom Left Annotation */}
          <div className="hidden sm:flex absolute bottom-8 sm:bottom-10 left-4 sm:left-8 z-20 flex-col items-start font-mono pointer-events-none">
            {/* Hairline SVG Connector */}
            <svg className="w-28 h-12 text-[#36C7A3]/70" fill="none" viewBox="0 0 112 48">
              <circle cx="104" cy="4" fill="#36C7A3" r="2.5"></circle>
              <path d="M 104 4 L 60 44 L 0 44" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.25"></path>
            </svg>
            <div className="bg-[#0B1928]/90 border border-[#36C7A3]/60 px-2.5 py-1.5 backdrop-blur-sm shadow-[0_0_15px_rgba(54,199,163,0.15)]">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#36C7A3]"></span>
                <span className="text-[10px] text-[#36C7A3] font-semibold uppercase tracking-wider">LATENCY: 18ms // ULTRA-LOW</span>
              </div>
              <div className="text-[9px] text-[#91A9BC] mt-0.5">THROUGHPUT: 4.2k REQ/SEC ZERO-LOSS</div>
            </div>
          </div>

          {/* Top Right Annotation */}
          <div className="hidden sm:flex absolute top-6 sm:top-8 right-4 sm:right-6 z-20 flex-col items-end font-mono pointer-events-none">
            <div className="bg-[#0B1928]/90 border border-[#79D7FF]/60 px-2.5 py-1.5 backdrop-blur-sm text-right shadow-[0_0_15px_rgba(121,215,255,0.15)]">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-[10px] text-[#79D7FF] font-semibold uppercase tracking-wider">AGENT CONVERGENCE: 98.4%</span>
                <span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>
              </div>
              <div className="text-[9px] text-[#91A9BC] mt-0.5">CONSENSUS PROTOCOL: PBFT-VERIFIED</div>
            </div>
            {/* Hairline SVG Connector */}
            <svg className="w-24 h-12 text-[#79D7FF]/70" fill="none" viewBox="0 0 96 48">
              <path d="M 96 0 L 46 0 L 6 40" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.25"></path>
              <circle cx="6" cy="40" fill="#79D7FF" r="2.5"></circle>
            </svg>
          </div>

          {/* Bottom Right Annotation */}
          <div className="hidden sm:flex absolute bottom-8 sm:bottom-10 right-4 sm:right-8 z-20 flex-col items-end font-mono pointer-events-none">
            {/* Hairline SVG Connector */}
            <svg className="w-28 h-12 text-[#79D7FF]/70" fill="none" viewBox="0 0 112 48">
              <circle cx="8" cy="4" fill="#79D7FF" r="2.5"></circle>
              <path d="M 8 4 L 52 44 L 112 44" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.25"></path>
            </svg>
            <div className="bg-[#0B1928]/90 border border-[#79D7FF]/60 px-2.5 py-1.5 backdrop-blur-sm text-right shadow-[0_0_15px_rgba(121,215,255,0.15)]">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-[10px] text-[#79D7FF] font-semibold uppercase tracking-wider">REASONING DEPTH: L3</span>
                <span className="w-1.5 h-1.5 bg-[#79D7FF]"></span>
              </div>
              <div className="text-[9px] text-[#91A9BC] mt-0.5">SWOT VERIFIED // 36 DEBATE LOOPS</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
