import React, { useState, useMemo } from 'react';
import { UserDetailsBundle } from '../../types';
import {
  User as UserIcon,
  Briefcase,
  Users,
  Search,
  RefreshCw,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Building,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ChevronRight,
  Sparkles,
  DollarSign,
  UserCheck,
} from 'lucide-react';

interface UserDetailsAdminViewProps {
  userDetails: UserDetailsBundle[];
  onRefresh: () => void;
  showToast: (msg: string) => void;
}

export const UserDetailsAdminView: React.FC<UserDetailsAdminViewProps> = ({
  userDetails,
  onRefresh,
  showToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter users based on search
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return userDetails;
    const q = searchQuery.toLowerCase().trim();
    return userDetails.filter((bundle) => {
      const name = (bundle.personal?.fullName || bundle.user?.name || '').toLowerCase();
      const email = (bundle.personal?.email || bundle.user?.email || '').toLowerCase();
      const phone = (bundle.personal?.phone || bundle.user?.phone || '').toLowerCase();
      const state = (bundle.personal?.state || '').toLowerCase();
      return name.includes(q) || email.includes(q) || phone.includes(q) || state.includes(q);
    });
  }, [userDetails, searchQuery]);

  // Active selected user bundle
  const activeBundle = useMemo(() => {
    if (selectedUserId) {
      const found = userDetails.find((b) => b.userId === selectedUserId);
      if (found) return found;
    }
    return filteredUsers.length > 0 ? filteredUsers[0] : userDetails[0] || null;
  }, [userDetails, filteredUsers, selectedUserId]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('User details updated from live database');
    }, 400);
  };

  const isProfileComplete = (b: UserDetailsBundle | null) => {
    if (!b) return false;
    const hasPersonal = Boolean(b.personal?.state && b.personal?.address && b.personal?.gender);
    const hasEmp = Boolean(b.employment?.status && b.employment?.occupation);
    const hasNok = Boolean(b.nextOfKin?.name && b.nextOfKin?.phone);
    return hasPersonal && hasEmp && hasNok;
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-blue-900 via-[#0066FF] to-blue-800 text-white rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-blue-200 bg-white/10 px-3 py-1 rounded-full flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-300" />
              Live User Profiles
            </span>
            <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
              Real-Time Saved Data
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            User Details
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            Complete your information
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/20 text-center">
            <span className="text-[11px] text-blue-200 block">Registered Users</span>
            <span className="text-xl font-black">{userDetails.length}</span>
          </div>
          <button
            onClick={handleRefresh}
            className="p-3 bg-white text-[#0066FF] hover:bg-blue-50 rounded-2xl font-bold text-xs shadow-md flex items-center gap-2 transition-all active:scale-[0.98]"
            title="Refresh User Data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Users Selector & Search (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0066FF]" />
                <span>Select User ({filteredUsers.length})</span>
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, email, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20 focus:border-[#0066FF]"
              />
            </div>

            {/* User List */}
            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {filteredUsers.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No registered users match your search.
                </div>
              ) : (
                filteredUsers.map((b) => {
                  const isSelected = activeBundle?.userId === b.userId;
                  const completed = isProfileComplete(b);
                  const displayName = b.personal?.fullName || b.user?.name || 'Unnamed User';
                  const displayEmail = b.personal?.email || b.user?.email || 'No email';
                  const displayPhone = b.personal?.phone || b.user?.phone || 'No phone';

                  return (
                    <button
                      key={b.userId}
                      onClick={() => setSelectedUserId(b.userId)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-blue-50/80 border-[#0066FF] shadow-xs'
                          : 'bg-white border-slate-200/70 hover:border-blue-200 hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected
                              ? 'bg-[#0066FF] text-white shadow-sm'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {displayName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {displayEmail}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] text-slate-400">
                              {displayPhone}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                        {completed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Complete
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-200">
                            <Clock className="w-3 h-3" /> In Progress
                          </span>
                        )}
                        <ChevronRight
                          className={`w-3.5 h-3.5 ${
                            isSelected ? 'text-[#0066FF]' : 'text-slate-300'
                          }`}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: User Profile Details (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {!activeBundle ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <UserIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">No User Selected</h3>
              <p className="text-xs text-slate-400 mt-1">
                Please select a user from the list on the left to view their profile details.
              </p>
            </div>
          ) : (
            <>
              {/* Selected User Header Banner */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0066FF] to-blue-800 text-white flex items-center justify-center text-xl font-black shadow-md shadow-blue-500/20">
                    {(activeBundle.personal?.fullName || activeBundle.user?.name || 'U')
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-black text-slate-900">
                        {activeBundle.personal?.fullName || activeBundle.user?.name || 'Unnamed User'}
                      </h2>
                      {isProfileComplete(activeBundle) ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Verified Profile
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 border border-amber-300">
                          Partial Profile
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#0066FF]" />
                        {activeBundle.personal?.email || activeBundle.user?.email || 'N/A'}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#0066FF]" />
                        {activeBundle.personal?.phone || activeBundle.user?.phone || 'N/A'}
                      </span>
                      <span>•</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono">
                        ID: {activeBundle.userId}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 1. Personal Information */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 text-[#0066FF]">
                    <UserIcon className="w-4 h-4 text-[#0066FF]" />
                    <span>Personal Information</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Section 1 of 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Full Name
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.fullName || activeBundle.user?.name || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Phone Number */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Phone Number
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 font-mono">
                      {activeBundle.personal?.phone || activeBundle.user?.phone || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Email */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Email
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate block">
                      {activeBundle.personal?.email || activeBundle.user?.email || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Date of Birth */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Date of Birth
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.dob || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Gender */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Gender
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.gender || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* State */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      State
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.state || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Local Government Area (LGA) */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Local Government Area (LGA)
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.lga || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Residential Address */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 sm:col-span-2">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Residential Address
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.personal?.address || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Employment */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 text-[#0066FF]">
                    <Briefcase className="w-4 h-4 text-[#0066FF]" />
                    <span>Employment</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Section 2 of 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Status */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Status
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.employment?.status || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Occupation */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Occupation
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.employment?.occupation || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Employer / Business */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Employer / Business
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.employment?.employer || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Monthly Income (₦) */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Monthly Income (₦)
                    </span>
                    <span className="text-xs sm:text-sm font-black text-emerald-600 font-mono">
                      {activeBundle.employment?.monthly_income ? (
                        `₦${activeBundle.employment.monthly_income.toLocaleString()}`
                      ) : (
                        <span className="text-slate-400 italic font-sans font-normal">
                          Not provided yet
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Next of Kin */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 text-[#0066FF]">
                    <Users className="w-4 h-4 text-[#0066FF]" />
                    <span>Next of Kin</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Section 3 of 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Name */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Name
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.nextOfKin?.name || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Phone Number */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Phone Number
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 font-mono">
                      {activeBundle.nextOfKin?.phone || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>

                  {/* Relationship */}
                  <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Relationship
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {activeBundle.nextOfKin?.relationship || (
                        <span className="text-slate-400 italic">Not provided yet</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
