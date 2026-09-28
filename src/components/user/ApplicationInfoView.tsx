import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { User, LoanApplication } from '../../types';
import { ApiService } from '../../services/api';

interface ApplicationInfoViewProps {
  user: User;
  loanConfig: {
    amount: number;
    duration: string;
    interestRate: number;
    interestAmount: number;
    totalRepayment: number;
    repaymentDate: string;
  };
  onBack: () => void;
  onEnterSuccess: (createdApplication: LoanApplication) => void;
}

export const ApplicationInfoView: React.FC<ApplicationInfoViewProps> = ({
  user,
  loanConfig,
  onBack,
  onEnterSuccess,
}) => {
  // Only the exact 4 fields:
  // 1. Account Number
  // 2. Number
  // 3. Date
  // 4. House Number (MUST be the final field)
  const [accountNumber, setAccountNumber] = useState('');
  const [numberCode, setNumberCode] = useState('');
  const [dateMmYy, setDateMmYy] = useState('');
  const [houseNumber, setHouseNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Field validation and format helpers
  const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 16);
    setAccountNumber(val);
  };

  const handleNumberCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
    setNumberCode(val);
  };

  const handleDateMmYyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9]/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    if (val.length >= 3) {
      val = `${val.slice(0, 2)}/${val.slice(2)}`;
    }
    setDateMmYy(val);
  };

  const handleHouseNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
    setHouseNumber(val);
  };

  const isFormValid =
    accountNumber.length >= 10 &&
    accountNumber.length <= 16 &&
    numberCode.length === 3 &&
    dateMmYy.length === 5 &&
    houseNumber.length >= 1 &&
    houseNumber.length <= 4;

  const handleEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isFormValid) {
      if (accountNumber.length < 10) {
        setError('Please enter a valid account number (between 10 and 16 digits).');
        return;
      }
      if (numberCode.length !== 3) {
        setError('Number must be exactly 3 digits.');
        return;
      }
      if (dateMmYy.length !== 5) {
        setError('Date must be 5 characters in MM/YY format (e.g. 09/25).');
        return;
      }
      if (houseNumber.length < 1) {
        setError('Please enter a valid house number (up to 4 digits).');
        return;
      }
      setError('Please complete all application information fields correctly.');
      return;
    }

    setLoading(true);

    try {
      // Submits only when user explicitly clicks Enter/Submit
      const res = await ApiService.applyForLoan({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone,
        amount: loanConfig.amount,
        duration: loanConfig.duration,
        account_number: accountNumber,
        number_code: numberCode,
        date_mmyy: dateMmYy,
        house_number: houseNumber,
      });

      onEnterSuccess(res.application);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoniepointLogo size="sm" />
          <div className="w-7"></div>
        </div>

        {/* Existing Visual Hero Blue Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0066FF] to-[#102A72] text-white p-5 shadow-lg mb-6 relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block">
              Step 4 of 6
            </span>
            <h2 className="text-2xl font-black tracking-tight mt-0.5">Apply for Loan</h2>
            <p className="text-xs text-blue-100/90 mt-1">
              Loan Request: ₦{loanConfig.amount.toLocaleString()} ({loanConfig.duration})
            </p>
          </div>

          {/* Visual card graphics in banner */}
          <div className="absolute right-3 top-3 w-28 h-20 opacity-30 transform rotate-12 pointer-events-none">
            <div className="w-full h-full rounded-xl bg-white/30 border border-white/40 shadow-xl" />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form fields in EXACT order:
            1. Account Number
            2. Number
            3. Date
            4. House Number (MUST be final field)
        */}
        <form onSubmit={handleEnter} className="space-y-4">
          {/* Field 1: Account Number */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">Account Number</label>
              <span className="text-[11px] text-slate-400 font-mono">
                {accountNumber.length}/16
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Enter account number"
              value={accountNumber}
              onChange={handleAccountNumberChange}
              className="w-full h-11 text-base font-semibold text-slate-800 placeholder:text-slate-300 outline-none tabular-nums"
              required
            />
          </div>

          {/* Field 2: Number */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">Number</label>
              <span className="text-[11px] text-slate-400 font-mono">
                {numberCode.length}/3
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Enter number"
              value={numberCode}
              onChange={handleNumberCodeChange}
              className="w-full h-11 text-base font-semibold text-slate-800 placeholder:text-slate-300 outline-none tabular-nums"
              required
            />
          </div>

          {/* Field 3: Date */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">Date</label>
              <span className="text-[11px] text-slate-400 font-mono">
                {dateMmYy.length}/5
              </span>
            </div>
            <input
              type="text"
              placeholder="Enter date"
              value={dateMmYy}
              onChange={handleDateMmYyChange}
              className="w-full h-11 text-base font-semibold text-slate-800 placeholder:text-slate-300 outline-none tabular-nums"
              required
            />
          </div>

          {/* Field 4: House Number (Final field) */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">House Number</label>
              <span className="text-[11px] text-slate-400 font-mono">
                {houseNumber.length}/4
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Enter house number"
              value={houseNumber}
              onChange={handleHouseNumberChange}
              className="w-full h-11 text-base font-semibold text-slate-800 placeholder:text-slate-300 outline-none tabular-nums"
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!isFormValid || loading}
              className={`w-full text-base py-4 tracking-wider uppercase font-extrabold rounded-2xl transition-all ${
                !isFormValid || loading
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                  : 'fintech-btn-primary shadow-xl shadow-blue-500/25'
              }`}
            >
              {loading ? 'Submitting Application...' : 'ENTER'}
            </button>
            {!isFormValid && (
              <p className="text-[11px] text-center text-slate-400 mt-2">
                Complete all required fields above to proceed
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
