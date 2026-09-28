import React, { useEffect, useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { User, LoanApplication, UserLoanRecord, UserBankAccount } from '../../types';
import { ApiService } from '../../services/api';
import { db } from '../../services/database';
import { formatLoanDateTime, getLiveCountdown } from '../../utils/loanCalculations';
import { AddAccountModal } from './AddAccountModal';
import {
  Bell,
  Wallet,
  Clock,
  CheckCircle,
  FileText,
  Home,
  CreditCard,
  User as UserIcon,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  LogOut,
  Calendar,
  AlertCircle,
  Building,
  PlusCircle,
} from 'lucide-react';

interface UserDashboardViewProps {
  user: User;
  onApplyForLoan: () => void;
  onLogout: () => void;
  onOpenNotifications?: () => void;
  onOpenSettings?: () => void;
}

export const UserDashboardView: React.FC<UserDashboardViewProps> = ({
  user,
  onApplyForLoan,
  onLogout,
  onOpenNotifications,
}) => {
  const [loanLimit, setLoanLimit] = useState<number>(0);
  const [userLoans, setUserLoans] = useState<UserLoanRecord[]>([]);
  const [userBankAccounts, setUserBankAccounts] = useState<UserBankAccount[]>([]);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [activeApplication, setActiveApplication] = useState<LoanApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'loans' | 'notifications' | 'profile'>('home');
  const [, setTick] = useState<number>(0);

  const fetchUserData = async () => {
    try {
      // DYNAMIC READ FROM DATABASE: NEVER HARDCODED
      const [currentLimit, userLoansList, accounts] = await Promise.all([
        ApiService.getUserLoanLimit(user.id),
        ApiService.getUserLoans(user.id),
        ApiService.getUserBankAccounts(user.id),
      ]);
      setLoanLimit(currentLimit);
      setUserLoans(userLoansList);
      setUserBankAccounts(accounts || []);

      // Check for user applications
      const state = db.getState();
      const userApps = state.loan_applications.filter((a) => a.user_id === user.id);
      if (userApps.length > 0) {
        setActiveApplication(userApps[0]);
      } else {
        setActiveApplication(null);
      }
    } catch (e) {
      console.error('Failed to load user dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
    // Subscribe to database changes so any admin update immediately updates this dashboard!
    const unsubscribe = db.subscribe(() => {
      fetchUserData();
    });
    return () => unsubscribe();
  }, [user.id]);

  // LIVE COUNTDOWN TIMER: Updates every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <span className="text-green-600 font-bold">Approved</span>;
      case 'under_review':
        return <span className="text-blue-600 font-bold">Under Review</span>;
      case 'pending_admin_review':
        return <span className="text-amber-600 font-bold">Pending Review</span>;
      case 'rejected':
        return <span className="text-red-600 font-bold">Rejected</span>;
      case 'disbursed':
        return <span className="text-emerald-700 font-bold">Disbursed</span>;
      default:
        return <span className="text-slate-500 font-medium">None</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] pb-24 text-slate-900 max-w-md mx-auto relative flex flex-col justify-between">
      <div>
        {/* Top Header */}
        <header className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between sticky top-0 z-20">
          <MoniepointLogo size="sm" />

          <div className="flex items-center gap-3">
            <button
              onClick={fetchUserData}
              title="Refresh Loan Limit from Database"
              className="p-2 rounded-full text-slate-500 hover:text-blue-600 hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <button
              onClick={onLogout}
              title="Logout"
              className="w-9 h-9 rounded-full bg-[#0066FF] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:opacity-90"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Greeting */}
        <div className="px-5 pt-5 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Welcome back
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Hello, {user.name}
              </h1>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-[#0066FF] rounded-full text-xs font-bold border border-blue-100">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live Account
            </div>
          </div>
        </div>

        {/* Main Available Loan Card (matching Screen 6) */}
        <div className="px-5 mb-5">
          <div className="relative rounded-3xl bg-gradient-to-br from-[#0066FF] via-[#0B5CFF] to-[#102A72] text-white p-6 shadow-xl shadow-blue-600/20 overflow-hidden">
            {/* Background geometric accents */}
            <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-blue-400/20 blur-xl pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-200">
                Available Loan
              </span>
              <span className="text-[11px] bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full font-medium">
                Admin Approved
              </span>
            </div>

            <div className="relative z-10 mb-4">
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                ₦{loanLimit.toLocaleString()}
              </div>
              <p className="text-xs text-blue-100/80 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-green-300" />
                Dynamic limit managed in real-time by Admin
              </p>
            </div>

            <div className="relative z-10 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-blue-100">
              <span>Duration: Up to 30 Days</span>
              <span>Rate: 5% Fixed</span>
            </div>

            {/* Apply Loan button inside this same card */}
            <div className="relative z-10 mt-4">
              <button
                onClick={onApplyForLoan}
                className="w-full py-3.5 px-4 rounded-2xl bg-white text-[#0066FF] hover:bg-blue-50 font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <span>Apply Loan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Quick Stat Cards (Screen 6 in reference image) */}
        <div className="px-5 mb-6">
          <div className="grid grid-cols-2 gap-3">
            {/* Card 1: Available Loan */}
            <div className="fintech-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-500">Available Loan</span>
              </div>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                ₦{loanLimit.toLocaleString()}
              </p>
            </div>

            {/* Card 2: Current Loan */}
            <div className="fintech-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-500">Current Loan</span>
              </div>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {activeApplication && activeApplication.status === 'approved'
                  ? `₦${activeApplication.amount.toLocaleString()}`
                  : '₦0'}
              </p>
            </div>

            {/* Card 3: Repayment */}
            <div className="fintech-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-500">Repayment</span>
              </div>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {activeApplication && activeApplication.status === 'approved'
                  ? `₦${activeApplication.total_repayment.toLocaleString()}`
                  : '₦0'}
              </p>
            </div>

            {/* Card 4: Loan Status */}
            <div className="fintech-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium text-slate-500">Loan Status</span>
              </div>
              <div className="text-sm">
                {getStatusBadge(activeApplication?.status)}
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* ADD ACCOUNT / MONIEPOINT PAYOUT ACCOUNT SECTION */}
        {/* ============================================================ */}
        <div className="px-5 mb-6">
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">
                    Add Account
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Moniepoint payout account to receive your loan
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAddAccountModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#0066FF] hover:bg-blue-700 text-white text-xs font-black shadow-sm shadow-blue-500/20 flex items-center gap-1.5 transition-all active:scale-95"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{userBankAccounts.length > 0 ? 'Change Account' : 'Add Account'}</span>
              </button>
            </div>

            {userBankAccounts.length > 0 ? (
              <div className="bg-gradient-to-r from-blue-50/70 to-indigo-50/50 rounded-2xl p-4 border border-blue-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-blue-200 text-[#0066FF] font-black text-xs flex items-center justify-center shadow-xs">
                    MP
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900">
                        {userBankAccounts[0].account_name}
                      </span>
                      <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded-full">
                        Moniepoint Active
                      </span>
                    </div>
                    <p className="text-sm font-mono font-black text-[#0066FF] tracking-wider mt-0.5">
                      {userBankAccounts[0].account_number}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {userBankAccounts[0].bank_name}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddAccountModalOpen(true)}
                  className="text-xs font-bold text-[#0066FF] hover:underline px-2 py-1"
                >
                  Edit
                </button>
              </div>
            ) : (
              <div
                onClick={() => setIsAddAccountModalOpen(true)}
                className="cursor-pointer bg-slate-50 hover:bg-blue-50/40 border-2 border-dashed border-slate-200 hover:border-blue-300 rounded-2xl p-4 text-center transition-all group"
              >
                <p className="text-xs font-bold text-slate-700 group-hover:text-[#0066FF] transition-colors">
                  No Moniepoint account added yet
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Click <span className="text-[#0066FF] font-bold underline">Add Account</span> to add your Moniepoint account for receiving money
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* THREE ASSIGNED LOANS SECTION (Core Feature) */}
        {/* ============================================================ */}
        <div className="px-5 mb-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <span>Assigned Loans</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                3 independent loans with live repayment tracking
              </p>
            </div>
            <span className="text-[10px] font-bold text-[#0066FF] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
              3 Independent Loans
            </span>
          </div>

          {userLoans.length === 0 ? (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 text-center text-xs text-slate-400">
              Loading loan information from database...
            </div>
          ) : (
            userLoans.map((loan) => {
              const countdown = getLiveCountdown(loan.repayment_at);
              return (
                <div
                  key={loan.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden transition-all hover:border-blue-200"
                >
                  {/* Top Bar: Loan Title & Duration */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0066FF]" />
                      <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">
                        {loan.loan_title}
                      </h3>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0066FF] border border-blue-100">
                      {loan.loan_duration}
                    </span>
                  </div>

                  {/* Amount & Duration Display */}
                  <div className="grid grid-cols-2 gap-2 bg-[#F8FAFD] rounded-xl p-3 mb-3 border border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Amount
                      </span>
                      <span className="text-lg font-black text-slate-900 tabular-nums">
                        ₦{loan.loan_amount.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Duration
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        {loan.loan_duration}
                      </span>
                    </div>
                  </div>

                  {/* Loan Start Date/Time & Repayment Date/Time */}
                  <div className="space-y-1.5 text-xs text-slate-600 mb-3 border-t border-slate-100 pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        Loan Start:
                      </span>
                      <span className="font-bold text-slate-900 text-right">
                        {loan.loan_application_at ? formatLoanDateTime(loan.loan_application_at) : 'Not Applied Yet'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        Repayment:
                      </span>
                      <span className="font-bold text-[#0066FF] text-right">
                        {loan.repayment_at ? formatLoanDateTime(loan.repayment_at) : 'Pending Application'}
                      </span>
                    </div>
                  </div>

                  {/* LIVE COUNTDOWN / STATUS */}
                  <div className="pt-2.5 border-t border-dashed border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Repayment Countdown:
                    </span>

                    {loan.repayment_at ? (
                      countdown.isDue ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-red-50 text-red-600 border border-red-200">
                          Repayment Due
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-blue-50 text-[#0066FF] border border-blue-200/80 font-mono tracking-tight tabular-nums flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          {countdown.text}
                        </span>
                      )
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">
                        Not Active
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Primary Action Button */}
        <div className="px-5 mb-6">
          <button
            onClick={onApplyForLoan}
            className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25 py-4"
          >
            <span>APPLY FOR LOAN</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </button>
        </div>

        {/* Active Application Card (if exists) */}
        {activeApplication && (
          <div className="px-5 mb-6">
            <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0066FF]" />
                  <span className="text-xs font-bold text-slate-800">
                    Application #{activeApplication.id}
                  </span>
                </div>
                <div className="text-xs">{getStatusBadge(activeApplication.status)}</div>
              </div>
              <div className="text-xs text-slate-500 flex justify-between">
                <span>Amount: ₦{activeApplication.amount.toLocaleString()}</span>
                <span>Duration: {activeApplication.duration}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar (Mobile / Responsive) */}
      <nav className="fixed bottom-0 inset-x-0 max-w-md mx-auto bg-white border-t border-slate-200 px-6 py-2.5 flex items-center justify-between z-30 shadow-lg">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 ${
            activeTab === 'home' ? 'text-[#0066FF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px]">Home</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('loans');
            onApplyForLoan();
          }}
          className={`flex flex-col items-center gap-1 ${
            activeTab === 'loans' ? 'text-[#0066FF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-[11px]">Loans</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('notifications');
            if (onOpenNotifications) onOpenNotifications();
          }}
          className={`flex flex-col items-center gap-1 ${
            activeTab === 'notifications' ? 'text-[#0066FF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Bell className="w-5 h-5" />
          <span className="text-[11px]">Notifications</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('profile');
            onLogout();
          }}
          className={`flex flex-col items-center gap-1 ${
            activeTab === 'profile' ? 'text-[#0066FF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span className="text-[11px]">Logout</span>
        </button>
      </nav>

      {/* Add Account Modal */}
      <AddAccountModal
        user={user}
        isOpen={isAddAccountModalOpen}
        onClose={() => setIsAddAccountModalOpen(false)}
        onAccountAdded={(newAcc) => {
          setUserBankAccounts((prev) => [newAcc, ...prev.filter((a) => a.id !== newAcc.id)]);
        }}
      />
    </div>
  );
};
