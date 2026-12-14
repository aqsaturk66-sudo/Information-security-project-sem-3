import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../services/api.ts';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import {
  User,
  Lock,
  AlertCircle,
  Save,
  Trash2,
  LogOut,
  Activity,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, logout, verifyEmail, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [auditLog, setAuditLog] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const data = await api.getProfile();
      if (data.profile) {
        setDisplayName(data.profile.displayName);
      }
      setAuditLog(data.auditLog || []);
    } catch (err) {
      console.error('Failed to load profile details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      await api.updateProfile({
        displayName,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      setSuccessMsg('Profile updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      await refreshProfile();
      fetchProfileData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile settings.');
    } finally {
      setUpdating(false);
    }
  };

  const handleVerifyEmail = async () => {
    setVerifyingEmail(true);
    try {
      await verifyEmail();
      setSuccessMsg('Email verified successfully.');
      fetchProfileData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to verify email.');
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.deleteAccount();
      logout();
      navigate('/');
    } catch (err: any) {
      setErrorMsg(err.message || 'Account deletion failed.');
      setDeleteModalOpen(false);
    }
  };

  if (loading && !displayName) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <RefreshCw className="w-7 h-7 text-[#264D32] animate-spin mx-auto" />
        <p className="text-xs font-mono text-[#4B5B51]">Loading profile settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      <section className="rounded-2xl bg-[#17251F] border border-[#2C4437] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#B5C99A]">
            <User className="w-4 h-4" />
            <span>Account Security & Audit</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FCFBF8] tracking-tight">
            Profile & Account Settings
          </h1>
          <p className="text-sm text-[#D5D8CE]">
            Manage your analyst credentials, verify email posture, and review authenticated session events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[#FCFBF8] bg-[#21342A] hover:bg-[#2A4235] border border-[#3B5748] transition-colors self-start sm:self-center"
        >
          <LogOut className="w-3.5 h-3.5 text-[#E68A84]" />
          <span>Sign Out</span>
        </button>
      </section>

      {successMsg && (
        <div className="p-4 rounded-xl bg-[#EFF4E8] border border-[#C8D8B8] text-[#264D32] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-[#FBEEEC] border border-[#DFAAA4] text-[#9E2F2A] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#B4433B]" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Summary */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#17251F] text-[#B5C99A] flex items-center justify-center text-lg font-bold font-mono">
                {user?.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#17251F] truncate">{user?.displayName}</h2>
                <span className="text-xs text-[#66756C] font-mono truncate block">{user?.email}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E1D5] space-y-2.5 text-xs text-[#35453C]">
              <div className="flex items-center justify-between">
                <span className="text-[#66756C]">Email Verification</span>
                {user?.emailVerified ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#EFF4E8] text-[#264D32] border border-[#C8D8B8]">
                    VERIFIED
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleVerifyEmail}
                    disabled={verifyingEmail}
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#FBF3E5] text-[#8E5A16] border border-[#E8CA9B] hover:bg-[#F5E7CE] transition-colors"
                  >
                    {verifyingEmail ? 'Verifying...' : 'Verify Email'}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#66756C]">Account Created</span>
                <span className="font-mono font-semibold text-[#17251F]">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#DFAAA4] space-y-3 shadow-xs">
            <h3 className="text-sm font-bold text-[#9E2F2A]">Danger Zone</h3>
            <p className="text-xs text-[#4B5B51] leading-relaxed">
              Permanently delete your PhishShield account, credentials, and all recorded scan history.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-lg text-xs font-semibold text-[#9E2F2A] hover:text-[#FCFBF8] bg-[#FBEEEC] hover:bg-[#B4433B] border border-[#DFAAA4] transition-colors flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete My Account</span>
            </button>
          </div>
        </div>

        {/* Right Forms + Audit Log */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-5 shadow-xs">
            <h2 className="text-base font-bold text-[#17251F] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#264D32]" />
              <span>Update Credentials & Profile</span>
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#4B5B51] font-semibold">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm focus:outline-none transition-colors"
                />
              </div>

              <div className="pt-4 border-t border-[#E5E1D5] space-y-3">
                <span className="text-xs font-mono uppercase text-[#4B5B51] font-semibold block">
                  Change Password (Leave blank to keep existing)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-mono uppercase text-[#66756C]">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Required only to set new password"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-mono uppercase text-[#66756C]">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars, uppercase & numbers"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC0] focus:border-[#263B30] text-[#17251F] text-sm font-mono placeholder:text-[#7E8C83] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 rounded-lg font-semibold text-[#FCFBF8] bg-[#17251F] hover:bg-[#263B30] transition-colors text-xs inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{updating ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#DDD8C8] space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#17251F] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#264D32]" />
                <span>Security Audit Event Log</span>
              </h2>
              <span className="text-xs font-mono text-[#66756C]">Last 10 events</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#35453C]">
                <thead className="bg-[#F2EFE6] text-[10px] font-mono uppercase text-[#4B5B51] border-b border-[#E5E1D5]">
                  <tr>
                    <th className="px-3 py-2.5">Event Action</th>
                    <th className="px-3 py-2.5">Source IP</th>
                    <th className="px-3 py-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8DD] font-mono">
                  {auditLog.map((event) => (
                    <tr key={event.id} className="hover:bg-[#F5F3EC]/80">
                      <td className="px-3 py-2.5 font-semibold text-[#264D32]">{event.event_type}</td>
                      <td className="px-3 py-2.5 text-[#4B5B51]">{event.ip_address || '127.0.0.1'}</td>
                      <td className="px-3 py-2.5 text-[#4B5B51] text-right whitespace-nowrap">
                        {new Date(event.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Permanently Delete Account"
        message="Are you certain you wish to delete your PhishShield account? All authentication credentials, user profiles, and scan records will be deleted immediately and permanently."
        confirmLabel="Confirm Permanent Deletion"
        isDestructive={true}
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
};
