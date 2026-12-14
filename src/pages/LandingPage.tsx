import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.ts';
import { UrlAnalysisResult } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import { ScanningBeam } from '../components/CyberVisuals.tsx';
import {
  Shield,
  Link2,
  Mail,
  BookOpen,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Search,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Lock,
  Crosshair,
  FileSearch,
  Award,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [quickUrl, setQuickUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickResult, setQuickResult] = useState<UrlAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleQuickAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickUrl.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setQuickResult(null);
    try {
      const data: UrlAnalysisResult = await api.analyzeUrl({
        url: quickUrl.trim(),
        saveToHistory: Boolean(user),
      });
      setQuickResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to inspect URL. Verify the address format and retry.');
    } finally {
      setLoading(false);
    }
  };

  const verdictStyle = (level: UrlAnalysisResult['riskLevel']) => {
    if (level === 'HIGH') {
      return {
        border: 'border-[#B4433B]/50',
        bg: 'bg-[#3A201E]/90',
        text: 'text-[#F0A09A]',
        label: 'High Risk / Malicious',
      };
    }
    if (level === 'SUSPICIOUS') {
      return {
        border: 'border-[#D99B50]/50',
        bg: 'bg-[#362A1B]/90',
        text: 'text-[#E8BA7A]',
        label: 'Suspicious Indicators',
      };
    }
    return {
      border: 'border-[#B5C99A]/45',
      bg: 'bg-[#1F3528]/90',
      text: 'text-[#B5C99A]',
      label: 'Verified Low Risk',
    };
  };

  return (
    <div className="animate-fade-in">
      {/* HERO SECTION — Deep Forest Green Architectural Band */}
      <section className="relative overflow-hidden bg-[#17251F] border-b border-[#2C4437]">
        <div className="absolute inset-0 forest-grid-bg opacity-65 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#B5C99A]">
                <Shield className="w-4 h-4 shrink-0" />
                <span>PhishShield v2.4 · Enterprise Threat Intelligence</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[50px] font-bold text-[#FCFBF8] tracking-tight leading-[1.09]">
                Defend Your Digital World with Intelligent Threat Detection
              </h1>

              <p className="text-base sm:text-lg text-[#D5D8CE] leading-relaxed max-w-2xl">
                An intelligent cybersecurity platform built to expose phishing links, dissect social engineering emails, and strengthen practical digital defense.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/analyzer/url"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start Security Scan</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/threats"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#3B5748] bg-[#21342A] hover:bg-[#2A4235] text-[#F5F3EC] font-medium text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Threat Intelligence</span>
                </Link>
                {user && (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#B5C99A] hover:text-[#FCFBF8] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {/* Live Quick URL Inspection Sandbox */}
              <div className="pt-3 max-w-2xl">
                <div className="rounded-xl bg-[#1F3128] border border-[#324D3F] p-4 sm:p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#B8C4BA]">
                    <span>Instant URL Inspection Sandbox</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuickUrl('http://paypa1-secure-verify.login-update.xyz/auth?session=8921')
                      }
                      className="text-[#D99B50] hover:text-[#E8BA7A] transition-colors"
                    >
                      Load phishing sample
                    </button>
                  </div>

                  <form onSubmit={handleQuickAnalyze} className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#8FA195] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={quickUrl}
                        onChange={(e) => setQuickUrl(e.target.value)}
                        placeholder="Paste suspicious URL (e.g. https://login-verify.example.xyz)"
                        aria-label="Suspicious URL to inspect"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#14211B] border border-[#324D3F] focus:border-[#B5C99A] text-sm font-mono text-[#FCFBF8] placeholder:text-[#7E9285] focus:outline-none transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || !quickUrl.trim()}
                      className="px-5 py-2.5 rounded-lg bg-[#E8E5D9] hover:bg-[#FCFBF8] text-[#17251F] font-semibold text-sm transition-colors disabled:opacity-45 whitespace-nowrap shrink-0"
                    >
                      {loading ? 'Scanning...' : 'Analyze URL'}
                    </button>
                  </form>

                  <ScanningBeam
                    active={loading}
                    variant="dark"
                    label="Inspecting domain structure, punycode, and phishing heuristics..."
                  />

                  {errorMsg && (
                    <div className="flex items-center gap-2 text-xs text-[#F0A09A] bg-[#3A201E] border border-[#B4433B]/45 rounded-lg px-3 py-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-[#E68A84]" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {quickResult && (() => {
                    const style = verdictStyle(quickResult.riskLevel);
                    return (
                      <div className={`rounded-lg border p-3.5 ${style.border} ${style.bg} space-y-2`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {quickResult.riskLevel === 'LOW' ? (
                              <CheckCircle2 className="w-4 h-4 text-[#B5C99A]" />
                            ) : (
                              <ShieldAlert className={`w-4 h-4 ${style.text}`} />
                            )}
                            <span className={`text-sm font-semibold ${style.text}`}>
                              {style.label}
                            </span>
                            <span className="text-xs font-mono text-[#E8E5D9] tabular-nums">
                              · Score {quickResult.riskScore}/100
                            </span>
                          </div>
                          <Link
                            to="/analyzer/url"
                            className="text-xs font-medium text-[#B5C99A] hover:text-[#FCFBF8] inline-flex items-center gap-1"
                          >
                            <span>Full URL Workspace</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                        <p className="text-xs text-[#E8E5D9] leading-relaxed">
                          Host <span className="font-mono text-[#FCFBF8]">{quickResult.hostname}</span> evaluated with{' '}
                          {quickResult.findings.length}{' '}
                          {quickResult.findings.length === 1 ? 'indicator' : 'indicators'} triggered.
                        </p>
                        {quickResult.findings.length > 0 && (
                          <div className="text-[11px] font-mono text-[#D5D8CE] pt-1.5 border-t border-white/10">
                            Top signal: {quickResult.findings[0].title}
                            {quickResult.findings.length > 1 &&
                              ` (+${quickResult.findings.length - 1} more indicators)`}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Right Focal Editorial Photography Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#324D3F] bg-[#1F3128] overflow-hidden shadow-xl">
                <div className="relative aspect-[4/3]">
                  <CyberImage
                    src={VISUAL_ASSETS.socOperationsHero}
                    alt="Security operations analysts reviewing live threat detection graphs"
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                    overlayClassName="bg-gradient-to-t from-[#1F3128]/75 via-transparent to-transparent"
                  />
                </div>

                <div className="p-5 border-t border-[#324D3F] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#B5C99A]">
                      Multi-Layer Inspection Spec
                    </span>
                    <span className="text-xs font-mono text-[#A3B2A7]">Passive Static Engine</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#2E463A]">
                    <div>
                      <div className="text-xl font-bold font-mono text-[#FCFBF8] tabular-nums">12+</div>
                      <div className="text-[11px] text-[#B8C4BA] mt-0.5">URL Heuristics</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold font-mono text-[#FCFBF8] tabular-nums">8</div>
                      <div className="text-[11px] text-[#B8C4BA] mt-0.5">Email Signals</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold font-mono text-[#FCFBF8] tabular-nums">0</div>
                      <div className="text-[11px] text-[#B8C4BA] mt-0.5">Live Fetches</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES BENTO — Warm Ivory Canvas & Crisp Soft White Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#3E6B47] font-semibold">
              Platform Capabilities
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#17251F] tracking-tight">
              Precision Security Modules Built for Explainable Defense
            </h2>
          </div>
          <p className="text-sm text-[#4B5B51] max-w-md leading-relaxed">
            Every verdict exposes exact lexical, structural, and linguistic evidence so security analysts and everyday users understand why a target is flagged.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Link
            to="/analyzer/url"
            className="lg:col-span-7 group rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors overflow-hidden flex flex-col shadow-xs"
          >
            <div className="h-52 relative border-b border-[#E5E1D5]">
              <CyberImage
                src={VISUAL_ASSETS.analystUrlInspection}
                alt="Cybersecurity analyst inspecting suspicious links at desk"
                className="w-full h-full"
                imgClassName="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                overlayClassName="bg-gradient-to-t from-[#17251F]/35 via-transparent to-transparent"
              />
            </div>
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#264D32] text-xs font-mono uppercase tracking-wider font-semibold">
                  <Link2 className="w-4 h-4" />
                  <span>URL Threat Analyzer</span>
                </div>
                <h3 className="text-xl font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors">
                  Deep Lexical & Domain Impersonation Inspection
                </h3>
                <p className="text-sm text-[#4B5B51] leading-relaxed">
                  Detects brand typosquatting via Levenshtein distance, Punycode IDN homographs, raw IP endpoints, nested credential subdomains, open redirect chains, and risky TLD profiles without ever visiting the destination.
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[#E8E4D8] text-sm font-semibold text-[#17251F]">
                <span>Launch URL Analyzer</span>
                <ArrowRight className="w-4 h-4 text-[#264D32] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          <Link
            to="/analyzer/email"
            className="lg:col-span-5 group rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-xs"
          >
            <div className="space-y-5">
              <div className="w-11 h-11 rounded-xl bg-[#17251F] flex items-center justify-center text-[#B5C99A]">
                <Mail className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[#66756C] font-semibold">
                  Email Forensics
                </div>
                <h3 className="text-xl font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors">
                  Phishing Email & Social Engineering Analyzer
                </h3>
                <p className="text-sm text-[#4B5B51] leading-relaxed">
                  Inspect raw message text or upload{' '}
                  <code className="font-mono text-[#17251F] bg-[#EFECE2] px-1.5 py-0.5 rounded text-xs">.eml</code> /{' '}
                  <code className="font-mono text-[#17251F] bg-[#EFECE2] px-1.5 py-0.5 rounded text-xs">.txt</code>{' '}
                  files to expose manufactured urgency, OTP harvesting, executive impersonation, and deceptive embedded links.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {[
                  'Urgency & Coercion',
                  'OTP Solicitation',
                  'Embedded URL Extraction',
                  'Attachment Lures',
                ].map((item) => (
                  <div
                    key={item}
                    className="px-3 py-2.5 rounded-lg bg-[#F5F3EC] border border-[#E2DDD0] text-xs text-[#263B30] font-medium"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E8E4D8] text-sm font-semibold text-[#17251F]">
              <span>Inspect Suspicious Email</span>
              <ArrowRight className="w-4 h-4 text-[#264D32] group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/threats"
            className="group rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors p-6 flex flex-col justify-between space-y-5 shadow-xs"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#FBF3E5] border border-[#E8CA9B] flex items-center justify-center text-[#8E5A16]">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors">
                Threat Intelligence Directory
              </h3>
              <p className="text-sm text-[#4B5B51] leading-relaxed">
                Structured cyber attack taxonomy covering typosquatting, homographs, credential harvesting, and social engineering techniques with real-world warning signs.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#264D32]">
              <span>Browse Threat Library</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/awareness"
            className="group rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors p-6 flex flex-col justify-between space-y-5 shadow-xs"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#EFF4E8] border border-[#C8D8B8] flex items-center justify-center text-[#264D32]">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors">
                Cyber Awareness Center
              </h3>
              <p className="text-sm text-[#4B5B51] leading-relaxed">
                Actionable defensive playbooks spanning phishing identification, email safety, password hygiene, safe browsing, and online privacy protection.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#264D32]">
              <span>Open Learning Guides</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/security-tests"
            className="group rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors p-6 flex flex-col justify-between space-y-5 shadow-xs"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#F2EFE6] border border-[#D8D3C2] flex items-center justify-center text-[#17251F]">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors">
                Security Assessments & Verification
              </h3>
              <p className="text-sm text-[#4B5B51] leading-relaxed">
                Sharpen threat recognition with interactive Beginner-to-Advanced phishing simulations and verify platform security controls live.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#264D32]">
              <span>Launch Security Tests</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* DETECTION ARCHITECTURE BAND — Warm Ivory #E8E5D9 Surface */}
      <section className="border-y border-[#DDD8C8] bg-[#E8E5D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#D5D0BE] bg-[#FCFBF8] shadow-xs">
                <div className="aspect-[16/10]">
                  <CyberImage
                    src={VISUAL_ASSETS.networkInfrastructure}
                    alt="Enterprise security server corridor infrastructure"
                    className="w-full h-full"
                    overlayClassName="bg-gradient-to-t from-[#17251F]/30 via-transparent to-transparent"
                  />
                </div>
                <div className="p-5 space-y-2 border-t border-[#E5E1D5]">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#264D32] font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Zero-Execution Safety Principle</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B5B51] leading-relaxed">
                    PhishShield evaluates URL syntax, domain telemetry, and email payloads passively. Suspicious destinations are never automatically fetched or executed on your behalf.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#264D32] font-semibold">
                  Detection Methodology
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17251F] tracking-tight">
                  How Every Threat Score Is Computed
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    step: '01',
                    icon: Crosshair,
                    title: 'Lexical & Structural Parsing',
                    desc: 'Decomposes scheme, host, port, subdomain depth, obfuscated credentials (@), and percent-encoded redirect parameters.',
                  },
                  {
                    step: '02',
                    icon: Layers,
                    title: 'Brand Impersonation Telemetry',
                    desc: 'Applies Levenshtein similarity and Punycode IDN checks to catch lookalike domains targeting major financial and cloud brands.',
                  },
                  {
                    step: '03',
                    icon: FileSearch,
                    title: 'Linguistic & Behavioral Signals',
                    desc: 'Scores urgency coercion, credential theft lures, suspicious sender mismatches, and embedded malicious URLs inside emails.',
                  },
                  {
                    step: '04',
                    icon: ShieldCheck,
                    title: 'Actionable Remediation',
                    desc: 'Outputs a transparent 0–100 risk rating categorized into Low Risk, Suspicious, or High Risk with tailored defensive steps.',
                  },
                ].map((stage) => {
                  const Icon = stage.icon;
                  return (
                    <div
                      key={stage.step}
                      className="p-5 rounded-xl bg-[#FCFBF8] border border-[#D8D3C2] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-[#EFF4E8] border border-[#C8D8B8] flex items-center justify-center">
                          <Icon className="w-4 h-4 text-[#264D32]" />
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#7A887E]">
                          {stage.step}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#17251F]">{stage.title}</h3>
                      <p className="text-xs text-[#4B5B51] leading-relaxed">{stage.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION — Deep Forest Green Architectural Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F] p-8 sm:p-11">
          <div className="absolute inset-0 forest-grid-bg opacity-50 pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
                Persistent Analyst Workspace
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
                Track Your Security Scans in One Organized Record
              </h2>
              <p className="text-sm sm:text-base text-[#D5D8CE] leading-relaxed">
                Create a free account to retain scan history, monitor personal risk analytics on your dashboard, and export structured JSON threat reports.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-sm transition-colors"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-sm transition-colors"
                  >
                    <span>Create Analyst Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/analyzer/url"
                    className="px-5 py-3 rounded-lg border border-[#3B5748] bg-[#21342A] hover:bg-[#2A4235] text-[#F5F3EC] font-medium text-sm transition-colors"
                  >
                    Scan Without Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
