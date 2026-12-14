import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#2C4437] bg-[#17251F] text-[#E8E5D9] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#263B30] border border-[#B5C99A]/40 flex items-center justify-center">
                <Shield className="w-4 h-4 text-[#B5C99A]" />
              </div>
              <span className="text-base font-bold tracking-tight text-[#F5F3EC]">
                Phish<span className="text-[#B5C99A]">Shield</span>
              </span>
            </Link>
            <p className="text-sm text-[#C7CEC3] leading-relaxed max-w-md">
              Intelligent phishing detection and cyber threat analysis platform engineered to evaluate suspicious URLs, inspect deceptive emails, and strengthen digital security awareness.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#9FB0A3] font-mono">
              <Lock className="w-3.5 h-3.5 text-[#B5C99A]" />
              <span>Static Heuristic Inspection · Zero Unsolicited Payload Execution</span>
            </div>
          </div>

          {/* Inspection Tools */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B5C99A]">
              Analyzers
            </h3>
            <ul className="space-y-2 text-sm text-[#C7CEC3]">
              <li>
                <Link to="/analyzer/url" className="hover:text-[#F5F3EC] transition-colors">
                  URL Analyzer
                </Link>
              </li>
              <li>
                <Link to="/analyzer/email" className="hover:text-[#F5F3EC] transition-colors">
                  Email Analyzer
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#F5F3EC] transition-colors">
                  Security Dashboard
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-[#F5F3EC] transition-colors">
                  Scan History
                </Link>
              </li>
            </ul>
          </div>

          {/* Intelligence & Training */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B5C99A]">
              Intelligence & Training
            </h3>
            <ul className="space-y-2 text-sm text-[#C7CEC3]">
              <li>
                <Link to="/threats" className="hover:text-[#F5F3EC] transition-colors">
                  Threat Intelligence Directory
                </Link>
              </li>
              <li>
                <Link to="/awareness" className="hover:text-[#F5F3EC] transition-colors">
                  Cyber Awareness Center
                </Link>
              </li>
              <li>
                <Link to="/security-tests" className="hover:text-[#F5F3EC] transition-colors">
                  Security Assessments & Tests
                </Link>
              </li>
            </ul>
          </div>

          {/* Workspace */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B5C99A]">
              Workspace
            </h3>
            <ul className="space-y-2 text-sm text-[#C7CEC3]">
              <li>
                <Link to="/login" className="hover:text-[#F5F3EC] transition-colors">
                  Analyst Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#F5F3EC] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#F5F3EC] transition-colors">
                  Security Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#2C4437] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9FB0A3]">
          <p>© {new Date().getFullYear()} PhishShield v2.4 · Intelligent Phishing Detection & Cyber Threat Engine</p>
          <p>Heuristic analysis supports defensive verification and complements endpoint security controls.</p>
        </div>
      </div>
    </footer>
  );
};
