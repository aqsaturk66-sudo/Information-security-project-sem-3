import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Shield,
  LayoutDashboard,
  Link2,
  Mail,
  BookOpen,
  History,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navItems = [
    ...(user ? [{ label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }] : []),
    { label: 'URL Analyzer', path: '/analyzer/url', icon: Link2 },
    { label: 'Email Analyzer', path: '/analyzer/email', icon: Mail },
    { label: 'Threat Directory', path: '/threats', icon: ShieldAlert },
    { label: 'Awareness', path: '/awareness', icon: BookOpen },
    { label: 'Security Tests', path: '/security-tests', icon: ShieldCheck },
    ...(user ? [{ label: 'History', path: '/history', icon: History }] : []),
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#2C4437] bg-[#17251F]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-[#263B30] border border-[#B5C99A]/40 flex items-center justify-center group-hover:border-[#B5C99A] transition-colors">
              <Shield className="w-4 h-4 text-[#B5C99A]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[15px] font-bold tracking-tight text-[#F5F3EC]">
                Phish<span className="text-[#B5C99A]">Shield</span>
              </span>
              <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#A4B4A7] mt-0.5">
                Threat Engine v2.4
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 min-w-0"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-2.5 xl:px-3 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
                    active
                      ? 'text-[#B5C99A] bg-[#263B30]'
                      : 'text-[#E8E5D9]/85 hover:text-[#FFFFFF] hover:bg-[#263B30]/70'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-2.5 -bottom-[13px] h-[2px] bg-[#B5C99A]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive('/profile')
                      ? 'bg-[#263B30] border-[#B5C99A]/60 text-[#F5F3EC]'
                      : 'bg-[#1F3128] border-[#324D3F] text-[#E8E5D9] hover:border-[#B5C99A]/50 hover:text-white'
                  }`}
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#B5C99A] shrink-0" />
                  <span className="max-w-[115px] truncate">{user.displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#324D3F] bg-[#1F3128] text-[#C8D1C6] hover:text-[#F2B5AE] hover:border-[#C26962]/60 transition-colors text-[13px] whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-[13px] font-medium text-[#E8E5D9] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-[13px] font-semibold text-[#17251F] bg-[#B5C99A] hover:bg-[#C6D8AE] transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden p-2 rounded-lg border border-[#324D3F] bg-[#263B30] text-[#E8E5D9] hover:text-white hover:border-[#B5C99A]/60 transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#2C4437] bg-[#1C2D25] px-4 py-4 space-y-1.5 animate-fade-in">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#263B30] text-[#B5C99A] border border-[#B5C99A]/40'
                    : 'text-[#E8E5D9] hover:bg-[#263B30]/70 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#2C4437]">
            {user ? (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-[#17251F] border border-[#324D3F] text-sm text-[#E8E5D9]"
                >
                  <UserIcon className="w-4 h-4 text-[#B5C99A]" />
                  <div className="min-w-0">
                    <div className="font-medium truncate">{user.displayName}</div>
                    <div className="text-xs text-[#A4B4A7] font-mono truncate">{user.email}</div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#C26962]/45 bg-[#3A201E] text-[#F2B5AE] text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-lg border border-[#3C5949] bg-[#17251F] text-sm font-medium text-[#E8E5D9] hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-lg bg-[#B5C99A] text-[#17251F] text-sm font-semibold hover:bg-[#C6D8AE]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
