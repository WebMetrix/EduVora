import React, { useState, useMemo } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Hourglass,
  Ban,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  FileSpreadsheet,
  FileType2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import ExcelJS from 'exceljs';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import UserDetailsReportModal from './UserDetailsReportModal';

const DATE_RANGE_OPTIONS = [
  { label: 'Last 30 Days (13 Nov – 12 Dec 2026)', value: 'last_30_days' },
  { label: 'Last 7 Days (06 Dec – 12 Dec 2026)', value: 'last_7_days' },
  { label: 'Last 90 Days (14 Sep – 12 Dec 2026)', value: 'last_90_days' },
];

const PACKAGE_OPTIONS = [
  { label: 'All Packages', value: 'all' },
  { label: 'Basic', value: 'Basic' },
  { label: 'Pro', value: 'Pro' },
  { label: 'Premium', value: 'Premium' },
  { label: 'Diamond', value: 'Diamond' },
];

const RANK_OPTIONS = [
  { label: 'All Ranks', value: 'all' },
  { label: 'Member', value: 'Member' },
  { label: 'Bronze', value: 'Bronze' },
  { label: 'Silver', value: 'Silver' },
  { label: 'Gold', value: 'Gold' },
  { label: 'Platinum', value: 'Platinum' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Blocked', value: 'Blocked' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 per page', value: 10 },
  { label: '25 per page', value: 25 },
  { label: '50 per page', value: 50 },
];

const KYC_BADGE = {
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200/80',
  'Not Submitted': 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const ACCOUNT_BADGE = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200/80',
  Inactive: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  Blocked: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return {
      date: parts[0].trim(),
      time: parts.slice(1).join(',').trim(),
    };
  }
  return { date: String(value), time: '' };
};

const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <p className="font-black mt-0.5 tabular-nums">
        {Number(item.count || 0).toLocaleString('en-IN')} ({Number(item.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-1">
      <p className="text-[10.5px] font-semibold text-slate-300">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-3.5 text-[11px]">
          <span className="flex items-center gap-1.5 text-slate-200">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-black text-white tabular-nums">
            {Number(entry.value || 0).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function UserDistributionReportModal({
  isOpen,
  onClose,
  distribution = {},
  onToast,
}) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    rank: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    rank: 'all',
    status: 'all',
  });
  const [statusTab, setStatusTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [inspectedUser, setInspectedUser] = useState(null);

  const [visibleTrend, setVisibleTrend] = useState({
    active: true,
    inactive: true,
    pending: true,
    blocked: true,
  });

  const items = distribution.items || [];
  const totalUsers = Number(distribution.totalUsers ?? 12846);
  const statusTrend = distribution.statusTrend || [];
  const allUsers = distribution.usersList || [];

  const activeItem = items.find((i) => i.name.startsWith('Active')) || { count: 8642, pct: 67.3 };
  const inactiveItem = items.find((i) => i.name.startsWith('Inactive')) || { count: 2154, pct: 16.8 };
  const pendingItem = items.find((i) => i.name.startsWith('Pending')) || { count: 1206, pct: 9.4 };
  const blockedItem = items.find((i) => i.name.startsWith('Blocked')) || { count: 844, pct: 6.6 };

  const kpiCards = [
    {
      id: 'total',
      label: 'Total Users',
      value: totalUsers.toLocaleString('en-IN'),
      pct: null,
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active',
      label: 'Active Users',
      value: Number(activeItem.count).toLocaleString('en-IN'),
      pct: `${Number(activeItem.pct).toFixed(1)}%`,
      Icon: UserCheck,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'inactive',
      label: 'Inactive Users',
      value: Number(inactiveItem.count).toLocaleString('en-IN'),
      pct: `${Number(inactiveItem.pct).toFixed(1)}%`,
      Icon: UserX,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'pending',
      label: 'Pending (KYC)',
      value: Number(pendingItem.count).toLocaleString('en-IN'),
      pct: `${Number(pendingItem.pct).toFixed(1)}%`,
      Icon: Hourglass,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'blocked',
      label: 'Blocked Users',
      value: Number(blockedItem.count).toLocaleString('en-IN'),
      pct: `${Number(blockedItem.pct).toFixed(1)}%`,
      Icon: Ban,
      iconCls: 'bg-slate-100 text-slate-500',
      flareColor: 'bg-slate-400/15',
    },
  ];

  const statusTabs = [
    { id: 'all', label: `User Details (${totalUsers.toLocaleString('en-IN')})` },
    { id: 'Active', label: `Active (${Number(activeItem.count).toLocaleString('en-IN')})` },
    { id: 'Inactive', label: `Inactive (${Number(inactiveItem.count).toLocaleString('en-IN')})` },
    { id: 'Pending', label: `Pending (${Number(pendingItem.count).toLocaleString('en-IN')})` },
    { id: 'Blocked', label: `Blocked (${Number(blockedItem.count).toLocaleString('en-IN')})` },
  ];

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (appliedFilters.packageName !== 'all' && u.packageName !== appliedFilters.packageName) {
        return false;
      }
      if (appliedFilters.rank !== 'all' && u.rank !== appliedFilters.rank) {
        return false;
      }
      const effectiveStatus = statusTab !== 'all' ? statusTab : appliedFilters.status;
      if (effectiveStatus !== 'all' && u.accountStatus !== effectiveStatus) {
        return false;
      }
      if (q) {
        const hit =
          u.userId.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.mobile.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [allUsers, appliedFilters, statusTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    if (draftFilters.status !== 'all') {
      setStatusTab(draftFilters.status);
    }
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      packageName: 'all',
      rank: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setStatusTab('all');
    setSearchQuery('');
    setInspectedUser(null);
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('User Distribution');
        ws.columns = [
          { header: 'User ID', key: 'userId', width: 14 },
          { header: 'Name', key: 'name', width: 20 },
          { header: 'Email', key: 'email', width: 26 },
          { header: 'Mobile', key: 'mobile', width: 18 },
          { header: 'Package', key: 'packageName', width: 12 },
          { header: 'Rank', key: 'rank', width: 12 },
          { header: 'KYC Status', key: 'kycStatus', width: 16 },
          { header: 'Account Status', key: 'accountStatus', width: 15 },
          { header: 'Registered On', key: 'registeredOn', width: 22 },
        ];
        ws.getRow(1).font = { bold: true };
        filteredUsers.forEach((u) => ws.addRow(u));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'User_Distribution_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = [
          'User ID',
          'Name',
          'Email',
          'Mobile',
          'Package',
          'Rank',
          'KYC Status',
          'Account Status',
          'Registered On',
        ];
        const csv = [
          headers.join(','),
          ...filteredUsers.map((u) =>
            [
              u.userId,
              u.name,
              u.email,
              u.mobile,
              u.packageName,
              u.rank,
              u.kycStatus,
              u.accountStatus,
              u.registeredOn,
            ]
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'User_Distribution_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${filteredUsers.length} user record(s) as ${format}.`);
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const pieData = items.some((i) => Number(i.count) > 0)
    ? items.filter((i) => Number(i.count) > 0)
    : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }];

  const trendLegend = [
    { key: 'active', label: 'Active', color: '#22C55E' },
    { key: 'inactive', label: 'Inactive', color: '#7C3AED' },
    { key: 'pending', label: 'Pending (KYC)', color: '#FACC15' },
    { key: 'blocked', label: 'Blocked', color: '#94A3B8' },
  ];

  const startRow = filteredUsers.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredUsers.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="User Distribution Report"
      subtitle="Detailed breakdown of users by account status with insights and trends."
      icon={Users}
      size="wide"
      headerExtra={
        <div className="relative z-20 px-3.5 sm:px-5 py-2.5 border-b border-slate-100 bg-white/95 shrink-0">
          <div className="grid grid-cols-2 lg:flex lg:items-end gap-2">
            <div className="col-span-2 lg:flex-1 lg:min-w-[235px]">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Date Range
              </label>
              <CustomSelect
                options={DATE_RANGE_OPTIONS}
                value={draftFilters.dateRange}
                onChange={(val) => setDraftFilters((p) => ({ ...p, dateRange: val }))}
                leftIcon={<Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="lg:w-[132px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Package
              </label>
              <CustomSelect
                options={PACKAGE_OPTIONS}
                value={draftFilters.packageName}
                onChange={(val) => setDraftFilters((p) => ({ ...p, packageName: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="lg:w-[116px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Rank
              </label>
              <CustomSelect
                options={RANK_OPTIONS}
                value={draftFilters.rank}
                onChange={(val) => setDraftFilters((p) => ({ ...p, rank: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="col-span-2 lg:w-[118px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                User Status
              </label>
              <CustomSelect
                options={STATUS_OPTIONS}
                value={draftFilters.status}
                onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="col-span-2 lg:shrink-0 grid grid-cols-3 sm:flex sm:items-center sm:justify-end gap-1.5">
              <button
                type="button"
                onClick={handleApply}
                className="h-[34px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Apply</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="h-[34px] inline-flex items-center justify-center gap-1 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11.5px] font-bold cursor-pointer transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              {/* Export Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExportMenuOpen((p) => !p)}
                  className="w-full sm:w-auto h-[34px] inline-flex items-center justify-center gap-1 px-2.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {exportMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[10045]"
                      onClick={() => setExportMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-[10050]">
                      <button
                        type="button"
                        onClick={() => handleExport('Excel')}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Export Excel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExport('CSV')}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
                      >
                        <FileType2 className="w-3.5 h-3.5 text-violet-600" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* 5 Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {kpiCards.map((c) => {
            const Icon = c.Icon;
            return (
              <div
                key={c.id}
                className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5"
              >
                {/* Decorative hover gradient flare */}
                <div
                  className={`absolute top-0 right-0 w-36 h-36 ${c.flareColor} rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
                />

                <div
                  className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${c.iconCls}`}
                >
                  <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:rotate-3" />
                </div>

                <div className="relative z-10 min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                    {c.label}
                  </p>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-[16px] font-black text-slate-900 group-hover:text-indigo-950 transition-colors tabular-nums">
                      {c.value}
                    </span>
                    {c.pct && (
                      <span className="text-[10.5px] font-bold text-slate-500 tabular-nums">
                        ({c.pct})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Row: User Distribution Donut + User Status Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* Left Donut */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
            <h4 className="relative z-10 text-[13.5px] font-black text-indigo-950 mb-2">User Distribution</h4>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
              <div className="relative w-[138px] h-[138px] shrink-0 flex items-center justify-center">
                <PieChart width={138} height={138}>
                  <Pie
                    data={pieData}
                    cx={69}
                    cy={69}
                    innerRadius={43}
                    outerRadius={63}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="count"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomDonutTooltip />} />
                </PieChart>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[17px] font-black text-slate-900 leading-tight tabular-nums">
                    {totalUsers.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">Total Users</span>
                </div>
              </div>

              <div className="flex-1 min-w-0 w-full space-y-1">
                {items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-[11.5px] px-1.5 py-1 rounded-lg hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold text-slate-700 truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <span className="font-black text-slate-900">
                        {Number(item.count).toLocaleString('en-IN')}
                      </span>
                      <span className="text-slate-500 font-semibold text-[10.5px]">
                        {Number(item.pct).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Status Trend */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <h4 className="text-[13.5px] font-black text-indigo-950">User Status Trend</h4>

              <div className="flex flex-wrap items-center gap-2">
                {trendLegend.map((item) => {
                  const active = visibleTrend[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setVisibleTrend((p) => {
                          const next = { ...p, [item.key]: !p[item.key] };
                          if (!next.active && !next.inactive && !next.pending && !next.blocked) {
                            return p;
                          }
                          return next;
                        })
                      }
                      className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full border cursor-pointer transition-all ${
                        active
                          ? 'bg-slate-50 border-slate-200 text-slate-700'
                          : 'bg-white border-slate-100 text-slate-400 opacity-60'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-[165px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={statusTrend} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="modalActiveGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    tickFormatter={(v) => (v === 0 ? '0' : `${Math.round(v / 1000)}K`)}
                    tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTrendTooltip />} />
                  {visibleTrend.active && (
                    <Area
                      type="monotone"
                      dataKey="active"
                      name="Active"
                      stroke="#22C55E"
                      strokeWidth={2}
                      fill="url(#modalActiveGrad)"
                      dot={{ r: 2, fill: '#FFFFFF', stroke: '#22C55E', strokeWidth: 1.5 }}
                    />
                  )}
                  {visibleTrend.inactive && (
                    <Area
                      type="monotone"
                      dataKey="inactive"
                      name="Inactive"
                      stroke="#7C3AED"
                      strokeWidth={1.8}
                      fill="none"
                      dot={{ r: 2, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.5 }}
                    />
                  )}
                  {visibleTrend.pending && (
                    <Area
                      type="monotone"
                      dataKey="pending"
                      name="Pending (KYC)"
                      stroke="#FACC15"
                      strokeWidth={1.8}
                      fill="none"
                      dot={{ r: 2, fill: '#FFFFFF', stroke: '#FACC15', strokeWidth: 1.5 }}
                    />
                  )}
                  {visibleTrend.blocked && (
                    <Area
                      type="monotone"
                      dataKey="blocked"
                      name="Blocked"
                      stroke="#94A3B8"
                      strokeWidth={1.6}
                      fill="none"
                      dot={{ r: 2, fill: '#FFFFFF', stroke: '#94A3B8', strokeWidth: 1.5 }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Status Tab Pills */}
        <div className="overflow-x-auto no-scrollbar pb-0.5">
          <div className="flex items-center gap-2 min-w-max">
            {statusTabs.map((tab) => {
              const active = statusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setStatusTab(tab.id);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table Container */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 overflow-hidden">
          {/* Search & Page Size */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 border-b border-slate-100 bg-slate-50/40">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by User ID, Name, Email or Mobile..."
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-600">
              <span>Show</span>
              <CustomSelect
                options={PAGE_SIZE_OPTIONS}
                value={pageSize}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setPage(1);
                }}
                buttonClassName="h-[34px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200 bg-white text-[11.5px] font-bold text-slate-800 cursor-pointer min-w-[115px]"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto lg:overflow-x-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-[10px] font-bold text-slate-600 uppercase tracking-tight">
                  <th className="py-2.5 pl-3 pr-1.5 whitespace-nowrap">#</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">User ID</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Name</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Email</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Mobile</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Package</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Rank</th>
                  <th className="py-2.5 px-1.5 text-center whitespace-nowrap">KYC Status</th>
                  <th className="py-2.5 px-1.5 text-center whitespace-nowrap">Account Status</th>
                  <th className="py-2.5 px-1.5 whitespace-nowrap">Registered On</th>
                  <th className="py-2.5 pl-1.5 pr-3 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/30 text-[11px]">
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((row, idx) => {
                    const regDateTime = splitDateTime(row.registeredOn);
                    return (
                      <tr
                        key={row.userId}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-2 pl-3 pr-1.5 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-2 px-1.5 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                          {row.userId}
                        </td>
                        <td className="py-2 px-1.5 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                          {row.name}
                        </td>
                        <td
                          className="py-2 px-1.5 font-medium text-slate-600 max-w-[165px] truncate"
                          title={row.email}
                        >
                          {row.email}
                        </td>
                        <td className="py-2 px-1.5 font-medium text-slate-700 whitespace-nowrap tabular-nums">
                          {row.mobile}
                        </td>
                        <td className="py-2 px-1.5 font-semibold text-slate-700 whitespace-nowrap">
                          {row.packageName}
                        </td>
                        <td className="py-2 px-1.5 font-semibold text-slate-700 whitespace-nowrap">
                          {row.rank}
                        </td>
                        <td className="py-2 px-1.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                              KYC_BADGE[row.kycStatus] || KYC_BADGE.Verified
                            }`}
                          >
                            {row.kycStatus}
                          </span>
                        </td>
                        <td className="py-2 px-1.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                              ACCOUNT_BADGE[row.accountStatus] || ACCOUNT_BADGE.Active
                            }`}
                          >
                            {row.accountStatus}
                          </span>
                        </td>
                        <td className="py-2 px-1.5 font-medium text-slate-600 whitespace-nowrap leading-tight">
                          <div className="text-[11px] font-semibold text-slate-700">
                            {regDateTime.date}
                          </div>
                          {regDateTime.time && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {regDateTime.time}
                            </div>
                          )}
                        </td>
                        <td className="py-2 pl-1.5 pr-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setInspectedUser(row)}
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title={`Inspect ${row.name}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-slate-400 font-semibold">
                      No users match your selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden p-3 space-y-2.5">
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((row) => (
                <div
                  key={row.userId}
                  onClick={() => setInspectedUser(row)}
                  className="p-3 rounded-xl border border-slate-200/80 bg-white shadow-2xs space-y-2 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-black text-slate-900 truncate">{row.name}</p>
                      <p className="text-[11px] font-bold text-indigo-600">
                        {row.userId} • {row.packageName} ({row.rank})
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${
                        ACCOUNT_BADGE[row.accountStatus] || ACCOUNT_BADGE.Active
                      }`}
                    >
                      {row.accountStatus}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 truncate">
                    {row.email} • {row.mobile}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[10.5px]">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold border ${
                        KYC_BADGE[row.kycStatus] || KYC_BADGE.Verified
                      }`}
                    >
                      KYC: {row.kycStatus}
                    </span>
                    <span className="text-slate-400 font-medium">{row.registeredOn}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
                No users match your selected filters.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[11.5px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {filteredUsers.length} users
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`w-7 h-7 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center border cursor-pointer ${
                    num === safePage
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <UserDetailsReportModal
        isOpen={Boolean(inspectedUser)}
        onClose={() => setInspectedUser(null)}
        user={inspectedUser}
        onToast={onToast}
      />
    </ModalShell>
  );
}
