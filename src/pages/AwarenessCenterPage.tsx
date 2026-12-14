import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AWARENESS_ARTICLES } from '../awareness/awarenessData.ts';
import { AwarenessArticle } from '../types/index.ts';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import { ThreatCategoryGraphic } from '../components/CyberVisuals.tsx';
import {
  BookOpen,
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  X,
  ShieldCheck,
  Award,
} from 'lucide-react';

export const AwarenessCenterPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeArticle, setActiveArticle] = useState<AwarenessArticle | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    if (activeArticle) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeArticle]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(AWARENESS_ARTICLES.map((a) => a.category)));
    return ['All', ...unique];
  }, []);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AWARENESS_ARTICLES.filter((article) => {
      const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Forest Green Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F]">
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <CyberImage
            src={VISUAL_ASSETS.privacySecurityAwareness}
            alt="Hardware security key and laptop on minimalist desk"
            className="w-full h-full"
            overlayClassName="bg-gradient-to-r from-[#17251F] via-[#17251F]/90 to-[#17251F]/55"
          />
        </div>

        <div className="relative p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
                <BookOpen className="w-4 h-4" />
                <span>Cybersecurity Learning & Defensive Playbooks</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
                Security Awareness Center
              </h1>
              <p className="text-sm text-[#D5D8CE] leading-relaxed">
                Practical, field-tested playbooks covering phishing recognition, email safety, password architecture, safe browsing, social engineering defense, and online privacy.
              </p>
            </div>

            <Link
              to="/security-tests"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Award className="w-4 h-4" />
              <span>Test Your Knowledge</span>
            </Link>
          </div>

          {/* Search & Category Controls */}
          <div className="space-y-3 pt-1">
            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-[#8FA195] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search playbooks (e.g. passwords, 2FA, OTP, privacy, incident response)..."
                aria-label="Search awareness guides"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#14211B] border border-[#324D3F] focus:border-[#B5C99A] text-sm text-[#FCFBF8] placeholder:text-[#7E9285] focus:outline-none transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#E8E5D9] text-[#17251F] font-semibold'
                      : 'bg-[#21342A] border border-[#324D3F] text-[#D5D8CE] hover:bg-[#2A4235] hover:text-[#FCFBF8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-mono text-[#4B5B51]">
          <span>Showing {filteredArticles.length} defensive guides</span>
          <span>Zero fluff · Actionable checklists included</span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-12 text-center space-y-2 shadow-xs">
            <p className="text-sm font-bold text-[#17251F]">No guides match your filter</p>
            <p className="text-xs text-[#4B5B51]">Try clearing your search term or selecting All.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className="group cursor-pointer rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] hover:border-[#263B30] transition-colors overflow-hidden flex flex-col shadow-xs"
              >
                <div className="h-24 border-b border-[#2C4437] overflow-hidden">
                  <ThreatCategoryGraphic category={article.category} className="w-full h-full" />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#66756C]">
                      <span className="text-[#264D32] uppercase tracking-wider font-semibold">
                        {article.category}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.readTimeMinutes} min read
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#17251F] group-hover:text-[#264D32] transition-colors leading-snug">
                      {article.title}
                    </h2>

                    <p className="text-xs text-[#4B5B51] leading-relaxed line-clamp-3">
                      {article.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E8E4D8] flex items-center justify-between text-xs font-semibold text-[#264D32]">
                    <span>Read Playbook</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17251F]/70 backdrop-blur-xs animate-fade-in"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#2C4437] bg-[#17251F] flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-mono text-[#A8B7AC]">
                  <span className="text-[#B5C99A] uppercase tracking-wider font-semibold">
                    {activeArticle.category}
                  </span>
                  <span>·</span>
                  <span>{activeArticle.readTimeMinutes} min read</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#FCFBF8] leading-snug">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close playbook"
                className="p-1.5 rounded-lg text-[#C8CFC5] hover:text-[#FCFBF8] hover:bg-[#263B30] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <p className="text-sm text-[#264D32] bg-[#EFF4E8] border border-[#C8D8B8] rounded-xl p-4 leading-relaxed font-medium">
                {activeArticle.summary}
              </p>

              <div className="space-y-4">
                {activeArticle.content.map((para, idx) => (
                  <p key={idx} className="text-sm text-[#2B3A31] leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E5E1D5]">
                <div className="p-4 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#264D32] font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Key Takeaways</span>
                  </div>
                  <ul className="space-y-2">
                    {activeArticle.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#35453C] leading-relaxed">
                        <span className="text-[#3E6B47] font-mono font-bold">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#F5F3EC] border border-[#E2DDD0] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#8E5A16] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Action Checklist</span>
                  </div>
                  <ul className="space-y-2">
                    {activeArticle.actionChecklist.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#35453C] leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#3E6B47] shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
