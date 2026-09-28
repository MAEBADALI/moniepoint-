import React, { useState } from 'react';
import { User } from '../../types';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import { CheckCircle2, AlertCircle, X, ShieldAlert, ArrowRight } from 'lucide-react';

interface EditLoanLimitModalProps {
  user: User;
  currentLimit: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newAmount: number) => void;
}

export const EditLoanLimitModal: React.FC<EditLoanLimitModalProps> = ({
  user,
  currentLimit,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [newLimitStr, setNewLimitStr] = useState<string>(currentLimit.toString());
  const [step, setStep] = useState<'input' | 'confirm' | 'success'>('input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const numericNewLimit = parseInt(newLimitStr.replace(/[^0-9]/g, ''), 10) || 0;

  const handlePreset = (amount: number) => {
    setNewLimitStr(amount.toString());
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericNewLimit <= 0) {
      setError('Please enter a valid loan limit greater than 0.');
      return;
    }
    setError(null);
    setStep('confirm');
  };

  const handleConfirmSave = async () => {
    setLoading(true);
    setError(null);

    try {
      await ApiService.updateLoanLimit(user.id, numericNewLimit, ADMIN_EMAIL);
      setStep('success');
      setTimeout(() => {
        onSuccess(numericNewLimit);
      }, 1400);
    } catch (err: any) {
      setError(err.message || 'Failed to update loan limit.');
      setStep('input');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: INPUT */}
        {step === 'input' && (
          <div>
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0066FF] bg-blue-50 px-3 py-1 rounded-full">
                Admin Control
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">USER LOAN LIMIT</h2>
              <p className="text-sm text-slate-500 mt-1">
                Adjust available loan limit for this specific user. Changes reflect immediately on their dashboard.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="bg-[#F8FAFC] rounded-2xl p-4 mb-6 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">User Name:</span>
                <span className="font-semibold text-slate-900">{user.name}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Email:</span>
                <span className="font-semibold text-slate-900">{user.email}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-medium">Current Loan Limit:</span>
                <span className="font-bold text-lg text-[#0066FF] tabular-nums">
                  ₦{currentLimit.toLocaleString()}
                </span>
              </div>
            </div>

            <form onSubmit={handleInitialSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  New Loan Limit (₦)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">
                    ₦
                  </span>
                  <input
                    type="number"
                    value={numericNewLimit || ''}
                    onChange={(e) => setNewLimitStr(e.target.value)}
                    placeholder="Enter new limit amount"
                    min="1000"
                    step="1000"
                    className="w-full fintech-input pl-10 text-xl font-bold text-slate-900 tabular-nums focus:border-[#0066FF]"
                    required
                  />
                </div>
              </div>

              {/* Quick Presets */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Quick Select
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[10000, 20000, 50000, 100000, 200000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handlePreset(amt)}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                        numericNewLimit === amt
                          ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      ₦{amt.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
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
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: CONFIRMATION MODAL */}
        {step === 'confirm' && (
          <div className="text-center py-2">
            <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-600">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Are you sure you want to change this user's available loan amount?
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              This action will take effect immediately in the database and the user's dashboard will update to show the new available amount.
            </p>

            <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-200">
              <p className="text-xs uppercase font-semibold text-slate-400 mb-2">
                User: {user.name} ({user.email})
              </p>
              <div className="flex items-center justify-center gap-4 text-slate-900">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Previous Amount</span>
                  <span className="font-bold text-lg text-slate-600 tabular-nums">
                    ₦{currentLimit.toLocaleString()}
                  </span>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-500" />
                <div className="text-left">
                  <span className="text-xs text-blue-500 font-semibold block">New Amount</span>
                  <span className="font-extrabold text-2xl text-[#0066FF] tabular-nums">
                    ₦{numericNewLimit.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('input')}
                disabled={loading}
                className="flex-1 fintech-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={loading}
                className="flex-1 fintech-btn-primary"
              >
                {loading ? 'Updating...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {step === 'success' && (
          <div className="text-center py-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-green-50 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              Loan limit updated successfully.
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {user.name}'s new available loan limit is now{' '}
              <strong className="text-slate-900 tabular-nums">
                ₦{numericNewLimit.toLocaleString()}
              </strong>.
            </p>
            <div className="text-xs text-slate-400">
              Audit log recorded with administrator ID and timestamp.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
