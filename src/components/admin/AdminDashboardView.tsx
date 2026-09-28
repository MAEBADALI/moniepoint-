import React, { useState, useEffect } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import {
  User,
  LoanApplication,
  LoanLimitAuditLog,
  KycVerification,
  UserLoanRecord,
  LoanDurationOption,
  GlobalLoanPackage,
  UserBankAccount,
  Page5Submission,
  Page6Confirmation,
  UserDetailsBundle,
} from '../../types';
import { ApiService } from '../../services/api';
import { db, ADMIN_EMAIL } from '../../services/database';
import { EditLoanLimitModal } from './EditLoanLimitModal';
import { EditUserLoanModal } from './EditUserLoanModal';
import { AddLoanAmountModal } from './AddLoanAmountModal';
import { EditGlobalLoanModal } from './EditGlobalLoanModal';
import { DeleteUserModal } from './DeleteUserModal';
import { Page4ApplicationsView } from './Page4ApplicationsView';
import { Page5SubmissionsView } from './Page5SubmissionsView';
import { Page6ConfirmationsView } from './Page6ConfirmationsView';
import { UserBankAccountsView } from './UserBankAccountsView';
import { UserDetailsAdminView } from './UserDetailsAdminView';
import { formatLoanDate, formatLoanTime, formatLoanDateTime, ALLOWED_LOAN_DURATIONS } from '../../utils/loanCalculations';
import {
  Users,
  CreditCard,
  History,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Eye,
  Check,
  X,
  Clock,
  Menu,
  FileText,
  BadgeCheck,
  Sliders,
  Home,
  UserCheck,
  Smartphone,
  Calendar,
  Hash,
  MapPin,
  Layers,
  PlusCircle,
  Trash2,
  Globe,
  Building,
  FileCheck2,
  CheckSquare,
  Sparkles,
  UserX,
} from 'lucide-react';

interface AdminDashboardViewProps {
  adminUser: User;
  onLogout: () => void;
  onSwitchToUserDemo?: (user: User) => void;
}

export type AdminTab =
  | 'overview'
  | 'users'
  | 'registered_users'
  | 'user_details'
  | 'applications'
  | 'page_4_applications'
  | 'page_5_submissions'
  | 'page_6_confirmations'
  | 'user_bank_accounts'
  | 'kyc'
  | 'audit'
  | 'settings';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  adminUser,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [users, setUsers] = useState<any[]>([]);
  const [userDetailsList, setUserDetailsList] = useState<UserDetailsBundle[]>([]);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [bankAccounts, setBankAccounts] = useState<UserBankAccount[]>([]);
  const [page5Submissions, setPage5Submissions] = useState<Page5Submission[]>([]);
  const [page6Confirmations, setPage6Confirmations] = useState<Page6Confirmation[]>([]);
  const [auditLogs, setAuditLogs] = useState<LoanLimitAuditLog[]>([]);
  const [kycList, setKycList] = useState<any[]>([]);
  const [userLoans, setUserLoans] = useState<UserLoanRecord[]>([]);
  const [globalLoanPackages, setGlobalLoanPackages] = useState<GlobalLoanPackage[]>([]);
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    totalApplications: 0,
    pendingApplications: 0,
    underReviewApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    totalLoanAmount: 0,
  });

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [appFilter, setAppFilter] = useState<string>('all');
  const [loanSlotFilter, setLoanSlotFilter] = useState<'all' | '1' | '2' | '3'>('all');

  const page4ApplicationsCount = applications.filter((app) => app.page === 4 || app.page === undefined).length;
  const page5SubmissionsCount = page5Submissions.length;
  const page6ConfirmationsCount = page6Confirmations.length;
  const bankAccountsCount = bankAccounts.length;

  // Modal states
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingCurrentLimit, setEditingCurrentLimit] = useState<number>(0);
  const [editingLoan, setEditingLoan] = useState<UserLoanRecord | null>(null);
  const [editingGlobalPkg, setEditingGlobalPkg] = useState<GlobalLoanPackage | null>(null);
  const [deleteUserModal, setDeleteUserModal] = useState<any | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [addLoanModalOpen, setAddLoanModalOpen] = useState(false);
  const [addLoanInitialUserId, setAddLoanInitialUserId] = useState<string | undefined>(undefined);
  const [addLoanInitialSlot, setAddLoanInitialSlot] = useState<1 | 2 | 3>(1);
  const [viewingApplication, setViewingApplication] = useState<LoanApplication | null>(null);
  const [notificationToast, setNotificationToast] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [uList, appList, logs, statsData, kList, loansList, globalPkgs, bAccounts, p5Subs, p6Confs, uDetails] = await Promise.all([
        ApiService.getUsers(),
        ApiService.getApplications(),
        ApiService.getLoanLimitAuditLogs(),
        ApiService.getStats(),
        ApiService.getKycList(),
        ApiService.getAllUserLoans(),
        ApiService.getGlobalLoanPackages(),
        ApiService.getAllBankAccounts(),
        ApiService.getPage5Submissions(),
        ApiService.getPage6Confirmations(),
        ApiService.getAllUserDetails(),
      ]);

      setUsers(uList);
      setApplications(appList);
      setAuditLogs(logs);
      setStats(statsData);
      setKycList(kList);
      setUserLoans(loansList);
      setGlobalLoanPackages(globalPkgs);
      setBankAccounts(bAccounts);
      setPage5Submissions(p5Subs);
      setPage6Confirmations(p6Confs);
      setUserDetailsList(uDetails || []);
    } catch (e) {
      console.error('Error loading admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userToDelete: any) => {
    setDeletingUserId(userToDelete.id);
    try {
      const res = await ApiService.deleteUser(userToDelete.id, ADMIN_EMAIL);
      showToast(res.message || `User ${userToDelete.name} deleted successfully.`);
      setDeleteUserModal(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete user.');
    } finally {
      setDeletingUserId(null);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = db.subscribe(() => {
      loadData();
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setNotificationToast(msg);
    setTimeout(() => setNotificationToast(null), 4000);
  };

  const handleOpenEditLimit = (userItem: any) => {
    setEditingUser(userItem);
    setEditingCurrentLimit(userItem.loan_limit || 0);
  };

  const handleLimitUpdated = (newAmount: number) => {
    showToast(`Loan limit updated to ₦${newAmount.toLocaleString()} successfully.`);
    setEditingUser(null);
    loadData();
  };

  const handleUpdateAppStatus = async (appId: string, status: LoanApplication['status']) => {
    try {
      await ApiService.updateApplicationStatus(appId, status);
      showToast(`Application #${appId} updated to ${status}.`);
      setViewingApplication(null);
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to update status');
    }
  };

  const handleUpdateKycStatus = async (
    userId: string,
    ninStatus?: 'verified' | 'rejected' | 'pending',
    bvnStatus?: 'verified' | 'rejected' | 'pending'
  ) => {
    try {
      await ApiService.updateKycStatus(userId, ninStatus, bvnStatus);
      showToast('KYC status updated successfully.');
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to update KYC status');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
  });

  const filteredUserLoans = userLoans.filter((l) => {
    if (loanSlotFilter !== 'all' && l.slot_number.toString() !== loanSlotFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (l.userName && l.userName.toLowerCase().includes(q)) ||
      (l.userEmail && l.userEmail.toLowerCase().includes(q)) ||
      l.loan_title.toLowerCase().includes(q) ||
      l.user_id.toLowerCase().includes(q)
    );
  });

  const filteredApplications = applications.filter((a) => {
    if (appFilter !== 'all' && a.status !== appFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (a.userName && a.userName.toLowerCase().includes(q)) ||
      (a.userEmail && a.userEmail.toLowerCase().includes(q)) ||
      a.id.toLowerCase().includes(q)
    );
  });

  const applicantKyc = viewingApplication
    ? db.getState().kyc_verifications.find((k) => k.user_id === viewingApplication.user_id)
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFD] text-slate-900 flex flex-col md:flex-row">
      {/* Toast Notification */}
      {notificationToast && (
        <div className="fixed top-5 right-5 z-50 bg-[#102A72] text-white px-5 py-3 rounded-2xl shadow-2xl border border-blue-400/30 flex items-center gap-3 animate-in slide-in-from-top-3">
          <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
          <span className="text-sm font-semibold">{notificationToast}</span>
        </div>
      )}

      {/* MOBILE TOP BAR */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <Menu className="w-6 h-6" />
          </button>
          <MoniepointLogo size="sm" />
          <span className="text-xs font-bold text-[#0066FF] uppercase">Admin</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            title="Refresh"
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onLogout}
            className="p-2 rounded-xl text-red-600 hover:bg-red-50"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ADMIN SIDEBAR (Requirement 10: Accessible sidebar for every feature/page) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#102A72] text-white flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Sidebar Brand Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-white">Moniepoint</span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-blue-500 text-white px-2 py-0.5 rounded">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-blue-200 mt-1">Loan Management Console</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links for every Admin page */}
          <nav className="p-4 space-y-1.5">
            {/* 1. Overview */}
            <button
              onClick={() => {
                setActiveTab('overview');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4" />
                <span>Dashboard Overview</span>
              </div>
            </button>

            {/* Direct Sidebar Action: Add Loan Amount for Any User */}
            <div className="py-1">
              <button
                onClick={() => {
                  setAddLoanInitialUserId(undefined);
                  setAddLoanInitialSlot(1);
                  setAddLoanModalOpen(true);
                  setSidebarOpen(false);
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-3 rounded-2xl text-xs font-black shadow-lg shadow-blue-500/25 flex items-center justify-between transition-all active:scale-[0.98] border border-blue-400/30"
              >
                <div className="flex items-center gap-2.5">
                  <PlusCircle className="w-4 h-4 text-white" />
                  <span>+ Add Loan Amount</span>
                </div>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold text-blue-100">
                  Any User
                </span>
              </button>
            </div>

            {/* 2. Loan Amounts (Core Feature: 3 Independent Loans) */}
            <button
              onClick={() => {
                setActiveTab('users');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'users'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4" />
                <span>Loan Amounts (All Users)</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 text-white">
                3 Slots
              </span>
            </button>

            {/* 2b. Users Management (Delete users & manage accounts) */}
            <button
              onClick={() => {
                setActiveTab('registered_users');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'registered_users'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Users Management</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 text-white">
                {users.length} Users
              </span>
            </button>

            {/* 2c. User Details (Profile Information) */}
            <button
              onClick={() => {
                setActiveTab('user_details');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'user_details'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-emerald-300" />
                <span>User Details</span>
              </div>
            </button>

            {/* 3. Loan Applications */}
            <button
              onClick={() => {
                setActiveTab('applications');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'applications'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="w-4 h-4" />
                <span>Loan Applications</span>
              </div>
              {stats.pendingApplications > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-400 text-slate-900 font-extrabold">
                  {stats.pendingApplications}
                </span>
              )}
            </button>

            {/* Dedicated Page 4 Applications */}
            <button
              onClick={() => {
                setActiveTab('page_4_applications');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'page_4_applications'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                <span>Page 4 Applications</span>
              </div>
              {page4ApplicationsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-300 text-slate-900 font-extrabold">
                  {page4ApplicationsCount}
                </span>
              )}
            </button>

            {/* Dedicated User Bank Accounts (From Home Dashboard Add Account) */}
            <button
              onClick={() => {
                setActiveTab('user_bank_accounts');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'user_bank_accounts'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Building className="w-4 h-4 text-cyan-300" />
                <span>User Bank Accounts</span>
              </div>
              {bankAccountsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-300 text-slate-900 font-extrabold">
                  {bankAccountsCount}
                </span>
              )}
            </button>

            {/* 4. KYC Verifications (Requirement 6: manual Approve/Reject NIN & BVN) */}
            <button
              onClick={() => {
                setActiveTab('kyc');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'kyc'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <BadgeCheck className="w-4 h-4" />
                <span>KYC Verifications</span>
              </div>
            </button>

            {/* 5. Loan Limit Audit Logs */}
            <button
              onClick={() => {
                setActiveTab('audit');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'audit'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <History className="w-4 h-4" />
                <span>Audit Logs</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/20 text-white">
                {auditLogs.length}
              </span>
            </button>

            {/* 6. Settings */}
            <button
              onClick={() => {
                setActiveTab('settings');
                setSidebarOpen(false);
              }}
              className={`w-full px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sliders className="w-4 h-4" />
                <span>Settings</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Sidebar Admin Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="bg-white/10 rounded-2xl p-3 mb-3">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-white">Administrator</span>
            </div>
            <p className="text-[11px] text-blue-200 truncate">{ADMIN_EMAIL}</p>
          </div>

          <button
            onClick={onLogout}
            className="w-full py-2.5 px-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout from Admin</span>
          </button>
        </div>
      </aside>

      {/* BACKDROP FOR MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 md:hidden backdrop-blur-xs"
        />
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* DESKTOP TOP HEADER */}
        <header className="hidden md:flex bg-white border-b border-slate-200/80 sticky top-0 z-20 px-8 py-4 items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900 capitalize">
              {activeTab === 'users' && 'User Management & Loan Limits'}
              {activeTab === 'registered_users' && 'Registered Users Management'}
              {activeTab === 'user_details' && 'User Details'}
              {activeTab === 'applications' && 'Loan Applications Review'}
              {activeTab === 'page_4_applications' && 'Page 4 Applications'}
              {activeTab === 'page_5_submissions' && 'Page 5 Submissions'}
              {activeTab === 'page_6_confirmations' && 'Page 6 Confirmations'}
              {activeTab === 'user_bank_accounts' && 'User Bank Accounts (Moniepoint)'}
              {activeTab === 'kyc' && 'KYC Identity Verification Review'}
              {activeTab === 'audit' && 'Loan Limit Audit Trail'}
              {activeTab === 'overview' && 'Executive System Dashboard'}
              {activeTab === 'settings' && 'Platform Settings'}
            </h1>
            <p className="text-xs text-slate-500">
              Logged in as {adminUser.name} ({ADMIN_EMAIL})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setAddLoanInitialUserId(undefined);
                setAddLoanInitialSlot(1);
                setAddLoanModalOpen(true);
              }}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#0066FF] hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Add Loan Amount</span>
            </button>

            <button
              onClick={loadData}
              title="Refresh Data"
              className="p-2 rounded-xl text-slate-600 hover:text-[#0066FF] hover:bg-blue-50 border border-slate-200 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors border border-red-200/60"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* TAB CONTENTS */}
        <main className="flex-1 p-4 sm:p-8 space-y-6 max-w-7xl w-full">
          {/* ============================================================ */}
          {/* TAB 1: LOAN AMOUNTS MANAGEMENT (Core Feature: 3 Loans per user) */}
          {/* ============================================================ */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              {/* Feature Banner */}
              <div className="bg-gradient-to-r from-blue-900 to-[#0066FF] text-white rounded-3xl p-6 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-200 bg-white/10 px-3 py-1 rounded-full">
                      Admin Loan Settings
                    </span>
                    <span className="text-xs font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                      Automatic Repayment Calculation
                    </span>
                  </div>
                  <h2 className="text-2xl font-black tracking-tight mt-2">
                    User Loan Amounts & Repayment Management
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100 max-w-3xl mt-1">
                    Each user has exactly <strong>THREE separate loan amounts</strong> (Loan Amount 1, Loan Amount 2, Loan Amount 3).
                    Admin can independently configure the amount and duration for each loan. Repayment dates and times are automatically calculated using the original user application timestamp.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center">
                    <span className="text-xs text-blue-200 block">Total Active Loans</span>
                    <span className="text-2xl font-black">{userLoans.length}</span>
                  </div>
                  <button
                    onClick={() => {
                      setAddLoanInitialUserId(undefined);
                      setAddLoanInitialSlot(1);
                      setAddLoanModalOpen(true);
                    }}
                    className="bg-white text-[#0066FF] hover:bg-blue-50 px-4 py-3.5 rounded-2xl font-black text-xs shadow-lg flex items-center gap-2 transition-all active:scale-[0.98]"
                  >
                    <PlusCircle className="w-4 h-4 text-[#0066FF]" />
                    <span>+ Add Loan Amount</span>
                  </button>
                </div>
              </div>

              {/* GLOBAL LOAN PACKAGES (Core Feature: Admin edits once, seen by ALL users!) */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-200/90 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#0066FF]" />
                        <span>Global Loan Amounts (Visible to ALL Users)</span>
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Edit here once — <strong>ANY user</strong> on the platform will immediately see the updated loan amount and duration. No need to select or edit users individually.
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#0066FF] bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 self-start sm:self-auto flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    <span>Auto-Applied to All Borrowers</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((slot) => {
                    const pkg: GlobalLoanPackage = globalLoanPackages.find((p) => p.slot_number === slot) || {
                      slot_number: slot as 1 | 2 | 3,
                      loan_title: `Loan Amount ${slot}` as any,
                      loan_amount: slot === 1 ? 50000 : slot === 2 ? 100000 : 200000,
                      loan_duration: (slot === 1 ? '1 Month' : slot === 2 ? '2 Months' : '1 Year') as LoanDurationOption,
                      interest_rate: slot === 1 ? 5 : slot === 2 ? 7 : 10,
                      updated_at: new Date().toISOString(),
                    };

                    return (
                      <div
                        key={slot}
                        className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-black text-[#0066FF] bg-white px-2.5 py-1 rounded-lg border border-blue-100 shadow-2xs">
                              {pkg.loan_title}
                            </span>
                            <span className="text-[10px] font-extrabold uppercase text-slate-400">
                              Slot #{slot}
                            </span>
                          </div>

                          <div className="my-3">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                              Current Loan Amount
                            </span>
                            <span className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                              ₦{pkg.loan_amount.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs py-2 border-t border-slate-200/60 text-slate-600 mb-1">
                            <span className="text-slate-400 font-medium">Loan Duration:</span>
                            <span className="font-extrabold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                              {pkg.loan_duration}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs py-1.5 border-t border-slate-200/60 text-slate-600 mb-2">
                            <span className="text-slate-400 font-medium">Interest Rate:</span>
                            <span className="font-extrabold text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                              {pkg.interest_rate ?? (slot === 1 ? 5 : slot === 2 ? 7 : 10)}%
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => setEditingGlobalPkg(pkg as GlobalLoanPackage)}
                          className="mt-2 w-full py-2.5 px-3 rounded-xl bg-[#0066FF] hover:bg-blue-600 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 active:scale-98"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Edit Amount & Rate</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Controls: Search & Slot Filters */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                {/* Search Bar */}
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by user name, email, or loan title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 text-xs bg-white rounded-xl border border-slate-200 focus:border-[#0066FF] outline-none"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  {[
                    { key: 'all', label: `All Loans (${userLoans.length})` },
                    { key: '1', label: `Loan Amount 1 (${userLoans.filter((l) => l.slot_number === 1).length})` },
                    { key: '2', label: `Loan Amount 2 (${userLoans.filter((l) => l.slot_number === 2).length})` },
                    { key: '3', label: `Loan Amount 3 (${userLoans.filter((l) => l.slot_number === 3).length})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setLoanSlotFilter(f.key as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        loanSlotFilter === f.key
                          ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Feature Table: Admin View with all requested fields */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <tr>
                        <th className="py-4 px-5">User Name</th>
                        <th className="py-4 px-4">Loan Title</th>
                        <th className="py-4 px-4">Loan Amount</th>
                        <th className="py-4 px-4">Rate (%)</th>
                        <th className="py-4 px-4">Loan Duration</th>
                        <th className="py-4 px-4">Loan Start Date</th>
                        <th className="py-4 px-4">Loan Start Time</th>
                        <th className="py-4 px-4">Repayment Date</th>
                        <th className="py-4 px-4">Repayment Time</th>
                        <th className="py-4 px-4">Current Status</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUserLoans.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="text-center py-10 text-slate-400">
                            No loan records found matching current query.
                          </td>
                        </tr>
                      ) : (
                        filteredUserLoans.map((loan) => (
                          <tr key={loan.id} className="hover:bg-blue-50/40 transition-colors">
                            {/* 1. User Name & Email */}
                            <td className="py-4 px-5">
                              <div>
                                <span className="font-bold text-slate-900 block text-sm">
                                  {loan.userName || 'User'}
                                </span>
                                <span className="text-slate-400 text-[11px]">
                                  {loan.userEmail || loan.user_id}
                                </span>
                              </div>
                            </td>

                            {/* 2. Loan Title */}
                            <td className="py-4 px-4">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-blue-50 text-[#0066FF] border border-blue-100">
                                {loan.loan_title}
                              </span>
                            </td>

                            {/* 3. Loan Amount */}
                            <td className="py-4 px-4">
                              <span className="font-extrabold text-sm text-slate-900 tabular-nums">
                                ₦{loan.loan_amount.toLocaleString()}
                              </span>
                            </td>

                            {/* 3b. Rate (%) */}
                            <td className="py-4 px-4">
                              <span className="font-extrabold text-xs text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                                {loan.interest_rate ?? (loan.slot_number === 1 ? 5 : loan.slot_number === 2 ? 7 : 10)}%
                              </span>
                            </td>

                            {/* 4. Loan Duration */}
                            <td className="py-4 px-4">
                              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-bold text-xs border border-slate-200">
                                {loan.loan_duration}
                              </span>
                            </td>

                            {/* 5. Loan Start Date (Original Application Date) */}
                            <td className="py-4 px-4 text-slate-700 font-medium">
                              {loan.loan_application_at ? (
                                <span className="font-semibold text-slate-900">
                                  {formatLoanDate(loan.loan_application_at)}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Not Applied</span>
                              )}
                            </td>

                            {/* 6. Loan Start Time (Original Application Time) */}
                            <td className="py-4 px-4 text-slate-700 font-medium">
                              {loan.loan_application_at ? (
                                <span className="text-slate-800 font-mono">
                                  {formatLoanTime(loan.loan_application_at)}
                                </span>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>

                            {/* 7. Repayment Date (Calculated automatically) */}
                            <td className="py-4 px-4 text-slate-700 font-medium">
                              {loan.repayment_at ? (
                                <span className="font-bold text-[#0066FF]">
                                  {formatLoanDate(loan.repayment_at)}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Pending</span>
                              )}
                            </td>

                            {/* 8. Repayment Time (Remains same as application time) */}
                            <td className="py-4 px-4 text-slate-700 font-medium">
                              {loan.repayment_at ? (
                                <span className="text-slate-800 font-mono">
                                  {formatLoanTime(loan.repayment_at)}
                                </span>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>

                            {/* 9. Current Status */}
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  loan.loan_status === 'active'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : loan.loan_status === 'approved'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : loan.loan_status === 'repayment_due'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : loan.loan_status === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {loan.loan_status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                                {loan.loan_status === 'none' ? 'Available' : loan.loan_status.replace(/_/g, ' ').toUpperCase()}
                              </span>
                            </td>

                            {/* 10. Actions: Admin Edit Loan & Delete User Button */}
                            <td className="py-4 px-5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setEditingLoan(loan)}
                                  title="Edit Loan Amount & Duration"
                                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0066FF] hover:bg-blue-600 shadow-sm transition-all inline-flex items-center gap-1 active:scale-95"
                                >
                                  <span>Edit</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    const userItem = users.find((u) => u.id === loan.user_id) || {
                                      id: loan.user_id,
                                      name: loan.userName || 'User',
                                      email: loan.userEmail || '',
                                      phone: '',
                                      role: 'user',
                                    };
                                    setDeleteUserModal(userItem);
                                  }}
                                  title="Delete User Account"
                                  className="p-1.5 rounded-xl text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-all active:scale-95 flex items-center justify-center"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB: USERS MANAGEMENT (Delete User & Manage Accounts) */}
          {/* ============================================================ */}
          {activeTab === 'registered_users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Users className="w-6 h-6 text-[#0066FF]" />
                    <span>Users Management</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage registered borrowers. Update credit limits or permanently delete user accounts.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 text-xs bg-white rounded-xl border border-slate-200 focus:border-[#0066FF] outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <tr>
                        <th className="py-4 px-6">Borrower</th>
                        <th className="py-4 px-4">Contact Phone</th>
                        <th className="py-4 px-4">Loan Limit</th>
                        <th className="py-4 px-4">Account Status</th>
                        <th className="py-4 px-4">Assigned Loans</th>
                        <th className="py-4 px-4">Registered</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-10 text-slate-400">
                            No registered users found.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const thisUserLoans = userLoans.filter((l) => l.user_id === u.id);
                          return (
                            <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-4 px-6">
                                <div>
                                  <span className="font-bold text-slate-900 block text-sm">
                                    {u.name}
                                  </span>
                                  <span className="text-slate-400 text-[11px]">
                                    {u.email}
                                  </span>
                                </div>
                              </td>

                              <td className="py-4 px-4 font-medium text-slate-700">
                                {u.phone || '—'}
                              </td>

                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-sm text-[#0066FF] tabular-nums">
                                    ₦{(u.loan_limit || 0).toLocaleString()}
                                  </span>
                                  <button
                                    onClick={() => handleOpenEditLimit(u)}
                                    className="text-[10px] font-bold text-blue-600 hover:underline"
                                  >
                                    Edit Limit
                                  </button>
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-50 text-green-700 border border-green-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                  Active
                                </span>
                              </td>

                              <td className="py-4 px-4">
                                <span className="text-xs font-semibold text-slate-700">
                                  {thisUserLoans.length} Slots Assigned
                                </span>
                              </td>

                              <td className="py-4 px-4 text-slate-500 font-mono text-[11px]">
                                {u.created_at ? formatLoanDate(u.created_at) : '—'}
                              </td>

                              <td className="py-4 px-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => handleOpenEditLimit(u)}
                                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                                  >
                                    Edit Limit
                                  </button>
                                  <button
                                    onClick={() => setDeleteUserModal(u)}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-all flex items-center gap-1.5 active:scale-95"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 2: LOAN APPLICATIONS (Requirement 2: All 5 values visible) */}
          {/* ============================================================ */}
          {activeTab === 'applications' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Loan Applications
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review applicant requests with all 5 submitted application details and verify NIN/BVN.
                  </p>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'pending_admin_review', label: 'Pending Review' },
                    { key: 'under_review', label: 'Under Review' },
                    { key: 'approved', label: 'Approved' },
                    { key: 'rejected', label: 'Rejected' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setAppFilter(f.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        appFilter === f.key
                          ? 'bg-[#0066FF] text-white border-[#0066FF]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <tr>
                        <th className="py-4 px-6">App ID</th>
                        <th className="py-4 px-4">Applicant</th>
                        <th className="py-4 px-4">Amount</th>
                        <th className="py-4 px-4">Duration</th>
                        <th className="py-4 px-4">Account Number</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredApplications.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400">
                            No applications matching current filter.
                          </td>
                        </tr>
                      ) : (
                        filteredApplications.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-4 px-6 font-mono font-bold text-slate-900">
                              #{app.id}
                            </td>
                            <td className="py-4 px-4">
                              <div>
                                <span className="font-bold text-slate-900 block">
                                  {app.userName || 'Applicant'}
                                </span>
                                <span className="text-slate-400 text-[11px]">
                                  {app.userEmail}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4 font-bold text-[#0066FF] tabular-nums text-sm">
                              ₦{app.amount.toLocaleString()}
                            </td>
                            <td className="py-4 px-4 text-slate-700 font-medium">
                              {app.duration}
                            </td>
                            <td className="py-4 px-4 font-mono font-medium text-slate-800">
                              {app.account_number || '—'}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  app.status === 'approved'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : app.status === 'rejected'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : app.status === 'under_review'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {app.status === 'approved' && <Check className="w-3 h-3" />}
                                {app.status === 'rejected' && <X className="w-3 h-3" />}
                                {app.status === 'under_review' && <Clock className="w-3 h-3" />}
                                {app.status.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setViewingApplication(app)}
                                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Review Details</span>
                                </button>

                                {app.status !== 'approved' && (
                                  <button
                                    onClick={() => handleUpdateAppStatus(app.id, 'approved')}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-green-600 hover:bg-green-700 transition-colors"
                                  >
                                    Approve
                                  </button>
                                )}

                                {app.status !== 'rejected' && (
                                  <button
                                    onClick={() => handleUpdateAppStatus(app.id, 'rejected')}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
                                  >
                                    Reject
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB: USER DETAILS (Profile, Employment, Next of Kin) */}
          {/* ============================================================ */}
          {activeTab === 'user_details' && (
            <UserDetailsAdminView
              userDetails={userDetailsList}
              onRefresh={loadData}
              showToast={(msg) => showToast(msg)}
            />
          )}

          {/* ============================================================ */}
          {/* TAB: PAGE 4 APPLICATIONS (Dedicated Admin Section) */}
          {/* ============================================================ */}
          {activeTab === 'page_4_applications' && (
            <Page4ApplicationsView
              applications={applications}
              onRefresh={loadData}
              showToast={(msg) => showToast(msg)}
            />
          )}

          {/* ============================================================ */}
          {/* TAB: PAGE 5 SUBMISSIONS (Dedicated Admin Section) */}
          {/* ============================================================ */}
          {activeTab === 'page_5_submissions' && (
            <Page5SubmissionsView
              submissions={page5Submissions}
              onRefresh={loadData}
              showToast={(msg) => showToast(msg)}
            />
          )}

          {/* ============================================================ */}
          {/* TAB: PAGE 6 CONFIRMATIONS (Dedicated Admin Section) */}
          {/* ============================================================ */}
          {activeTab === 'page_6_confirmations' && (
            <Page6ConfirmationsView
              confirmations={page6Confirmations}
              onRefresh={loadData}
              showToast={(msg) => showToast(msg)}
            />
          )}

          {/* ============================================================ */}
          {/* TAB: USER BANK ACCOUNTS (From Add Account Form) */}
          {/* ============================================================ */}
          {activeTab === 'user_bank_accounts' && (
            <UserBankAccountsView
              accounts={bankAccounts}
              onRefresh={loadData}
              showToast={(msg) => showToast(msg)}
            />
          )}

          {/* ============================================================ */}
          {/* TAB 3: KYC VERIFICATIONS (Requirement 6: Manual Approve/Reject) */}
          {/* ============================================================ */}
          {activeTab === 'kyc' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  KYC Verifications (NIN & BVN)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review submitted National Identity Numbers and Bank Verification Numbers. Manually Approve or Reject verification requests.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <tr>
                        <th className="py-4 px-6">User</th>
                        <th className="py-4 px-4">Contact</th>
                        <th className="py-4 px-4">Submitted NIN</th>
                        <th className="py-4 px-4">NIN Status</th>
                        <th className="py-4 px-4">Submitted BVN</th>
                        <th className="py-4 px-4">BVN Status</th>
                        <th className="py-4 px-6 text-right">Manual Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {kycList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400">
                            No KYC submissions available.
                          </td>
                        </tr>
                      ) : (
                        kycList.map((item) => (
                          <tr key={item.userId} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-4 px-6">
                              <div>
                                <span className="font-bold text-slate-900 block text-sm">
                                  {item.userName}
                                </span>
                                <span className="text-slate-400 text-[11px] font-mono">
                                  ID: {item.userId}
                                </span>
                              </div>
                            </td>

                            <td className="py-4 px-4 text-slate-600">
                              <div>{item.userEmail}</div>
                              <div className="text-slate-400 text-[11px]">{item.userPhone}</div>
                            </td>

                            {/* Submitted NIN */}
                            <td className="py-4 px-4 font-mono font-bold text-slate-800 tabular-nums">
                              {item.nin || <span className="text-slate-400 font-normal">Not submitted</span>}
                            </td>

                            {/* NIN Status */}
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  item.nin_status === 'verified'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : item.nin_status === 'rejected'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {item.nin_status === 'verified' && <Check className="w-3 h-3" />}
                                {item.nin_status === 'rejected' && <X className="w-3 h-3" />}
                                {item.nin_status === 'pending' && <Clock className="w-3 h-3" />}
                                {item.nin_status.toUpperCase()}
                              </span>
                            </td>

                            {/* Submitted BVN */}
                            <td className="py-4 px-4 font-mono font-bold text-slate-800 tabular-nums">
                              {item.bvn || <span className="text-slate-400 font-normal">Not submitted</span>}
                            </td>

                            {/* BVN Status */}
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  item.bvn_status === 'verified'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : item.bvn_status === 'rejected'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {item.bvn_status === 'verified' && <Check className="w-3 h-3" />}
                                {item.bvn_status === 'rejected' && <X className="w-3 h-3" />}
                                {item.bvn_status === 'pending' && <Clock className="w-3 h-3" />}
                                {item.bvn_status.toUpperCase()}
                              </span>
                            </td>

                            {/* Manual Admin Approval / Rejection Controls */}
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleUpdateKycStatus(item.userId, 'verified', 'verified')}
                                  title="Approve both NIN & BVN"
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-green-600 hover:bg-green-700 transition-colors flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>APPROVE</span>
                                </button>
                                <button
                                  onClick={() => handleUpdateKycStatus(item.userId, 'rejected', 'rejected')}
                                  title="Reject both NIN & BVN"
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors flex items-center gap-1"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>REJECT</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 4: AUDIT LOGS */}
          {/* ============================================================ */}
          {activeTab === 'audit' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Loan Limit Audit Log
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete permanent record of all administrator loan limit modifications with timestamps.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <tr>
                        <th className="py-4 px-6">Timestamp</th>
                        <th className="py-4 px-4">User</th>
                        <th className="py-4 px-4">Admin Email</th>
                        <th className="py-4 px-4">Previous Amount</th>
                        <th className="py-4 px-4">New Amount</th>
                        <th className="py-4 px-6">Change</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">
                            No audit records found.
                          </td>
                        </tr>
                      ) : (
                        auditLogs.map((log) => {
                          const diff = log.new_amount - log.previous_amount;
                          const isIncrease = diff >= 0;
                          const dateFormatted = new Date(log.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          });

                          return (
                            <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-4 px-6 font-mono text-slate-500">
                                {dateFormatted}
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-bold text-slate-900 block">
                                  {log.userName || log.user_id}
                                </span>
                                <span className="text-slate-400 text-[11px]">
                                  {log.userEmail}
                                </span>
                              </td>
                              <td className="py-4 px-4 font-mono text-slate-600">
                                {log.adminEmail}
                              </td>
                              <td className="py-4 px-4 font-bold text-slate-500 tabular-nums">
                                ₦{log.previous_amount.toLocaleString()}
                              </td>
                              <td className="py-4 px-4 font-bold text-[#0066FF] tabular-nums text-sm">
                                ₦{log.new_amount.toLocaleString()}
                              </td>
                              <td className="py-4 px-6 font-bold">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-mono tabular-nums ${
                                    isIncrease
                                      ? 'bg-green-50 text-green-700'
                                      : 'bg-red-50 text-red-700'
                                  }`}
                                >
                                  {isIncrease ? '+' : ''}₦{diff.toLocaleString()}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 5: SYSTEM STATS & OVERVIEW */}
          {/* ============================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Executive Dashboard Overview
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Platform portfolio indicators, borrower volumes, and review status.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                    Total Users
                  </span>
                  <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {stats.totalUsers}
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    Active registered borrowers
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                    Total Loan Volume
                  </span>
                  <div className="text-3xl font-extrabold text-[#0066FF] tabular-nums">
                    ₦{stats.totalLoanAmount.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-[#0066FF]" />
                    Cumulative requested volume
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                    Pending Admin Reviews
                  </span>
                  <div className="text-3xl font-extrabold text-amber-600 tabular-nums">
                    {stats.pendingApplications}
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Applications requiring decision
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">
                    Approved Loans
                  </span>
                  <div className="text-3xl font-extrabold text-green-600 tabular-nums">
                    {stats.approvedApplications}
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    Performing active credit
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 6: SYSTEM SETTINGS */}
          {/* ============================================================ */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  System Settings
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage core loan parameters and administrator configuration.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs max-w-xl space-y-4 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Designated Admin Email:</span>
                  <span className="font-mono font-bold text-slate-800">{ADMIN_EMAIL}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Default Interest Rate:</span>
                  <span className="font-bold text-[#0066FF]">5% Fixed</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Available Loan Durations:</span>
                  <span className="font-semibold text-slate-700">7 Days, 14 Days, 30 Days</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 font-medium">Access Security:</span>
                  <span className="font-semibold text-emerald-600">Strict Role Separation Active</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* CORE FEATURE: Edit Loan Limit Modal */}
      {editingUser && (
        <EditLoanLimitModal
          user={editingUser}
          currentLimit={editingCurrentLimit}
          isOpen={true}
          onClose={() => setEditingUser(null)}
          onSuccess={handleLimitUpdated}
        />
      )}

      {/* CORE FEATURE: Edit Three Independent Loans Modal */}
      {editingLoan && (
        <EditUserLoanModal
          loan={editingLoan}
          isOpen={true}
          onClose={() => setEditingLoan(null)}
          onSuccess={(updatedLoan) => {
            showToast(`${updatedLoan.loan_title} updated for ${updatedLoan.userName || 'user'} successfully.`);
            setEditingLoan(null);
            loadData();
          }}
        />
      )}

      {/* CORE FEATURE: Add / Set Loan Amount for Any User Modal (Accessible from Sidebar) */}
      {addLoanModalOpen && (
        <AddLoanAmountModal
          isOpen={true}
          onClose={() => setAddLoanModalOpen(false)}
          users={users}
          userLoans={userLoans}
          initialUserId={addLoanInitialUserId}
          initialSlot={addLoanInitialSlot}
          onSuccess={(updatedLoan) => {
            showToast(`${updatedLoan.loan_title} updated for ${updatedLoan.userName || 'user'} successfully.`);
            setAddLoanModalOpen(false);
            loadData();
          }}
        />
      )}

      {/* CORE FEATURE: Edit Global Loan Package for ALL Users Modal */}
      {editingGlobalPkg && (
        <EditGlobalLoanModal
          pkg={editingGlobalPkg}
          isOpen={true}
          onClose={() => setEditingGlobalPkg(null)}
          onSuccess={(updatedPkg) => {
            showToast(`${updatedPkg.loan_title} updated to ₦${updatedPkg.loan_amount.toLocaleString()} for ALL users!`);
            setEditingGlobalPkg(null);
            loadData();
          }}
        />
      )}

      {/* CORE FEATURE: Admin Delete User Modal */}
      {deleteUserModal && (
        <DeleteUserModal
          user={deleteUserModal}
          isOpen={true}
          onClose={() => setDeleteUserModal(null)}
          onSuccess={(deletedUser) => {
            showToast(`User ${deletedUser.name} deleted successfully.`);
            setDeleteUserModal(null);
            loadData();
          }}
        />
      )}

      {/* ============================================================ */}
      {/* REVIEW APPLICATION MODAL */}
      {/* Requirement 2: All 5 values entered on Application Information */}
      {/* page MUST be visible to Admin after the user submits! */}
      {/* ============================================================ */}
      {viewingApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative my-8">
            <button
              onClick={() => setViewingApplication(null)}
              className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0066FF] bg-blue-50 px-3 py-1 rounded-full">
                Application Review
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                Application #{viewingApplication.id}
              </h2>
              <p className="text-xs text-slate-500">
                Applicant: {viewingApplication.userName} ({viewingApplication.userEmail})
              </p>
            </div>

            {/* Loan Details Card */}
            <div className="bg-[#F8FAFC] rounded-2xl p-4 border border-slate-200 space-y-2 text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Requested Amount:</span>
                <span className="font-extrabold text-sm text-[#0066FF] tabular-nums">
                  ₦{viewingApplication.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-semibold text-slate-800">{viewingApplication.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Repayment:</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  ₦{viewingApplication.total_repayment.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Application ID Code:</span>
                <span className="font-mono font-bold text-slate-800">
                  {viewingApplication.application_id_code || 'Pending user confirmation'}
                </span>
              </div>
            </div>

            {/* ALL 5 APPLICATION INFORMATION VALUES (Requirement 2) */}
            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 space-y-2.5 text-xs mb-4">
              <div className="flex items-center gap-1.5 text-blue-900 font-bold uppercase tracking-wider text-[11px] mb-1">
                <FileText className="w-3.5 h-3.5 text-[#0066FF]" />
                <span>Application Information (All 5 Submitted Fields)</span>
              </div>

              {/* Value 1: Account Number */}
              <div className="flex justify-between py-1 border-b border-blue-100/60">
                <span className="text-slate-600 font-medium">1. Account Number:</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {viewingApplication.account_number || 'Not provided'}
                </span>
              </div>

              {/* Value 2: Number (Code) */}
              <div className="flex justify-between py-1 border-b border-blue-100/60">
                <span className="text-slate-600 font-medium">2. Number (Code):</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {viewingApplication.number_code || 'Not provided'}
                </span>
              </div>

              {/* Value 3: Date of Birth */}
              <div className="flex justify-between py-1 border-b border-blue-100/60">
                <span className="text-slate-600 font-medium">3. Date of Birth (Year):</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {viewingApplication.dob_year || 'Not provided'}
                </span>
              </div>

              {/* Value 4: House Number */}
              <div className="flex justify-between py-1 border-b border-blue-100/60">
                <span className="text-slate-600 font-medium">4. House Number:</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {viewingApplication.house_number || 'Not provided'}
                </span>
              </div>

              {/* Value 5: Date */}
              <div className="flex justify-between py-1">
                <span className="text-slate-600 font-medium">5. Date (MM/YY):</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {viewingApplication.date_mmyy || 'Not provided'}
                </span>
              </div>
            </div>

            {/* Applicant KYC Identity Details (Requirement 6) */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs mb-6 space-y-2">
              <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
                Applicant KYC Verification Data
              </span>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Submitted NIN:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-800">
                    {applicantKyc?.nin || 'Not entered'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      applicantKyc?.nin_status === 'verified'
                        ? 'bg-green-100 text-green-700'
                        : applicantKyc?.nin_status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {applicantKyc?.nin_status || 'pending'}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500">Submitted BVN:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-800">
                    {applicantKyc?.bvn || 'Not entered'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      applicantKyc?.bvn_status === 'verified'
                        ? 'bg-green-100 text-green-700'
                        : applicantKyc?.bvn_status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {applicantKyc?.bvn_status || 'pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Decision Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => handleUpdateAppStatus(viewingApplication.id, 'rejected')}
                className="flex-1 py-3 rounded-xl font-bold text-xs text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
              >
                Reject Application
              </button>
              <button
                onClick={() => handleUpdateAppStatus(viewingApplication.id, 'approved')}
                className="flex-1 py-3 rounded-xl font-bold text-xs text-white bg-green-600 hover:bg-green-700 shadow-md transition-colors"
              >
                Approve Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
