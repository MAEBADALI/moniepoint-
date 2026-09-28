import React, { useState, useMemo } from 'react';
import { LoanApplication } from '../../types';
import { ApiService } from '../../services/api';
import {
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  FileSpreadsheet,
  Check,
  X,
  Eye,
  RefreshCw,
  User,
  CreditCard,
  Calendar,
  Building,
  Hash,
} from 'lucide-react';

interface Page4ApplicationsViewProps {
  applications: LoanApplication[];
  onRefresh: () => void;
  showToast: (message: string) => void;
}

export const Page4ApplicationsView: React.FC<Page4ApplicationsViewProps> = ({
  applications,
  onRefresh,
  showToast,
}) => {
  const [searchUserId, setSearchUserId] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewingDetail, setViewingDetail] = useState<LoanApplication | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // STRICT FILTERING: ONLY Page 4 submissions!
  // Any application submitted through Page 4 has page === 4 (or page is not specified but originated from the Page 4 flow).
  // Do NOT mix with any other page data.
  const page4Applications = useMemo(() => {
    return applications.filter((app) => {
      // Must be page 4 application (if page property exists, must be 4; or if has page 4 specific fields)
      if (app.page !== undefined && app.page !== 4) {
        return false;
      }
      return true;
    });
  }, [applications]);

  // Search by User ID and Filter by Status
  const filteredPage4Apps = useMemo(() => {
    return page4Applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) {
        return false;
      }
      if (searchUserId.trim()) {
        const query = searchUserId.trim().toLowerCase();
        const matchesUserId = app.user_id.toLowerCase().includes(query);
        const matchesUserName = (app.userName || '').toLowerCase().includes(query);
        const matchesAccount = (app.account_number || '').toLowerCase().includes(query);
        if (!matchesUserId && !matchesUserName && !matchesAccount) {
          return false;
        }
      }
      return true;
    });
  }, [page4Applications, statusFilter, searchUserId]);

  const handleUpdateStatus = async (appId: string, newStatus: LoanApplication['status']) => {
    setActionLoading(appId);
    try {
      await ApiService.updateApplicationStatus(appId, newStatus);
      showToast(`Page 4 Application #${appId} updated to ${newStatus.replace(/_/g, ' ')}.`);
      if (viewingDetail && viewingDetail.id === appId) {
        setViewingDetail({ ...viewingDetail, status: newStatus });
      }
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to update application status.');
    } finally {
      setActionLoading(null);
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

  const getStatusBadge = (status: LoanApplication['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
            <CheckCircle className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            <XCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      case 'under_review':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3.5 h-3.5" />
            Under Review
          </span>
        );
      case 'disbursed':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <CheckCircle className="w-3.5 h-3.5" />
            Disbursed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Pending / Waiting
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Page 4 Applications
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-[#0066FF] border border-blue-200">
              Dedicated Section
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Displaying only submissions received from user-facing Page 4. Each user and application is stored and displayed as a separate record.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 bg-white text-slate-700 rounded-2xl border border-slate-200 hover:bg-slate-50 font-bold text-xs shadow-xs transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Control Bar: Search by User ID & Filter by Status */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search by User ID */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by User ID (e.g. USER-001 or user_1)..."
            value={searchUserId}
            onChange={(e) => setSearchUserId(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
          />
        </div>

        {/* Filter by Status */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
            Status:
          </span>
          {[
            { key: 'all', label: 'All' },
            { key: 'pending_admin_review', label: 'Pending' },
            { key: 'under_review', label: 'Under Review' },
            { key: 'approved', label: 'Approved' },
            { key: 'rejected', label: 'Rejected' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border ${
                statusFilter === f.key
                  ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List of Applications — Clear separation between different users & applications */}
      {filteredPage4Apps.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Page 4 Submissions Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchUserId || statusFilter !== 'all'
              ? 'No records match your active search or status filter. Try clearing the filter.'
              : 'Submissions from user-facing Page 4 will appear here as separate records with the User ID and the 4 submitted fields.'}
          </p>
          {(searchUserId || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchUserId('');
                setStatusFilter('all');
              }}
              className="mt-4 px-4 py-2 bg-blue-50 text-[#0066FF] rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPage4Apps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all p-5 sm:p-6 overflow-hidden"
            >
              {/* Card Header: PAGE 4 APPLICATION & Status Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-[#0066FF]">
                      PAGE 4 APPLICATION
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      #{app.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-900 rounded-lg text-xs font-mono font-black">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      <span>User ID: {app.user_id}</span>
                    </div>
                    {app.userName && (
                      <span className="text-xs font-semibold text-slate-700">
                        • {app.userName}
                      </span>
                    )}
                    {app.userEmail && (
                      <span className="text-xs text-slate-400 hidden md:inline">
                        ({app.userEmail})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(app.status)}
                </div>
              </div>

              {/* 4 Submitted Fields (From Page 4) + Page 5 Application ID */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 bg-[#F8FAFD] p-4 rounded-2xl border border-slate-100">
                {/* Field 1: Account Number */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Account Number
                  </span>
                  <span className="font-mono font-black text-sm text-slate-900 tabular-nums block mt-0.5 break-all">
                    {app.account_number || '—'}
                  </span>
                </div>

                {/* Field 2: Number */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Number
                  </span>
                  <span className="font-mono font-black text-sm text-slate-900 tabular-nums block mt-0.5">
                    {app.number_code || '—'}
                  </span>
                </div>

                {/* Field 3: Date */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Date
                  </span>
                  <span className="font-mono font-black text-sm text-slate-900 tabular-nums block mt-0.5">
                    {app.date_mmyy || '—'}
                  </span>
                </div>

                {/* Field 4: House Number */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    House Number
                  </span>
                  <span className="font-mono font-black text-sm text-slate-900 tabular-nums block mt-0.5">
                    {app.house_number || '—'}
                  </span>
                </div>

                {/* Page 5 Field: Application ID */}
                <div className="col-span-2 sm:col-span-1 bg-white p-2.5 rounded-xl border border-blue-100 shadow-2xs">
                  <span className="text-[11px] font-bold text-[#0066FF] uppercase tracking-wider block">
                    Application ID
                  </span>
                  <span className="font-mono font-black text-sm tabular-nums block mt-0.5">
                    {app.application_id_code || app.application_id ? (
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block font-extrabold">
                        {app.application_id_code || app.application_id}
                      </span>
                    ) : (
                      <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block text-xs font-semibold">
                        Waiting (Page 5)
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Loan Details & Application Date */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">Loan Amount & Duration</span>
                    <span className="font-bold text-slate-900 text-sm">
                      ₦{app.amount.toLocaleString()}{' '}
                      <span className="text-xs font-semibold text-slate-500">
                        • {app.duration}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">Application Date</span>
                    <span className="font-semibold text-slate-700">
                      {formatDisplayDate(app.created_at)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-start sm:justify-end gap-2 pt-2 sm:pt-0">
                  {/* Status Actions */}
                  {app.status === 'pending_admin_review' && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'approved')}
                        disabled={actionLoading === app.id}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs shadow-xs flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'rejected')}
                        disabled={actionLoading === app.id}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs shadow-xs flex items-center gap-1 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  {app.status === 'under_review' && (
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'approved')}
                      disabled={actionLoading === app.id}
                      className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs shadow-xs flex items-center gap-1 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  <button
                    onClick={() => setViewingDetail(app)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Record</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record Inspection Modal */}
      {viewingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative my-8">
            <button
              onClick={() => setViewingDetail(null)}
              className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0066FF] bg-blue-50 px-3 py-1 rounded-full">
                Page 4 Record Inspection
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-2">
                PAGE 4 APPLICATION
              </h2>
              <div className="mt-1 font-mono text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl inline-block">
                User ID: {viewingDetail.user_id}
              </div>
            </div>

            {/* Exact Four Submitted Values */}
            <div className="mt-5 bg-blue-50/60 rounded-2xl p-4 border border-blue-100 space-y-3 text-xs">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-900 block mb-1">
                Submitted Page 4 Fields
              </span>

              <div className="flex justify-between py-1.5 border-b border-blue-100">
                <span className="text-slate-600 font-bold">1. Account Number:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {viewingDetail.account_number || '—'}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-blue-100">
                <span className="text-slate-600 font-bold">2. Number:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {viewingDetail.number_code || '—'}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-blue-100">
                <span className="text-slate-600 font-bold">3. Date:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {viewingDetail.date_mmyy || '—'}
                </span>
              </div>

              <div className="flex justify-between py-1.5 border-b border-blue-100">
                <span className="text-slate-600 font-bold">4. House Number:</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {viewingDetail.house_number || '—'}
                </span>
              </div>

              <div className="flex justify-between py-1.5">
                <span className="text-blue-700 font-bold">Application ID (Page 5):</span>
                <span className="font-mono font-black text-slate-900 text-sm">
                  {viewingDetail.application_id_code || viewingDetail.application_id ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {viewingDetail.application_id_code || viewingDetail.application_id}
                    </span>
                  ) : (
                    <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-xs">
                      Waiting (Page 5)
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Loan Metadata */}
            <div className="mt-4 bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Loan Amount:</span>
                <span className="font-bold text-[#0066FF] text-sm tabular-nums">
                  ₦{viewingDetail.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Loan Duration:</span>
                <span className="font-semibold text-slate-800">{viewingDetail.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Application Date:</span>
                <span className="font-semibold text-slate-800">
                  {formatDisplayDate(viewingDetail.created_at)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Status:</span>
                <div>{getStatusBadge(viewingDetail.status)}</div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex items-center gap-3">
              {viewingDetail.status !== 'approved' && (
                <button
                  onClick={() => handleUpdateStatus(viewingDetail.id, 'approved')}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold text-xs shadow-md transition-colors"
                >
                  Approve Application
                </button>
              )}
              {viewingDetail.status !== 'rejected' && (
                <button
                  onClick={() => handleUpdateStatus(viewingDetail.id, 'rejected')}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-xs shadow-md transition-colors"
                >
                  Reject Application
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
