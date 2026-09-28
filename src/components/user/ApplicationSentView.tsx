import React from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { LoanApplication } from '../../types';
import { FileCheck2, Clock, ArrowRight, Home } from 'lucide-react';

interface ApplicationSentViewProps {
  application: LoanApplication;
  onProceedToApplicationId: () => void;
  onBackToDashboard: () => void;
}

export const ApplicationSentView: React.FC<ApplicationSentViewProps> = ({
  application,
  onProceedToApplicationId,
  onBackToDashboard,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex justify-center pt-2">
        <MoniepointLogo size="md" />
      </div>

      {/* Main Content matching Screen 11 */}
      <div className="flex flex-col items-center text-center my-auto py-8">
        <div className="w-28 h-28 rounded-3xl bg-blue-50 border-2 border-blue-200 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/10 relative">
          <FileCheck2 className="w-14 h-14 text-[#0066FF]" />
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-xs shadow-md">
            ✓
          </div>
        </div>

        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Application Submitted
        </h2>
        <p className="text-sm text-slate-500 mt-2 max-w-xs leading-relaxed">
          Your application has been sent to our admin for review.
        </p>

        {/* Status card */}
        <div className="mt-6 w-full max-w-xs bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div className="text-left">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block">
              Application Status
            </span>
            <span className="text-sm font-bold text-slate-900">
              Pending Admin Review
            </span>
          </div>
        </div>

        <div className="mt-4 text-xs text-slate-400 font-mono">
          Ref: {application.id} • ₦{application.amount.toLocaleString()}
        </div>
      </div>

      {/* Buttons */}
      <div className="space-y-3 pb-4">
        <button
          onClick={onProceedToApplicationId}
          className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25"
        >
          <span>Continue with Application ID</span>
          <ArrowRight className="w-5 h-5 ml-1" />
        </button>

        <button
          onClick={onBackToDashboard}
          className="w-full fintech-btn-secondary text-sm"
        >
          <Home className="w-4 h-4 mr-1.5" />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};
