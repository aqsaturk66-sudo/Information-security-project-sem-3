import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { ScanRecord } from '../types/index.ts';
import { ScanDetailModal } from '../components/ScanDetailModal.tsx';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import {
  History,
  Search,
  Link2,
  Mail,
  Trash2,
  RefreshCw,
  Download,
  Eye,
} from 'lucide-react';

export const ScanHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'url' | 'email'>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | 'LOW' | 'SUSPICIOUS' | 'HIGH'>('all');

  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const fetchScans = async () => {
    setLoading(true);
    try {
      const data = await api.getScans({
        type: typeFilter,
        risk: riskFilter,
        search: searchTerm,
      });
      setScans(data.scans || []);
    } catch (err) {
      console.error('Failed to load scans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, [typeFilter, riskFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchScans();
  };

  const handleOpenDetail = (scan: ScanRecord) => {
    setSelectedScan(scan);
    setDetailModalOpen(true);
  };

  const confirmDeleteSingle = async () => {
    if (!deleteId) return;
    try {
      await api.deleteScan(deleteId);
      setDeleteId(null);
      fetchScans();
    } catch (err) {
      console.error('Failed to delete scan:', err);
    }
  };

  const confirmClearAll = async () => {
    try {
      await api.clearAllScans();
      setConfirmClearOpen(false);
      fetchScans();
    } catch (err) {
      console.error('Failed to clear all scans:', err);
    }
  };

  const handleExportJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(scans, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `phishshield_scans_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Forest Green Header */}
      <section className="rounded-2xl bg-[#17251F] border border-[#2C4437] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
            <History className="w-4 h-4" />
            <span>Isolated Audit Log · {user?.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
            Scan History & Threat Reports
          </h1>
          <p className="text-sm text-[#D5D8CE]">
            Review, filter, export, or purge your historical URL and email threat evaluations.
          </p>
        </div>

        {scans.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold text-[#FCFBF8] bg-[#21342A] hover:bg-[#2A4235] border border-[#3B5748] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#B5C99A]" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#F0A09A] bg-[#3A201E] hover:bg-[#4A2826] border border-[#B4433B]/45 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </section>

      {/* Soft White Search & Filter Bar */}
      <section className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66756C] pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search domains, subjects, or targets..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#FFFFFF] border border-[#D4CFC0] text-[#17251F] text-xs font-mono placeholder:text-[#7E8C83] focus:outline-none focus:border-[#263B30]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-[#F2EFE6] p-1 rounded-lg border border-[#E2DDD0] text-xs">
            {(['all', 'url', 'email'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-md uppercase font-mono font-semibold transition-colors ${
                  typeFilter === t
                    ? 'bg-[#17251F] text-[#FCFBF8]'
                    : 'text-[#4B5B51] hover:text-[#17251F]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-[#F2EFE6] p-1 rounded-lg border border-[#E2DDD0] text-xs">
            {(['all', 'LOW', 'SUSPICIOUS', 'HIGH'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRiskFilter(r)}
                className={`px-2.5 py-1 rounded-md uppercase font-mono font-semibold transition-colors ${
                  riskFilter === r
                    ? 'bg-[#17251F] text-[#FCFBF8]'
                    : 'text-[#4B5B51] hover:text-[#17251F]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={fetchScans}
            className="p-2 text-[#4B5B51] hover:text-[#17251F] bg-[#F5F3EC] border border-[#D8D3C2] rounded-lg transition-colors"
            title="Refresh Scan Log"
            aria-label="Refresh Scan Log"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Records Table */}
      {loading ? (
        <div className="p-16 text-center space-y-3 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8]">
          <RefreshCw className="w-7 h-7 text-[#264D32] animate-spin mx-auto" />
          <p className="text-xs font-mono text-[#4B5B51]">Loading audit records...</p>
        </div>
      ) : scans.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-xl bg-[#EFF4E8] border border-[#C8D8B8] text-[#264D32] flex items-center justify-center mx-auto">
            <History className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#17251F]">No Matching Scan Records</h2>
          <p className="text-xs text-[#4B5B51] max-w-sm mx-auto">
            No scans match your current filter criteria, or you have not yet saved an inspection.
          </p>
          <div className="pt-1 flex items-center justify-center gap-3">
            <Link
              to="/analyzer/url"
              className="px-4 py-2 rounded-lg bg-[#17251F] text-[#FCFBF8] font-semibold text-xs hover:bg-[#263B30] transition-colors"
            >
              Analyze a URL
            </Link>
            <Link
              to="/analyzer/email"
              className="px-4 py-2 rounded-lg border border-[#D8D3C2] bg-[#F5F3EC] text-[#17251F] text-xs font-semibold hover:bg-[#EAE6DA] transition-colors"
            >
              Analyze an Email
            </Link>
          </div>
        </div>
      ) : (
        <section className="rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F2EFE6] text-[11px] font-mono uppercase tracking-wider text-[#4B5B51] border-b border-[#E5E1D5]">
                  <th className="px-5 py-3.5">Vector</th>
                  <th className="px-4 py-3.5">Analyzed Target</th>
                  <th className="px-4 py-3.5">Verdict</th>
                  <th className="px-4 py-3.5">Score</th>
                  <th className="px-4 py-3.5">Indicators</th>
                  <th className="px-4 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DD] text-sm">
                {scans.map((scan) => {
                  const riskBadges = {
                    HIGH: 'bg-[#FBEEEC] text-[#9E2F2A] border-[#DFAAA4]',
                    SUSPICIOUS: 'bg-[#FBF3E5] text-[#8E5A16] border-[#E8CA9B]',
                    LOW: 'bg-[#EFF4E8] text-[#264D32] border-[#C8D8B8]',
                  };

                  return (
                    <tr key={scan.id} className="hover:bg-[#F5F3EC]/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[#263B30] font-semibold uppercase">
                          {scan.scanType === 'url' ? (
                            <Link2 className="w-3.5 h-3.5 text-[#3E6B47]" />
                          ) : (
                            <Mail className="w-3.5 h-3.5 text-[#8E5A16]" />
                          )}
                          {scan.scanType}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#17251F] max-w-xs md:max-w-md truncate">
                        {scan.inputSummary}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${riskBadges[scan.riskLevel]}`}
                        >
                          {scan.riskLevel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#17251F] tabular-nums whitespace-nowrap">
                        {scan.riskScore}/100
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#4B5B51] font-mono tabular-nums whitespace-nowrap">
                        {scan.findings.length} flagged
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#4B5B51] font-mono whitespace-nowrap">
                        {new Date(scan.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(scan)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D8D3C2] bg-[#F5F3EC] hover:border-[#263B30] hover:bg-[#EAE6DA] text-xs font-semibold text-[#17251F] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(scan.id)}
                            className="p-1.5 text-[#7A887E] hover:text-[#9E2F2A] hover:bg-[#FBEEEC] rounded-md transition-colors"
                            title="Delete record"
                            aria-label="Delete record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ScanDetailModal
        scan={selectedScan}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onDelete={(id) => {
          setDeleteId(id);
        }}
      />

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        title="Delete Scan Record"
        message="Are you sure you want to permanently delete this scan record from your audit history? This action cannot be reversed."
        confirmLabel="Delete Record"
        isDestructive={true}
        onConfirm={confirmDeleteSingle}
        onCancel={() => setDeleteId(null)}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear Entire Scan History"
        message="Are you sure you want to delete ALL scans from your personal database? All previous URL and email threat records will be purged immediately."
        confirmLabel="Purge All Records"
        isDestructive={true}
        onConfirm={confirmClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
