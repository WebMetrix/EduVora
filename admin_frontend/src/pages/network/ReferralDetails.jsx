import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search, X, Users, GitFork, FileText, Wallet, History, AlertCircle
} from 'lucide-react';
import ReferralMemberOverview from '../../components/network/ReferralMemberOverview';
import ReferralConnectionsTable from '../../components/network/ReferralConnectionsTable';
import ReferralActivityCard from '../../components/network/ReferralActivityCard';
import ReferralBottomTables from '../../components/network/ReferralBottomTables';
import { ReferralDetailsPreviewModal } from '../../components/network/ReferralDetailsPreviewModal';
import CustomSelect from '../../components/common/CustomSelect';
import { fetchMemberReferralDetails } from '../../redux/slices/networkSlice';

export default function ReferralDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { details, loadingDetails, error } = useSelector((state) => state.network);

  const urlParams = new URLSearchParams(location.search);
  const initialMemberId = location.state?.memberId || urlParams.get('memberId') || null;

  const [selectedMemberId, setSelectedMemberId] = useState(initialMemberId);
  const [searchQuery, setSearchQuery] = useState(initialMemberId || '');
  const [searchFeedback, setSearchFeedback] = useState(null);
  const [activeTab, setActiveTab] = useState('direct');
  const [previewModal, setPreviewModal] = useState(null);

  useEffect(() => {
    dispatch(fetchMemberReferralDetails({ memberId: selectedMemberId || undefined }));
  }, [dispatch, selectedMemberId]);

  const activeMember = useMemo(() => {
    const m = details.member;
    if (!m) return null;
    const directCount = Number(m.directCount || 0);
    const indirectCount = Number(m.indirectCount || 0);
    const hasSponsor = Boolean(m.sponsorId && m.sponsorId !== 'No Sponsor');
    const referralBase = import.meta.env.VITE_REFERRAL_URL || 'https://eduvoraqa.eduvora.co.in/register';

    return {
      id: m.id,
      name: m.name,
      email: m.email,
      mobile: m.mobile,
      registrationDate: m.joinDateTime,
      package: m.packageName,
      accountStatus: m.status,
      kycStatus: m.kycStatus,
      referralCode: m.referralCode || m.id,
      referralLink: `${referralBase}?ref=${encodeURIComponent(m.referralCode || m.id)}`,
      avatar: m.avatar,
      sponsorInfo: {
        hasValidSponsor: hasSponsor,
        id: m.sponsorId || 'No Sponsor',
        name: m.sponsorName || 'No Sponsor Linked',
        email: m.sponsorEmail || '-',
        mobile: m.sponsorMobile || '-',
        package: m.sponsorPackageName || 'No Package',
        registrationDate: m.sponsorJoinDate || '-',
        accountStatus: m.sponsorAccountStatus || (hasSponsor ? 'Active' : 'Unlinked'),
        avatar: m.sponsorAvatar || null,
      },
      summary: {
        direct: directCount,
        indirect: indirectCount,
        total: directCount + indirectCount,
        earnings: `₹${m.totalEarned || '0'}`,
      },
      referralStatus: {
        relationship: hasSponsor ? 'Verified Sponsor Link' : 'Root / Unlinked',
        hasSponsor: hasSponsor ? 'Yes' : 'No',
        sponsorActive: hasSponsor ? (m.sponsorAccountStatus === 'Active' ? 'Yes' : m.sponsorAccountStatus) : '-',
        eligible: m.status === 'Active' ? 'Yes' : 'Restricted',
        level: hasSponsor ? 'Level 1 Child' : 'Top Level',
      },
      directReferrals: (details.directReferrals || []).map((d) => ({
        id: d.id,
        name: d.name,
        email: d.email,
        mobile: d.mobile || '-',
        package: d.packageName,
        date: d.joinDate,
        status: d.status,
        kycStatus: d.kycStatus,
        avatar: d.avatar,
      })),
      indirectReferrals: (details.indirectReferrals || []).map((g) => ({
        id: g.id,
        name: g.name,
        email: g.email,
        mobile: g.mobile || '-',
        package: g.packageName,
        date: g.joinDate,
        status: g.status,
        kycStatus: g.kycStatus,
        avatar: g.avatar,
      })),
      activities: details.activities || [],
      commissions: (details.commissions || []).map((c) => ({
        id: c.id,
        date: c.date,
        type: c.type || `Level ${c.level?.replace(/\D+/g, '') || '1'} Commission`,
        fromUser: `${c.fromUserId} (${c.fromUserName})`,
        level: c.level?.replace(/\D+/g, '') || '1',
        amount: `₹${c.amount}`,
        status: c.status,
      })),
      auditLogs: (details.auditLogs || []).map((a) => ({
        id: a.id,
        dateTime: `${a.date}${a.time && a.time !== '-' ? `, ${a.time}` : ''}`,
        action: a.actionType,
        by: a.changedBy,
        details: a.details,
      })),
    };
  }, [details]);

  const handleMemberSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchFeedback(null);
      return;
    }

    const qLower = q.toLowerCase();
    const dirMatch = (details.directory || []).find(
      (d) =>
        d.userId?.toLowerCase() === qLower ||
        d.userId?.toLowerCase().includes(qLower) ||
        d.name?.toLowerCase().includes(qLower) ||
        (d.email || '').toLowerCase().includes(qLower)
    );

    if (dirMatch) {
      setSelectedMemberId(dirMatch.userId);
      setActiveTab('direct');
      setSearchFeedback({ type: 'success', message: `Loaded ${dirMatch.name} (${dirMatch.userId})` });
    } else {
      // Allow server lookup directly as fallback
      setSelectedMemberId(q);
      setActiveTab('direct');
      setSearchFeedback({ type: 'success', message: `Searching for "${q}"...` });
    }
  };

  const handleViewSponsorProfile = (sponsor) => {
    if (sponsor?.id && sponsor.id !== 'No Sponsor') {
      setSelectedMemberId(sponsor.id);
      setSearchQuery(sponsor.id);
      setSearchFeedback({ type: 'success', message: `Viewing Sponsor: ${sponsor.name}` });
    } else {
      navigate('/users/view');
    }
  };

  const directoryOptions = useMemo(
    () =>
      (details.directory || []).map((d) => ({
        value: d.userId,
        label: `${d.name} (${d.userId})`,
      })),
    [details.directory]
  );

  const tabs = [
    {
      id: 'direct',
      label: `Direct Referrals (${activeMember?.directReferrals?.length || 0})`,
      icon: Users,
    },
    {
      id: 'indirect',
      label: `Indirect Referrals (${activeMember?.indirectReferrals?.length || 0})`,
      icon: GitFork,
    },
    {
      id: 'activity',
      label: 'Referral Activity',
      icon: FileText,
    },
    {
      id: 'commission',
      label: 'Commission History',
      icon: Wallet,
    },
    {
      id: 'audit',
      label: 'Audit History',
      icon: History,
    },
  ];

  const isIndirectTab = activeTab === 'indirect';
  const tableRows = isIndirectTab
    ? activeMember?.indirectReferrals || []
    : activeMember?.directReferrals || [];
  const tableTitle = isIndirectTab
    ? 'Indirect Referrals (Level 2)'
    : 'Direct Referrals (Level 1)';
  const tableSubtitle = activeMember
    ? isIndirectTab
      ? `Level 2 members referred through ${activeMember.name}'s direct team.`
      : `Members directly referred by ${activeMember.name}.`
    : '';

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Network &amp; Referrals
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View detailed referral information for any member in the platform.
          </p>
        </div>

        <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/network/referral-overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Network &amp; Referrals
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Referral Details</span>
        </nav>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Row 1: Search Member Card */}
      <form
        onSubmit={handleMemberSearch}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="referral-details-search"
            className="text-[12px] font-bold text-slate-700 tracking-tight"
          >
            Search Member <span className="text-rose-500">*</span>
          </label>
          {searchFeedback && (
            <span
              className={`text-[11px] font-bold ${
                searchFeedback.type === 'error' ? 'text-rose-600' : 'text-indigo-600'
              }`}
            >
              {searchFeedback.message}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="referral-details-search"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim()) setSearchFeedback(null);
              }}
              placeholder="Enter User ID, name or email"
              className="w-full h-10 bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-8 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedMemberId(null);
                  setSearchFeedback(null);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 p-0.5 rounded-full hover:bg-slate-100 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {directoryOptions.length > 0 && (
            <div className="w-full sm:w-64">
              <CustomSelect
                value={activeMember?.id || ''}
                onChange={(val) => {
                  setSelectedMemberId(val);
                  setSearchQuery(val);
                  setSearchFeedback(null);
                }}
                placeholder="Select member..."
                options={directoryOptions}
                buttonClassName="w-full h-10 bg-slate-50/70 hover:bg-white border border-slate-200/90 rounded-xl px-3 text-[12px] font-semibold text-slate-700 shadow-2xs"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loadingDetails}
            className="h-10 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 transition-all cursor-pointer shrink-0 disabled:opacity-60"
          >
            {loadingDetails ? 'Loading...' : 'Search'}
          </button>
        </div>
      </form>

      {activeMember ? (
        <>
          {/* Row 2: 3-Column Overview */}
          <ReferralMemberOverview
            member={activeMember}
            onViewSponsorProfile={handleViewSponsorProfile}
          />

          {/* Row 3: Horizontal Navigation Tabs */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-1.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-x-auto no-scrollbar">
            <div className="grid grid-flow-col auto-cols-max sm:auto-cols-fr gap-1.5 min-w-max sm:min-w-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                        : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Direct/Indirect Referrals Table + Referral Activity */}
          {(activeTab === 'direct' || activeTab === 'indirect') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
              <div className="lg:col-span-8">
                <ReferralConnectionsTable
                  title={tableTitle}
                  subtitle={tableSubtitle}
                  rows={tableRows}
                  onViewMember={(row) => setPreviewModal({ kind: 'member', data: row })}
                />
              </div>

              <div className="lg:col-span-4">
                <ReferralActivityCard
                  memberName={activeMember.name}
                  activities={activeMember.activities}
                />
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="w-full max-w-[540px]">
              <ReferralActivityCard
                memberName={activeMember.name}
                activities={activeMember.activities}
              />
            </div>
          )}

          {/* Row 5: Commission Reference + Audit History */}
          <ReferralBottomTables
            commissions={activeMember.commissions}
            auditLogs={activeMember.auditLogs}
            focusMode={
              activeTab === 'commission'
                ? 'commission'
                : activeTab === 'audit'
                  ? 'audit'
                  : 'both'
            }
            onViewCommission={(row) => setPreviewModal({ kind: 'commission', data: row })}
            onViewAllCommissions={() => setActiveTab('commission')}
          />
        </>
      ) : (
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-10 text-center text-slate-400 font-semibold text-sm">
          {loadingDetails ? 'Loading member referral details...' : 'No member data found.'}
        </div>
      )}

      {/* Quick Preview Modal */}
      <ReferralDetailsPreviewModal
        previewModal={previewModal}
        onClose={() => setPreviewModal(null)}
      />
    </div>
  );
}
