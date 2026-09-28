import React, { useState, useEffect } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import { User, LoanDurationOption, UserLoanRecord } from '../../types';
import { ApiService } from '../../services/api';
import { ALLOWED_LOAN_DURATIONS, calculateRepaymentAt, formatLoanDate, formatLoanTime } from '../../utils/loanCalculations';

interface ApplyLoanViewProps {
  user: User;
  onBack: () => void;
  onNext: (loanConfig: {
    amount: number;
    duration: string;
    interestRate: number;
    interestAmount: number;
    totalRepayment: number;
    repaymentDate: string;
  }) => void;
}

export const ApplyLoanView: React.FC<ApplyLoanViewProps> = ({
  user,
  onBack,
  onNext,
}) => {
  const [loanLimit, setLoanLimit] = useState<number>(50000);
  const [userLoans, setUserLoans] = useState<UserLoanRecord[]>([]);
  const [selectedAmount, setSelectedAmount] = useState<number>(50000);
  const [customAmountStr, setCustomAmountStr] = useState<string>('50000');
  const [duration, setDuration] = useState<LoanDurationOption>('1 Month');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLimit = async () => {
      try {
        const [limit, loans] = await Promise.all([
          ApiService.getUserLoanLimit(user.id),
          ApiService.getUserLoans(user.id),
        ]);
        setLoanLimit(limit);
        setUserLoans(loans);
        if (loans.length > 0) {
          const first = loans[0];
          setSelectedAmount(first.loan_amount);
          setCustomAmountStr(first.loan_amount.toString());
          setDuration(first.loan_duration);
        } else {
          const defaultAmt = Math.min(50000, limit);
          setSelectedAmount(defaultAmt);
          setCustomAmountStr(defaultAmt.toString());
        }
      } catch (e) {
        console.error('Failed to load limit:', e);
      } finally {
        setLoading(false);
      }
    };
    loadLimit();
  }, [user.id]);

  // Dynamic Rate from database/admin configuration for this specific loan amount/user
  const matchedLoan = userLoans.find((l) => l.loan_amount === selectedAmount) || userLoans[0];
  const interestRate = matchedLoan?.interest_rate !== undefined ? matchedLoan.interest_rate : 5;
  const currentAmt = parseInt(customAmountStr.replace(/[^0-9]/g, ''), 10) || 0;
  const interestAmount = Math.round(currentAmt * (interestRate / 100));
  const totalRepayment = currentAmt + interestAmount;

  // Calculate automatic repayment date/time
  const now = new Date();
  const calculatedRepDateIso = calculateRepaymentAt(now, duration) || now.toISOString();
  const formattedRepDate = `${formatLoanDate(calculatedRepDateIso)}, ${formatLoanTime(calculatedRepDateIso)}`;

  const handleSelectAmount = (amt: number) => {
    if (amt > loanLimit) return;
    setSelectedAmount(amt);
    setCustomAmountStr(amt.toString());
    setError(null);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setCustomAmountStr(val);
    const num = parseInt(val, 10) || 0;
    setSelectedAmount(num);

    if (num > loanLimit) {
      setError(
        `Requested amount exceeds your current Admin-assigned loan limit of ₦${loanLimit.toLocaleString()}.`
      );
    } else {
      setError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentAmt <= 0) {
      setError('Please select or enter an amount greater than 0.');
      return;
    }
    if (currentAmt > loanLimit) {
      setError(
        `You cannot request more than your Admin-assigned loan limit of ₦${loanLimit.toLocaleString()}.`
      );
      return;
    }

    onNext({
      amount: currentAmt,
      duration,
      interestRate,
      interestAmount,
      totalRepayment,
      repaymentDate: formattedRepDate,
    });
  };

  // Generate dynamic amount pills based on loanLimit
  const amountPresets = [10000, 20000, 50000, 100000].filter(
    (amt) => amt <= loanLimit || amt === 10000
  );
  if (!amountPresets.includes(loanLimit) && loanLimit > 0) {
    amountPresets.push(loanLimit);
    amountPresets.sort((a, b) => a - b);
  }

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

        {/* Top Banner (Screen 7 in reference) */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0066FF] to-[#0B5CFF] text-white p-5 shadow-lg mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-100 uppercase tracking-wider block">
              Available Loan Amount
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold tabular-nums">
              ₦{loanLimit.toLocaleString()}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Select Loan Amount */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-bold text-slate-800">Select Loan Package</label>
              <span className="text-xs text-slate-400">Available: ₦{loanLimit.toLocaleString()}</span>
            </div>

            {/* Configured 3 Loan Slots (Visible to user) */}
            {userLoans.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {userLoans.map((loan) => {
                  const isSelected = currentAmt === loan.loan_amount && duration === loan.loan_duration;
                  const disabled = loan.loan_amount > loanLimit;
                  return (
                    <button
                      key={loan.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        handleSelectAmount(loan.loan_amount);
                        setDuration(loan.loan_duration);
                      }}
                      className={`p-2.5 rounded-2xl border text-center transition-all ${
                        isSelected
                          ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-md shadow-blue-500/25 ring-2 ring-blue-500/30'
                          : disabled
                          ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed opacity-60'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <span className={`text-[10px] font-bold block ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                        {loan.loan_title}
                      </span>
                      <span className="text-xs sm:text-sm font-black block my-0.5 tabular-nums">
                        ₦{loan.loan_amount.toLocaleString()}
                      </span>
                      <span className={`text-[10px] font-semibold block ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                        {loan.loan_duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Custom Input */}
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                ₦
              </span>
              <input
                type="text"
                value={customAmountStr}
                onChange={handleAmountChange}
                placeholder="Or enter custom amount"
                className="w-full fintech-input pl-10 font-bold text-lg text-slate-800 tabular-nums"
              />
            </div>
          </div>

          {/* Loan Duration */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-2">
              Loan Duration
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ALLOWED_LOAN_DURATIONS.slice(0, 6).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`py-2.5 rounded-xl font-bold text-xs border transition-all ${
                    duration === d
                      ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-md shadow-blue-500/20'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Loan Repayment Summary Breakdown */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Interest ({interestRate}%)</span>
              <span className="font-semibold text-slate-700 tabular-nums">
                ₦{interestAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Total Repayment</span>
              <span className="font-bold text-slate-900 text-sm tabular-nums">
                ₦{totalRepayment.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-100">
              <span className="text-slate-500">Repayment Date</span>
              <span className="font-bold text-[#0066FF]">{formattedRepDate}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={currentAmt <= 0 || currentAmt > loanLimit}
            className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25 py-4"
          >
            <span>Next</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
};
