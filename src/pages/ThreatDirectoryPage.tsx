import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { THREAT_CONCEPTS } from '../threats/threatDatabase.ts';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import { ThreatCategoryGraphic } from '../components/CyberVisuals.tsx';
import {
  Search,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Crosshair,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

type CategoryFilter =
  | 'all'
  | 'url_manipulation'
  | 'domain_impersonation'
  | 'credential_theft'
  | 'social_engineering'
  | 'infrastructure';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Threats' },
  { id: 'url_manipulation', label: 'URL Manipulation' },
  { id: 'domain_impersonation', label: 'Domain Impersonation & Typosquatting' },
  { id: 'credential_theft', label: 'Credential Theft' },
  { id: 'social_engineering', label: 'Social Engineering' },
  { id: 'infrastructure', label: 'Infrastructure & Protocols' },
];

const WARNING_SIGNS_MAP: Record<string, string[]> = {
  'threat-domain-impersonation': [
    'Subtle character swaps such as "1" for "l", "0" for "o", or "rn" for "m"',
    'Hyphenated brand domains like brand-security-alert.com or brand-login.xyz',
    'Unusual disposable TLDs (.xyz, .top, .tk, .ml) paired with well-known brands',
  ],
  'threat-credential-harvesting': [
    'Unsolicited links leading directly to generic sign-in or password reset forms',
    'Password manager refuses to autofill saved credentials on the page',
    'Login pages hosted on unrelated subdomains or free cloud storage paths',
  ],
  'threat-authority-spoofing': [
    'Presence of an "@" character inside the URL hostname before the first "/"',
    'Trusted brand name placed to the left of "@" while an unknown host appears to the right',
    'Embedded fake usernames or tokens designed to push the real host out of view',
  ],
  'threat-social-engineering': [
    'Artificial 1-hour to 24-hour ultimatums threatening account termination or fines',
    'Requests from supposed executives demanding secrecy or urgent gift card/wire transfers',
    'High emotional triggers designed to bypass verification habits',
  ],
  'threat-otp-theft': [
    'Inbound phone calls or chat agents asking you to read back an incoming 6-digit SMS code',
    'Login pages pausing unusually long before prompting for a second verification passcode',
    'Unexpected MFA push notifications when you are not actively signing in',
  ],
  'threat-url-shorteners': [
    'Shortened links (bit.ly, tinyurl, rb.gy) used in official billing or banking notices',
    'Multiple redirect hops through unrelated marketing or cloud redirectors',
    'Anchor text showing one domain while the shortened destination masks another',
  ],
  'threat-punycode-homoglyph': [
    'Address bar exposing an "xn--" prefix indicating Internationalized Domain Name encoding',
    'Mixed-script letters (Cyrillic or Greek) embedded inside an otherwise Latin brand domain',
    'Unexpected SSL certificate details or mismatched domain autofill behavior',
  ],
  'threat-insecure-protocols': [
    'Plain "http://" address requesting passwords, payment cards, or personal identifiers',
    'Misleading text claiming a padlock guarantees website legitimacy',
    'Self-signed certificate warnings or mismatched domain names in browser TLS details',
  ],
};

export const ThreatDirectoryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(THREAT_CONCEPTS[0]?.id ?? null);

  const filteredThreats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return THREAT_CONCEPTS.filter((threat) => {
      const matchesCategory =
        categoryFilter === 'all'
          ? true
          : categoryFilter === 'domain_impersonation'
            ? threat.id === 'threat-domain-impersonation' || threat.id === 'threat-punycode-homoglyph'
            : threat.category === categoryFilter;

      const matchesSeverity = severityFilter === 'ALL' ? true : threat.severity === severityFilter;

      const matchesQuery =
        !q ||
        threat.name.toLowerCase().includes(q) ||
        threat.shortDescription.toLowerCase().includes(q) ||
        threat.whatItMeans.toLowerCase().includes(q) ||
        threat.howAttackersUseIt.toLowerCase().includes(q);

      return matchesCategory && matchesSeverity && matchesQuery;
    });
  }, [searchQuery, categoryFilter, severityFilter]);

  const severityStyle = (sev: string) => {
    if (sev === 'CRITICAL') return 'text-[#9E2F2A] bg-[#FBEEEC] border-[#DFAAA4]';
    if (sev === 'HIGH') return 'text-[#8E5A16] bg-[#FBF3E5] border-[#E8CA9B]';
    return 'text-[#264D32] bg-[#EFF4E8] border-[#C8D8B8]';
  };

  const categoryLabel = (cat: string) => {
    switch (cat) {
      case 'url_manipulation':
        return 'URL Manipulation';
      case 'credential_theft':
        return 'Credential Theft';
      case 'social_engineering':
        return 'Social Engineering';
      case 'infrastructure':
        return 'Infrastructure & Protocols';
      default:
        return cat;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Forest Green Editorial Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F]">
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <CyberImage
            src={VISUAL_ASSETS.threatIntelligenceBriefing}
            alt="Cybersecurity researchers reviewing threat intelligence briefings"
            className="w-full h-full"
            overlayClassName="bg-gradient-to-r from-[#17251F] via-[#17251F]/90 to-[#17251F]/55"
          />
        </div>
        <div className="relative p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
                <ShieldAlert className="w-4 h-4" />
                <span>Threat Intelligence Knowledge Base</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
                Cyber Threat Directory & Attack Taxonomy
              </h1>
              <p className="text-sm text-[#D5D8CE] leading-relaxed">
                Explore how phishing infrastructures operate, examine real-world deception examples, and master the warning signs that neutralize credential theft.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/analyzer/url"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-xs transition-colors whitespace-nowrap"
              >
                <span>Test a Suspicious URL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Search & Severity Controls */}
          <div className="flex flex-col md:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8FA195] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search threats, techniques, punycode, OTP, typosquatting..."
                aria-label="Search threat directory"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#14211B] border border-[#324D3F] focus:border-[#B5C99A] text-sm text-[#FCFBF8] placeholder:text-[#7E9285] focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#14211B] border border-[#324D3F] rounded-xl p-1 shrink-0">
              {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                    severityFilter === sev
                      ? 'bg-[#B5C99A] text-[#17251F] font-semibold'
                      : 'text-[#C8CFC5] hover:text-[#FCFBF8]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-[#E8E5D9] text-[#17251F] font-semibold'
                    : 'bg-[#21342A] border border-[#324D3F] text-[#D5D8CE] hover:bg-[#2A4235] hover:text-[#FCFBF8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Threat Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-mono text-[#4B5B51]">
          <span>Showing {filteredThreats.length} threat profiles</span>
          <span>Click any profile to inspect full defensive telemetry</span>
        </div>

        {filteredThreats.length === 0 ? (
          <div className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-12 text-center space-y-2 shadow-xs">
            <p className="text-sm font-bold text-[#17251F]">No matching threat profiles found</p>
            <p className="text-xs text-[#4B5B51]">
              Try clearing your search filter or selecting another category.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredThreats.map((threat) => {
              const isExpanded = expandedId === threat.id;
              const warningSigns = WARNING_SIGNS_MAP[threat.id] || [];

              return (
                <article
                  key={threat.id}
                  className={`rounded-2xl bg-[#FCFBF8] border transition-colors overflow-hidden shadow-xs ${
                    isExpanded ? 'border-[#263B30]' : 'border-[#DDD8C8] hover:border-[#B5B09E]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : threat.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="hidden sm:block w-28 h-16 rounded-lg overflow-hidden border border-[#2C4437] shrink-0">
                        <ThreatCategoryGraphic category={threat.category} className="w-full h-full" />
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span
                            className={`px-2 py-0.5 rounded border uppercase font-semibold ${severityStyle(
                              threat.severity
                            )}`}
                          >
                            {threat.severity}
                          </span>
                          <span className="text-[#8E9A92]">·</span>
                          <span className="text-[#264D32] uppercase tracking-wider font-semibold">
                            {categoryLabel(threat.category)}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-[#17251F]">{threat.name}</h2>
                        <p className="text-sm text-[#4B5B51]">{threat.shortDescription}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold text-[#264D32] shrink-0 self-end md:self-center">
                      <span>{isExpanded ? 'Hide Details' : 'Inspect Threat'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#E5E1D5] bg-[#F5F3EC] space-y-5 animate-fade-in">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#264D32] font-semibold">
                            <Eye className="w-3.5 h-3.5" />
                            <span>What It Means</span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#35453C] leading-relaxed">
                            {threat.whatItMeans}
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#8E5A16] font-semibold">
                            <Crosshair className="w-3.5 h-3.5" />
                            <span>How the Attack Works</span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#35453C] leading-relaxed">
                            {threat.howAttackersUseIt}
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#9E2F2A] font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Why It Matters</span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#35453C] leading-relaxed">
                            {threat.whyItMatters}
                          </p>
                        </div>
                      </div>

                      {/* Real-World Example */}
                      <div className="p-4 rounded-xl bg-[#17251F] border border-[#2C4437] space-y-1.5">
                        <div className="text-[11px] font-mono uppercase tracking-wider text-[#B5C99A]">
                          Real-World Attack Scenario
                        </div>
                        <p className="text-sm font-mono text-[#F5F3EC] leading-relaxed">
                          {threat.realisticExample}
                        </p>
                      </div>

                      {/* Warning Signs + Prevention */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#8E5A16] font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Key Warning Signs</span>
                          </div>
                          <ul className="space-y-2">
                            {warningSigns.map((sign, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#35453C]">
                                <span className="text-[#D99B50] font-mono font-bold mt-0.5">•</span>
                                <span>{sign}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#264D32] font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Prevention & Protection Methods</span>
                          </div>
                          <ul className="space-y-2">
                            {threat.howToProtect.map((step, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#35453C]">
                                <CheckCircle2 className="w-4 h-4 text-[#3E6B47] shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
