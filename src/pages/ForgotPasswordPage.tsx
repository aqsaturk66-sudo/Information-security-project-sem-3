import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.ts';
import { KeyRound, Mail, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.forgotPassword({ email: email.trim() });
      setSubmitted(true);
      if (data.demoResetToken) {
        setDemoToken(data.demoResetToken);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Service currently unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 animate-fade-in">
      <div className="w-full max-w-md bg-[#FCFBF8] border border-[#DDD8C8] rounded-2xl p-8 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#17251F] text-[#B5C99A] flex items-center justify-center mx-auto">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-[#17251F] tracking-tight">Account Recovery</h1>
          <p className="text-xs text-[#4B5B51]">
            Enter your registered email address to request password reset instructions
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#B4433B]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submitted ? (
          <div className="p-5 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-[#EFF4E8] text-[#264D32] border border-[#C8D8B8] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#17251F]">Reset Request Dispatched</h3>
            <p className="text-xs text-[#35453C] leading-relaxed">
              If an account matches <strong className="text-[#17251F]">{email}</strong>, a secure password reset token has been dispatched. For security, we do not confirm whether an account exists.
            </p>

            {demoToken && (
              <div className="pt-2">
                <Link
                  to={`/reset-password?token=${demoToken}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#FCFBF8] bg-[#17251F] hover:bg-[#263B30] transition-colors"
                >
                  <span>Proceed to Reset Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <div className="pt-3 border-t border-[#E2DDD0]">
              <Link to="/login" className="text-xs font-semibold text-[#264D32] hover:text-[#17251F]">
                Return to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                Registered Email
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-[#FCFBF8] bg-[#17251F] hover:bg-[#263B30] transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <span>{loading ? 'Dispatching Token...' : 'Send Reset Instructions'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 text-center">
              <Link to="/login" className="text-xs font-medium text-[#4B5B51] hover:text-[#17251F]">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
