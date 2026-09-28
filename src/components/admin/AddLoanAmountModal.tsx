import React, { useState, useMemo, useEffect } from 'react';
import { User, UserLoanRecord, LoanDurationOption } from '../../types';
import { ApiService } from '../../services/api';
import { ADMIN_EMAIL } from '../../services/database';
import {
  ALLOWED_LOAN_DURATIONS,
  calculateRepaymentAt,
  formatLoanDateTime,
  formatLoanDate,
  formatLoanTime,
} from '../../utils/loanCalculations';
import {
  X,
  PlusCircle,
  User as UserIcon,
  Clock,
  Calendar,
  DollarSign,
  Calculator,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';

interface AddLoanAmountModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  userLoans: UserLoanRecord[];
  onSuccess: (updatedLoan: UserLoanRecord) => void;
  initialUserId?: string;
  initialSlot?: 1 | 2 | 3;
}

export const AddLoanAmountModal: React.FC<AddLoanAmountModalProps> = ({
  isOpen,
  onClose,
  users,
  userLoans,
  onSuccess,
  initialUserId,
  initialSlot = 1,
}) => {
  // Non-admin users list
  const regularUsers = useMemo(() => users.filter((u) => u.role !== 'admin'), [users]);

  const [selectedUserId, setSelectedUserId] = useState<string>(
    initialUserId || (regularUsers[0]?.id || '')
  );
  const [slotNumber, setSlotNumber] = useState<1 | 2 | 3>((initialSlot as 1 | 2 | 3) || 1);
  const [amountStr, setAmountStr] = useState<string>('50000');
  const [selectedDuration, setSelectedDuration] = useState<LoanDurationOption>('1 Month');
  const [applyToAllUsers, setApplyToAllUsers] = useState<boolean>(true);
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If initialUserId changes or modal opens
  useEffect(() => {
    if (initialUserId) {
      setSelectedUserId(initialUserId);
    } else if (regularUsers.length > 0 && !selectedUserId) {
      setSelectedUserId(regularUsers[0].id);
    }
  }, [initialUserId, regularUsers, isOpen]);

  useEffect(() => {
    if (initialSlot) {
      setSlotNumber(initialSlot);
    }
  }, [initialSlot, isOpen]);

  // Find existing loan record for selected user and slot
  const currentLoanRecord = useMemo(() => {
    return userLoans.find((l) => l.user_id === selectedUserId && l.slot_number === slotNumber);
  }, [userLoans, selectedUserId, slotNumber]);

  // When selected user or slot changes, prefill with current record if available
  useEffect(() => {
    if (currentLoanRecord) {
      setAmountStr(currentLoanRecord.loan_amount.toString());
      setSelectedDuration(currentLoanRecord.loan_duration);
    } else {
      // Default amounts per slot if not found
      if (slotNumber === 1) setAmountStr('50000');
      else if (slotNumber === 2) setAmountStr('100000');
      else setAmountStr('200000');
      setSelectedDuration('1 Month');
    }
  }, [currentLoanRecord, selectedUserId, slotNumber]);

  const numericAmount = parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0;

  // Selected User Object
  const selectedUser = regularUsers.find((u) => u.id === selectedUserId);

  // Calculate live preview repayment date and time
  const previewRepaymentAt = useMemo(() => {
    const appAt = currentLoanRecord?.loan_application_at;
    if (!appAt) return null;
    return calculateRepaymentAt(appAt, selectedDuration);
  }, [currentLoanRecord?.loan_application_at, selectedDuration]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyToAllUsers && !selectedUserId) {
      setError('Please select a target user or choose "Apply to ALL Users".');
      return;
    }
    if (numericAmount <= 0) {
      setError('Please enter a valid loan amount greater than ₦0.');
      return;
    }
    setError(null);
    setStep('confirm');
  };

  const handleConfirmSave = async () => {
    setLoading(true);
    setError(null);

    try {
      if (applyToAllUsers) {
        await ApiService.updateGlobalLoanPackage(
          slotNumber,
          numericAmount,
          selectedDuration,
          ADMIN_EMAIL
        );
        const allLoans = await ApiService.getAllUserLoans();
        const updated = allLoans.find((l) => l.slot_number === slotNumber) || {
          id: `uloan_all_${slotNumber}`,
          user_id: 'all',
          slot_number: slotNumber,
          loan_title: `Loan Amount ${slotNumber}`,
          loan_amount: numericAmount,
          loan_duration: selectedDuration,
          loan_application_at: null,
          repayment_at: null,
          loan_status: 'none',
          updated_at: new Date().toISOString(),
        };
        setStep('success');
        setTimeout(() => {
          onSuccess(updated as any);
          onClose();
          setStep('form');
        }, 1200);
      } else {
        const targetId = selectedUserId || regularUsers[0]?.id;
        const res = await ApiService.updateUserLoan(
          targetId,
          slotNumber,
          numericAmount,
          selectedDuration,
          ADMIN_EMAIL,
          false
        );

        setStep('success');
        setTimeout(() => {
          if (res.loan) {
            onSuccess(res.loan);
          }
          onClose();
          setStep('form');
        }, 1200);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to set loan amount.');
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-blue-100 relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: FORM */}
        {step === 'form' && (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0066FF] border border-blue-100 mb-2">
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Admin Quick Action</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Add / Set Loan Amount
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure loan amount and duration for <strong>any user</strong>.
                Repayment date and time are automatically calculated by the system.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Target Scope Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Scope
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setApplyToAllUsers(true)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      applyToAllUsers
                        ? 'bg-blue-50 border-[#0066FF] ring-2 ring-blue-500/20 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    <span className="block text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${applyToAllUsers ? 'bg-[#0066FF]' : 'bg-slate-300'}`} />
                      ALL Users (Global)
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1 leading-tight">
                      Any user will see this updated loan amount immediately.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setApplyToAllUsers(false)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      !applyToAllUsers
                        ? 'bg-blue-50 border-[#0066FF] ring-2 ring-blue-500/20 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    <span className="block text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${!applyToAllUsers ? 'bg-[#0066FF]' : 'bg-slate-300'}`} />
                      Specific User Only
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1 leading-tight">
                      Customize only for one individual borrower.
                    </span>
                  </button>
                </div>
              </div>

              {/* 1. SELECT ANY USER (Only if Specific User Only is selected) */}
              {!applyToAllUsers ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Select Target User
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-xl border border-slate-200 focus:border-[#0066FF] outline-none"
                      required
                    >
                      {regularUsers.length === 0 ? (
                        <option value="">No registered users found</option>
                      ) : (
                        regularUsers.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} — {u.email} ({u.phone})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  {selectedUser && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      User ID: <span className="font-mono text-slate-600">{selectedUser.id}</span> • Phone: {selectedUser.phone}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-[11px] text-blue-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                  <span>Configuring for <strong>ALL registered and new users</strong>. No need to select individuals.</span>
                </div>
              )}

              {/* 2. SELECT LOAN SLOT (Loan Amount 1, 2, or 3) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Loan Slot (Three Independent Loans)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([1, 2, 3] as (1 | 2 | 3)[]).map((slot) => {
                    const isSelected = slotNumber === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSlotNumber(slot)}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          isSelected
                            ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-md shadow-blue-500/20'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <span className="block text-xs font-black">
                          Loan Amount {slot}
                        </span>
                        <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                          Slot #{slot}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. LOAN AMOUNT */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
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
                    placeholder="Enter amount (e.g. 50000)"
                    min="1000"
                    step="1000"
                    className="w-full fintech-input pl-10 text-lg font-bold text-slate-900 tabular-nums focus:border-[#0066FF]"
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

              {/* 4. LOAN DURATION */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Loan Duration
                </label>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value as LoanDurationOption)}
                  className="w-full h-11 px-3 text-xs sm:text-sm font-semibold text-slate-900 bg-white rounded-xl border border-slate-200 focus:border-[#0066FF] outline-none"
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

              {/* 5. LOAN START & REPAYMENT CALCULATION (SYSTEM AUTOMATED) */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[#0066FF] font-bold text-xs">
                  <Calculator className="w-4 h-4" />
                  <span>AUTOMATIC REPAYMENT CALCULATION</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Repayment date and time are calculated automatically using the formula:{' '}
                  <code className="text-[#0066FF] font-mono font-bold">
                    repayment_at = loan_application_at + selected_duration
                  </code>
                  . Admin cannot manually enter repayment date or time.
                </p>

                <div className="bg-white rounded-xl p-3 border border-blue-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      Original Loan Start:
                    </span>
                    <span className="font-bold text-slate-800">
                      {currentLoanRecord?.loan_application_at
                        ? formatLoanDateTime(currentLoanRecord.loan_application_at)
                        : 'Starts upon User Application'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      Calculated Repayment:
                    </span>
                    <span className="font-black text-[#0066FF]">
                      {previewRepaymentAt
                        ? formatLoanDateTime(previewRepaymentAt)
                        : `Will be application time + ${selectedDuration}`}
                    </span>
                  </div>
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
                      When checked, ANY user will see this updated loan amount for Loan Amount {slotNumber} without you needing to select each user individually.
                    </span>
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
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
                  Review & Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: CONFIRMATION */}
        {step === 'confirm' && (
          <div className="text-center py-2">
            <div className="w-16 h-16 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 text-[#0066FF]">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Confirm Loan Settings
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Review configuration for <strong>{selectedUser?.name}</strong> (Loan Amount {slotNumber}).
            </p>

            <div className="bg-[#F8FAFC] rounded-2xl p-4 border border-slate-200 text-left text-xs space-y-3 mb-6">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Applicant:</span>
                <span className="font-bold text-slate-900">{selectedUser?.name} ({selectedUser?.email})</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Loan Slot:</span>
                <span className="font-bold text-blue-600">Loan Amount {slotNumber}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">New Loan Amount:</span>
                <span className="font-black text-slate-900 text-sm">₦{numericAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Selected Duration:</span>
                <span className="font-bold text-slate-900">{selectedDuration}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Calculated Repayment:</span>
                <span className="font-black text-[#0066FF]">
                  {previewRepaymentAt ? formatLoanDateTime(previewRepaymentAt) : `Calculated upon application`}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('form')}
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
                {loading ? 'Saving...' : 'Confirm & Apply'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS */}
        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-50 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 animate-in zoom-in-75">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">
              Loan Amount Updated!
            </h3>
            <p className="text-xs text-slate-500">
              Loan Amount {slotNumber} for {selectedUser?.name} is now ₦{numericAmount.toLocaleString()} ({selectedDuration}).
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
