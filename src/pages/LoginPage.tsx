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
  AlertTriangle,
  ArrowRight,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setErrorMsg('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#DDD8C8] bg-[#FCFBF8] shadow-xl">
        {/* Left Architectural Forest Green Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 border-r border-[#2C4437] bg-[#17251F]">
          <div className="absolute inset-0 pointer-events-none">
            <CyberImage
              src={VISUAL_ASSETS.secureVaultAccess}
              alt="Secure enterprise access vestibule"
              className="w-full h-full"
              imgClassName="w-full h-full object-cover opacity-35"
              overlayClassName="bg-gradient-to-t from-[#17251F] via-[#17251F]/80 to-[#17251F]/55"
            />
          </div>

          <div className="relative space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
              <Shield className="w-4 h-4" />
              <span>PhishShield Access</span>
            </div>
            <h2 className="text-2xl font-bold text-[#FCFBF8] leading-tight">
              Enterprise Threat Console Authentication
            </h2>
          </div>

          <div className="relative space-y-3 pt-10">
            {[
              'Salted bcrypt password verification',
              'Isolated per-analyst scan history & audit logs',
              'Signed JWT bearer session validation',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-[#E8E5D9]">
                <CheckCircle2 className="w-4 h-4 text-[#B5C99A] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sign In Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-[0.14em] text-[#264D32] font-semibold">
              Analyst Workspace
            </div>
            <h1 className="text-2xl font-bold text-[#17251F] tracking-tight">Sign In to PhishShield</h1>
            <p className="text-xs sm:text-sm text-[#4B5B51]">
              Access your personal threat dashboard, saved scan records, and security audit log.
            </p>
          </div>

          {/* 1-Click Evaluator Demo Credentials */}
          <div className="p-3.5 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#264D32] font-semibold uppercase tracking-wider">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Instant Demo Credentials</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemoFill('demo@phishshield.security')}
                className="px-3 py-2 bg-[#FCFBF8] hover:bg-[#EFF4E8] rounded-lg text-[#4B5B51] font-mono text-[11px] text-left border border-[#DDD8C8] hover:border-[#263B30] transition-colors"
              >
                <strong className="block text-[#17251F]">Demo Lead</strong>
                demo@phishshield.security
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('aqsaturk66@gmail.com')}
                className="px-3 py-2 bg-[#FCFBF8] hover:bg-[#EFF4E8] rounded-lg text-[#4B5B51] font-mono text-[11px] text-left border border-[#DDD8C8] hover:border-[#263B30] transition-colors"
              >
                <strong className="block text-[#17251F]">Evaluator Account</strong>
                aqsaturk66@gmail.com
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-xs font-medium flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#B4433B]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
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
                  placeholder="name@organization.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#264D32] hover:text-[#17251F]">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66756C] hover:text-[#17251F]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-[#FCFBF8] bg-[#17251F] hover:bg-[#263B30] transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In Securely'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#E5E1D5] text-center text-xs text-[#4B5B51]">
            Need an analyst account?{' '}
            <Link to="/register" className="text-[#264D32] hover:text-[#17251F] font-semibold">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
