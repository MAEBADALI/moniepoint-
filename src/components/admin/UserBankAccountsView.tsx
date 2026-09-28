import React, { useState, useMemo } from 'react';
import { UserBankAccount } from '../../types';
import { ApiService } from '../../services/api';
import {
  Search,
  Building,
  CreditCard,
  CheckCircle,
  Clock,
  Eye,
  RefreshCw,
  PlusCircle,
  X,
  Check,
  ShieldCheck,
  User,
  Calendar,
} from 'lucide-react';

interface UserBankAccountsViewProps {
  accounts: UserBankAccount[];
  onRefresh: () => void;
  showToast: (message: string) => void;
}

export const UserBankAccountsView: React.FC<UserBankAccountsViewProps> = ({
  accounts,
  onRefresh,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'verified'>('all');
  const [viewingAccount, setViewingAccount] = useState<UserBankAccount | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createUserId, setCreateUserId] = useState('');
  const [createAccountName, setCreateAccountName] = useState('');
  const [createAccountNumber, setCreateAccountNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter accounts
  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      if (statusFilter !== 'all' && acc.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesUserId = acc.user_id.toLowerCase().includes(q);
        const matchesName = (acc.userName || acc.account_name || '').toLowerCase().includes(q);
        const matchesNumber = acc.account_number.toLowerCase().includes(q);
        if (!matchesUserId && !matchesName && !matchesNumber) {
          return false;
        }
      }
      return true;
    });
  }, [accounts, statusFilter, searchQuery]);

  const handleCreateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createAccountNumber || !createAccountName) {
      alert('Please enter account name and number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await ApiService.adminCreateBankAccount({
        userId: createUserId || 'user_admin_created',
        accountName: createAccountName,
        accountNumber: createAccountNumber,
        bankName: 'Moniepoint Microfinance Bank',
      });
      showToast('Moniepoint account record created successfully.');
      setIsCreateModalOpen(false);
      setCreateUserId('');
      setCreateAccountName('');
      setCreateAccountNumber('');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="fintech-card p-6 bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wide uppercase bg-blue-500/30 text-blue-200 border border-blue-400/30">
                User Submitted Form
              </span>
              <span className="text-xs text-blue-300 font-mono">Live Database Connection</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              User Bank Accounts
            </h1>
            <p className="text-xs sm:text-sm text-blue-200/90 mt-1 max-w-2xl">
              Receives and manages Moniepoint bank accounts submitted by users from the Home Dashboard &ldquo;Add Account&rdquo; form.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl text-xs font-black shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Details</span>
            </button>
            <button
              onClick={onRefresh}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 border border-white/10"
              title="Refresh Accounts"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="fintech-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Accounts
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {accounts.length}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Submitted from Home Dashboard
          </span>
        </div>

        <div className="fintech-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Moniepoint Accounts
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600 tabular-nums">
            {accounts.filter((a) => a.bank_name.toLowerCase().includes('moniepoint')).length}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Designated loan payout accounts
          </span>
        </div>

        <div className="fintech-card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Status
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-indigo-600 tabular-nums">
            {accounts.filter((a) => a.status === 'active' || a.status === 'verified').length}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Ready for loan disbursement
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="fintech-card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by User ID, Name, Account #"
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {(['all', 'active', 'verified'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-[#0066FF] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List View */}
      {filteredAccounts.length === 0 ? (
        <div className="fintech-card p-12 text-center">
          <div className="w-16 h-16 bg-blue-50 text-[#0066FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <Building className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Bank Accounts Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            {searchQuery
              ? `No accounts matching "${searchQuery}".`
              : 'Accounts added by users via "Add Account" on the Home Dashboard will appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((acc) => (
            <div
              key={acc.id}
              className="fintech-card p-5 border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center font-bold text-xs">
                      MP
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 block">
                        USER ID: {acc.user_id}
                      </span>
                      <h4 className="text-xs font-black text-slate-900">
                        {acc.account_name}
                      </h4>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                    {acc.status}
                  </span>
                </div>

                <div className="bg-[#F8FAFD] rounded-xl p-3 border border-slate-100 mb-3 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Account Number:</span>
                    <span className="font-mono font-bold text-[#0066FF] text-sm">
                      {acc.account_number}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Bank:</span>
                    <span className="font-semibold text-slate-800 text-[11px]">
                      {acc.bank_name}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Submitted:</span>
                    <span className="text-slate-600 text-[11px]">
                      {formatDisplayDate(acc.created_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Receive Details Area */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">
                  ID: {acc.id}
                </span>
                <button
                  onClick={() => setViewingAccount(acc)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0066FF] text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Receive Details</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* RECEIVE DETAILS MODAL (Inspect Actual Submitted Values) */}
      {/* ======================================================== */}
      {viewingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-900 to-indigo-950 text-white">
              <div className="flex items-center gap-2.5">
                <Building className="w-5 h-5 text-blue-300" />
                <div>
                  <h3 className="font-black text-sm">Received Account Details</h3>
                  <p className="text-[11px] text-blue-200">Exact user submitted values from Home Dashboard</p>
                </div>
              </div>
              <button
                onClick={() => setViewingAccount(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block mb-1">
                  Submitted Moniepoint Account
                </span>
                <div className="text-2xl font-mono font-black text-[#0066FF] tracking-wider">
                  {viewingAccount.account_number}
                </div>
                <div className="text-xs font-bold text-slate-800 mt-1">
                  {viewingAccount.bank_name}
                </div>
              </div>

              <div className="bg-[#F8FAFD] rounded-2xl p-4 border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">
                  Submission Information
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">User ID</span>
                    <span className="font-mono font-bold text-slate-900">{viewingAccount.user_id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Account Holder</span>
                    <span className="font-bold text-slate-900">{viewingAccount.account_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Email</span>
                    <span className="text-slate-700">{viewingAccount.userEmail || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                    <span className="font-bold text-green-700">{viewingAccount.status}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Submission Date</span>
                    <span className="text-slate-700">{formatDisplayDate(viewingAccount.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                This account was submitted through the user-facing <strong>Add Account</strong> form on the Home Page Dashboard.
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingAccount(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CREATE DETAILS MODAL (Admin Manual Creation Area) */}
      {/* ======================================================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-white" />
                <h3 className="font-black text-sm">Create / Add Account Details</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDetails} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  User ID
                </label>
                <input
                  type="text"
                  value={createUserId}
                  onChange={(e) => setCreateUserId(e.target.value)}
                  placeholder="e.g. user_1"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Account Name
                </label>
                <input
                  type="text"
                  value={createAccountName}
                  onChange={(e) => setCreateAccountName(e.target.value)}
                  placeholder="e.g. Ahmed Musa"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Moniepoint Account Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={createAccountNumber}
                  onChange={(e) => setCreateAccountNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                  placeholder="10-digit Moniepoint account number"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#0066FF] hover:bg-blue-700 text-white text-xs font-black shadow-md shadow-blue-500/25 transition-all"
                >
                  {isSubmitting ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
