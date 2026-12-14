import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.ts';
import { UrlAnalysisResult } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import { ScanningBeam } from '../components/CyberVisuals.tsx';
import { RiskMeter } from '../components/RiskMeter.tsx';
import {
  Link2,
  Search,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Globe,
  Lock,
  Unlock,
  Server,
  FileCode2,
  RotateCcw,
} from 'lucide-react';

const SAMPLE_URLS = [
  {
    label: 'Verified Safe (GitHub)',
    url: 'https://github.com/security/advisories',
    tone: 'text-[#264D32] border-[#C8D8B8] bg-[#EFF4E8] hover:bg-[#E4EED8]',
  },
  {
    label: 'Brand Typosquatting',
    url: 'http://paypa1-secure-verify.login-update.xyz/auth?session=8921',
    tone: 'text-[#9E2F2A] border-[#DFAAA4] bg-[#FBEEEC] hover:bg-[#F5DFDC]',
  },
  {
    label: 'Raw IP Credential Lure',
    url: 'http://192.168.45.210:8080/microsoft/login/verify-password.php',
    tone: 'text-[#9E2F2A] border-[#DFAAA4] bg-[#FBEEEC] hover:bg-[#F5DFDC]',
  },
  {
    label: 'Open Redirect Chain',
    url: 'https://accounts-check.net/login?redirect=http://malicious-drop.ru/steal',
    tone: 'text-[#8E5A16] border-[#E8CA9B] bg-[#FBF3E5] hover:bg-[#F5E7CE]',
  },
  {
    label: 'Punycode Homograph',
    url: 'https://xn--pple-43d.com/icloud/signin',
    tone: 'text-[#9E2F2A] border-[#DFAAA4] bg-[#FBEEEC] hover:bg-[#F5DFDC]',
  },
];

export const UrlAnalyzerPage: React.FC = () => {
  const { user } = useAuth();
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const runAnalysis = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);
    try {
      const data: UrlAnalysisResult = await api.analyzeUrl({
        url: trimmed,
        saveToHistory: Boolean(user),
      });
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Evaluation blocked or failed. Check the URL format and retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(urlInput);
  };

  const handleCopyReport = () => {
    if (!result) return;
    const report = [
      `PhishShield URL Threat Analysis Report`,
      `Target URL: ${result.normalizedUrl}`,
      `Risk Verdict: ${result.riskLevel} (${result.riskScore}/100)`,
      `Domain: ${result.domain} | Protocol: ${result.protocol}`,
      ``,
      `Findings (${result.findings.length}):`,
      ...result.findings.map(
        (f, i) => `${i + 1}. [${f.severity}] ${f.title} (${f.ruleId}) — ${f.description}`
      ),
      ``,
      `Recommendations:`,
      ...result.recommendations.map((r) => `- ${r}`),
    ].join('\n');
    navigator.clipboard.writeText(report).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const verdictBanner = (level: UrlAnalysisResult['riskLevel']) => {
    if (level === 'HIGH') {
      return {
        wrapper: 'border-[#DFAAA4] bg-[#FBEEEC]',
        title: 'text-[#9E2F2A]',
        label: 'MALICIOUS / HIGH RISK PHISHING INDICATOR',
        icon: ShieldAlert,
      };
    }
    if (level === 'SUSPICIOUS') {
      return {
        wrapper: 'border-[#E8CA9B] bg-[#FBF3E5]',
        title: 'text-[#8E5A16]',
        label: 'SUSPICIOUS STRUCTURE DETECTED',
        icon: AlertTriangle,
      };
    }
    return {
      wrapper: 'border-[#C8D8B8] bg-[#EFF4E8]',
      title: 'text-[#264D32]',
      label: 'VERIFIED SAFE / LOW RISK PROFILE',
      icon: ShieldCheck,
    };
  };

  const isHttps = result?.protocol.toLowerCase().startsWith('https') ?? false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Deep Forest Green Editorial Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F]">
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <CyberImage
            src={VISUAL_ASSETS.analystUrlInspection}
            alt="Security analyst inspecting URLs at desk"
            className="w-full h-full"
            overlayClassName="bg-gradient-to-r from-[#17251F] via-[#17251F]/90 to-[#17251F]/55"
          />
        </div>

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
              <Link2 className="w-4 h-4" />
              <span>Static URL Inspection Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
              URL Phishing & Domain Deception Analyzer
            </h1>
            <p className="text-sm text-[#D5D8CE] leading-relaxed">
              Inspect suspicious links passively for brand typosquatting, homograph attacks, credential obfuscation, risky TLDs, and redirect chains without connecting to the destination host.
            </p>
          </div>

          {!user && (
            <div className="text-xs text-[#D5D8CE] bg-[#1F3128]/95 border border-[#324D3F] rounded-lg px-3.5 py-2.5 shrink-0">
              Guest mode active ·{' '}
              <Link to="/login" className="text-[#B5C99A] hover:text-[#FCFBF8] font-semibold">
                Sign in
              </Link>{' '}
              to save scan history
            </div>
          )}
        </div>
      </section>

      {/* Soft White Input Console */}
      <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 sm:p-7 space-y-5 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#66756C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Enter full URL to inspect (e.g. https://secure-account-verify.example.xyz/login)"
                aria-label="URL to analyze"
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-sm sm:text-base font-mono text-[#17251F] placeholder:text-[#7E8C83] focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="submit"
                disabled={loading || !urlInput.trim()}
                className="flex-1 sm:flex-initial px-6 py-3.5 rounded-xl bg-[#17251F] hover:bg-[#263B30] text-[#FCFBF8] font-semibold text-sm transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                {loading ? 'Analyzing URL...' : 'Analyze URL'}
              </button>
              {(urlInput || result) && (
                <button
                  type="button"
                  onClick={() => {
                    setUrlInput('');
                    setResult(null);
                    setErrorMsg('');
                  }}
                  title="Reset workspace"
                  className="p-3.5 rounded-xl border border-[#D8D3C2] bg-[#F5F3EC] hover:bg-[#EAE6DA] text-[#4B5B51] hover:text-[#17251F] transition-colors"
                  aria-label="Clear URL input"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#66756C] mr-1 font-semibold">
              Test Samples:
            </span>
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  runAnalysis(sample.url);
                }}
                className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${sample.tone}`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </form>

        <ScanningBeam
          active={loading}
          variant="light"
          label="Evaluating URL syntax, brand similarity, Punycode IDN, TLD risk, and redirect vectors..."
        />

        {errorMsg && (
          <div className="p-4 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B4433B] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#9E2F2A]">Evaluation Blocked</div>
              <div className="text-xs text-[#7D2622] mt-0.5">{errorMsg}</div>
            </div>
          </div>
        )}
      </section>

      {/* ANALYSIS RESULT WORKSPACE */}
      {result && (() => {
        const banner = verdictBanner(result.riskLevel);
        const BannerIcon = banner.icon;
        return (
          <div className="space-y-6 animate-fade-in">
            <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 sm:p-8 shadow-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4 flex flex-col items-center justify-center lg:border-r lg:border-[#E5E1D5] lg:pr-6">
                  <RiskMeter score={result.riskScore} riskLevel={result.riskLevel} size="lg" />
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold tracking-wider ${banner.wrapper} ${banner.title}`}
                    >
                      <BannerIcon className="w-4 h-4 shrink-0" />
                      <span>{banner.label}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyReport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D3C2] bg-[#F5F3EC] hover:bg-[#EAE6DA] text-xs font-semibold text-[#17251F] transition-colors"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#264D32]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#17251F] border border-[#2C4437] font-mono text-xs sm:text-sm text-[#E8E5D9] break-all">
                    {result.normalizedUrl}
                  </div>

                  <p className="text-sm text-[#4B5B51] leading-relaxed">
                    {result.safeToVisit
                      ? `Host "${result.hostname}" passed static phishing heuristics with a low risk score of ${result.riskScore}/100.`
                      : `Host "${result.hostname}" triggered ${result.findings.length} security indicator(s) totaling ${result.riskScore}/100 risk points. Avoid submitting credentials or personal data.`}
                  </p>

                  {/* Structural Telemetry Breakdown */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="p-3 rounded-lg bg-[#F5F3EC] border border-[#E2DDD0]">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#66756C]">
                        {isHttps ? (
                          <Lock className="w-3 h-3 text-[#264D32]" />
                        ) : (
                          <Unlock className="w-3 h-3 text-[#9E2F2A]" />
                        )}
                        <span>Transport</span>
                      </div>
                      <div
                        className={`mt-1 text-xs font-mono font-semibold ${
                          isHttps ? 'text-[#264D32]' : 'text-[#9E2F2A]'
                        }`}
                      >
                        {result.protocol.replace(':', '').toUpperCase()}{' '}
                        {isHttps ? '(TLS)' : '(Plaintext)'}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#F5F3EC] border border-[#E2DDD0]">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#66756C]">
                        <Globe className="w-3 h-3 text-[#264D32]" />
                        <span>Root Domain</span>
                      </div>
                      <div className="mt-1 text-xs font-mono font-semibold text-[#17251F] truncate" title={result.domain}>
                        {result.domain}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#F5F3EC] border border-[#E2DDD0]">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#66756C]">
                        <Server className="w-3 h-3 text-[#4B5B51]" />
                        <span>Port</span>
                      </div>
                      <div className="mt-1 text-xs font-mono font-semibold text-[#17251F]">
                        {result.port || (isHttps ? '443 (Default)' : '80 (Default)')}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#F5F3EC] border border-[#E2DDD0]">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#66756C]">
                        <FileCode2 className="w-3 h-3 text-[#4B5B51]" />
                        <span>Path</span>
                      </div>
                      <div className="mt-1 text-xs font-mono font-semibold text-[#17251F] truncate" title={result.path}>
                        {result.path || '/'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Findings & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#17251F]">
                    Detection Reasons & Suspicious Indicators
                  </h2>
                  <span className="text-xs font-mono text-[#66756C] tabular-nums">
                    {result.findings.length} triggered
                  </span>
                </div>

                {result.findings.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#EFF4E8] border border-[#C8D8B8] flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#264D32] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-[#17251F]">
                        No Deceptive URL Heuristics Triggered
                      </div>
                      <p className="text-xs text-[#3C5043] leading-relaxed">
                        The domain structure, transport protocol, and path syntax did not match known phishing impersonation or obfuscation rules. Always verify website identity before entering sensitive credentials.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.findings.map((finding, index) => {
                      const badge =
                        finding.severity === 'CRITICAL' || finding.severity === 'HIGH'
                          ? 'text-[#9E2F2A] bg-[#FBEEEC] border-[#DFAAA4]'
                          : finding.severity === 'MEDIUM'
                            ? 'text-[#8E5A16] bg-[#FBF3E5] border-[#E8CA9B]'
                            : 'text-[#264D32] bg-[#EFF4E8] border-[#C8D8B8]';

                      return (
                        <div
                          key={`${finding.id}-${index}`}
                          className="p-4 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#17251F]">{finding.title}</span>
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <span className={`px-2 py-0.5 rounded border uppercase font-semibold ${badge}`}>
                                {finding.severity}
                              </span>
                              <span className="text-[#66756C]">{finding.ruleId}</span>
                            </div>
                          </div>
                          <p className="text-xs text-[#4B5B51] leading-relaxed">{finding.description}</p>
                          {finding.evidence && (
                            <div className="px-3 py-1.5 rounded bg-[#FFFFFF] border border-[#E2DDD0] text-[11px] font-mono text-[#263B30] break-all">
                              Evidence: {finding.evidence}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="lg:col-span-5 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-[#17251F]">Recommended Protection Steps</h2>
                <ul className="space-y-2.5">
                  {result.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] text-sm text-[#263B30] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#264D32] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-[#E5E1D5] text-xs text-[#4B5B51] leading-relaxed">
                  Want to understand the attack techniques behind these indicators? Explore the{' '}
                  <Link to="/threats" className="text-[#264D32] hover:text-[#17251F] font-semibold underline underline-offset-2">
                    Threat Intelligence Directory
                  </Link>
                  .
                </div>
              </section>
            </div>
          </div>
        );
      })()}

      {!result && !loading && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Homograph & Typosquatting',
              desc: 'Detects xn-- Punycode spoofing and single-character substitutions impersonating major banking, cloud, and payment domains.',
            },
            {
              title: 'Obfuscation & Open Redirects',
              desc: 'Flags @ credential traps, hex/percent-encoded payloads, raw IP hosts, non-standard ports, and nested redirect query chains.',
            },
            {
              title: 'Zero-Execution Passive Audit',
              desc: 'Analyzes link strings locally on the detection engine without sending HTTP requests to untrusted servers or triggering tracking pixels.',
            },
          ].map((card) => (
            <div key={card.title} className="p-5 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-2 shadow-xs">
              <h3 className="text-sm font-bold text-[#17251F]">{card.title}</h3>
              <p className="text-xs text-[#4B5B51] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
