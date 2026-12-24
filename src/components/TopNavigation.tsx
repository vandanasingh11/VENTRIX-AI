import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export const TopNavigation: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'AI Workspace', path: '/workspace' },
    { label: 'Intelligence Report', path: '/report' },
    { label: 'Decision Lab', path: '/decision-lab' },
    { label: 'Pitch Studio', path: '/pitch-studio' },
  ];

  const searchableItems = [
    { title: 'CampusBite (Target #CB-884)', desc: 'Active Hyperlocal FoodTech Validation', path: '/dashboard' },
    { title: 'New Startup Validation Form', desc: 'Initialize AI Agent Analysis', path: '/workspace' },
    { title: 'Live AI Agent Orchestrator', desc: 'Real-time 9-Agent Synthesis Pipeline', path: '/workspace' },
    { title: 'Intelligence Report & Feasibility', desc: 'TAM/SAM/SOM, SWOT, Evidence Audit', path: '/report' },
    { title: 'Financial Forecast & Projections', desc: '12-Month Break-even & Cashflow', path: '/decision-lab?tab=financial' },
    { title: 'Monte Carlo Risk Simulation', desc: '5,000 Iteration Gaussian Dispersion', path: '/decision-lab?tab=risk' },
    { title: 'AI Dialectic Debate Arena', desc: 'Bull VC vs. Bear VC Debate & Verdict', path: '/decision-lab?tab=debate' },
    { title: 'Pitch Deck Studio (10 Slides)', desc: '16:9 Investor Presentation Export', path: '/pitch-studio' },
  ];

  const filteredItems = searchableItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#050D17]/95 backdrop-blur-md border-b border-[#23465E]">
      <div className="w-full max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
        {/* Ventrix AI Official Brand */}
        <div
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 shrink-0 cursor-pointer select-none"
        >
          <div className="w-8 h-8 bg-[#0B1928] border border-[#23465E] flex items-center justify-center p-0.5 overflow-hidden shadow-[0_0_10px_rgba(121,215,255,0.2)]">
            <img
              src="/ventrix-icon.png"
              alt="Ventrix AI"
              className="w-full h-full object-contain select-none"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-space text-[15px] font-bold tracking-tight uppercase text-[#E8F3FA]">
                VENTRIX AI
              </span>
              <span className="font-mono text-[9px] text-[#79D7FF] bg-[#122538] px-1 py-0.5 border border-[#23465E] uppercase font-semibold">
                V2.4
              </span>
            </div>
            <span className="font-mono text-[9px] text-[#91A9BC] uppercase tracking-widest leading-none">
              DECODE YOUR NEXT VENTURE
            </span>
          </div>
        </div>

        {/* 5 Primary Navigation Destinations */}
        <nav className="hidden lg:flex items-center gap-1 font-mono text-[11px] tracking-wider uppercase h-14">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative px-3.5 h-full flex items-center transition-colors ${
                  isActive
                    ? 'text-[#79D7FF] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#79D7FF]'
                    : 'text-[#91A9BC] hover:text-[#E8F3FA]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls & User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Functional Search Bar */}
          <div ref={searchRef} className="relative hidden sm:block">
            <div className="flex items-center gap-2 bg-[#0B1928] border border-[#23465E] px-2.5 py-1 focus-within:border-[#79D7FF] transition-colors">
              <span className="material-symbols-outlined text-[#91A9BC] text-[15px]">search</span>
              <input
                className="bg-transparent text-[#E8F3FA] font-mono text-[10px] placeholder:text-[#91A9BC]/70 focus:outline-none w-36 uppercase tracking-wider"
                placeholder="SEARCH RUNS &amp; NODES..."
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
              />
              <span className="font-mono text-[8px] text-[#91A9BC] bg-[#122538] px-1 py-0.5 border border-[#23465E]/60">
                SEARCH
              </span>
            </div>

            {/* Search Dropdown Results */}
            {showSearchDropdown && (
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-[#07121F] border border-[#23465E] shadow-2xl p-2 z-50 font-mono text-[11px] max-h-72 overflow-y-auto">
                <div className="px-2 py-1 text-[9px] text-[#91A9BC] uppercase border-b border-[#23465E]/60 flex justify-between">
                  <span>NAVIGATE TO MODULE</span>
                  <span>{filteredItems.length} RESULTS</span>
                </div>
                <div className="flex flex-col gap-1 mt-1">
                  {filteredItems.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        navigate(item.path);
                        setShowSearchDropdown(false);
                        setSearchQuery('');
                      }}
                      className="p-2 hover:bg-[#122538] cursor-pointer transition-colors border border-transparent hover:border-[#79D7FF]/30 flex flex-col"
                    >
                      <span className="text-[#E8F3FA] font-semibold text-[11px]">{item.title}</span>
                      <span className="text-[#91A9BC] text-[9px] font-geist truncate">{item.desc}</span>
                    </div>
                  ))}
                  {filteredItems.length === 0 && (
                    <div className="p-3 text-center text-[#91A9BC] text-[10px]">
                      No matching modules found for "{searchQuery}"
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Functional Notification Bell */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex items-center justify-center w-7 h-7 bg-[#0B1928] border border-[#23465E] text-[#91A9BC] hover:text-[#79D7FF] hover:border-[#79D7FF] transition-colors cursor-pointer"
              title="Telemetry Notifications"
            >
              <span className="material-symbols-outlined text-[16px]">notifications</span>
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#79D7FF] rounded-full animate-pulse"></span>
            </button>

            {/* Notifications Popover */}
            {showNotifications && (
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-[#07121F] border border-[#23465E] shadow-2xl p-3 z-50 font-mono text-[11px]">
                <div className="flex items-center justify-between pb-2 border-b border-[#23465E] text-[10px]">
                  <span className="text-[#CAEDFF] font-semibold uppercase flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#36C7A3]"></span>
                    SYSTEM TELEMETRY FEED
                  </span>
                  <span className="text-[#36C7A3]">4 ACTIVE</span>
                </div>
                <div className="flex flex-col gap-2 mt-2 max-h-64 overflow-y-auto">
                  <div className="p-2 bg-[#0B1928] border border-[#23465E] flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#79D7FF]">
                      <span>MONTE CARLO ENGINE</span>
                      <span>JUST NOW</span>
                    </div>
                    <span className="text-[#E8F3FA] text-[10px] font-geist">
                      5,000 runs converged with stochastic variance σ &lt; 0.05.
                    </span>
                  </div>
                  <div className="p-2 bg-[#0B1928] border border-[#23465E] flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#36C7A3]">
                      <span>SQLITE DATABASE</span>
                      <span>SYNCED</span>
                    </div>
                    <span className="text-[#E8F3FA] text-[10px] font-geist">
                      WAL Mode active (30s busy timeout). All 22 tables verified.
                    </span>
                  </div>
                  <div className="p-2 bg-[#0B1928] border border-[#23465E] flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#E3B66B]">
                      <span>PITCH DECK GENERATOR</span>
                      <span>READY</span>
                    </div>
                    <span className="text-[#E8F3FA] text-[10px] font-geist">
                      10 slides formatted for 16:9 widescreen PPTX export.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-full mt-2.5 py-1 bg-[#122538] hover:bg-[#1A364B] text-[#79D7FF] text-[10px] uppercase font-semibold text-center border border-[#23465E] transition-colors cursor-pointer"
                >
                  DISMISS FEED
                </button>
              </div>
            )}
          </div>

          {/* Theme Mode Toggle (Light / Dark) */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-7 h-7 bg-[#0B1928] border border-[#23465E] text-[#91A9BC] hover:text-[#79D7FF] hover:border-[#79D7FF] transition-colors cursor-pointer select-none"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme Mode"
          >
            {theme === 'dark' ? (
              <Sun size={15} className="text-[#E3B66B]" />
            ) : (
              <Moon size={15} className="text-[#087EAC]" />
            )}
          </button>

          {/* Functional User Profile Modal / Drawer Trigger */}
          <div ref={profileRef} className="relative">
            <div
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="flex items-center gap-2 pl-1 border-l border-[#23465E] cursor-pointer hover:opacity-90 select-none"
              title="System Operator VX-889"
            >
              <div className="hidden xl:flex flex-col text-right">
                <span className="font-mono text-[10px] text-[#79D7FF] leading-tight font-semibold">SYS_OP</span>
                <span className="font-mono text-[9px] text-[#91A9BC] leading-none">VX-889</span>
              </div>
              <div className="w-7 h-7 rounded-full bg-[#79D7FF] text-[#050D17] font-mono font-bold flex items-center justify-center text-[11px] shadow-[0_0_8px_rgba(121,215,255,0.4)]">
                VX
              </div>
            </div>

            {/* Profile & Engine Status Dropdown */}
            {showProfileModal && (
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-[#07121F] border border-[#23465E] shadow-2xl p-3 z-50 font-mono text-[11px]">
                <div className="flex items-center gap-2 pb-2.5 border-b border-[#23465E]">
                  <div className="w-8 h-8 rounded bg-[#79D7FF] text-[#050D17] font-bold flex items-center justify-center text-[12px]">
                    VX
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#E8F3FA] font-bold text-[12px]">SYS_OP // VX-889</span>
                    <span className="text-[#36C7A3] text-[9px]">MISSION CONTROL PRIVILEGES</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 my-2.5 text-[10px]">
                  <div className="flex justify-between py-1 border-b border-[#23465E]/40">
                    <span className="text-[#91A9BC]">DATABASE:</span>
                    <span className="text-[#79D7FF] font-semibold">SQLite (WAL Mode)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#23465E]/40">
                    <span className="text-[#91A9BC]">API ENGINE:</span>
                    <span className="text-[#36C7A3] font-semibold">FastAPI v2.4</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#23465E]/40">
                    <span className="text-[#91A9BC]">LATENCY:</span>
                    <span className="text-[#78FFD8]">18ms (Nominal)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#91A9BC]">ACTIVE VENTURE:</span>
                    <span className="text-[#E8F3FA]">CampusBite</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 mt-2">
                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      navigate('/dashboard');
                    }}
                    className="w-full py-1.5 bg-[#79D7FF] hover:bg-[#9fe3ff] text-[#050D17] text-[10px] font-bold uppercase tracking-wider text-center transition-colors cursor-pointer"
                  >
                    RETURN TO DASHBOARD
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      logout();
                      navigate('/login', { replace: true });
                    }}
                    className="w-full py-1 bg-[#122538] hover:bg-[#1A364B] text-[#CAEDFF] border border-[#23465E] text-[10px] font-semibold uppercase tracking-wider text-center transition-colors cursor-pointer"
                  >
                    LOG OUT
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex items-center justify-center w-7 h-7 bg-[#0B1928] border border-[#23465E] text-[#91A9BC] hover:text-[#79D7FF] transition-colors cursor-pointer"
            title="Toggle Navigation Menu"
          >
            <span className="material-symbols-outlined text-[18px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#07121F] border-b border-[#23465E] px-6 py-3 font-mono text-[12px] flex flex-col gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `p-2 border transition-colors flex items-center justify-between ${
                  isActive
                    ? 'bg-[#122538] border-[#79D7FF] text-[#79D7FF] font-bold'
                    : 'bg-[#0B1928] border-[#23465E] text-[#91A9BC] hover:text-[#E8F3FA]'
                }`
              }
            >
              <span>{item.label}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};
