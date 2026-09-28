import React from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { CheckCircle2, Clock, Check, ArrowRight, Home } from 'lucide-react';
import { LoanApplication } from '../../types';

interface SuccessViewProps {
  application: LoanApplication;
  onBackToDashboard: () => void;
}

export const SuccessView: React.FC<SuccessViewProps> = ({
  application,
  onBackToDashboard,
}) => {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBackToDashboard}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-white transition-colors"
          >
            <Home className="w-5 h-5" />
          </button>
          <MoniepointLogo size="sm" />
          <div className="w-7"></div>
        </div>

        {/* Title */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Loan Status
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track your application progress
          </p>
        </div>

        {/* Congratulations Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 text-white p-5 shadow-lg mb-6 text-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <CheckCircle2 className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight uppercase">
            CONGRATULATIONS
          </h2>
          <p className="text-xs text-green-100 mt-1 max-w-xs mx-auto">
            Your loan application has been submitted successfully.
          </p>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm mb-6 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Application ID:</span>
            <span className="font-mono font-bold text-slate-900">
              {application.application_id_code || application.id}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Loan Amount:</span>
            <span className="font-bold text-slate-900 tabular-nums">
              ₦{application.amount.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Status:</span>
            <span className="font-bold text-blue-600">Under Review</span>
          </div>
          <div className="flex justify-between text-xs pt-2 border-t border-slate-100">
            <span className="text-slate-500">Date & Time:</span>
            <span className="font-medium text-slate-700">{formattedDate}</span>
          </div>
        </div>

        {/* Vertical Progress Stepper (Screen 15) */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm mb-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            Application Pipeline
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {/* Step 1: Submitted */}
            <div className="relative">
              <div className="absolute -left-6 top-0 w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center shadow-md shadow-green-500/30">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-900">Submitted</h4>
                <p className="text-[11px] text-slate-400">{formattedDate}</p>
              </div>
            </div>

            {/* Step 2: Under Review */}
            <div className="relative">
              <div className="absolute -left-6 top-0 w-6 h-6 rounded-full bg-[#0066FF] text-white flex items-center justify-center ring-4 ring-blue-100 shadow-md">
                <Clock className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[#0066FF]">Under Review</h4>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] font-bold text-[#0066FF]">
                    In Progress
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Admin assessing documentation</p>
              </div>
            </div>

            {/* Step 3: Approved */}
            <div className="relative">
              <div className="absolute -left-6 top-0 w-6 h-6 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-300">
                <span className="w-2 h-2 rounded-full bg-slate-300" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-semibold text-slate-400">Approved</h4>
                <p className="text-[11px] text-slate-400">Pending</p>
              </div>
            </div>

            {/* Step 4: Disbursed */}
            <div className="relative">
              <div className="absolute -left-6 top-0 w-6 h-6 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-300">
                <span className="w-2 h-2 rounded-full bg-slate-300" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-semibold text-slate-400">Disbursed</h4>
                <p className="text-[11px] text-slate-400">Pending</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pb-4">
        <button
          onClick={onBackToDashboard}
          className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25 py-4"
        >
          <Home className="w-5 h-5 mr-1" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </div>
  );
};
