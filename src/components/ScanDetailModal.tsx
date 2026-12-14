import React, { useEffect, useState } from 'react';
import { ScanRecord } from '../types/index.ts';
import { RiskMeter } from './RiskMeter.tsx';
import {
  X,
  Link2,
  Mail,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';

interface ScanDetailModalProps {
  scan: ScanRecord | null;
  isOpen?: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

export const ScanDetailModal: React.FC<ScanDetailModalProps> = ({
  scan,
  isOpen = true,
  onClose,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (scan && isOpen) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scan, isOpen, onClose]);

  if (!scan || !isOpen) return null;

  const targetDisplay = scan.targetNormalized || scan.inputSummary;

  const handleCopy = () => {
    const payload = [
      `PhishShield Telemetry Report #${scan.id}`,
      `Type: ${scan.scanType.toUpperCase()}`,
      `Target: ${targetDisplay}`,
      `Verdict: ${scan.riskLevel} (${scan.riskScore}/100)`,
      `Findings (${scan.findings.length}):`,
      ...scan.findings.map((f) => `- [${f.severity}] ${f.title}: ${f.description}`),
    ].join('\n');
    navigator.clipboard.writeText(payload).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17251F]/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Inspection report details"
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FCFBF8] border border-[#D8D3C4] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#2C4437] flex items-center justify-between gap-4 bg-[#17251F]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#263B30] border border-[#B5C99A]/35 flex items-center justify-center text-[#B5C99A] shrink-0">
              {scan.scanType === 'url' ? <Link2 className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#F5F3EC] truncate">
                {scan.scanType === 'url' ? 'URL Threat Inspection Report' : 'Email Phishing Analysis Report'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#A8B7AB] font-mono">
                <Clock className="w-3 h-3 text-[#B5C99A]" />
                <span>{new Date(scan.createdAt).toLocaleString()}</span>
                <span>·</span>
                <span className="truncate max-w-[140px]">{scan.id}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#355042] bg-[#263B30] hover:bg-[#304A3D] text-xs font-medium text-[#E8E5D9] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#B5C99A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(scan.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C26962]/50 bg-[#3A201E] hover:bg-[#4A2825] text-xs font-medium text-[#F2B5AE] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="p-1.5 rounded-lg text-[#C7CEC3] hover:text-white hover:bg-[#263B30] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 bg-[#FCFBF8]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-[#E3DFD3]">
            <div className="md:col-span-4 flex justify-center">
              <RiskMeter score={scan.riskScore} riskLevel={scan.riskLevel} size="md" />
            </div>
            <div className="md:col-span-8 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6B62]">
                Inspected Artifact Summary
              </div>
              <div className="p-3 rounded-lg bg-[#F2EFE6] border border-[#DDD8C8] font-mono text-xs text-[#17251F] break-all">
                {targetDisplay}
              </div>
              {scan.targetNormalized && scan.inputSummary !== scan.targetNormalized && (
                <p className="text-xs text-[#4B5B51] leading-relaxed">{scan.inputSummary}</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#4B5B51]">
              Detection Findings ({scan.findings.length})
            </h3>
            {scan.findings.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#EFF4E8] border border-[#B5C99A] flex items-center gap-3 text-sm text-[#264D32]">
                <ShieldCheck className="w-5 h-5 text-[#2E593A] shrink-0" />
                <span>No high-confidence phishing or structural manipulation signatures were detected.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {scan.findings.map((finding, idx) => {
                  const severityClass =
                    finding.severity === 'CRITICAL' || finding.severity === 'HIGH'
                      ? 'text-[#9E2F2A] bg-[#FBEEEC] border-[#DFAAA4]'
                      : finding.severity === 'MEDIUM'
                        ? 'text-[#8E5A16] bg-[#FBF3E5] border-[#D99B50]/60'
                        : 'text-[#264D32] bg-[#EFF4E8] border-[#B5C99A]';

                  return (
                    <div
                      key={`${finding.id}-${idx}`}
                      className="p-4 rounded-xl bg-white border border-[#E2DDD0] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {finding.severity === 'CRITICAL' || finding.severity === 'HIGH' ? (
                            <ShieldAlert className="w-4 h-4 text-[#B4433B] shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-[#C68635] shrink-0" />
                          )}
                          <span className="text-sm font-semibold text-[#17251F]">{finding.title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span className={`px-2 py-0.5 rounded border uppercase ${severityClass}`}>
                            {finding.severity}
                          </span>
                          <span className="text-[#66756C]">{finding.ruleId}</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#4B5B51] leading-relaxed">{finding.description}</p>
                      {finding.evidence && (
                        <div className="px-3 py-1.5 rounded bg-[#F5F3EC] border border-[#E2DDD0] text-[11px] font-mono text-[#263B30] break-all">
                          Evidence: {finding.evidence}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {scan.recommendations && scan.recommendations.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#4B5B51]">
                Recommended Protection Actions
              </h3>
              <ul className="space-y-2">
                {scan.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#263B30] bg-[#F5F3EC] border border-[#E2DDD0] rounded-lg px-3.5 py-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#3A6344] shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
