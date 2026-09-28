import React from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowRight, ShieldCheck, Zap, Lock } from 'lucide-react';

interface SplashViewProps {
  currentUser?: { name?: string } | null;
  cardHolderName?: string;
  onGetStarted: () => void;
  onLogin: () => void;
}

export const SplashView: React.FC<SplashViewProps> = ({
  currentUser,
  cardHolderName,
  onGetStarted,
  onLogin,
}) => {
  const displayName = (cardHolderName || currentUser?.name || '').trim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0066FF] via-[#0B5CFF] to-[#102A72] text-white flex flex-col justify-between p-6 max-w-md mx-auto relative overflow-hidden">
      {/* Decorative background glow rings */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-400/20 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-20 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

      {/* Top Brand */}
      <div className="pt-4 z-10">
        <MoniepointLogo variant="white" size="md" customText="Moniepoint Loan" />
      </div>

      {/* Hero Content */}
      <div className="my-auto py-6 z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] mb-3">
          Your Goals <br />
          <span className="text-blue-200">Our Priority</span>
        </h1>
        <p className="text-base text-blue-100/90 leading-relaxed max-w-xs mb-8">
          Get quick and secure loans for a better tomorrow. High limits, zero collateral, instant disbursement.
        </p>

        {/* Visual Card Mockup Graphics (as in reference image 1) */}
        <div className="relative h-48 w-full max-w-[320px] mx-auto mb-4 perspective-1000">
          {/* Card 1 (Back) */}
          <div className="absolute inset-x-4 top-2 h-36 rounded-2xl bg-gradient-to-br from-blue-700/60 to-indigo-900/80 backdrop-blur-md border border-white/10 shadow-lg transform -rotate-6 scale-95 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center text-xs opacity-60">
              <span>Moniepoint Card</span>
              <span>•••• 8821</span>
            </div>
            <div className="font-mono text-sm tracking-wider opacity-80">₦500,000</div>
          </div>

          {/* Card 2 (Front) */}
          <div className="absolute inset-x-0 top-6 h-38 rounded-2xl bg-gradient-to-br from-white/20 via-white/10 to-blue-900/60 backdrop-blur-xl border border-white/30 shadow-2xl p-4 flex flex-col justify-between transform rotate-1">
            <div className="flex justify-between items-center">
              <MoniepointLogo variant="white" size="sm" showText={false} />
              <div className="text-right">
                <span className="text-[10px] text-blue-200 uppercase tracking-wider block">Available Limit</span>
                <span className="text-sm sm:text-base font-bold text-white tabular-nums">Up to ₦10,000,000</span>
              </div>
            </div>

            <div className="flex justify-between items-end pt-4">
              <div>
                <span className="text-[9px] text-blue-200 uppercase block">Card Holder</span>
                {displayName ? (
                  <p className="text-xs font-semibold text-white truncate max-w-[170px] uppercase">
                    {displayName}
                  </p>
                ) : (
                  <div className="h-4" />
                )}
              </div>
              <div className="w-8 h-5 rounded bg-amber-400/80 flex items-center justify-center text-[8px] font-bold text-slate-900">
                CHIP
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-3 z-10 pb-4">
        <button
          onClick={onGetStarted}
          className="w-full h-13 rounded-2xl font-bold text-base bg-white text-[#0066FF] hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/30 flex items-center justify-center gap-2"
        >
          <span>Get Started</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <button
          onClick={onLogin}
          className="w-full h-13 rounded-2xl font-semibold text-base bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center justify-center"
        >
          Login
        </button>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-4 text-[12px] text-blue-200/80 pt-3">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-300" /> Fast
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-green-300" /> Secure
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-blue-300" /> Reliable
          </span>
        </div>
      </div>
    </div>
  );
};
