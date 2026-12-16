import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Wallet,
  Mail,
  Phone,
  Coins,
  Lock,
  Banknote,
  List,
  SlidersHorizontal,
  Download,
  Clock,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Pause,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { formatDisplayDate, isDateWithinRange } from '../../utils/dateFilterUtils';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const MODAL_TABS = [
  { id: 'transactions', label: 'Transaction History', icon: List },
  { id: 'adjustments', label: 'Adjustments', icon: SlidersHorizontal },
  { id: 'payouts', label: 'Payouts', icon: Download },
  { id: 'auditHistory', label: 'Audit History', icon: Clock },
];

const TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Credit', value: 'Credit' },
  { label: 'Debit', value: 'Debit' },
  { label: 'Hold', value: 'Hold' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '20', value: '20' },
];

const WALLET_STATUS_PILLS = {
  Active: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  Restricted: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  Inactive: {
    cls: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
};

const TXN_TYPE_PILLS = {
  Credit: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: ArrowUp,
  },
  Debit: {
    cls: 'bg-rose-50 text-rose-600 border-rose-200/70',
    Icon: ArrowDown,
  },
  Hold: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: Pause,
  },
};

const ROW_STATUS_PILLS = {
  Success: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200/70',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

export default function UserWalletDetailsModal({ wallet, onClose }) {
  const navigate = useNavigate();
  const memberLedgerDefaults = useSelector(
    (state) => state.wallet?.userWallets?.memberLedgerDefaults
  );

  const [activeTab, setActiveTab] = useState('transactions');
  const [draftType, setDraftType] = useState('all');
  const [draftDateRange, setDraftDateRange] = useState(null);
  const [appliedType, setAppliedType] = useState('all');
  const [appliedDateRange, setAppliedDateRange] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: null });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setActiveTab('transactions');
    setDraftType('all');
    setDraftDateRange(null);
    setAppliedType('all');
    setAppliedDateRange(null);
    setSortConfig({ key: null, dir: null });
    setCurrentPage(1);
  }, [wallet?.memberId]);

  const rawRows = useMemo(() => {
    if (!memberLedgerDefaults) return [];
    const list = memberLedgerDefaults[activeTab] || [];
    if (!wallet || wallet.memberId === 'EV10024') return list;

    // Personalize balanceAfter & description proportionally for other members
    const offset = Number(wallet.totalBalance || 15250) - 15250;
    return list.map((row) => ({
      ...row,
      balanceAfter: Math.max(0, Number(row.balanceAfter || 0) + offset),
    }));
  }, [memberLedgerDefaults, activeTab, wallet]);

  const filteredRows = useMemo(() => {
    const filtered = rawRows.filter((row) => {
      if (appliedType !== 'all' && row.type !== appliedType) return false;
      if (appliedDateRange && !isDateWithinRange(row.dateTime, appliedDateRange)) {
        return false;
      }
      return true;
    });

    if (!sortConfig.key || !sortConfig.dir) return filtered;
    const mult = sortConfig.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortConfig.key === 'amount') {
        const av = a.isCredit ? a.amount : -a.amount;
        const bv = b.isCredit ? b.amount : -b.amount;
        return (av - bv) * mult;
      }
      if (sortConfig.key === 'balanceAfter') {
        return (Number(a.balanceAfter) - Number(b.balanceAfter)) * mult;
      }
      return String(a.dateTime).localeCompare(String(b.dateTime)) * mult;
    });
  }, [rawRows, appliedType, appliedDateRange, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  if (!wallet) return null;

  const walletStatusCfg =
    WALLET_STATUS_PILLS[wallet.walletStatus] || WALLET_STATUS_PILLS.Active;
  const joinedFormatted = formatDisplayDate(wallet.joinedDate) || wallet.joinedDate;

  const balanceCards = [
    {
      id: 'earned',
      label: 'Total Earned',
      value: formatINR(wallet.totalEarned),
      icon: Wallet,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'available',
      label: 'Available Balance',
      value: formatINR(wallet.availableBalance),
      icon: Coins,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'onhold',
      label: 'On Hold Balance',
      value: formatINR(wallet.onHoldBalance),
      icon: Lock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'total',
      label: 'Total Balance',
      value: formatINR(wallet.totalBalance),
      icon: Banknote,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: null };
    });
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedType(draftType);
    setAppliedDateRange(draftDateRange);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setDraftType('all');
    setDraftDateRange(null);
    setAppliedType('all');
    setAppliedDateRange(null);
    setCurrentPage(1);
  };

  const handleViewProfile = () => {
    onClose?.();
    navigate('/users/view');
  };

  return (
    <ModalShell
      isOpen={Boolean(wallet)}
      onClose={onClose}
      title={`Wallet Details – ${wallet.name}`}
      subtitle={`Member ID: ${wallet.memberId}  |  Package: ${wallet.packageName}  |  Joined: ${joinedFormatted}`}
      icon={Wallet}
      size="wide"
      zIndexClass="z-[10000]"
    >
      <div className="space-y-3.5 sm:space-y-4">
        {/* Member Profile Card */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/70 p-3.5 sm:p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/10 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border font-extrabold text-[14px] sm:text-[15px] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform ${wallet.avatarBg}`}
              >
                {wallet.initials}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="text-[15px] sm:text-[16.5px] font-black text-slate-900 leading-tight truncate">
                  {wallet.name}
                </h3>
                <p className="text-[11px] font-bold text-slate-500 sm:hidden">
                  {wallet.memberId} • {wallet.packageName} • {joinedFormatted}
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-[11.5px] sm:text-[12px] text-slate-600 font-medium">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{wallet.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{wallet.mobile}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${walletStatusCfg.cls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${walletStatusCfg.dot}`} />
                <span>{wallet.walletStatus}</span>
              </span>

              <button
                type="button"
                onClick={handleViewProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[11.5px] shadow-2xs transition-all cursor-pointer"
              >
                <span>View Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Balance KPI Cards matching admin stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
          {balanceCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.id}
                className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 sm:p-3.5 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group/kpi flex items-center gap-3 h-full"
              >
                <div
                  className={`absolute top-0 right-0 w-36 h-36 ${card.flareColor} rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover/kpi:scale-125 transition-transform duration-700`}
                />
                <div
                  className={`relative z-10 w-10 h-10 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover/kpi:scale-110 group-hover/kpi:shadow-md transition-all duration-300`}
                >
                  <CardIcon className="w-4.5 h-4.5 transition-transform duration-300 group-hover/kpi:rotate-3" />
                </div>
                <div className="relative z-10 min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-slate-500 truncate group-hover/kpi:text-slate-700 transition-colors">
                    {card.label}
                  </p>
                  <p className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover/kpi:text-indigo-950 transition-colors tabular-nums truncate">
                    {card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabbed Activity Card */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-300 transition-all duration-300">
          {/* Sub-Tabs Strip */}
          <div className="overflow-x-auto no-scrollbar border-b border-slate-100 bg-slate-50/50 p-1.5">
            <div className="grid grid-flow-col auto-cols-max sm:grid-flow-row sm:grid-cols-4 gap-1.5 min-w-max sm:min-w-0">
              {MODAL_TABS.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCurrentPage(1);
                    }}
                    className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                        : 'text-slate-600 hover:text-indigo-600 hover:bg-white'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Bar */}
          <form
            onSubmit={handleApplyFilters}
            className="p-3 sm:p-4 border-b border-slate-100 flex flex-col md:flex-row md:flex-wrap lg:flex-nowrap items-stretch md:items-end gap-2.5 sm:gap-3 bg-white"
          >
            <div className="w-full md:w-[175px] shrink-0">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Transaction Type
              </label>
              <CustomSelect
                options={TYPE_OPTIONS}
                value={draftType}
                onChange={setDraftType}
                buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                textClassName="text-[12px] font-bold text-slate-800"
                iconClassName="w-3.5 h-3.5 text-slate-400"
              />
            </div>

            <div className="w-full md:flex-1 md:min-w-[200px]">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Date Range
              </label>
              <DateRangePicker
                variant="modal"
                value={draftDateRange}
                onChange={setDraftDateRange}
                placeholder="From date → To date"
                className="w-full [&>div]:h-9.5"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 shrink-0 w-full md:w-auto">
              <button
                type="submit"
                className="h-9.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all cursor-pointer whitespace-nowrap"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="h-9.5 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-95 text-slate-600 hover:text-indigo-600 font-bold text-[12px] shadow-2xs transition-all cursor-pointer whitespace-nowrap"
              >
                Clear Filters
              </button>
            </div>
          </form>

          {/* Desktop Table View */}
          {paginatedRows.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] font-semibold text-slate-400">
              No records match your selected filters.
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold text-slate-500">
                      <th className="py-2.5 pl-4 pr-2 whitespace-nowrap">Txn ID</th>
                      <th className="py-2.5 px-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSort('dateTime')}
                          className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer font-extrabold"
                        >
                          <span>Date &amp; Time</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-2 whitespace-nowrap">Transaction Type</th>
                      <th className="py-2.5 px-2">Description</th>
                      <th className="py-2.5 px-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSort('amount')}
                          className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer font-extrabold"
                        >
                          <span>Amount</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSort('balanceAfter')}
                          className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer font-extrabold"
                        >
                          <span>Balance After</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 pl-2 pr-4 whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100/30">
                    {paginatedRows.map((row) => {
                      const typeCfg = TXN_TYPE_PILLS[row.type] || TXN_TYPE_PILLS.Credit;
                      const TypeIcon = typeCfg.Icon;
                      const statusCls =
                        ROW_STATUS_PILLS[row.status] || ROW_STATUS_PILLS.Success;

                      return (
                        <tr
                          key={row.id}
                          className="group/row hover:bg-indigo-50/35 hover:shadow-xs relative transition-all duration-200"
                        >
                          <td className="py-2.5 pl-4 pr-2 font-bold text-slate-800 whitespace-nowrap group-hover/row:text-indigo-600 transition-colors">
                            {row.id}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap">
                            {row.dateTime}
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${typeCfg.cls}`}
                            >
                              <TypeIcon className="w-3 h-3" />
                              <span>{row.type}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-700">
                            {row.description}
                          </td>
                          <td
                            className={`py-2.5 px-2 font-bold whitespace-nowrap tabular-nums ${
                              row.isCredit ? 'text-emerald-600' : 'text-rose-500'
                            }`}
                          >
                            {row.isCredit ? '+ ' : '- '}
                            {formatINR(row.amount)}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-800 whitespace-nowrap tabular-nums">
                            {formatINR(row.balanceAfter)}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCls}`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards (< md) */}
              <div className="md:hidden p-3 space-y-2.5">
                {paginatedRows.map((row) => {
                  const typeCfg = TXN_TYPE_PILLS[row.type] || TXN_TYPE_PILLS.Credit;
                  const TypeIcon = typeCfg.Icon;
                  const statusCls =
                    ROW_STATUS_PILLS[row.status] || ROW_STATUS_PILLS.Success;

                  return (
                    <div
                      key={row.id}
                      className="p-3 rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xs space-y-2 hover:border-indigo-300 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-extrabold text-slate-900">
                          {row.id}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${typeCfg.cls}`}
                          >
                            <TypeIcon className="w-2.5 h-2.5" />
                            <span>{row.type}</span>
                          </span>
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusCls}`}
                          >
                            {row.status}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11.5px] font-medium text-slate-700 leading-snug">
                        {row.description}
                      </p>

                      <div className="flex items-center justify-between text-[11.5px] pt-1.5 border-t border-slate-100">
                        <span
                          className={`font-bold tabular-nums ${
                            row.isCredit ? 'text-emerald-600' : 'text-rose-500'
                          }`}
                        >
                          {row.isCredit ? '+ ' : '- '}
                          {formatINR(row.amount)}
                        </span>
                        <span className="font-bold text-slate-700 tabular-nums">
                          Bal: {formatINR(row.balanceAfter)}
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-400 font-medium">{row.dateTime}</p>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Pagination Footer */}
          <div className="px-3.5 sm:px-4 py-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/40">
            <div className="flex items-center gap-2 text-[11.5px] text-slate-500 font-medium">
              <span>Show</span>
              <CustomSelect
                options={PAGE_SIZE_OPTIONS}
                value={String(pageSize)}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setCurrentPage(1);
                }}
                buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
                textClassName="text-[11.5px] font-bold text-slate-700"
                iconClassName="w-3 h-3 text-slate-400"
              />
              <span>entries</span>
            </div>

            <div className="flex items-center gap-1 self-center sm:self-auto">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {(() => {
                const maxButtons = 5;
                let start = Math.max(1, safePage - 2);
                const end = Math.min(totalPages, start + maxButtons - 1);
                start = Math.max(1, end - maxButtons + 1);
                const pages = [];
                for (let i = start; i <= end; i += 1) pages.push(i);
                return pages;
              })().map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                    safePage === pageNum
                      ? 'bg-indigo-600 text-white shadow-2xs font-black'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
