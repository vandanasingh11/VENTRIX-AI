import React, { useState } from 'react';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { SocialAuthButtons } from './SocialAuthButtons';

export const AuthPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'forgot_password'>('login');

  const chamferClipStyle: React.CSSProperties = {
    clipPath:
      'polygon(22px 0%, calc(100% - 22px) 0%, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0% calc(100% - 22px), 0% 22px)',
  };

  return (
    <div className="relative w-full max-w-[480px] select-none mx-auto">
      {/* Outer Glow Ambient Aura */}
      <div
        style={chamferClipStyle}
        className="absolute -inset-1 bg-[#00E5FF]/15 blur-xl pointer-events-none"
      />

      {/* Chamfered Outer Border Wrapper (Provides the 1.5px illuminated cyan perimeter) */}
      <div
        style={chamferClipStyle}
        className="p-[1.5px] bg-gradient-to-b from-[#00E5FF] via-[#00E5FF]/80 to-[#0099FF] shadow-[0_0_30px_rgba(0,229,255,0.25)] transition-all duration-300"
      >
        {/* Inner Card Container */}
        <div
          style={chamferClipStyle}
          className="w-full bg-[#04111E]/95 backdrop-blur-xl px-5 py-6 sm:px-9 sm:py-9 flex flex-col items-center"
        >
          {/* =====================================================================
              HEADING SECTION WITH 4 CORNER HUD ACCENT BRACKETS
              ===================================================================== */}
          <div className="relative w-full max-w-[340px] px-4 sm:px-6 py-3 flex flex-col items-center justify-center text-center">
            {/* Top-Left Bracket */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#00E5FF]/80" />
            {/* Top-Right Bracket */}
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00E5FF]/80" />
            {/* Bottom-Left Bracket */}
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00E5FF]/80" />
            {/* Bottom-Right Bracket */}
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#00E5FF]/80" />

            {/* Title */}
            <h1 className="font-space text-[20px] sm:text-[24px] font-bold text-white tracking-tight leading-tight">
              Welcome to <span className="text-[#00F0FF] drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]">Ventrix AI</span>
            </h1>

            {/* Subtitle */}
            <p className="font-geist text-[13px] text-[#869EAF] mt-1 tracking-wide font-medium">
              Decode Your Next Venture.
            </p>
          </div>

          {/* =====================================================================
              AUTHENTICATION TABS: LOG IN / SIGN UP
              ===================================================================== */}
          {activeTab !== 'forgot_password' ? (
            <div className="w-full grid grid-cols-2 mt-5 sm:mt-6 border-b border-[#1C354A]">
              {/* Log In Tab */}
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`h-[44px] flex items-center justify-center font-space text-[13.5px] font-semibold transition-all relative ${
                  activeTab === 'login'
                    ? 'text-[#00F0FF] bg-[#00E5FF]/10'
                    : 'text-[#6F869A] hover:text-[#CAEDFF] bg-transparent'
                }`}
              >
                <span>Log In</span>
                {activeTab === 'login' && (
                  <div className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]" />
                )}
              </button>

              {/* Sign Up Tab */}
              <button
                type="button"
                onClick={() => setActiveTab('signup')}
                className={`h-[44px] flex items-center justify-center font-space text-[13.5px] font-semibold transition-all relative ${
                  activeTab === 'signup'
                    ? 'text-[#00F0FF] bg-[#00E5FF]/10'
                    : 'text-[#6F869A] hover:text-[#CAEDFF] bg-transparent'
                }`}
              >
                <span>Sign Up</span>
                {activeTab === 'signup' && (
                  <div className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]" />
                )}
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between mt-6 pb-2 border-b border-[#1C354A]">
              <span className="font-space text-[14px] font-semibold text-[#00F0FF]">
                Password Recovery
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className="font-geist text-[12px] text-[#869EAF] hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {/* =====================================================================
              ACTIVE VIEW FORM RENDER
              ===================================================================== */}
          {activeTab === 'login' && (
            <>
              <LoginForm onForgotPassword={() => setActiveTab('forgot_password')} />
              <SocialAuthButtons />
            </>
          )}

          {activeTab === 'signup' && (
            <>
              <SignupForm onSuccess={() => setActiveTab('login')} />
              <SocialAuthButtons />
            </>
          )}

          {activeTab === 'forgot_password' && (
            <ForgotPasswordForm onBackToLogin={() => setActiveTab('login')} />
          )}
        </div>
      </div>
    </div>
  );
};
