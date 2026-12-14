import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.ts';
import { DashboardStats, ScanRecord } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { VISUAL_ASSETS } from '../lib/visualAssets.ts';
import { CyberImage } from '../components/CyberImage.tsx';
import { ScanDetailModal } from '../components/ScanDetailModal.tsx';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Link2,
  Mail,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Activity,
  History,
  ArrowRight,
  Eye,
  Database,
  RefreshCw,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  const loadStats = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data: DashboardStats = await api.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in">
        <div className="h-32 rounded-2xl bg-[#E8E5D9] border border-[#DDD8C8] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-72 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] animate-pulse" />
        </div>
      </div>
    );
  }

  if (errorMsg || !stats) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#17251F]">Dashboard Unavailable</h1>
        <p className="text-sm text-[#4B5B51]">{errorMsg || 'Failed to retrieve your scan analytics.'}</p>
        <button
          type="button"
          onClick={loadStats}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#17251F] text-[#FCFBF8] font-semibold text-sm hover:bg-[#263B30] transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const total = stats.totalScans || 0;
  const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

  const pieData = [
    { name: 'Low Risk (Safe)', value: stats.lowRiskCount, color: '#3E6B47' },
    { name: 'Suspicious', value: stats.suspiciousCount, color: '#D99B50' },
    { name: 'High Risk', value: stats.highRiskCount, color: '#B4433B' },
  ].filter((d) => d.value > 0);

  const rawActivity = stats.activityOverTime || [];
  const activitySeries =
    rawActivity.length > 0
      ? rawActivity
      : Object.values(
          (stats.recentScans || []).reduce<
            Record<string, { date: string; scans: number; highRisk: number }>
          >((acc, scan) => {
            const day = String(scan.createdAt || '').slice(0, 10) || 'Recorded';
            if (!acc[day]) {
              acc[day] = { date: day, scans: 0, highRisk: 0 };
            }
            acc[day].scans += 1;
            if (scan.riskLevel === 'HIGH') {
              acc[day].highRisk += 1;
            }
            return acc;
          }, {})
        ).sort((a, b) => a.date.localeCompare(b.date));

  const riskBadgeClass = (level: ScanRecord['riskLevel']) => {
    if (level === 'HIGH') return 'text-[#9E2F2A] bg-[#FBEEEC] border-[#DFAAA4]';
    if (level === 'SUSPICIOUS') return 'text-[#8E5A16] bg-[#FBF3E5] border-[#E8CA9B]';
    return 'text-[#264D32] bg-[#EFF4E8] border-[#C8D8B8]';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Forest Green Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C4437] bg-[#17251F]">
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <CyberImage
            src={VISUAL_ASSETS.secureVaultAccess}
            alt="Security operations center architectural backdrop"
            className="w-full h-full"
            overlayClassName="bg-gradient-to-r from-[#17251F] via-[#17251F]/90 to-[#17251F]/55"
          />
        </div>
        <div className="relative px-6 py-6 sm:px-8 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
              <Database className="w-3.5 h-3.5" />
              <span>Security Operations Dashboard · Saved Workspace Records</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
              Welcome back, {user?.displayName || 'Security Analyst'}
            </h1>
            <p className="text-sm text-[#D5D8CE]">
              Aggregated telemetry from your persisted URL and email threat inspections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/analyzer/url"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B5C99A] hover:bg-[#C6D8AE] text-[#17251F] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Link2 className="w-4 h-4" />
              <span>Analyze URL</span>
            </Link>
            <Link
              to="/analyzer/email"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#3B5748] bg-[#21342A] hover:bg-[#2A4235] text-[#F5F3EC] font-medium text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4 text-[#B5C99A]" />
              <span>Analyze Email</span>
            </Link>
            <button
              type="button"
              onClick={loadStats}
              title="Refresh statistics"
              className="p-2.5 rounded-lg border border-[#3B5748] bg-[#21342A] hover:bg-[#2A4235] text-[#D5D8CE] hover:text-[#FCFBF8] transition-colors"
              aria-label="Refresh statistics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 5 Crisp Soft White KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] p-5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#4B5B51]">
            <span className="font-semibold">Total Scans Analyzed</span>
            <Activity className="w-4 h-4 text-[#264D32]" />
          </div>
          <div className="text-3xl font-bold font-mono text-[#17251F] tabular-nums">{stats.totalScans}</div>
          <div className="text-xs text-[#66756C] font-mono">
            {stats.totalUrlScans} URLs · {stats.totalEmailScans} Emails
          </div>
        </div>

        <div className="rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] p-5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#4B5B51]">
            <span className="font-semibold">Phishing Threats</span>
            <ShieldAlert className="w-4 h-4 text-[#B4433B]" />
          </div>
          <div className="text-3xl font-bold font-mono text-[#9E2F2A] tabular-nums">
            {stats.highRiskCount}
          </div>
          <div className="text-xs text-[#66756C] font-mono">
            {pct(stats.highRiskCount)}% High Risk verdict
          </div>
        </div>

        <div className="rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] p-5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#4B5B51]">
            <span className="font-semibold">Suspicious Findings</span>
            <AlertTriangle className="w-4 h-4 text-[#D99B50]" />
          </div>
          <div className="text-3xl font-bold font-mono text-[#8E5A16] tabular-nums">
            {stats.suspiciousCount}
          </div>
          <div className="text-xs text-[#66756C] font-mono">
            {pct(stats.suspiciousCount)}% Require caution
          </div>
        </div>

        <div className="rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] p-5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#4B5B51]">
            <span className="font-semibold">Verified Safe</span>
            <ShieldCheck className="w-4 h-4 text-[#3E6B47]" />
          </div>
          <div className="text-3xl font-bold font-mono text-[#264D32] tabular-nums">
            {stats.lowRiskCount}
          </div>
          <div className="text-xs text-[#66756C] font-mono">
            {pct(stats.lowRiskCount)}% Low Risk baseline
          </div>
        </div>

        <div className="rounded-xl bg-[#FCFBF8] border border-[#DDD8C8] p-5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#4B5B51]">
            <span className="font-semibold">Average Risk Score</span>
            <span className="text-[11px] font-mono text-[#66756C]">/100</span>
          </div>
          <div className="text-3xl font-bold font-mono text-[#263B30] tabular-nums">
            {Math.round(stats.averageRiskScore)}
          </div>
          <div className="text-xs text-[#66756C] font-mono">Mean heuristic index</div>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#17251F]">Scan Activity Trends</h2>
              <p className="text-xs text-[#4B5B51] mt-0.5">
                {rawActivity.length > 0
                  ? 'Recorded URL and email inspections over the last 7 days'
                  : 'Historical URL and email inspections grouped by recorded date'}
              </p>
            </div>
            <span className="text-xs font-mono text-[#66756C]">
              {activitySeries.length} {activitySeries.length === 1 ? 'recorded day' : 'active days'}
            </span>
          </div>

          <div className="h-64 w-full">
            {activitySeries.length >= 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activitySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scanActivityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3E6B47" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#3E6B47" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="highRiskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B4433B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#B4433B" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#66756C"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#DDD8C8' }}
                  />
                  <YAxis
                    stroke="#66756C"
                    fontSize={11}
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FCFBF8',
                      borderColor: '#D8D3C2',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#17251F',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    name="Total Scans"
                    stroke="#263B30"
                    strokeWidth={2.25}
                    fill="url(#scanActivityFill)"
                    dot={{ r: 4, fill: '#263B30', stroke: '#FCFBF8', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="highRisk"
                    name="High Risk"
                    stroke="#B4433B"
                    strokeWidth={2}
                    fill="url(#highRiskFill)"
                    dot={{ r: 3.5, fill: '#B4433B', stroke: '#FCFBF8', strokeWidth: 1.5 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : activitySeries.length === 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activitySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#66756C"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#DDD8C8' }}
                  />
                  <YAxis
                    stroke="#66756C"
                    fontSize={11}
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FCFBF8',
                      borderColor: '#D8D3C2',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#17251F',
                    }}
                  />
                  <Bar dataKey="scans" name="Total Scans" fill="#263B30" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false} />
                  <Bar dataKey="highRisk" name="High Risk" fill="#B4433B" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center border border-dashed border-[#D8D3C2] rounded-xl px-6 bg-[#F5F3EC]/60">
                <Activity className="w-7 h-7 text-[#7A887E] mb-2" />
                <p className="text-sm font-semibold text-[#17251F]">No scan activity recorded yet</p>
                <p className="text-xs text-[#4B5B51] mt-1">
                  Run your first URL or Email inspection to populate timeline telemetry.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] p-6 flex flex-col justify-between space-y-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-[#17251F]">Threat Distribution & Risk Overview</h2>
            <p className="text-xs text-[#4B5B51] mt-0.5">
              Classification split across your persisted scan database
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-44">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FCFBF8',
                        borderColor: '#D8D3C2',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#17251F',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs font-mono text-[#66756C] border border-dashed border-[#D8D3C2] rounded-xl bg-[#F5F3EC]/60">
                  No data
                </div>
              )}
            </div>

            <div className="space-y-3.5">
              {[
                { label: 'High Risk', count: stats.highRiskCount, bar: 'bg-[#B4433B]', text: 'text-[#9E2F2A]' },
                { label: 'Suspicious', count: stats.suspiciousCount, bar: 'bg-[#D99B50]', text: 'text-[#8E5A16]' },
                { label: 'Low Risk', count: stats.lowRiskCount, bar: 'bg-[#3E6B47]', text: 'text-[#264D32]' },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#17251F] font-semibold">{row.label}</span>
                    <span className={`font-mono tabular-nums font-semibold ${row.text}`}>
                      {row.count} ({pct(row.count)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EAE6DA] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.bar}`}
                      style={{ width: `${pct(row.count)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E4D8] flex items-center justify-between text-xs text-[#4B5B51] font-mono">
            <span>URL Scans: {stats.totalUrlScans}</span>
            <span>Email Scans: {stats.totalEmailScans}</span>
          </div>
        </div>
      </section>

      {/* Recent Scan History Table */}
      <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-[#E5E1D5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-[#264D32]" />
            <h2 className="text-base font-bold text-[#17251F]">Recent Scan History</h2>
          </div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#264D32] hover:text-[#17251F] transition-colors"
          >
            <span>View Full History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recentScans.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#17251F]">No saved inspections yet</p>
            <p className="text-xs text-[#4B5B51] max-w-md mx-auto">
              Every URL or email analyzed while signed in is securely archived here for review and export.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link
                to="/analyzer/url"
                className="px-4 py-2 rounded-lg bg-[#17251F] text-[#FCFBF8] font-semibold text-xs hover:bg-[#263B30] transition-colors"
              >
                Start URL Scan
              </Link>
              <Link
                to="/analyzer/email"
                className="px-4 py-2 rounded-lg border border-[#D8D3C2] bg-[#F5F3EC] text-[#17251F] font-medium text-xs hover:bg-[#EAE6DA] transition-colors"
              >
                Start Email Scan
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E1D5] bg-[#F2EFE6] text-[11px] font-mono uppercase tracking-wider text-[#4B5B51]">
                  <th className="py-3 px-6">Vector</th>
                  <th className="py-3 px-4">Target Artifact</th>
                  <th className="py-3 px-4">Verdict</th>
                  <th className="py-3 px-4">Risk Score</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-sm">
                {stats.recentScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-[#F5F3EC]/80 transition-colors">
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase font-semibold text-[#263B30]">
                        {scan.scanType === 'url' ? (
                          <Link2 className="w-3.5 h-3.5 text-[#3E6B47]" />
                        ) : (
                          <Mail className="w-3.5 h-3.5 text-[#8E5A16]" />
                        )}
                        {scan.scanType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div
                        className="font-mono text-xs text-[#17251F] truncate"
                        title={scan.targetNormalized || scan.inputSummary}
                      >
                        {scan.inputSummary}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-[11px] font-mono font-semibold ${riskBadgeClass(
                          scan.riskLevel
                        )}`}
                      >
                        {scan.riskLevel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#17251F] tabular-nums whitespace-nowrap">
                      {scan.riskScore} / 100
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#4B5B51] whitespace-nowrap">
                      {new Date(scan.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedScan(scan)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D8D3C2] bg-[#F5F3EC] hover:border-[#263B30] hover:bg-[#EAE6DA] text-xs font-semibold text-[#17251F] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </div>
  );
};
