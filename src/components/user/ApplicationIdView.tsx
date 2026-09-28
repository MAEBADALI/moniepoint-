import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { LoanApplication } from '../../types';
import { ApiService } from '../../services/api';

interface ApplicationIdViewProps {
  application: LoanApplication;
  onBack: () => void;
  onContinue: (updatedApplication: LoanApplication) => void;
}

export const ApplicationIdView: React.FC<ApplicationIdViewProps> = ({
  application,
  onBack,
  onContinue,
}) => {
  // CRITICAL REQUIREMENT 4 & 8:
  // The Application ID field must be completely EMPTY when first opened!
  // Do NOT pre-fill with 1234, 0001, 583214, or any default value.
  const [appIdCode, setAppIdCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allows user to manually type alphanumeric / numeric Application ID
    const val = e.target.value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16);
    setAppIdCode(val);
    setError(null);
  };

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = appIdCode.trim();
    if (!trimmed) {
      setError('Please enter your Application ID.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Connect Application ID to the SAME Page 4 application
      const res = await ApiService.confirmApplication(application.id, trimmed);

      // Also record Page 5 submission for dedicated Admin Page 5 section
      try {
        await ApiService.addPage5Submission({
          userId: application.user_id,
          applicationIdRef: application.id,
          applicationIdCode: trimmed,
          userName: application.userName,
          userEmail: application.userEmail,
          userPhone: application.userPhone,
          accountNumber: application.account_number,
          numberCode: application.number_code,
          houseNumber: application.house_number,
          dateMmYy: application.date_mmyy,
          amount: application.amount,
          duration: application.duration,
          status: res.application.status,
        });
      } catch (p5Err) {
        console.warn('Page 5 sync warning:', p5Err);
      }

      onContinue(res.application);
    } catch (err: any) {
      setError(err.message || 'Failed to save Application ID. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

        {/* Existing Visual Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0066FF] to-[#102A72] text-white p-5 shadow-lg mb-6 relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block">
              Step 5 of 6
            </span>
            <h2 className="text-2xl font-black tracking-tight mt-0.5">Application ID</h2>
            <p className="text-xs text-blue-100/90 mt-1">
              Loan Request: ₦{application.amount.toLocaleString()} ({application.duration})
            </p>
          </div>
        </div>

        {/* Title */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Application ID
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter your Application ID below to complete your application.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleContinue} className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Application ID
              </label>
              <span className="text-xs text-slate-400 font-mono">
                {appIdCode.length}/16
              </span>
            </div>

            <input
              type="text"
              value={appIdCode}
              onChange={handleInputChange}
              placeholder="Enter Application ID"
              className="w-full text-xl font-extrabold text-[#0066FF] tracking-wider outline-none py-2 placeholder:text-slate-300 placeholder:text-base tabular-nums"
              autoFocus
            />

            <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
              <span>This Application ID will be saved to your Page 4 application.</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !appIdCode.trim()}
            className={`w-full text-base py-4 font-extrabold uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 ${
              loading || !appIdCode.trim()
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                : 'fintech-btn-primary shadow-xl shadow-blue-500/25'
            }`}
          >
            <span>{loading ? 'Submitting...' : 'ENTER'}</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
};
