import React, { useState } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import { ArrowLeft, ArrowRight, User as UserIcon, Briefcase, Users, AlertCircle } from 'lucide-react';
import { User } from '../../types';
import { db } from '../../services/database';
import { ApiService } from '../../services/api';
import { NIGERIA_STATES, getLgasForState } from '../../data/nigeriaStatesLga';

interface UserDetailsViewProps {
  user: User;
  onBack: () => void;
  onNext: (details: {
    personal: any;
    employment: any;
    nextOfKin: any;
  }) => void;
}

export const UserDetailsView: React.FC<UserDetailsViewProps> = ({
  user,
  onBack,
  onNext,
}) => {
  // CRITICAL REQUIREMENT — EMPTY VALUES:
  // When this User Details page opens, ALL User Details fields must initially be EMPTY.
  // The only fields that should use information from registration are:
  // - Full Name -> use user's registered name (or empty if not set)
  // - Phone Number -> use user's registered phone (or empty if not set)
  // - Email -> use user's registered email (or empty if not set)
  // All other fields MUST initially be EMPTY.
  const [fullName, setFullName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(user.email || '');

  // Personal Information (initially EMPTY)
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [state, setState] = useState('');
  const [lga, setLga] = useState('');
  const [address, setAddress] = useState('');

  // Employment (initially EMPTY)
  const [empStatus, setEmpStatus] = useState('');
  const [occupation, setOccupation] = useState('');
  const [employer, setEmployer] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');

  // Next of Kin (initially EMPTY)
  const [nokName, setNokName] = useState('');
  const [nokPhone, setNokPhone] = useState('');
  const [nokRelationship, setNokRelationship] = useState('');

  const [validationError, setValidationError] = useState<string | null>(null);

  // When state changes, reset selected LGA
  const handleStateChange = (selectedState: string) => {
    setState(selectedState);
    setLga(''); // Clear/reset previously selected LGA
    setValidationError(null);
  };

  // Get available LGAs for selected state
  const availableLgas = state ? getLgasForState(state) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validation checks
    if (!state) {
      setValidationError('Please select your State.');
      return;
    }
    if (!lga) {
      setValidationError('Please select your Local Government Area (LGA).');
      return;
    }
    if (!gender) {
      setValidationError('Please select your Gender.');
      return;
    }
    if (!empStatus) {
      setValidationError('Please select your Employment Status.');
      return;
    }
    if (!nokRelationship) {
      setValidationError('Please select your relationship with Next of Kin.');
      return;
    }

    const details = {
      personal: { fullName, phone, email, dob, gender, state, lga, address },
      employment: { empStatus, occupation, employer, monthlyIncome },
      nextOfKin: { nokName, nokPhone, nokRelationship },
    };

    // Save to local profile database
    db.updateProfile(
      user.id,
      { dob, gender: gender as any, state, lga, address },
      { status: empStatus, occupation, employer, monthly_income: Number(monthlyIncome) || 0 },
      { name: nokName, phone: nokPhone, relationship: nokRelationship }
    );

    // Also persist to backend API
    ApiService.saveUserDetails({
      userId: user.id,
      personal: { fullName, phone, email, dob, gender, state, lga, address },
      employment: { status: empStatus, occupation, employer, monthly_income: Number(monthlyIncome) || 0 },
      nextOfKin: { name: nokName, phone: nokPhone, relationship: nokRelationship },
    }).catch((err) => console.error('Error saving user details to server:', err));

    onNext(details);
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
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
            User Details
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete your information
          </p>
        </div>

        {validationError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Personal Information */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-[#0066FF] flex items-center gap-1.5">
              <UserIcon className="w-4 h-4" /> Personal Information
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full fintech-input"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full fintech-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full fintech-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full fintech-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full fintech-input bg-white"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Nigeria State and LGA Dropdowns */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full fintech-input bg-white"
                  required
                >
                  <option value="">Select State</option>
                  {NIGERIA_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Local Government Area (LGA)
                </label>
                <select
                  value={lga}
                  onChange={(e) => setLga(e.target.value)}
                  disabled={!state}
                  className={`w-full fintech-input bg-white ${
                    !state ? 'opacity-60 cursor-not-allowed bg-slate-50 text-slate-400' : ''
                  }`}
                  required
                >
                  {!state ? (
                    <option value="">Select State first</option>
                  ) : (
                    <>
                      <option value="">Select LGA</option>
                      {availableLgas.map((lg) => (
                        <option key={lg} value={lg}>
                          {lg}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Residential Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 15 Ahmadu Bello Way"
                className="w-full fintech-input"
                required
              />
            </div>
          </div>

          {/* 2. Employment */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-[#0066FF] flex items-center gap-1.5">
              <Briefcase className="w-4 h-4" /> Employment
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Status
                </label>
                <select
                  value={empStatus}
                  onChange={(e) => setEmpStatus(e.target.value)}
                  className="w-full fintech-input bg-white"
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Employed">Employed</option>
                  <option value="Self-Employed">Self-Employed</option>
                  <option value="Business Owner">Business Owner</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Occupation
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Accountant"
                  className="w-full fintech-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Employer / Business
                </label>
                <input
                  type="text"
                  value={employer}
                  onChange={(e) => setEmployer(e.target.value)}
                  placeholder="e.g. Acme Ltd"
                  className="w-full fintech-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Monthly Income (₦)
                </label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  placeholder="e.g. 150000"
                  className="w-full fintech-input tabular-nums"
                  required
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* 3. Next of Kin */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-[#0066FF] flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Next of Kin
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={nokName}
                  onChange={(e) => setNokName(e.target.value)}
                  placeholder="Full name"
                  className="w-full fintech-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={nokPhone}
                  onChange={(e) => setNokPhone(e.target.value)}
                  placeholder="080..."
                  className="w-full fintech-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Relationship
              </label>
              <select
                value={nokRelationship}
                onChange={(e) => setNokRelationship(e.target.value)}
                className="w-full fintech-input bg-white"
                required
              >
                <option value="">Select Relationship</option>
                <option value="Sister">Sister</option>
                <option value="Brother">Brother</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Spouse">Spouse</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full fintech-btn-primary text-base shadow-xl shadow-blue-500/25 py-4 cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
};
