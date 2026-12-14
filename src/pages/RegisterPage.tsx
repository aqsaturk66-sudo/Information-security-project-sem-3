import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const checks = {
    length: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const strengthCount = Object.values(checks).filter(Boolean).length;
  const strengthPercentage = (strengthCount / 5) * 100;
  const isPasswordValid = checks.length && checks.hasUpper && checks.hasLower && checks.hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setErrorMsg('You must agree to the Security Terms & Privacy Policy to create an account.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Password confirmation does not match.');
      return;
    }

    if (!isPasswordValid) {
      setErrorMsg('Password does not fulfill cybersecurity complexity criteria.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await register({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        termsAccepted,
      });
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#DDD8C8] bg-[#FCFBF8] shadow-xl">
        {/* Left Forest Green Visual Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 border-r border-[#2C4437] bg-[#17251F]">
          <div className="absolute inset-0 pointer-events-none">
            <CyberImage
              src={VISUAL_ASSETS.secureVaultAccess}
              alt="Secure enterprise identity vault"
              className="w-full h-full"
              imgClassName="w-full h-full object-cover opacity-35"
              overlayClassName="bg-gradient-to-t from-[#17251F] via-[#17251F]/80 to-[#17251F]/55"
            />
          </div>

          <div className="relative space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
              <Shield className="w-4 h-4" />
              <span>Analyst Onboarding</span>
            </div>
            <h2 className="text-2xl font-bold text-[#FCFBF8] leading-tight">
              Deploy Your Personal PhishShield Workspace
            </h2>
          </div>

          <div className="relative space-y-3 pt-10">
            {[
              'Retain and filter URL & email inspection logs',
              'Track personal risk telemetry on your dashboard',
              'Export structured JSON threat reports anytime',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-[#E8E5D9]">
                <CheckCircle2 className="w-4 h-4 text-[#B5C99A] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-[0.14em] text-[#264D32] font-semibold">
              Account Registration
            </div>
            <h1 className="text-2xl font-bold text-[#17251F] tracking-tight">
              Create PhishShield Account
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5B51]">
              Configure your credentials with strong password entropy enforcement.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-xs font-medium flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#B4433B]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C]" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66756C] hover:text-[#17251F]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Password Strength Meter */}
            <div className="p-3.5 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#4B5B51] font-semibold">Password Entropy</span>
                <span
                  className={`font-mono font-bold ${
                    strengthCount >= 4
                      ? 'text-[#264D32]'
                      : strengthCount >= 3
                        ? 'text-[#8E5A16]'
                        : 'text-[#9E2F2A]'
                  }`}
                >
                  {strengthCount >= 4 ? 'Strong' : strengthCount >= 3 ? 'Moderate' : 'Weak'}
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#E2DDD0] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    strengthPercentage >= 80
                      ? 'bg-[#3E6B47]'
                      : strengthPercentage >= 60
                        ? 'bg-[#D99B50]'
                        : 'bg-[#B4433B]'
                  }`}
                  style={{ width: `${strengthPercentage}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                <div className={`flex items-center gap-1.5 ${checks.length ? 'text-[#264D32] font-semibold' : 'text-[#7A887E]'}`}>
                  <span>{checks.length ? '✓' : '○'}</span> At least 8 characters
                </div>
                <div className={`flex items-center gap-1.5 ${checks.hasUpper ? 'text-[#264D32] font-semibold' : 'text-[#7A887E]'}`}>
                  <span>{checks.hasUpper ? '✓' : '○'}</span> 1 uppercase (A-Z)
                </div>
                <div className={`flex items-center gap-1.5 ${checks.hasLower ? 'text-[#264D32] font-semibold' : 'text-[#7A887E]'}`}>
                  <span>{checks.hasLower ? '✓' : '○'}</span> 1 lowercase (a-z)
                </div>
                <div className={`flex items-center gap-1.5 ${checks.hasNumber ? 'text-[#264D32] font-semibold' : 'text-[#7A887E]'}`}>
                  <span>{checks.hasNumber ? '✓' : '○'}</span> 1 number (0-9)
                </div>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#35453C] cursor-pointer pt-1">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-[#B5B09E] accent-[#17251F]"
              />
              <span>
                I agree to the <strong className="text-[#17251F]">Terms of Service</strong> and acknowledge that PhishShield provides heuristic threat assessments rather than absolute guarantees.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-[#FCFBF8] bg-[#17251F] hover:bg-[#263B30] transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <span>{loading ? 'Registering Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#E5E1D5] text-center text-xs text-[#4B5B51]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#264D32] hover:text-[#17251F] font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
