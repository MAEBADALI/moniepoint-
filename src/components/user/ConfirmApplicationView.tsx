import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, User as UserIcon, CreditCard, FileText, Hash, CheckSquare, Square, AlertCircle } from 'lucide-react';
import { User, LoanApplication } from '../../types';
import { ApiService } from '../../services/api';

interface ConfirmApplicationViewProps {
  user: User;
  application: LoanApplication;
  applicationIdCode: string;
  onBack: () => void;
  onSubmitSuccess: (confirmedApplication: LoanApplication) => void;
}

export const ConfirmApplicationView: React.FC<ConfirmApplicationViewProps> = ({
  user,
  application,
  applicationIdCode,
  onBack,
  onSubmitSuccess,
}) => {
  const [confirmed, setConfirmed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      setError('Please check the confirmation box to proceed.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Backend: confirmation_status = completed, application_status = under_review
      const res = await ApiService.confirmApplication(application.id, applicationIdCode);

      // Record Page 6 confirmation for dedicated Admin Page 6 section
      try {
        await ApiService.addPage6Confirmation({
          userId: user.id,
          applicationIdRef: application.id,
          applicationIdCode: applicationIdCode || application.application_id_code || '',
          userName: user.name,
          userEmail: user.email,
          userPhone: user.phone,
          amount: application.amount,
          totalRepayment: application.total_repayment,
          duration: application.duration,
          accountNumber: application.account_number,
          status: 'under_review',
        });
      } catch (p6Err) {
        console.warn('Page 6 sync warning:', p6Err);
      }

      onSubmitSuccess(res.application);
    } catch (err: any) {
      setError(err.message || 'Failed to confirm application.');
    } finally {
      setLoading(false);
    }
  };

  const maskedAccount = application.account_number
    ? `•••• •••• •••• ${application.account_number.slice(-4)}`
    : '•••• ••••';

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoniepointLogo size="sm" />
          <div className="w-7"></div>
        </div>

        {/* Title */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Confirm Application
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Please review your application details
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Information Review Cards matching Screen 13 */}
        <div className="space-y-3.5 mb-6">
          {/* 1. User Information */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#0066FF] font-bold text-xs uppercase tracking-wider mb-2">
              <UserIcon className="w-4 h-4" />
              <span>User Information</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Name:</span>
              <span className="font-semibold text-slate-900">{user.name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Email:</span>
              <span className="font-semibold text-slate-900">{user.email}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Phone:</span>
              <span className="font-semibold text-slate-900">{user.phone}</span>
            </div>
          </div>

          {/* 2. Loan Information */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#0066FF] font-bold text-xs uppercase tracking-wider mb-2">
              <CreditCard className="w-4 h-4" />
              <span>Loan Information</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Loan Amount:</span>
              <span className="font-bold text-slate-900 tabular-nums">
                ₦{application.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Duration:</span>
              <span className="font-semibold text-slate-900">{application.duration}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Interest ({application.interest_rate}%):</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                ₦{application.interest_amount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-xs pt-2 border-t border-slate-100">
              <span className="text-slate-500 font-medium">Total Repayment:</span>
              <span className="font-extrabold text-[#0066FF] text-sm tabular-nums">
                ₦{application.total_repayment.toLocaleString()}
              </span>
            </div>
          </div>

          {/* 3. Application Information */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#0066FF] font-bold text-xs uppercase tracking-wider mb-2">
              <FileText className="w-4 h-4" />
              <span>Application Information</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Account Number:</span>
              <span className="font-mono text-slate-900">{maskedAccount}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">House Number:</span>
              <span className="font-semibold text-slate-900">{application.house_number}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Date of Birth (Year):</span>
              <span className="font-semibold text-slate-900">{application.dob_year}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Date (MM/YY):</span>
              <span className="font-semibold text-slate-900">{application.date_mmyy}</span>
            </div>
          </div>

          {/* 4. Application ID */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#0066FF] font-bold text-xs uppercase tracking-wider">
              <Hash className="w-4 h-4" />
              <span>Application ID</span>
            </div>
            <span className="font-mono font-bold text-lg text-slate-900 tracking-wider">
              {applicationIdCode}
            </span>
          </div>
        </div>

        {/* Checkbox confirmation */}
        <div
          onClick={() => setConfirmed(!confirmed)}
          className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 cursor-pointer select-none mb-6"
        >
          <div className="mt-0.5 text-[#0066FF]">
            {confirmed ? (
              <CheckSquare className="w-5 h-5 fill-[#0066FF] text-white" />
            ) : (
              <Square className="w-5 h-5 text-slate-400" />
            )}
          </div>
          <span className="text-xs font-semibold text-slate-800 leading-snug">
            I confirm that the information provided is correct.
          </span>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !confirmed}
          className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25 py-4 tracking-wider uppercase font-extrabold"
        >
          {loading ? 'Submitting Application...' : 'SUBMIT'}
        </button>
      </div>
    </div>
  );
};
