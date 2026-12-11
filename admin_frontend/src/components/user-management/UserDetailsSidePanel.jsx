import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, User, Shield, Package, Users, Copy, Check, Edit3 } from 'lucide-react';

export default function UserDetailsSidePanel({
  user,
  loading = false,
  onClose,
  isDrawer = false,
}) {
  const [activeTab, setActiveTab] = useState('Overview');
  const [copied, setCopied] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.uuid, user?.avatar]);

  if (!user) return null;

  const isActive = user.status === 'Active';

  const handleCopy = () => {
    if (user.referralLink) {
      navigator.clipboard.writeText(user.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const tabs = ['Overview', 'Account', 'Package', 'Referrals'];

  const renderSection = (sectionKey) => activeTab === 'Overview' || activeTab === sectionKey;

  return (
    <div
      className={`relative bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl transition-all duration-300 flex flex-col ${
        isDrawer
          ? 'w-full h-full overflow-hidden'
          : 'rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 overflow-hidden'
      }`}
    >
      {/* Compact Header */}
      <div className="relative z-10 px-3.5 sm:px-5 py-2.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white/90 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
            <User className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <h2 className="text-[14px] sm:text-[15px] font-bold text-slate-900 truncate">
            User Details
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            to={`/users/edit/${encodeURIComponent(user.uuid)}`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] transition-colors"
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit</span>
          </Link>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer shrink-0"
              title="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content Container */}
      <div
        className={`relative z-10 p-4 sm:p-5 space-y-4 ${
          isDrawer ? 'flex-1 min-h-0 overflow-y-auto custom-scrollbar overscroll-contain' : ''
        }`}
      >
        {/* User Identity Header */}
        <div className="flex items-start gap-3 sm:gap-3.5">
          {user.avatar && !avatarFailed ? (
            <img
              src={user.avatar}
              alt={user.name}
              onError={() => setAvatarFailed(true)}
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-indigo-100 shadow-sm shrink-0"
            />
          ) : (
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-purple-100 text-purple-700 border border-purple-200 font-extrabold text-base flex items-center justify-center shrink-0">
              {user.initials || user.name?.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight truncate">
                {user.name}
              </h4>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-bold border ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                {user.status}
              </span>
            </div>
            <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-semibold mt-0.5">
              {user.userId}
            </p>
            <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium truncate">
              {user.email}
            </p>
            <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium">
              {user.mobile}
            </p>

            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10.5px] sm:text-[11px] font-bold bg-purple-100/80 text-purple-700">
                {user.role}
              </span>
              {user.package && user.package !== '-' && (
                <span className="px-2.5 py-0.5 rounded-md text-[10.5px] sm:text-[11px] font-bold bg-indigo-100/80 text-indigo-700">
                  {user.package}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200/80 flex items-center gap-4 sm:gap-5 pt-1 overflow-x-auto custom-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-2 text-[12px] sm:text-[12.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 relative ${
                activeTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
            Loading user details...
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            {/* 1. Personal Information */}
            {renderSection('Overview') && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-indigo-600">
                  <User className="w-4 h-4 stroke-[2.2]" />
                  <h5 className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 tracking-tight">
                    Personal Information
                  </h5>
                </div>
                <div className="space-y-1.5 text-[11px] sm:text-[11.5px]">
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Full Name</span>
                    <span className="col-span-2 font-bold text-slate-900">{user.name}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Email</span>
                    <span className="col-span-2 font-semibold text-slate-800 truncate">{user.email}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Mobile</span>
                    <span className="col-span-2 font-semibold text-slate-800">{user.mobile}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Date of Birth</span>
                    <span className="col-span-2 font-semibold text-slate-800">{user.dob || '-'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Gender</span>
                    <span className="col-span-2 font-semibold text-slate-800">{user.gender || '-'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Address</span>
                    <span className="col-span-2 font-semibold text-slate-800 leading-snug">
                      {user.address || '-'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Account Information */}
            {renderSection('Account') && (
              <div className={`space-y-2 ${activeTab === 'Overview' ? 'pt-3 border-t border-slate-100' : ''}`}>
                <div className="flex items-center gap-2 text-indigo-600">
                  <Shield className="w-4 h-4 stroke-[2.2]" />
                  <h5 className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 tracking-tight">
                    Account Information
                  </h5>
                </div>
                <div className="space-y-1.5 text-[11px] sm:text-[11.5px]">
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <span className="text-slate-500 font-medium">User Role</span>
                    <span className="col-span-2 font-bold text-purple-700">{user.role}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">User ID</span>
                    <span className="col-span-2 font-bold text-slate-900">{user.userId}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Username</span>
                    <span className="col-span-2 font-semibold text-slate-800">{user.username || '-'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Joined Date</span>
                    <span className="col-span-2 font-semibold text-slate-800">{user.joinedDate}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Email Verified</span>
                    <span className={`col-span-2 font-bold ${user.emailVerified ? 'text-emerald-700' : 'text-amber-600'}`}>
                      {user.emailVerified ? 'Yes' : 'Pending'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">KYC Status</span>
                    <span className="col-span-2 font-semibold text-slate-800">
                      {user.kycStatusCode === 2
                        ? 'Verified'
                        : user.kycStatusCode === 1
                        ? 'Pending'
                        : user.kycStatusCode === 3
                        ? 'Rejected'
                        : 'Not Submitted'}
                    </span>
                  </div>
                  {user.walletNumber && (
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-slate-500 font-medium">Wallet</span>
                      <span className="col-span-2 font-semibold text-slate-800">
                        {user.walletNumber} (₹{Number(user.walletBalance || 0).toLocaleString('en-IN')})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. Package Information */}
            {renderSection('Package') && (
              <div className={`space-y-2 ${activeTab === 'Overview' ? 'pt-3 border-t border-slate-100' : ''}`}>
                <div className="flex items-center gap-2 text-indigo-600">
                  <Package className="w-4 h-4 stroke-[2.2]" />
                  <h5 className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 tracking-tight">
                    Package Information
                  </h5>
                </div>
                <div className="space-y-1.5 text-[11px] sm:text-[11.5px]">
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <span className="text-slate-500 font-medium">Package</span>
                    <span className="col-span-2 font-bold text-indigo-700">
                      {user.package && user.package !== '-' ? user.package : 'No Package Assigned'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Purchase Date</span>
                    <span className="col-span-2 font-semibold text-slate-800">
                      {user.packagePurchaseDate || '-'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <span className="text-slate-500 font-medium">Package Status</span>
                    <span className="col-span-2 font-bold text-slate-800">
                      {user.packageStatus || '-'}
                    </span>
                  </div>
                  {user.packagePrice > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-slate-500 font-medium">Package Value</span>
                      <span className="col-span-2 font-bold text-slate-900">
                        ₹{Number(user.packagePrice).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. Referral Information */}
            {renderSection('Referrals') && (
              <div className={`space-y-2 ${activeTab === 'Overview' ? 'pt-3 border-t border-slate-100' : ''}`}>
                <div className="flex items-center gap-2 text-indigo-600">
                  <Users className="w-4 h-4 stroke-[2.2]" />
                  <h5 className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 tracking-tight">
                    Referral Information
                  </h5>
                </div>
                <div className="space-y-1.5 text-[11px] sm:text-[11.5px]">
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Referred By</span>
                    <span className="col-span-2 font-semibold text-slate-800 truncate">
                      {user.referredBy || 'Direct / System'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-slate-500 font-medium">Direct Team</span>
                    <span className="col-span-2 font-bold text-slate-900">
                      {user.referralCount ?? user.directReferrals?.length ?? 0} Members
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <span className="text-slate-500 font-medium">Referral Link</span>
                    <div className="col-span-2 flex items-center justify-between gap-1 bg-slate-100/80 rounded-lg px-2 py-1 font-semibold text-slate-700">
                      <span className="truncate text-[10.5px]">
                        {user.referralLink || '-'}
                      </span>
                      {user.referralLink && (
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="p-1 text-slate-400 hover:text-indigo-600 transition-colors shrink-0 cursor-pointer"
                          title="Copy Link"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {activeTab === 'Referrals' && user.directReferrals?.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                        Direct Referrals
                      </p>
                      {user.directReferrals.slice(0, 5).map((ref) => (
                        <div
                          key={ref.uuid}
                          className="flex items-center justify-between bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate">{ref.name}</p>
                            <p className="text-[10px] text-slate-400">{ref.userId}</p>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {ref.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
