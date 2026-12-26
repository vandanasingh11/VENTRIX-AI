import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

interface LoginFormProps {
  onForgotPassword: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onForgotPassword }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState(() => localStorage.getItem('ventrix_remembered_email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [slowServer, setSlowServer] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    setLoading(true);
    setSlowServer(false);
    const wakeTimer = window.setTimeout(() => setSlowServer(true), 4000);
    try {
      const res = await login(email, password);
      if (res.success) {
        if (rememberMe) {
          localStorage.setItem('ventrix_remembered_email', email.trim());
        } else {
          localStorage.removeItem('ventrix_remembered_email');
        }
        const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
        const target =
          fromPath && fromPath.startsWith('/') && !fromPath.startsWith('//') && fromPath !== '/login' && fromPath !== '/auth'
            ? fromPath
            : '/dashboard';
        navigate(target, { replace: true });
      } else {
        setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setErrorMessage('Connection failed. Please ensure the backend server is active.');
    } finally {
      window.clearTimeout(wakeTimer);
      setSlowServer(false);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full gap-4 mt-5">
      {/* Cold-start notice for sleeping free-tier backend */}
      {loading && slowServer && (
        <div className="p-2.5 bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#79D7FF] text-[11px] font-mono rounded">
          Waking up backend server — free-tier hosting may take 30–50 seconds on the first request.
        </div>
      )}

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 bg-[#FF453A]/10 border border-[#FF453A]/40 text-[#FF857F] text-[12px] font-mono rounded">
          <AlertCircle size={15} className="flex-shrink-0 text-[#FF453A]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Email Address Input */}
      <div className="flex flex-col gap-1.5">
        <div className="relative flex items-center">
          <div className="absolute left-4 text-[#607D94] pointer-events-none">
            <Mail size={18} />
          </div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
            className="w-full h-[52px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-4 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-1.5">
        <div className="relative flex items-center">
          <div className="absolute left-4 text-[#607D94] pointer-events-none">
            <Lock size={18} />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full h-[52px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-12 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 text-[#607D94] hover:text-[#00E5FF] transition-colors p-1"
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* Remember Me & Forgot Password Row */}
      <div className="flex items-center justify-between mt-0.5 select-none text-[12.5px]">
        <label className="flex items-center gap-2 cursor-pointer text-[#8B9EB0] hover:text-[#CAEDFF] transition-colors">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded bg-[#071728] border border-[#1C354A] text-[#00E5FF] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#00E5FF]"
          />
          <span className="font-geist">Remember me</span>
        </label>

        <button
          type="button"
          onClick={onForgotPassword}
          className="text-[#00F0FF] hover:text-[#79D7FF] font-geist hover:underline transition-colors"
        >
          Forgot password?
        </button>
      </div>

      {/* Primary Action Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full h-[54px] mt-2 flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#70E6FF] via-[#5CE1E6] to-[#38BDF8] hover:brightness-110 active:scale-[0.99] text-[#031525] font-space font-bold text-[15px] rounded shadow-[0_0_20px_rgba(92,225,230,0.35)] transition-all duration-200 select-none disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin text-[#031525]" />
            <span>AUTHENTICATING...</span>
          </>
        ) : (
          <>
            <LogIn size={18} strokeWidth={2.5} />
            <span>Log In</span>
          </>
        )}
      </button>
    </form>
  );
};
