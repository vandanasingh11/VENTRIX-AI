import React from 'react';
import { LucideIcon } from 'lucide-react';

interface IntelligenceModuleLabelProps {
  icon: LucideIcon;
  line1: string;
  line2: string;
  className?: string;
}

export const IntelligenceModuleLabel: React.FC<IntelligenceModuleLabelProps> = ({
  icon: Icon,
  line1,
  line2,
  className = '',
}) => {
  return (
    <div
      className={`w-[195px] h-[52px] flex items-center gap-3 px-3.5 py-2 bg-[#051524]/90 border border-[#00E5FF]/40 hover:border-[#00E5FF]/90 rounded-md backdrop-blur-md shadow-[0_0_12px_rgba(0,229,255,0.12)] select-none transition-all duration-300 ${className}`}
    >
      {/* Cyan Icon */}
      <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 text-[#00E5FF]">
        <Icon size={18} strokeWidth={2.2} />
      </div>

      {/* Readable 12-14px Typography (2-line stacked) */}
      <div className="flex flex-col text-left font-space leading-[1.18] tracking-wider uppercase text-[12px] font-bold overflow-hidden">
        <span className="text-[#F0F6FC] truncate">{line1}</span>
        <span className="text-[#F0F6FC] truncate">{line2}</span>
      </div>
    </div>
  );
};
