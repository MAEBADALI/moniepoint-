import React, { useState, useMemo } from 'react';
import { UserLoanRecord, LoanDurationOption } from '../../types';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import {
  ALLOWED_LOAN_DURATIONS,
  calculateRepaymentAt,
  formatLoanDateTime,
  formatLoanDate,
  formatLoanTime,
} from '../../utils/loanCalculations';
import { CheckCircle2, AlertCircle, X, ShieldAlert, ArrowRight, Clock, Calendar, DollarSign, Calculator } from 'lucide-react';

interface EditUserLoanModalProps {
  loan: UserLoanRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedLoan: UserLoanRecord) => void;
}

export const EditUserLoanModal: React.FC<EditUserLoanModalProps> = ({
  loan,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [amountStr, setAmountStr] = useState<string>(loan.loan_amount.toString());
  const [selectedDuration, setSelectedDuration] = useState<LoanDurationOption>(loan.loan_duration);
  const [rateStr, setRateStr] = useState<string>((loan.interest_rate ?? (loan.slot_number === 1 ? 5 : loan.slot_number === 2 ? 7 : 10)).toString());
  const [applyToAllUsers, setApplyToAllUsers] = useState<boolean>(true);
  const [step, setStep] = useState<'edit' | 'confirm' | 'success'>('edit');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericAmount = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;
  const numericRate = parseFloat(rateStr) >= 0 ? parseFloat(rateStr) : 5;

  const calculatedInterest = Math.round(numericAmount * (numericRate / 100));
  const calculatedTotal = numericAmount + calculatedInterest;
  const ratePresets = [3, 5, 7, 10, 15];

  // Calculate the preview repayment date/time live in real-time
  // Uses original loan_application_at timestamp!
  const previewRepaymentAt = useMemo(() => {
    if (!loan.loan_application_at) return null;
    return calculateRepaymentAt(loan.loan_application_at, selectedDuration);
  }, [loan.loan_application_at, selectedDuration]);

  if (!isOpen) return null;

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setError('Please enter a valid loan amount greater than 0.');
      return;
    }
    setError(null);
    setStep('confirm');
  };

  const handleConfirmSave = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await ApiService.updateUserLoan(
        loan.user_id,
        loan.slot_number,
        numericAmount,
        selectedDuration,
        ADMIN_EMAIL,
        applyToAllUsers,
        numericRate
      );

      setStep('success');
      setTimeout(() => {
        if (res.loan) {
          onSuccess(res.loan);
        } else {
          onSuccess({
            ...loan,
            loan_amount: numericAmount,
            loan_duration: selectedDuration,
            interest_rate: numericRate,
            repayment_at: previewRepaymentAt,
          });
        }
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to update loan.');
      setStep('edit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: EDIT FORM */}
        {step === 'edit' && (
          <div>
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0066FF] bg-blue-50 px-3 py-1 rounded-full">
                  Admin Loan Settings
                </span>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  Slot #{loan.slot_number}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                {loan.loan_title}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure loan amount and duration for <strong>{loan.userName || loan.user_id}</strong>.
                Repayment date and time are calculated automatically.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* User & Loan Information Card */}
            <div className="bg-[#F8FAFC] rounded-2xl p-4 mb-5 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Applicant / User:</span>
                <span className="font-semibold text-slate-900">{loan.userName || 'User'} ({loan.userEmail || loan.user_id})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Loan Status:</span>
                <span className="font-bold uppercase tracking-wider text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                  {loan.loan_status}
                </span>
              </div>
              
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                  Original Loan Start Date:
                </span>
                <span className="font-semibold text-slate-800">
                  {loan.loan_application_at ? formatLoanDate(loan.loan_application_at) : 'Not Applied Yet'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-500" />
                  Original Loan Start Time:
                </span>
                <span className="font-semibold text-slate-800">
                  {loan.loan_application_at ? formatLoanTime(loan.loan_application_at) : 'Not Applied Yet'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-400 italic">
                * Loan Start Date & Time is fixed from the user's application and cannot be changed by Admin.
              </div>
            </div>

            <form onSubmit={handleInitialSubmit} className="space-y-5">
              {/* Field 1: Loan Amount */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Loan Amount (₦)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">
                    ₦
                  </span>
                  <input
                    type="number"
                    value={numericAmount || ''}
                    onChange={(e) => setAmountStr(e.target.value)}
                    placeholder="Enter loan amount"
                    min="1000"
                    step="1000"
                    className="w-full fintech-input pl-10 text-xl font-bold text-slate-900 tabular-nums focus:border-[#0066FF]"
                    required
                  />
                </div>

                {/* Quick Presets */}
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {[20000, 50000, 100000, 200000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountStr(preset.toString())}
                      className={`py-1.5 px-2 text-xs font-bold rounded-xl border transition-all ${
                        numericAmount === preset
                          ? 'bg-[#0066FF] text-white border-[#0066FF]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      ₦{preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Field 2: Loan Duration */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Loan Duration
                </label>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value as LoanDurationOption)}
                  className="w-full fintech-input text-sm font-semibold text-slate-900 bg-white"
                >
                  {ALLOWED_LOAN_DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Options: 1 Month, 2 Months, 3 Months, 6 Months, 9 Months, 1 Year, 2 Years.
                </p>
              </div>

              {/* Rate (%) Selector - Core Admin Rate Control */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Loan Rate / Interest Percentage (%)
                  </label>
                  <span className="text-[11px] font-extrabold text-[#0066FF] bg-blue-50 px-2.5 py-0.5 rounded">
                    Current: {numericRate}%
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={rateStr}
                    onChange={(e) => setRateStr(e.target.value)}
                    className="w-full fintech-input font-bold text-base text-slate-900 pr-10 focus:border-[#0066FF]"
                    placeholder="Enter rate, e.g. 5"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-extrabold text-slate-400">
                    %
                  </span>
                </div>

                {/* Quick Rate Presets */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {ratePresets.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRateStr(r.toString())}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        numericRate === r
                          ? 'bg-[#0066FF] text-white border-[#0066FF]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Automatic Repayment Preview Card (Read Only, calculated by formula) */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2 text-[#0066FF] font-bold text-xs">
                  <Calculator className="w-4 h-4" />
                  <span>AUTOMATIC REPAYMENT CALCULATION (SYSTEM CALCULATED)</span>
                </div>
                <p className="text-[11px] text-slate-600 mb-3">
                  Admin cannot manually enter repayment date or time. Formula: <code>repayment_at = loan_application_at + selected_duration</code>.
                </p>

                <div className="grid grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3 border border-blue-100 mb-2">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Interest Amount ({numericRate}%)
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      ₦{calculatedInterest.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Total Repayment
                    </span>
                    <span className="font-extrabold text-emerald-600 tabular-nums">
                      ₦{calculatedTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3 border border-blue-100">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Calculated Repayment Date
                    </span>
                    <span className="font-bold text-slate-900">
                      {previewRepaymentAt ? formatLoanDate(previewRepaymentAt) : 'Pending Application'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Calculated Repayment Time
                    </span>
                    <span className="font-bold text-slate-900">
                      {previewRepaymentAt ? formatLoanTime(previewRepaymentAt) : 'Pending Application'}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-blue-700 mt-2 font-medium">
                  {loan.loan_application_at ? (
                    <span>
                      Full: <strong>{formatLoanDateTime(previewRepaymentAt)}</strong>
                    </span>
                  ) : (
                    <span>User has not submitted this loan application yet.</span>
                  )}
                </div>
              </div>

              {/* CRITICAL FEATURE: Apply to All Users Checkbox */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyToAllUsers}
                    onChange={(e) => setApplyToAllUsers(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#0066FF] border-slate-300 focus:ring-[#0066FF]"
                  />
                  <div>
                    <span className="font-extrabold text-xs text-blue-950 block">
                      Apply to ALL Users (Universal Loan Setting)
                    </span>
                    <span className="text-[11px] text-blue-800/80 block mt-0.5">
                      When checked, ANY user will see this updated loan amount for {loan.loan_title} without you needing to edit each user individually.
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 fintech-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 fintech-btn-primary"
                >
                  Save Loan Settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: CONFIRMATION MODAL */}
        {step === 'confirm' && (
          <div className="text-center py-2">
            <div className="w-16 h-16 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 text-[#0066FF]">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Confirm Loan Settings Update
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Review new amount and duration for <strong>{loan.loan_title}</strong>.
              The repayment date and time will be automatically calculated from the user's original application timestamp.
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-200 text-left text-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Applicant:</span>
                <span className="font-bold text-slate-900">{loan.userName} ({loan.userEmail})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Loan:</span>
                <span className="font-bold text-[#0066FF]">{loan.loan_title} (Slot {loan.slot_number})</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-slate-500">New Amount:</span>
                <span className="font-extrabold text-base text-[#0066FF] tabular-nums">
                  ₦{numericAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">New Duration:</span>
                <span className="font-bold text-slate-900">{selectedDuration}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-slate-500">Original Start Time:</span>
                <span className="font-medium text-slate-700">
                  {formatLoanDateTime(loan.loan_application_at)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Auto-Calculated Repayment:</span>
                <span className="font-bold text-green-700">
                  {formatLoanDateTime(previewRepaymentAt)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-slate-500">Update Scope:</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${applyToAllUsers ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                  {applyToAllUsers ? 'ALL USERS (Universal)' : `Only ${loan.userName || 'This User'}`}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('edit')}
                disabled={loading}
                className="flex-1 fintech-btn-secondary"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={loading}
                className="flex-1 fintech-btn-primary"
              >
                {loading ? 'Saving...' : 'Confirm Update'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS */}
        {step === 'success' && (
          <div className="text-center py-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-green-50 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              Loan Updated Successfully!
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {loan.loan_title} for {loan.userName} is now set to{' '}
              <strong className="text-slate-900">₦{numericAmount.toLocaleString()}</strong> for{' '}
              <strong className="text-slate-900">{selectedDuration}</strong>.
            </p>
            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 inline-block border border-slate-200">
              New Calculated Repayment: <strong>{formatLoanDateTime(previewRepaymentAt)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
