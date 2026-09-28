import React, { useState } from 'react';
import { GlobalLoanPackage, LoanDurationOption } from '../../types';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import { ALLOWED_LOAN_DURATIONS, calculateRepaymentAt, formatLoanDate } from '../../utils/loanCalculations';
import {
  X,
  Globe,
  DollarSign,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Users,
  ShieldCheck,
} from 'lucide-react';

interface EditGlobalLoanModalProps {
  pkg: GlobalLoanPackage;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedPkg: GlobalLoanPackage) => void;
}

export const EditGlobalLoanModal: React.FC<EditGlobalLoanModalProps> = ({
  pkg,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [amountStr, setAmountStr] = useState<string>(pkg.loan_amount.toString());
  const [selectedDuration, setSelectedDuration] = useState<LoanDurationOption>(pkg.loan_duration);
  const [rateStr, setRateStr] = useState<string>((pkg.interest_rate ?? (pkg.slot_number === 1 ? 5 : pkg.slot_number === 2 ? 7 : 10)).toString());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const numericAmount = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;
  const numericRate = parseFloat(rateStr) >= 0 ? parseFloat(rateStr) : 5;

  // Preset amounts for quick selection
  const presets = [30000, 50000, 80000, 100000, 150000, 200000, 300000, 500000];
  const ratePresets = [3, 5, 7, 10, 15];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setError('Please enter a valid loan amount greater than ₦0.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await ApiService.updateGlobalLoanPackage(
        pkg.slot_number,
        numericAmount,
        selectedDuration,
        ADMIN_EMAIL,
        numericRate
      );

      if (res.success && res.package) {
        onSuccess(res.package);
      } else {
        onSuccess({
          ...pkg,
          loan_amount: numericAmount,
          loan_duration: selectedDuration,
          interest_rate: numericRate,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update global loan package.');
      setLoading(false);
    }
  };

  // Preview repayment date if applied today
  const sampleRepDate = calculateRepaymentAt(new Date().toISOString(), selectedDuration);
  const calculatedInterest = Math.round(numericAmount * (numericRate / 100));
  const calculatedTotal = numericAmount + calculatedInterest;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center border border-blue-100 shrink-0">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Edit {pkg.loan_title}
              </h2>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                Slot #{pkg.slot_number}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Updates loan amount and duration for <strong className="text-slate-700">ALL users</strong>.
            </p>
          </div>
        </div>

        {/* Global Notice Banner */}
        <div className="p-3.5 bg-blue-50 border border-blue-200/80 rounded-2xl text-xs text-blue-900 flex items-start gap-2.5 mb-5">
          <Users className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Visible to Any User</span>
            <span className="text-blue-700 text-[11px] leading-relaxed block">
              When saved, every registered borrower and new user will see this updated amount. You do not need to configure users individually.
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          {/* Loan Amount Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Loan Amount (₦)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-extrabold text-base">
                ₦
              </span>
              <input
                type="text"
                value={amountStr}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setAmountStr(val);
                }}
                className="w-full fintech-input pl-10 font-bold text-lg text-slate-900 tabular-nums focus:border-[#0066FF]"
                placeholder="Enter amount, e.g. 50000"
              />
            </div>

            {/* Quick Preset Pills */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmountStr(p.toString())}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    numericAmount === p
                      ? 'bg-[#0066FF] text-white border-[#0066FF]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  ₦{p.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Loan Duration Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Loan Duration
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {ALLOWED_LOAN_DURATIONS.map((dur) => {
                const isSelected = selectedDuration === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setSelectedDuration(dur)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center ${
                      isSelected
                        ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {dur}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rate (%) Selector - Core Admin Rate Control */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Loan Rate / Interest Percentage (%)
              </label>
              <span className="text-[11px] font-extrabold text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded">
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

          {/* Preview Box */}
          <div className="bg-[#F8FAFD] rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Configured Loan:</span>
              <span className="font-extrabold text-sm text-[#0066FF] tabular-nums">
                ₦{numericAmount.toLocaleString()} ({selectedDuration})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Interest Rate & Amount:</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {numericRate}% (₦{calculatedInterest.toLocaleString()})
              </span>
            </div>
            <div className="flex justify-between items-center text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
              <span>Total Repayment:</span>
              <span className="tabular-nums">₦{calculatedTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                Sample Repayment:
              </span>
              <span className="font-semibold text-slate-800">
                {sampleRepDate ? formatLoanDate(sampleRepDate) : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-500 pt-1 border-t border-slate-200/60">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Auto-sync limit:
              </span>
              <span className="text-emerald-700 font-semibold">
                All users loan limits auto-adjusted
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0066FF] hover:bg-blue-600 text-white font-extrabold text-xs shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <span>Saving for ALL Users...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save for ALL Users</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
