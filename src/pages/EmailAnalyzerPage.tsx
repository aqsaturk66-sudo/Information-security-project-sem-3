import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.ts';
import { EmailAnalysisResult } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { ScanningBeam } from '../components/CyberVisuals.tsx';
import { RiskMeter } from '../components/RiskMeter.tsx';
import {
  Mail,
  Upload,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  FileText,
  Lock,
} from 'lucide-react';

const EMAIL_SAMPLES = [
  {
    label: 'Account Suspension Phish',
    subject: 'URGENT: Your Corporate Banking Account Has Been Suspended',
    body: `Dear Customer,\n\nUnusual activity was detected on your account. Your access will be permanently locked within 24 hours unless you verify your identity immediately.\n\nPlease confirm your password and one-time verification code using our secure portal:\nhttp://paypa1-secure-verify.login-update.xyz/restore\n\nFailure to comply will result in immediate termination of services.\n\nSecurity Compliance Team`,
    tone: 'text-[#9E2F2A] border-[#DFAAA4] bg-[#FBEEEC] hover:bg-[#F5DFDC]',
  },
  {
    label: 'Invoice Attachment Lure',
    subject: 'Action Required: Overdue Wire Transfer Invoice #88412',
    body: `Hello,\n\nPlease review the attached overdue invoice (Invoice_88412.zip) and remit payment via wire transfer before 5:00 PM today to avoid late penalties.\n\nIf you cannot open the archive, sign in to download the document at http://192.168.10.44/billing/login\n\nRegards,\nAccounts Payable`,
    tone: 'text-[#8E5A16] border-[#E8CA9B] bg-[#FBF3E5] hover:bg-[#F5E7CE]',
  },
  {
    label: 'Routine Team Update (Safe)',
    subject: 'Q4 Engineering Architecture Sync Notes',
    body: `Hi everyone,\n\nThanks for joining this morning's planning session. I have summarized our milestone review and documentation updates in the internal wiki.\n\nLet me know if you have any feedback before Friday's retrospective.\n\nBest regards,\nElena`,
    tone: 'text-[#264D32] border-[#C8D8B8] bg-[#EFF4E8] hover:bg-[#E4EED8]',
  },
];

function parseEmailFileContent(rawText: string): { subject: string; body: string } {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const subjectMatch = normalized.match(/^Subject:\s*(.+)$/im);
  const fromMatch = normalized.match(/^From:\s*(.+)$/im);
  const blankLineIndex = normalized.indexOf('\n\n');

  const subject = subjectMatch ? subjectMatch[1].trim() : '';
  let body = normalized;

  if (blankLineIndex !== -1 && (subjectMatch || fromMatch)) {
    const bodyPart = normalized.slice(blankLineIndex + 2).trim();
    const senderPrefix = fromMatch ? `From: ${fromMatch[1].trim()}\n\n` : '';
    body = `${senderPrefix}${bodyPart}`;
  }

  return { subject, body };
}

export const EmailAnalyzerPage: React.FC = () => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const runAnalysis = async (emailSubject: string, emailBody: string) => {
    if (!emailBody.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);
    try {
      const data: EmailAnalysisResult = await api.analyzeEmail({
        subject: emailSubject.trim() || undefined,
        body: emailBody.trim(),
        saveToHistory: Boolean(user),
      });
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to analyze email content. Verify input and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(subject, body);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Uploaded email file exceeds the 2 MB local inspection limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseEmailFileContent(text);
      setSubject(parsed.subject || file.name.replace(/\.(eml|txt)$/i, ''));
      setBody(parsed.body);
      setUploadedFileName(file.name);
      setErrorMsg('');
    };
    reader.onerror = () => {
      setErrorMsg('Unable to read the selected file. Please upload a valid .eml or .txt file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyReport = () => {
    if (!result) return;
    const report = [
      `PhishShield Email Phishing Forensics Report`,
      `Subject: ${result.subject || '(No Subject)'}`,
      `Risk Verdict: ${result.riskLevel} (${result.riskScore}/100)`,
      `Summary: ${result.previewSummary}`,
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

  const indicatorRows = result
    ? [
        { label: 'Urgency & Coercion', triggered: result.detectedIndicators.hasUrgentLanguage },
        { label: 'Credential Harvesting', triggered: result.detectedIndicators.hasCredentialRequest },
        { label: 'OTP / MFA Code Request', triggered: result.detectedIndicators.hasOtpRequest },
        { label: 'Suspicious Embedded Links', triggered: result.detectedIndicators.hasSuspiciousLinks },
        { label: 'Risky Attachment Lure', triggered: result.detectedIndicators.hasSuspiciousAttachments },
        { label: 'Brand Impersonation', triggered: result.detectedIndicators.hasBrandImpersonation },
        { label: 'Financial / Wire Lure', triggered: result.detectedIndicators.hasFinancialLure },
        { label: 'Generic Mass Greeting', triggered: result.detectedIndicators.hasGenericGreeting },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Architectural Deep Forest Green Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F]">
        <div className="absolute inset-0 forest-grid-bg opacity-65 pointer-events-none" />

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
              <Mail className="w-4 h-4" />
              <span>Email Phishing & Social Engineering Forensics</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
              Suspicious Email Threat Analyzer
            </h1>
            <p className="text-sm text-[#D5D8CE] leading-relaxed">
              Paste suspicious message text or import a local{' '}
              <code className="font-mono text-[#B5C99A]">.eml</code> /{' '}
              <code className="font-mono text-[#B5C99A]">.txt</code> file to detect social engineering coercion, credential harvesting, and malicious embedded URLs.
            </p>
          </div>

          {!user && (
            <div className="text-xs text-[#D5D8CE] bg-[#1F3128]/95 border border-[#324D3F] rounded-lg px-3.5 py-2.5 shrink-0">
              Guest mode active ·{' '}
              <Link to="/login" className="text-[#B5C99A] hover:text-[#FCFBF8] font-semibold">
                Sign in
              </Link>{' '}
              to retain reports
            </div>
          )}
        </div>
      </section>

      {/* Soft White Email Forensics Form */}
      <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E4D8]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#66756C] font-semibold mr-1">
              Load Scenario:
            </span>
            {EMAIL_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setSubject(sample.subject);
                  setBody(sample.body);
                  setUploadedFileName(null);
                  runAnalysis(sample.subject, sample.body);
                }}
                className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${sample.tone}`}
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".eml,.txt,message/rfc822,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#D4CFC0] bg-[#F5F3EC] hover:border-[#263B30] hover:bg-[#EAE6DA] text-xs font-semibold text-[#17251F] transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#264D32]" />
              <span>Upload .eml / .txt</span>
            </button>
          </div>
        </div>

        {uploadedFileName && (
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#EFF4E8] border border-[#C8D8B8] text-xs text-[#264D32]">
            <div className="flex items-center gap-2 font-mono">
              <FileText className="w-3.5 h-3.5 text-[#264D32]" />
              <span>Loaded locally: {uploadedFileName} (parsed in browser before inspection)</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadedFileName(null)}
              className="text-[#4B5B51] hover:text-[#17251F] font-semibold ml-2"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email-subject"
              className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold"
            >
              Email Subject Line (Optional)
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Urgent: Action required to keep your account active"
              className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-sm text-[#17251F] placeholder:text-[#7E8C83] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email-body"
              className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold"
            >
              Email Content / Raw Headers & Message Body
            </label>
            <textarea
              id="email-body"
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Paste the suspicious email text, sender headers, or embedded links here..."
              className="w-full px-4 py-3 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-sm font-mono text-[#17251F] placeholder:text-[#7E8C83] focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#66756C]">
              <Lock className="w-3.5 h-3.5 text-[#3E6B47] shrink-0" />
              <span>Static heuristic evaluation · Raw email bodies are never persisted to disk.</span>
            </div>

            <div className="flex items-center gap-2.5">
              {(subject || body || result) && (
                <button
                  type="button"
                  onClick={() => {
                    setSubject('');
                    setBody('');
                    setUploadedFileName(null);
                    setResult(null);
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#D8D3C2] bg-[#F5F3EC] hover:bg-[#EAE6DA] text-sm font-medium text-[#263B30] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !body.trim()}
                className="px-6 py-3 rounded-xl bg-[#17251F] hover:bg-[#263B30] text-[#FCFBF8] font-semibold text-sm transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                {loading ? 'Analyzing Email...' : 'Analyze Email'}
              </button>
            </div>
          </div>
        </form>

        <ScanningBeam
          active={loading}
          variant="light"
          label="Scanning linguistic coercion cues, credential harvesting patterns, and embedded URLs..."
        />

        {errorMsg && (
          <div className="p-4 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B4433B] shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {result && (
        <div className="space-y-6 animate-fade-in">
          <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex flex-col items-center justify-center lg:border-r lg:border-[#E5E1D5] lg:pr-6">
                <RiskMeter score={result.riskScore} riskLevel={result.riskLevel} size="lg" />
              </div>

              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {result.riskLevel === 'LOW' ? (
                      <ShieldCheck className="w-5 h-5 text-[#264D32]" />
                    ) : (
                      <ShieldAlert
                        className={`w-5 h-5 ${
                          result.riskLevel === 'HIGH' ? 'text-[#B4433B]' : 'text-[#D99B50]'
                        }`}
                      />
                    )}
                    <h2 className="text-lg font-bold text-[#17251F]">
                      {result.riskLevel === 'HIGH'
                        ? 'High-Probability Phishing Email Detected'
                        : result.riskLevel === 'SUSPICIOUS'
                          ? 'Suspicious Email Indicators Flagged'
                          : 'No Phishing Signatures Detected'}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D3C2] bg-[#F5F3EC] hover:bg-[#EAE6DA] text-xs font-semibold text-[#17251F] transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#264D32]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Report'}</span>
                  </button>
                </div>

                <p className="text-sm text-[#4B5B51] leading-relaxed">{result.previewSummary}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {indicatorRows.map((row) => (
                    <div
                      key={row.label}
                      className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                        row.triggered
                          ? 'border-[#DFAAA4] bg-[#FBEEEC] text-[#9E2F2A]'
                          : 'border-[#E2DDD0] bg-[#F5F3EC] text-[#4B5B51]'
                      }`}
                    >
                      <span className="font-semibold">{row.label}</span>
                      <span
                        className={`font-mono text-[10px] uppercase shrink-0 font-semibold ${
                          row.triggered ? 'text-[#9E2F2A]' : 'text-[#264D32]'
                        }`}
                      >
                        {row.triggered ? 'Flagged' : 'Clear'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#17251F]">Detailed Phishing Evidence</h2>
                <span className="text-xs font-mono text-[#66756C] tabular-nums">
                  {result.findings.length} indicators
                </span>
              </div>

              {result.findings.length === 0 ? (
                <div className="p-5 rounded-xl bg-[#EFF4E8] border border-[#C8D8B8] flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#264D32] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#3C5043] leading-relaxed">
                    No phishing coercion, credential solicitation, or malicious link indicators were matched. Continue exercising standard email verification when handling unexpected requests.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {result.findings.map((finding, idx) => {
                    const badge =
                      finding.severity === 'CRITICAL' || finding.severity === 'HIGH'
                        ? 'text-[#9E2F2A] bg-[#FBEEEC] border-[#DFAAA4]'
                        : finding.severity === 'MEDIUM'
                          ? 'text-[#8E5A16] bg-[#FBF3E5] border-[#E8CA9B]'
                          : 'text-[#264D32] bg-[#EFF4E8] border-[#C8D8B8]';

                    return (
                      <div
                        key={`${finding.id}-${idx}`}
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
                            Matched Signal: {finding.evidence}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 space-y-4 shadow-xs">
              <h2 className="text-base font-bold text-[#17251F]">Recommended Response Steps</h2>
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
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
