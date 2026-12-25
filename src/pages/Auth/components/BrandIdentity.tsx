import React from 'react';

export const BrandIdentity: React.FC = () => {
  return (
    <div className="flex flex-col select-none">
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Ventrix Metallic V + Crystal Cube Logo */}
        <div className="relative w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 flex items-center justify-center">
          <img
            src="/ventrix-icon.png"
            alt="Ventrix AI Mark"
            className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(0,240,255,0.4)]"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/Ventrix AI Neon Cube Logo.png';
            }}
          />
        </div>

        {/* Wordmark and Tagline */}
        <div className="flex flex-col">
          <div className="flex items-center font-space text-[22px] sm:text-[26px] font-bold tracking-wider leading-none">
            <span className="text-white">VENTRIX</span>
            <span className="text-[#00F0FF] ml-2 drop-shadow-[0_0_10px_rgba(0,240,255,0.6)]">AI</span>
          </div>
          <span className="text-[#91A9BC] font-mono text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.25em] uppercase font-medium mt-1.5 leading-none">
            STARTUP INTELLIGENCE PLATFORM
          </span>
        </div>
      </div>

      {/* Thin illuminated cyan divider line */}
      <div className="w-full max-w-[380px] h-[1px] bg-gradient-to-r from-[#00F0FF]/80 via-[#00F0FF]/30 to-transparent mt-2.5 sm:mt-3.5 shadow-[0_0_8px_rgba(0,240,255,0.4)]" />
    </div>
  );
};
