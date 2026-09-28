import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Smartphone, UserCheck, Mail, Camera, AlertCircle } from 'lucide-react';
import { User } from '../../types';
import { db } from '../../services/database';

interface KycVerificationViewProps {
  user: User;
  onBack: () => void;
  onNext: () => void;
}

export const KycVerificationView: React.FC<KycVerificationViewProps> = ({
  user,
  onBack,
  onNext,
}) => {
  const existingKyc = db.getState().kyc_verifications.find((k) => k.user_id === user.id);

  // Manual entry only - do not automatically populate or fake verification
  const [nin, setNin] = useState(existingKyc?.nin || '');
  const [bvn, setBvn] = useState(existingKyc?.bvn || '');
  const [error, setError] = useState<string | null>(null);

  const handleNinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 11);
    setNin(val);
    if (error) setError(null);
  };

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 11);
    setBvn(val);
    if (error) setError(null);
  };

  const isFormValid = nin.length === 11 && bvn.length === 11;

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      if (nin.length !== 11) {
        setError('Please enter a valid 11-digit NIN.');
        return;
      }
      if (bvn.length !== 11) {
        setError('Please enter a valid 11-digit BVN.');
        return;
      }
      return;
    }

    // Save with 'pending' status for manual Admin review (not fake verified)
    db.updateKyc(user.id, {
      nin,
      nin_status: existingKyc?.nin === nin && existingKyc?.nin_status ? existingKyc.nin_status : 'pending',
      bvn,
      bvn_status: existingKyc?.bvn === bvn && existingKyc?.bvn_status ? existingKyc.bvn_status : 'pending',
      email_verified: true,
      face_verified: true,
    });

    onNext();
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

        {/* Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            KYC Verification
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manually enter your NIN and BVN for verification
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleProceed} className="space-y-3.5 mb-6">
          {/* 1. NIN Manual Input */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-800 block">NIN Verification</label>
                  <span className="text-[11px] text-slate-400">11-digit National Identity Number</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {nin.length}/11
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 11-digit NIN"
                value={nin}
                onChange={handleNinChange}
                className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 font-semibold text-slate-900 outline-none tabular-nums focus:bg-white focus:border-[#0066FF]"
                required
              />
            </div>

            <div className="flex justify-between items-center mt-2 text-[11px]">
              <span className="text-slate-400">Status:</span>
              {nin.length === 11 ? (
                <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Pending Admin Review
                </span>
              ) : (
                <span className="text-slate-400 font-medium">Required (11 digits)</span>
              )}
            </div>
          </div>

          {/* 2. BVN Manual Input */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-800 block">BVN Verification</label>
                  <span className="text-[11px] text-slate-400">11-digit Bank Verification Number</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {bvn.length}/11
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 11-digit BVN"
                value={bvn}
                onChange={handleBvnChange}
                className="w-full h-11 px-3 bg-slate-50 rounded-xl border border-slate-200 font-semibold text-slate-900 outline-none tabular-nums focus:bg-white focus:border-[#0066FF]"
                required
              />
            </div>

            <div className="flex justify-between items-center mt-2 text-[11px]">
              <span className="text-slate-400">Status:</span>
              {bvn.length === 11 ? (
                <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Pending Admin Review
                </span>
              ) : (
                <span className="text-slate-400 font-medium">Required (11 digits)</span>
              )}
            </div>
          </div>

          {/* 3. Email Verification */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">Email Verification</span>
                <span className="text-xs text-slate-400">{user.email}</span>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Verified
            </span>
          </div>

          {/* 4. Face Verification */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">Face Verification</span>
                <span className="text-xs text-slate-400">Completed via Live Camera</span>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Captured
            </span>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={!isFormValid}
              className={`w-full text-base py-4 rounded-2xl font-bold flex items-center justify-center transition-all ${
                !isFormValid
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                  : 'fintech-btn-primary shadow-xl shadow-blue-500/25'
              }`}
            >
              <span>Next</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </button>
            {!isFormValid && (
              <p className="text-[11px] text-center text-slate-400 mt-2">
                Enter valid 11-digit NIN and BVN to continue
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
