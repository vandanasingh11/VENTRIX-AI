import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavigation } from './TopNavigation';

export const AppShell: React.FC = () => {
  return (
    <div className="bg-[#050D17] text-[#E8F3FA] font-geist min-h-screen flex flex-col justify-between selection:bg-[#79D7FF] selection:text-[#050D17]">
      <TopNavigation />

      {/* Main Routed Content */}
      <div className="flex-1 flex flex-col pt-14">
        <Outlet />
      </div>

      {/* Shared Aerospace Telemetry Footer */}
      <footer className="w-full bg-[#030810] border-t border-[#23465E]/70 py-2.5 px-6 shrink-0 z-30">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2 font-mono text-[10px] text-[#91A9BC] uppercase tracking-wider select-none">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-[#36C7A3]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3] animate-pulse"></span>
              TELEMETRY CORE: ONLINE
            </span>
            <span className="text-[#23465E]">/</span>
            <span className="hidden sm:inline">NODES: 9/9 SYNCHRONIZED</span>
            <span className="text-[#23465E] hidden sm:inline">/</span>
            <span>MEMORY: 1.42 GB // LATENCY: 18ms</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#79D7FF]">VENTRIX AI MISSION CONTROL v2.4</span>
            <span className="text-[#23465E]">|</span>
            <span className="text-[#91A9BC]/70">ALL SYSTEMS NOMINAL</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
