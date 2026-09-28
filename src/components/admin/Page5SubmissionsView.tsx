import React, { useState, useMemo } from 'react';
import { Page5Submission } from '../../types';
import { ApiService } from '../../services/api';
import {
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
  PlusCircle,
  X,
  FileText,
  User,
  Hash,
  Calendar,
  CreditCard,
  Building,
} from 'lucide-react';

interface Page5SubmissionsViewProps {
  submissions: Page5Submission[];
  onRefresh: () => void;
  showToast: (message: string) => void;
}

export const Page5SubmissionsView: React.FC<Page5SubmissionsViewProps> = ({
  submissions,
  onRefresh,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewingDetail, setViewingDetail] = useState<Page5Submission | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createUserId, setCreateUserId] = useState('');
  const [createAppIdCode, setCreateAppIdCode] = useState('');
  const [createAccountNum, setCreateAccountNum] = useState('');
  const [createAmount, setCreateAmount] = useState('50000');
  const [createDuration, setCreateDuration] = useState('1 Month');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search by User ID, Name, Application ID
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (statusFilter !== 'all' && sub.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesUserId = sub.user_id.toLowerCase().includes(q);
        const matchesAppId = (sub.application_id_code || '').toLowerCase().includes(q);
        const matchesName = (sub.userName || '').toLowerCase().includes(q);
        const matchesAccount = (sub.account_number || '').toLowerCase().includes(q);
        if (!matchesUserId && !matchesAppId && !matchesName && !matchesAccount) {
          return false;
        }
      }
      return true;
    });
  }, [submissions, statusFilter, searchQuery]);

  const handleCreateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createUserId || !createAppIdCode) {
      alert('Please enter User ID and Application ID.');
      return;
    }

    setIsSubmitting(true);
    try {
      await ApiService.adminCreatePage5Submission({
        userId: createUserId.trim(),
        applicationIdRef: `app_${Date.now()}`,
        applicationIdCode: createAppIdCode.trim(),
        accountNumber: createAccountNum.trim(),
        amount: Number(createAmount) || 50000,
        duration: createDuration,
        status: 'pending_admin_review',
      });
      showToast('Page 5 submission created successfully.');
      setIsCreateModalOpen(false);
      setCreateUserId('');
      setCreateAppIdCode('');
      setCreateAccountNum('');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to create Page 5 record.');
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

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case 'under_review':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Under Review
          </span>
        );
      case 'pending_admin_review':
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Pending / Waiting
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="fintech-card p-6 bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wide uppercase bg-blue-500/30 text-blue-200 border border-blue-400/30">
                User Page 5 Submissions
              </span>
              <span className="text-xs text-blue-300 font-mono">Application IDs</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Page 5 Submissions
            </h1>
            <p className="text-xs sm:text-sm text-blue-200/90 mt-1 max-w-2xl">
              Dedicated area for receiving and managing Application IDs submitted by users from User Page 5. Each user submission is kept completely separate.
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
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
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
            placeholder="Search by User ID, Application ID..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {['all', 'pending_admin_review', 'under_review', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-[#0066FF] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* List / Cards View */}
      {filteredSubmissions.length === 0 ? (
        <div className="fintech-card p-12 text-center">
          <div className="w-16 h-16 bg-blue-50 text-[#0066FF] rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Page 5 Submissions Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            {searchQuery
              ? `No submissions matching "${searchQuery}".`
              : 'Submissions from user Page 5 will appear here automatically when users enter and submit their Application ID.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="fintech-card p-5 border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                    USER ID: {sub.user_id}
                  </span>
                  <div>{getStatusBadge(sub.status)}</div>
                </div>

                <div className="bg-[#F8FAFD] rounded-xl p-3 border border-slate-100 mb-3 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">Application ID:</span>
                    <span className="font-mono font-black text-slate-900 text-sm">
                      {sub.application_id_code || 'None'}
                    </span>
                  </div>
                  {sub.account_number && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Account Number:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {sub.account_number}
                      </span>
                    </div>
                  )}
                  {sub.amount && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Loan Amount:</span>
                      <span className="font-black text-slate-900">
                        ₦{sub.amount.toLocaleString()} ({sub.duration || '30 Days'})
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">Submitted At:</span>
                    <span className="text-slate-600 text-[11px]">
                      {formatDisplayDate(sub.submitted_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Receive Details Area */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">
                  REF: {sub.application_id_ref || sub.id}
                </span>
                <button
                  onClick={() => setViewingDetail(sub)}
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
      {/* RECEIVE DETAILS MODAL */}
      {/* ======================================================== */}
      {viewingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-900 to-indigo-950 text-white">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-blue-300" />
                <div>
                  <h3 className="font-black text-sm">Received Page 5 Details</h3>
                  <p className="text-[11px] text-blue-200">Values submitted by user on Page 5</p>
                </div>
              </div>
              <button
                onClick={() => setViewingDetail(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block mb-1">
                  Submitted Application ID (Page 5)
                </span>
                <div className="text-2xl font-mono font-black text-[#0066FF]">
                  {viewingDetail.application_id_code || 'None'}
                </div>
              </div>

              <div className="bg-[#F8FAFD] rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">
                  Associated Record Details
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">User ID</span>
                    <span className="font-mono font-bold text-slate-900">{viewingDetail.user_id}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">User Name</span>
                    <span className="font-bold text-slate-900">{viewingDetail.userName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Account Number</span>
                    <span className="font-mono font-bold text-slate-900">{viewingDetail.account_number || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">House Number</span>
                    <span className="font-bold text-slate-900">{viewingDetail.house_number || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                    <span className="font-bold text-amber-700">{viewingDetail.status}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Submission Date</span>
                    <span className="text-slate-700">{formatDisplayDate(viewingDetail.submitted_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setViewingDetail(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CREATE DETAILS MODAL */}
      {/* ======================================================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-white" />
                <h3 className="font-black text-sm">Create Page 5 Record</h3>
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
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Application ID
                </label>
                <input
                  type="text"
                  value={createAppIdCode}
                  onChange={(e) => setCreateAppIdCode(e.target.value)}
                  placeholder="e.g. 583214"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Account Number (Optional)
                </label>
                <input
                  type="text"
                  value={createAccountNum}
                  onChange={(e) => setCreateAccountNum(e.target.value)}
                  placeholder="e.g. 1234567890"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white"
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
                  {isSubmitting ? 'Saving...' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
