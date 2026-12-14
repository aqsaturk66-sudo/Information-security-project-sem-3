import React from 'react';

export const ScanningBeam: React.FC<{
  active?: boolean;
  label?: string;
  variant?: 'dark' | 'light';
}> = ({ active = false, label = 'Running multi-layer inspection...', variant = 'light' }) => {
  if (!active) return null;

  if (variant === 'dark') {
    return (
      <div className="relative overflow-hidden rounded-lg border border-[#B5C99A]/35 bg-[#1F3128] px-4 py-3">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#B5C99A]/20 to-transparent animate-scan-beam" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#B5C99A]" />
            <span className="text-xs font-mono tracking-wide text-[#E8E5D9]">{label}</span>
          </div>
          <span className="text-[11px] font-mono text-[#B5C99A]/85 tabular-nums">STATIC ENGINE</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-[#B5C99A] bg-[#EFF4E8] px-4 py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#B5C99A]/45 to-transparent animate-scan-beam" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-[#263B30]" />
          <span className="text-xs font-mono tracking-wide text-[#17251F]">{label}</span>
        </div>
        <span className="text-[11px] font-mono text-[#41574B] tabular-nums">HEURISTIC ENGINE</span>
      </div>
    </div>
  );
};

export const ThreatCategoryGraphic: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-full h-24',
}) => {
  const normalized = category.toLowerCase();

  if (
    normalized.includes('url') ||
    normalized.includes('manipulation') ||
    normalized.includes('impersonation') ||
    normalized.includes('typosquat') ||
    normalized.includes('web')
  ) {
    return (
      <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" fill="none" className={`bg-[#17251F] ${className}`} aria-hidden="true">
        <rect width="320" height="96" fill="#17251F" />
        <path d="M0 48H320" stroke="#2D4538" strokeWidth="1" strokeDasharray="4 4" />
        <path d="M24 48H116L138 28H206L228 48H296" stroke="#B5C99A" strokeWidth="1.5" strokeOpacity="0.85" />
        <path d="M116 48L138 68H206L228 48" stroke="#D99B50" strokeWidth="1.25" strokeOpacity="0.8" strokeDasharray="3 3" />
        <circle cx="56" cy="48" r="5" fill="#17251F" stroke="#B5C99A" strokeWidth="1.5" />
        <circle cx="172" cy="28" r="6" fill="#263B30" stroke="#E8E5D9" strokeWidth="1.5" />
        <circle cx="172" cy="68" r="6" fill="#263B30" stroke="#D99B50" strokeWidth="1.5" />
        <circle cx="264" cy="48" r="5" fill="#17251F" stroke="#B5C99A" strokeWidth="1.5" />
      </svg>
    );
  }

  if (
    normalized.includes('credential') ||
    normalized.includes('password') ||
    normalized.includes('identity') ||
    normalized.includes('privacy')
  ) {
    return (
      <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" fill="none" className={`bg-[#17251F] ${className}`} aria-hidden="true">
        <rect width="320" height="96" fill="#17251F" />
        <circle cx="160" cy="48" r="34" stroke="#2D4538" strokeWidth="1" />
        <circle cx="160" cy="48" r="24" stroke="#B5C99A" strokeWidth="1.25" strokeOpacity="0.65" strokeDasharray="6 4" />
        <rect x="148" y="44" width="24" height="18" rx="3" fill="#263B30" stroke="#E8E5D9" strokeWidth="1.5" />
        <path d="M153 44V39C153 35.134 156.134 32 160 32C163.866 32 167 35.134 167 39V44" stroke="#B5C99A" strokeWidth="1.5" />
        <path d="M24 48H116M204 48H296" stroke="#2D4538" strokeWidth="1.25" />
        <circle cx="88" cy="48" r="3" fill="#D99B50" />
        <circle cx="232" cy="48" r="3" fill="#D99B50" />
      </svg>
    );
  }

  if (
    normalized.includes('social') ||
    normalized.includes('email') ||
    normalized.includes('phishing') ||
    normalized.includes('psycholog')
  ) {
    return (
      <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" fill="none" className={`bg-[#17251F] ${className}`} aria-hidden="true">
        <rect width="320" height="96" fill="#17251F" />
        <rect x="112" y="20" width="96" height="56" rx="6" fill="#263B30" stroke="#3B5748" strokeWidth="1.25" />
        <path d="M114 24L160 52L206 24" stroke="#B5C99A" strokeWidth="1.5" />
        <path d="M32 32H96M32 48H84M32 64H96" stroke="#2D4538" strokeWidth="1.25" />
        <path d="M224 32H288M236 48H288M224 64H288" stroke="#2D4538" strokeWidth="1.25" />
        <circle cx="206" cy="24" r="5" fill="#17251F" stroke="#D99B50" strokeWidth="1.75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" fill="none" className={`bg-[#17251F] ${className}`} aria-hidden="true">
      <rect width="320" height="96" fill="#17251F" />
      <path d="M40 72L92 28L160 56L228 24L280 68" stroke="#B5C99A" strokeWidth="1.5" strokeOpacity="0.85" />
      <path d="M40 24L92 64L160 32L228 70L280 30" stroke="#344E40" strokeWidth="1" />
      <circle cx="92" cy="28" r="4" fill="#17251F" stroke="#B5C99A" strokeWidth="1.5" />
      <circle cx="160" cy="56" r="5" fill="#263B30" stroke="#D99B50" strokeWidth="1.5" />
      <circle cx="228" cy="24" r="4" fill="#17251F" stroke="#B5C99A" strokeWidth="1.5" />
      <circle cx="280" cy="68" r="4" fill="#17251F" stroke="#E8E5D9" strokeWidth="1.25" />
    </svg>
  );
};
