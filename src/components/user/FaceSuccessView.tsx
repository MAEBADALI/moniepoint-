import React from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface FaceSuccessViewProps {
  onContinue: () => void;
}

export const FaceSuccessView: React.FC<FaceSuccessViewProps> = ({ onContinue }) => {
  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex justify-center pt-2">
        <MoniepointLogo size="md" />
      </div>

      {/* Main Content matching Screen 5 in reference */}
      <div className="flex flex-col items-center text-center my-auto py-8">
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-full bg-green-500/10 flex items-center justify-center animate-ping absolute inset-0 opacity-40"></div>
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center shadow-xl shadow-green-500/25 relative z-10">
            <CheckCircle2 className="w-16 h-16 text-white" strokeWidth={2.5} />
          </div>
        </div>

        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Face Verified Successfully!
        </h2>
        <p className="text-base text-slate-500 mt-3 max-w-xs">
          Your face has been verified. You can now continue to your dashboard and apply for loans.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 px-3.5 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          KYC Level 2 Completed
        </div>
      </div>

      {/* Bottom Button */}
      <div className="pb-4">
        <button
          onClick={onContinue}
          className="w-full fintech-btn-primary text-base shadow-lg shadow-blue-500/20"
        >
          <span>Continue</span>
          <ArrowRight className="w-5 h-5 ml-1" />
        </button>
      </div>
    </div>
  );
};
