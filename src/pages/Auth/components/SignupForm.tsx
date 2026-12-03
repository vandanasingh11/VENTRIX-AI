import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiService } from '../../../services/api';

interface SignupFormProps {
  onSuccess: () => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onSuccess }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!fullName || !email || !password || !confirmPassword) {
      setErrorMessage('Please fill in all registration fields.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    if (!termsAccepted) {
      setErrorMessage('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiService.register(fullName, email, password);
      if (res.success) {
        setSuccessMessage('Account created successfully! Switching to login...');
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        setErrorMessage(res.error || 'Registration failed. A user with this email may already exist.');
      }
    } catch {
      setErrorMessage('Connection failed. Please ensure the backend server is active.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full gap-3.5 mt-4">
      {/* Error Alert */}
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 bg-[#FF453A]/10 border border-[#FF453A]/40 text-[#FF857F] text-[12px] font-mono rounded">
          <AlertCircle size={15} className="flex-shrink-0 text-[#FF453A]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Success Alert */}
      {successMessage && (
        <div className="flex items-center gap-2 p-3 bg-[#36C7A3]/10 border border-[#36C7A3]/40 text-[#78FFD8] text-[12px] font-mono rounded">
          <CheckCircle2 size={15} className="flex-shrink-0 text-[#36C7A3]" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Full Name */}
      <div className="relative flex items-center">
        <div className="absolute left-4 text-[#607D94] pointer-events-none">
          <User size={18} />
        </div>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          required
          className="w-full h-[48px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-4 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
        />
      </div>

      {/* Email Address */}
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
          className="w-full h-[48px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-4 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
        />
      </div>

      {/* Password */}
      <div className="relative flex items-center">
        <div className="absolute left-4 text-[#607D94] pointer-events-none">
          <Lock size={18} />
        </div>
        <input
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min. 8 characters)"
          required
          className="w-full h-[48px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-12 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 text-[#607D94] hover:text-[#00E5FF] transition-colors p-1"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {/* Confirm Password */}
      <div className="relative flex items-center">
        <div className="absolute left-4 text-[#607D94] pointer-events-none">
          <Lock size={18} />
        </div>
        <input
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm password"
          required
          className="w-full h-[48px] bg-[#071728]/80 border border-[#1C354A] focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF]/40 rounded pl-12 pr-4 text-[#E8F3FA] placeholder-[#577287] font-geist text-[14px] outline-none transition-all duration-200"
        />
      </div>

      {/* Terms & Privacy */}
      <label className="flex items-center gap-2 mt-0.5 cursor-pointer text-[#8B9EB0] select-none text-[12px]">
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="w-4 h-4 rounded bg-[#071728] border border-[#1C354A] text-[#00E5FF] focus:ring-0 cursor-pointer accent-[#00E5FF]"
        />
        <span className="font-geist">
          I accept the <span className="text-[#00E5FF] hover:underline">Terms of Service</span> and{' '}
          <span className="text-[#00E5FF] hover:underline">Privacy Policy</span>
        </span>
      </label>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full h-[52px] mt-1.5 flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#70E6FF] via-[#5CE1E6] to-[#38BDF8] hover:brightness-110 active:scale-[0.99] text-[#031525] font-space font-bold text-[15px] rounded shadow-[0_0_20px_rgba(92,225,230,0.35)] transition-all duration-200 select-none disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin text-[#031525]" />
            <span>CREATING ACCOUNT...</span>
          </>
        ) : (
          <>
            <UserPlus size={18} strokeWidth={2.5} />
            <span>Create Account</span>
          </>
        )}
      </button>
    </form>
  );
};
