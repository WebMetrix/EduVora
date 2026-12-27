import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  Layers,
  ShieldCheck,
  Wallet,
  Share2,
  History,
  ShoppingCart,
  Copy,
  Check,
  MapPin,
  Landmark,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { fetchUserDetailsReport, clearUserDetailsReport } from '../../redux/slices/reportSlice';
import ModalShell from '../common/ModalShell';

const ACCOUNT_BADGE = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Inactive: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
};

const KYC_BADGE = {
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200/80',
  'Not Submitted': 'bg-slate-100 text-slate-600 border-slate-200/80',
};

const TABS = [
  { id: 'profile', label: 'Profile & Account', Icon: User },
  { id: 'orders', label: 'Package & Orders', Icon: Layers },
  { id: 'kyc', label: 'KYC Details', Icon: ShieldCheck },
  { id: 'wallet', label: 'Wallet & Earnings', Icon: Wallet },
  { id: 'network', label: 'Network & Referrals', Icon: Share2 },
  { id: 'activity', label: 'Activity Log', Icon: History },
];

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function InfoRow({ label, value, copyValue, copiedKey, onCopy }) {
  return (
    <div className="grid grid-cols-[110px_10px_1fr] sm:grid-cols-[128px_12px_1fr] items-start text-[11.5px] sm:text-[12px] leading-snug py-1">
      <span className="font-semibold text-slate-600">{label}</span>
      <span className="font-bold text-slate-400 text-center">:</span>
      <div className="font-semibold text-slate-900 min-w-0 flex items-center gap-1.5 flex-wrap">
        <span className="break-all sm:break-words">{value || '-'}</span>
        {copyValue && (
          <button
            type="button"
            onClick={() => onCopy?.(copyValue, label)}
            className="inline-flex items-center justify-center w-5 h-5 rounded-md text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
            title={`Copy ${label}`}
          >
            {copiedKey === copyValue ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function SectionCard({ icon: Icon, title, children }) {
  return (
    <div className="rounded-2xl bg-white border border-indigo-100/80 shadow-2xs hover:border-indigo-200 transition-colors overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50/55 border-b border-indigo-100/70">
        {Icon && <Icon className="w-4 h-4 text-indigo-600 shrink-0" />}
        <h4 className="text-[13px] font-black text-indigo-950">{title}</h4>
      </div>
      <div className="p-3.5 sm:px-4 sm:py-3">{children}</div>
    </div>
  );
}

export default function UserDetailsReportModal({ isOpen, onClose, user, onToast }) {
  const dispatch = useDispatch();
  const { userDetailsModal: detail, userDetailsLoading: isLoading } = useSelector(
    (state) => state.report
  );
  const [activeTab, setActiveTab] = useState('profile');
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (isOpen && user?.uuid) {
      setActiveTab('profile');
      setCopiedKey(null);
      dispatch(fetchUserDetailsReport(user.uuid));
    } else if (!isOpen) {
      dispatch(clearUserDetailsReport());
    }
  }, [isOpen, user?.uuid, dispatch]);

  if (!user) return null;

  const u = detail && detail.uuid === user.uuid ? detail : user;
  const kycInfo = u.kycDetails || {};
  const orders = u.orders || [];
  const walletTransactions = u.walletTransactions || [];
  const referrals = u.referrals || [];
  const activityLogs = u.activityLogs || [];

  const handleCopy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(text);
      onToast?.('success', `${label} (${text}) copied to clipboard.`);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onToast?.('info', `Copy value: ${text}`);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="User Details"
      subtitle="Complete information and status of the selected user."
      icon={User}
      size="wide"
      zIndexClass="z-[10010]"
      headerExtra={
        <div className="px-3.5 sm:px-5 pt-3 pb-2.5 border-b border-slate-100 bg-white shrink-0 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-white font-black text-[17px] flex items-center justify-center shrink-0 shadow-sm ring-2 ring-indigo-100">
                {getInitials(u.name)}
              </div>

              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[15.5px] sm:text-[16.5px] font-black text-slate-900 truncate">
                    {u.name}
                  </h3>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                      ACCOUNT_BADGE[u.accountStatus] || ACCOUNT_BADGE.Active
                    }`}
                  >
                    {u.accountStatus}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600 flex-wrap">
                  <span>
                    User ID: <strong className="text-slate-900">{u.userId}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(u.userId, 'User ID')}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-md text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                    title="Copy User ID"
                  >
                    {copiedKey === u.userId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-[11px] font-medium text-slate-500">
                  Registered On: {u.registrationDate || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {[
                { label: 'View Network', tab: 'network', Icon: Share2 },
                { label: 'View Orders', tab: 'orders', Icon: ShoppingCart },
                { label: 'View Wallet', tab: 'wallet', Icon: Wallet },
                { label: 'View KYC', tab: 'kyc', Icon: ShieldCheck },
              ].map((btn) => {
                const BtnIcon = btn.Icon;
                const isBtnActive = activeTab === btn.tab;
                return (
                  <button
                    key={btn.tab}
                    type="button"
                    onClick={() => setActiveTab(btn.tab)}
                    className={`h-[32px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-[11.5px] font-bold transition-all cursor-pointer ${
                      isBtnActive
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-2xs'
                        : 'bg-white border-indigo-200/80 text-indigo-900 hover:bg-indigo-50/70 hover:border-indigo-300'
                    }`}
                  >
                    <BtnIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 min-w-max">
              {TABS.map((t) => {
                const TabIcon = t.Icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`h-[34px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border text-[11.5px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : 'bg-white border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    <TabIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-white' : 'text-indigo-600'
                      }`}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-indigo-900 cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-12 text-center text-[13px] font-semibold text-slate-500">
          Loading user details from database...
        </div>
      ) : (
        <>
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              <div className="lg:col-span-8 space-y-3.5">
                <SectionCard icon={User} title="Basic Information">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-0.5">
                    <div>
                      <InfoRow label="Full Name" value={u.name} />
                      <InfoRow label="Email" value={u.email} />
                      <InfoRow label="Mobile" value={u.mobile} />
                      <InfoRow label="Gender" value={u.gender} />
                      <InfoRow label="Date of Birth" value={u.dob} />
                    </div>
                    <div>
                      <InfoRow label="Package" value={u.packageName} />
                      <InfoRow label="Rank" value={u.rank} />
                      <InfoRow
                        label="Referral Code"
                        value={u.referralCode || '-'}
                        copyValue={u.referralCode && u.referralCode !== '-' ? u.referralCode : null}
                        copiedKey={copiedKey}
                        onCopy={handleCopy}
                      />
                      <InfoRow
                        label="Sponsor"
                        value={
                          u.sponsorName && u.sponsorName !== '-'
                            ? `${u.sponsorId} – ${u.sponsorName}`
                            : u.sponsorId || '-'
                        }
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard icon={MapPin} title="Address Information">
                  <InfoRow label="Address" value={u.address || '-'} />
                </SectionCard>

                <SectionCard icon={Landmark} title="Bank Information">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-0.5">
                    <div>
                      <InfoRow label="Account Holder" value={u.accountHolderName || '-'} />
                      <InfoRow label="Account Number" value={u.accountNumber || '-'} />
                    </div>
                    <div>
                      <InfoRow label="Bank Name" value={u.bankName || '-'} />
                      <InfoRow label="IFSC Code" value={u.ifscCode || '-'} />
                    </div>
                  </div>
                </SectionCard>
              </div>

              <div className="lg:col-span-4 space-y-3.5">
                <SectionCard icon={BarChart3} title="Quick Overview">
                  <div className="space-y-0.5">
                    <InfoRow
                      label="Account Status"
                      value={
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            ACCOUNT_BADGE[u.accountStatus] || ACCOUNT_BADGE.Active
                          }`}
                        >
                          {u.accountStatus}
                        </span>
                      }
                    />
                    <InfoRow
                      label="KYC Status"
                      value={
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            KYC_BADGE[u.kycStatus] || KYC_BADGE['Not Submitted']
                          }`}
                        >
                          {u.kycStatus}
                        </span>
                      }
                    />
                    <InfoRow label="Package" value={u.packageName} />
                    <InfoRow label="Rank" value={u.rank} />
                    <InfoRow
                      label="Referrals"
                      value={
                        <span>
                          <strong>{Number(u.level1Count || 0) + Number(u.level2Count || 0)}</strong>{' '}
                          <span className="text-slate-500">
                            (L1: {u.level1Count || 0} | L2: {u.level2Count || 0})
                          </span>
                        </span>
                      }
                    />
                    <InfoRow
                      label="Total Earned"
                      value={<span className="font-bold">{formatCurrency(u.totalEarned)}</span>}
                    />
                    <InfoRow
                      label="Wallet Balance"
                      value={<span className="font-bold">{formatCurrency(u.walletBalance)}</span>}
                    />
                  </div>
                </SectionCard>

                <SectionCard icon={Calendar} title="Key Dates">
                  <div className="space-y-0.5">
                    <InfoRow label="Registered On" value={u.registrationDate || '-'} />
                    <InfoRow label="KYC Submitted" value={kycInfo.submittedOn || '-'} />
                    <InfoRow
                      label="Last Login"
                      value={activityLogs[0]?.loginAt || '-'}
                    />
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <SectionCard icon={Layers} title={`Package & Order History (${orders.length})`}>
              <div className="rounded-xl border border-slate-200/80 overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                      <th className="py-2.5 px-3">Order ID</th>
                      <th className="py-2.5 px-3">Package</th>
                      <th className="py-2.5 px-3">Payment Method</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length > 0 ? (
                      orders.map((o) => (
                        <tr key={o.id} className="border-b border-slate-100 last:border-0">
                          <td className="py-2.5 px-3 font-extrabold text-indigo-700">{o.orderId}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{o.packageName}</td>
                          <td className="py-2.5 px-3 text-slate-600">{o.paymentMethod}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 tabular-nums">
                            {formatCurrency(o.amount)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {o.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{o.date}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-400 font-semibold">
                          No orders found for this user.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}

          {activeTab === 'kyc' && (
            <SectionCard icon={ShieldCheck} title="KYC Verification Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
                <div>
                  <InfoRow
                    label="KYC Status"
                    value={
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                          KYC_BADGE[u.kycStatus] || KYC_BADGE['Not Submitted']
                        }`}
                      >
                        {u.kycStatus}
                      </span>
                    }
                  />
                  <InfoRow label="Application ID" value={kycInfo.applicationId || '-'} />
                  <InfoRow label="Document Type" value={kycInfo.idType || '-'} />
                  <InfoRow label="ID Number" value={kycInfo.idNumber || '-'} />
                  <InfoRow label="PAN Number" value={kycInfo.panNumber || '-'} />
                </div>
                <div>
                  <InfoRow label="Submitted On" value={kycInfo.submittedOn || '-'} />
                  <InfoRow label="Modified On" value={kycInfo.verifiedOn || '-'} />
                  <InfoRow label="Bank Holder" value={u.accountHolderName || '-'} />
                  <InfoRow label="Bank Name" value={u.bankName || '-'} />
                  <InfoRow label="IFSC Code" value={u.ifscCode || '-'} />
                </div>
              </div>
            </SectionCard>
          )}

          {activeTab === 'wallet' && (
            <SectionCard icon={Wallet} title={`Wallet & Earnings (${walletTransactions.length})`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3.5">
                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                  <p className="text-[11px] font-semibold text-slate-500">Available Balance</p>
                  <p className="text-[17px] font-black text-indigo-900 mt-0.5 tabular-nums">
                    {formatCurrency(u.walletBalance)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-500">Total Earned</p>
                  <p className="text-[17px] font-black text-emerald-700 mt-0.5 tabular-nums">
                    {formatCurrency(u.totalEarned)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-violet-50/60 border border-violet-100">
                  <p className="text-[11px] font-semibold text-slate-500">Total Withdrawn</p>
                  <p className="text-[17px] font-black text-violet-700 mt-0.5 tabular-nums">
                    {formatCurrency(u.totalWithdrawn)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3">Amount</th>
                      <th className="py-2 px-3">Closing Bal.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {walletTransactions.length > 0 ? (
                      walletTransactions.map((tx) => (
                        <tr key={tx.id} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{tx.date}</td>
                          <td className="py-2 px-3 font-bold text-slate-800">{tx.type}</td>
                          <td className="py-2 px-3 text-slate-600 max-w-[220px] truncate">{tx.description}</td>
                          <td
                            className={`py-2 px-3 font-bold tabular-nums ${
                              tx.isCredit ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {tx.isCredit ? '+' : '-'}
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-800 tabular-nums">
                            {formatCurrency(tx.closingBalance)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400 font-semibold">
                          No wallet transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}

          {activeTab === 'network' && (
            <SectionCard icon={Share2} title={`Network & Referrals (${referrals.length})`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                  <p className="text-[11px] font-semibold text-slate-500">Total Network Team</p>
                  <p className="text-[18px] font-black text-indigo-950 mt-0.5">
                    {Number(u.level1Count || 0) + Number(u.level2Count || 0)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <p className="text-[11px] font-semibold text-slate-500">Level 1 Referrals</p>
                  <p className="text-[18px] font-black text-emerald-700 mt-0.5">
                    {u.level1Count || 0}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                  <p className="text-[11px] font-semibold text-slate-500">Level 2 Referrals</p>
                  <p className="text-[18px] font-black text-amber-700 mt-0.5">
                    {u.level2Count || 0}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                      <th className="py-2 px-3">Member ID</th>
                      <th className="py-2 px-3">Name</th>
                      <th className="py-2 px-3">Level</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Registered On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.length > 0 ? (
                      referrals.map((r) => (
                        <tr key={r.id} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 px-3 font-bold text-indigo-700">{r.userId}</td>
                          <td className="py-2 px-3 font-semibold text-slate-900">{r.name}</td>
                          <td className="py-2 px-3 text-slate-700">{r.level}</td>
                          <td className="py-2 px-3 text-slate-700">{r.status}</td>
                          <td className="py-2 px-3 text-slate-500">{r.date}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400 font-semibold">
                          No referrals recorded for this user.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}

          {activeTab === 'activity' && (
            <SectionCard icon={History} title={`Recent Login Activity (${activityLogs.length})`}>
              <div className="space-y-2.5 text-[12px]">
                {activityLogs.length > 0 ? (
                  activityLogs.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100"
                    >
                      <div>
                        <p className="font-bold text-slate-900">Session {item.sessionId}</p>
                        <p className="text-[11px] text-slate-500">MAC: {item.macId}</p>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                        In: {item.loginAt} {item.logoutAt !== '-' ? `• Out: ${item.logoutAt}` : ''}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-slate-400 font-semibold">
                    No activity logs recorded for this user.
                  </p>
                )}
              </div>
            </SectionCard>
          )}
        </>
      )}
    </ModalShell>
  );
}
