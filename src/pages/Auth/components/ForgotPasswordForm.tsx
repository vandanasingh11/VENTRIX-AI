import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="flex flex-col w-full gap-4 mt-4 select-none">
      {submitted ? (
        <div className="flex flex-col items-center text-center p-6 bg-[#0E2235]/60 border border-[#00E5FF]/40 rounded gap-3 animate-fadeIn">
          <div className="w-12 h-12 rounded-full bg-[#36C7A3]/20 flex items-center justify-center text-[#36C7A3] shadow-[0_0_15px_rgba(54,199,163,0.3)]">
            <CheckCircle2 size={24} />
          </div>
          <h3 className="font-space font-bold text-white text-[16px]">Reset Instructions Dispatched</h3>
          <p className="font-geist text-[13px] text-[#91A9BC]">
            If an account is associated with <span className="text-[#CAEDFF] font-semibold">{email}</span>, a secure recovery sequence has been sent.
          </p>
          <button
            type="button"
            onClick={onBackToLogin}
            className="mt-3 flex items-center gap-2 text-[#00E5FF] hover:text-[#79D7FF] font-geist text-[13px] font-medium transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Return to Log In</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col w-full gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-geist text-[13px] text-[#91A9BC] leading-relaxed">
              Enter the email address tied to your Ventrix AI operator account to request a password reset dispatch.
            </p>
          </div>

          <div className="relative flex items-center">
            <div className="absolute left-4 text-[#607D94] pointer-events-none">
              <Mail size={18} />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full h-[52px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-4 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
            />
          </div>

          <button
            type="submit"
            className="w-full h-[54px] mt-2 flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#70E6FF] via-[#5CE1E6] to-[#38BDF8] hover:brightness-110 active:scale-[0.99] text-[#031525] font-space font-bold text-[15px] rounded shadow-[0_0_20px_rgba(92,225,230,0.35)] transition-all duration-200 select-none"
          >
            <Send size={16} />
            <span>Send Reset Link</span>
          </button>

          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center justify-center gap-2 text-[#8B9EB0] hover:text-[#00E5FF] font-geist text-[13px] transition-colors mt-2"
          >
            <ArrowLeft size={16} />
            <span>Back to Log In</span>
          </button>
        </form>
      )}
    </div>
  );
};
