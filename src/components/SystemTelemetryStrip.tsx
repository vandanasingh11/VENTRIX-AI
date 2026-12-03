import React from 'react';

interface TelemetryStripProps {
  kernel?: string;
  cluster?: string;
  syncRate?: string;
  cycle?: string;
  statusBadge?: string;
}

export const SystemTelemetryStrip: React.FC<TelemetryStripProps> = ({
  kernel = 'v4.88-PROD',
  cluster = 'US-EAST-ORBIT-09',
  syncRate = '99.98% SYNC',
  cycle = '#8849-01',
  statusBadge = 'LIVE TELEMETRY FEED',
}) => {
  return (
    <div className="w-full h-7 border-b border-[#23465E]/70 flex items-center justify-between font-mono text-[9px] tracking-widest text-[#91A9BC] uppercase select-none">
      <div className="flex items-center gap-3 overflow-hidden text-ellipsis whitespace-nowrap">
        <span className="flex items-center gap-1.5 text-[#79D7FF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#79D7FF] animate-pulse"></span>
          CORE_KERNEL: {kernel}
        </span>
        <span className="text-[#23465E]">|</span>
        <span className="hidden sm:inline-block">CLUSTER // {cluster}</span>
        <span className="text-[#23465E] hidden sm:inline-block">|</span>
        <span className="text-[#36C7A3]">
          SYNTHETIC RUNTIME: <strong className="font-semibold text-[#79D7FF]">{syncRate}</strong>
        </span>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden md:inline-block text-[#91A9BC]">SIM_CYCLE: {cycle}</span>
        <span className="bg-[#122538] px-2 py-0.5 text-[#79D7FF] border border-[#23465E] text-[8px] font-semibold tracking-wider">
          {statusBadge}
        </span>
      </div>
    </div>
  );
};
