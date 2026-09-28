import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { X, AlertTriangle, Building, CreditCard, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { User, UserBankAccount } from '../../types';
import { ApiService } from '../../services/api';

interface AddAccountModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onAccountAdded: (account: UserBankAccount) => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  user,
  isOpen,
  onClose,
  onAccountAdded,
}) => {
  const [accountName, setAccountName] = useState(user.name || '');
  // CRITICAL REQUIREMENT:
  // - Do not automatically fill the account number with any value.
  // - The account number field must start empty.
  // - The user must manually enter their account number.
  const [accountNumber, setAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allows digits, maximum 10 digits (Nigerian bank account standard)
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    setAccountNumber(val);
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanNum = accountNumber.trim();
    const cleanName = accountName.trim();

    if (!cleanName) {
      setError('Please enter your Account Name.');
      return;
    }

    if (!cleanNum) {
      setError('Please enter your Moniepoint Account Number.');
      return;
    }

    if (cleanNum.length < 10) {
      setError('Moniepoint account number must be 10 digits.');
      return;
    }

    setLoading(true);
    try {
      const res = await ApiService.addUserBankAccount({
        userId: user.id,
        accountName: cleanName,
        accountNumber: cleanNum,
        bankName: 'Moniepoint Microfinance Bank',
      });

      onAccountAdded(res.account);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save account details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-[#F8FAFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Add Account</h3>
              <p className="text-[11px] text-slate-500">Link your Moniepoint payout account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content & Form */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* ======================================================== */}
          {/* CRITICAL REQUIREMENT: CLEARLY VISIBLE RED WARNING MESSAGE */}
          {/* ======================================================== */}
          <div className="p-4 bg-red-50 border-2 border-red-500 rounded-2xl shadow-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-black text-red-700 uppercase tracking-wider mb-1">
                  IMPORTANT WARNING
                </h4>
                <p className="text-xs font-bold text-red-600 leading-relaxed">
                  WARNING: You must enter your Moniepoint account number. This account will be used to receive your money. Please make sure the account number is correct before saving.
                </p>
              </div>
            </div>
          </div>

          {/* Additional Guidance Box */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0" />
            <span>
              This is specifically for your <strong>Moniepoint</strong> account. When your loan is approved, funds will be disbursed directly to this account.
            </span>
          </div>

          {error && (
            <div className="p-3 bg-red-100/70 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            {/* Field 1: Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Enter Account Name"
                  className="w-full px-4 py-3 bg-[#F8FAFD] border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white transition-all"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Account holder name as registered with Moniepoint
              </p>
            </div>

            {/* Field 2: Account Number (MUST START EMPTY!) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Account Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={accountNumber}
                  onChange={handleAccountNumberChange}
                  placeholder="Enter 10-digit Moniepoint Account Number"
                  className="w-full px-4 py-3 bg-[#F8FAFD] border border-slate-200 rounded-xl text-sm font-mono font-bold tracking-wider text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0066FF] focus:bg-white transition-all"
                  required
                  autoFocus
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs font-bold text-[#0066FF] bg-blue-50 px-2 py-1 rounded-lg">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Moniepoint</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                <span>Must be your 10-digit Moniepoint account number</span>
                <span className="font-mono">{accountNumber.length}/10</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3.5 px-4 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || accountNumber.length < 10}
                className="flex-1 py-3.5 px-4 rounded-xl text-xs font-black text-white bg-[#0066FF] hover:bg-blue-700 shadow-md shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Moniepoint Account</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
