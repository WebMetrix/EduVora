import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LabelList,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  IdCard,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileType2,
  Calendar,
  Search,
  RotateCcw,
  Users,
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Percent,
  UserCheck,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { fetchKycComplianceReport } from '../../redux/slices/reportSlice';

const DATE_RANGE_OPTIONS = [
  { value: 'all_time', label: 'All Time' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'last_90_days', label: 'Last 90 Days' },
];

const PAGE_SIZE_OPTIONS = [
  { value: 10, label: '10 / page' },
  { value: 25, label: '25 / page' },
  { value: 50, label: '50 / page' },
];

const KYC_BADGE = {
  Verified: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Approved: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Pending: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: Clock,
    cardIconCls: 'bg-amber-50 text-amber-500',
    flareColor: 'bg-amber-400/12',
  },
  Rejected: {
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: XCircle,
    cardIconCls: 'bg-rose-50 text-rose-500',
    flareColor: 'bg-rose-400/12',
  },
};

const COMPLIANCE_BADGE = {
  Compliant: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
  Pending: { cls: 'bg-amber-50 text-amber-700 border-amber-200', Icon: Clock },
  'Action Required': { cls: 'bg-rose-50 text-rose-700 border-rose-200', Icon: XCircle },
  'Non-Compliant': { cls: 'bg-rose-50 text-rose-700 border-rose-200', Icon: XCircle },
};

const formatInt = (n) => Number(n || 0).toLocaleString('en-IN');

const splitDateTime = (dtStr) => {
  if (!dtStr || dtStr === '—' || dtStr === '-') return { date: dtStr || '—', time: '' };
  const idx = dtStr.lastIndexOf(',');
  if (idx === -1) return { date: dtStr, time: '' };
  return {
    date: dtStr.slice(0, idx).trim(),
    time: dtStr.slice(idx + 1).trim(),
  };
};

const getKycStyle = (name = '') => {
  if (KYC_BADGE[name]) return KYC_BADGE[name];
  const lower = String(name).toLowerCase();
  if (lower.includes('verif') || lower.includes('approv')) return KYC_BADGE.Verified;
  if (lower.includes('reject')) return KYC_BADGE.Rejected;
  return KYC_BADGE.Pending;
};

const getComplianceStyle = (name = '') => {
  if (COMPLIANCE_BADGE[name]) return COMPLIANCE_BADGE[name];
  const lower = String(name).toLowerCase();
  if (lower.includes('compliant') && !lower.includes('non')) return COMPLIANCE_BADGE.Compliant;
  if (lower.includes('action') || lower.includes('non') || lower.includes('reject')) {
    return COMPLIANCE_BADGE['Action Required'];
  }
  return COMPLIANCE_BADGE.Pending;
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-indigo-950 mb-0.5">{label}</p>
      <p className="font-bold text-indigo-700 tabular-nums">
        Submissions: {formatInt(payload[0]?.value)}
      </p>
    </div>
  );
};

const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-slate-900">{item?.name}</p>
      <p className="font-semibold text-indigo-700 tabular-nums">
        {formatInt(item?.count)} ({Number(item?.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-slate-900">{label}</p>
      <p className="font-bold text-indigo-700 tabular-nums">
        {formatInt(item?.count)} ({item?.pct || '0.0%'})
      </p>
    </div>
  );
};

export default function KycComplianceReportsView({ onToast }) {
  const dispatch = useDispatch();
  const { kycComplianceReport, kycComplianceLoading, kycComplianceError } = useSelector(
    (state) => state.report
  );

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    kycStatusId: 'all',
    identityTypeId: 'all',
    complianceStatus: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    kycStatusId: 'all',
    identityTypeId: 'all',
    complianceStatus: 'all',
    search: '',
  });

  const [granularity, setGranularity] = useState('monthly');
  const [tableSearch, setTableSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    dispatch(
      fetchKycComplianceReport({
        ...appliedFilters,
        granularity,
      })
    );
  }, [dispatch, appliedFilters, granularity]);

  const kpis = kycComplianceReport?.kpis || {};
  const statusDistribution = kycComplianceReport?.statusDistribution || [];
  const proofTypes = kycComplianceReport?.proofTypes || [];
  const trendSeries = kycComplianceReport?.trendSeries || [];
  const kycDetails = kycComplianceReport?.kycDetails || [];
  const filterOptions = kycComplianceReport?.filterOptions || {};

  const kycStatusOptions = useMemo(
    () => [{ value: 'all', label: 'All Statuses' }, ...(filterOptions.kycStatuses || [])],
    [filterOptions.kycStatuses]
  );
  const proofTypeOptions = useMemo(
    () => [{ value: 'all', label: 'All Proof Types' }, ...(filterOptions.proofTypes || [])],
    [filterOptions.proofTypes]
  );
  const complianceOptions = useMemo(
    () => [{ value: 'all', label: 'All Compliance' }, ...(filterOptions.complianceStatuses || [])],
    [filterOptions.complianceStatuses]
  );

  const filteredRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return kycDetails;
    return kycDetails.filter((r) =>
      [r.applicationId, r.userId, r.userName, r.email, r.proofType, r.kycStatus, r.complianceStatus]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [kycDetails, tableSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied KYC & Compliance report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'all_time',
      kycStatusId: 'all',
      identityTypeId: 'all',
      complianceStatus: 'all',
      search: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setTableSearch('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const rows = filteredRows;
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('KYC Details');
        ws.columns = [
          { header: '#', key: 'rowNo', width: 8 },
          { header: 'Application ID', key: 'applicationId', width: 18 },
          { header: 'User ID', key: 'userId', width: 14 },
          { header: 'User Name', key: 'userName', width: 20 },
          { header: 'Email', key: 'email', width: 24 },
          { header: 'Identity Proof Type', key: 'proofType', width: 18 },
          { header: 'Submission Date', key: 'submissionDate', width: 22 },
          { header: 'Verification Date', key: 'verificationDate', width: 22 },
          { header: 'KYC Status', key: 'kycStatus', width: 14 },
          { header: 'Compliance Status', key: 'complianceStatus', width: 16 },
          { header: 'Rejection Reason', key: 'rejectionReason', width: 24 },
        ];
        ws.getRow(1).font = { bold: true };
        rows.forEach((r, idx) => ws.addRow({ ...r, rowNo: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'KYC_Compliance_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = [
          '#',
          'Application ID',
          'User ID',
          'User Name',
          'Email',
          'Identity Proof Type',
          'Submission Date',
          'Verification Date',
          'KYC Status',
          'Compliance Status',
          'Rejection Reason',
        ];
        const csv = [
          headers.join(','),
          ...rows.map((r, idx) =>
            [
              idx + 1,
              r.applicationId,
              r.userId,
              r.userName,
              r.email,
              r.proofType,
              r.submissionDate,
              r.verificationDate,
              r.kycStatus,
              r.complianceStatus,
              r.rejectionReason,
            ]
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'KYC_Compliance_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${rows.length} KYC record(s) as ${format}.`);
    } catch {
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const primaryCards = useMemo(() => {
    const statusCards = statusDistribution.map((s) => {
      const style = getKycStyle(s.name);
      return {
        id: `kyc-status-${s.statusId || s.name}`,
        label: `KYC ${s.name}`,
        value: formatInt(s.count),
        sub: `(${Number(s.pct || 0).toFixed(1)}%)`,
        subCls: 'text-slate-500',
        Icon: style.Icon,
        iconCls: style.cardIconCls,
        flareColor: style.flareColor,
      };
    });

    return [
      {
        id: 'total-users',
        label: 'Total Users',
        value: formatInt(kpis.totalUsers),
        sub: 'Registered Users',
        subCls: 'text-slate-500',
        Icon: Users,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      {
        id: 'kyc-submitted',
        label: 'KYC Submitted',
        value: formatInt(kpis.kycSubmitted),
        sub: `(${Number(kpis.kycSubmittedPct || 0).toFixed(1)}%)`,
        subCls: 'text-slate-500',
        Icon: FileCheck2,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      ...statusCards,
      {
        id: 'compliance-completed',
        label: 'Compliance Completed',
        value: formatInt(kpis.complianceCompleted),
        sub: `(${Number(kpis.complianceCompletedPct || 0).toFixed(1)}%)`,
        subCls: 'text-emerald-600',
        Icon: ShieldCheck,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
    ];
  }, [kpis, statusDistribution]);

  const secondaryCards = useMemo(
    () => [
      {
        id: 'kyc-completion-rate',
        label: 'KYC Completion Rate',
        value: `${Number(kpis.kycCompletionRatePct || 0).toFixed(1)}%`,
        sub: `${formatInt(kpis.kycSubmitted)} / ${formatInt(kpis.totalUsers)} Users`,
        subCls: 'text-indigo-600',
        Icon: Percent,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      {
        id: 'compliance-rate',
        label: 'Compliance Rate',
        value: `${Number(kpis.complianceRatePct || 0).toFixed(1)}%`,
        sub: `${formatInt(kpis.complianceCompleted)} Verified`,
        subCls: 'text-emerald-600',
        Icon: ShieldCheck,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
      {
        id: 'avg-verif-time',
        label: 'Avg. Verification Time',
        value: `${kpis.avgVerificationTimeDays || '0.0'} Days`,
        sub: 'Verified Submissions',
        subCls: 'text-slate-500',
        Icon: Clock,
        iconCls: 'bg-violet-50 text-violet-600',
        flareColor: 'bg-violet-400/12',
      },
      {
        id: 'pending-over-7',
        label: 'Pending > 7 Days',
        value: formatInt(kpis.pendingOver7Days),
        sub: 'SLA Escalation Queue',
        subCls: Number(kpis.pendingOver7Days || 0) > 0 ? 'text-rose-500' : 'text-emerald-600',
        Icon: UserCheck,
        iconCls: 'bg-purple-50 text-purple-600',
        flareColor: 'bg-purple-400/12',
      },
    ],
    [kpis]
  );

  const startRow = filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredRows.length);
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const donutTotal = statusDistribution.reduce((s, i) => s + Number(i.count || 0), 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <IdCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              KYC &amp; Compliance Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze KYC verification, compliance status and regulatory completion.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {kycComplianceLoading && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-bold border border-indigo-100">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Refreshing</span>
            </span>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((p) => !p)}
              className="h-[38px] inline-flex items-center gap-2 px-3.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 text-indigo-600" />
              <span>Export</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {exportMenuOpen && (
              <>
                <div className="fixed inset-0 z-[10045]" onClick={() => setExportMenuOpen(false)} />
                <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-[10050]">
                  <button
                    type="button"
                    onClick={() => handleExport('Excel')}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Export Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('CSV')}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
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

      {kycComplianceError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-bold text-rose-700">
          {kycComplianceError}
        </div>
      )}

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 xl:flex xl:items-end gap-2.5">
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[215px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Date Range</label>
            <CustomSelect
              options={DATE_RANGE_OPTIONS}
              value={draftFilters.dateRange}
              onChange={(val) => setDraftFilters((p) => ({ ...p, dateRange: val }))}
              leftIcon={<Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[135px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">KYC Status</label>
            <CustomSelect
              options={kycStatusOptions}
              value={draftFilters.kycStatusId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, kycStatusId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[145px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Identity Proof Type</label>
            <CustomSelect
              options={proofTypeOptions}
              value={draftFilters.identityTypeId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, identityTypeId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[140px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Compliance Status</label>
            <CustomSelect
              options={complianceOptions}
              value={draftFilters.complianceStatus}
              onChange={(val) => setDraftFilters((p) => ({ ...p, complianceStatus: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2 xl:flex-1 xl:min-w-[165px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Search User</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
                placeholder="Search by User ID, Name or Email"
                className="w-full h-[36px] pl-8.5 pr-3 rounded-xl border border-slate-200/90 bg-white text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-2 xl:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
            <button
              type="button"
              onClick={handleApply}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: Primary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 items-stretch">
        {primaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 ${card.flareColor} rounded-full blur-[45px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-3" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16px] sm:text-[17px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: KYC Verification Trend */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                KYC Verification Trend
              </h3>
            </div>
            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {['daily', 'weekly', 'monthly'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGranularity(id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                    granularity === id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="kycSubGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatInt(v)}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="submissions"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#kycSubGrad)"
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.8 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Middle: KYC Status Distribution */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              KYC Status Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[138px] h-[138px] shrink-0 flex items-center justify-center">
              <PieChart width={138} height={138}>
                <Pie
                  data={
                    donutTotal > 0
                      ? statusDistribution.filter((i) => i.count > 0)
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
                  cx={69}
                  cy={69}
                  innerRadius={43}
                  outerRadius={64}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(donutTotal > 0
                    ? statusDistribution.filter((i) => i.count > 0)
                    : [{ color: '#E2E8F0' }]
                  ).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[16.5px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(kpis.kycSubmitted)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500 leading-tight">
                  KYC Submissions
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-2">
              {statusDistribution.length > 0 ? (
                statusDistribution.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-[11.5px] px-1.5 py-1 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 font-bold text-slate-700 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <div className="flex items-center gap-1 tabular-nums shrink-0">
                      <span className="font-black text-slate-900">{formatInt(item.count)}</span>
                      <span className="text-slate-500 font-semibold text-[10.5px]">
                        ({Number(item.pct || 0).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[11.5px] text-slate-400 font-semibold">No status data available.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: KYC by Identity Proof Type */}
        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-400/8 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              KYC by Identity Proof Type
            </h3>
          </div>

          <div className="relative z-10 h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={proofTypes} margin={{ top: 20, right: 6, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 9.5, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatInt(v)}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="count" fill="#9B72F8" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  <LabelList
                    dataKey="count"
                    position="top"
                    formatter={(v) => formatInt(v)}
                    style={{ fill: '#1E1B4B', fontSize: '9.5px', fontWeight: 800 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Secondary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
        {secondaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-36 h-36 ${card.flareColor} rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-9.5 h-9.5 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:rotate-3" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10.5px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[17px] sm:text-[18.5px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: KYC Details Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <IdCard className="w-4.5 h-4.5 text-indigo-600" />
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              KYC Verification Details
            </h3>
          </div>

          <div className="relative w-full sm:w-[275px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => {
                setTableSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Application ID, User ID or Email"
              className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                <th className="py-3 px-2 whitespace-nowrap">Application ID</th>
                <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                <th className="py-3 px-2 whitespace-nowrap">Identity Proof Type</th>
                <th className="py-3 px-2 whitespace-nowrap">Submission Date</th>
                <th className="py-3 px-2 whitespace-nowrap">Verification Date</th>
                <th className="py-3 px-2 whitespace-nowrap">KYC Status</th>
                <th className="py-3 pl-2 pr-4 whitespace-nowrap">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const kycCfg = getKycStyle(row.kycStatus);
                  const KycIcon = kycCfg.Icon;
                  const compCfg = getComplianceStyle(row.complianceStatus);
                  const CompIcon = compCfg.Icon;
                  const subDt = splitDateTime(row.submissionDate);
                  const verDt = splitDateTime(row.verificationDate);
                  return (
                    <tr
                      key={row.id || row.applicationId || idx}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                        {row.applicationId}
                      </td>
                      <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                        {row.userId}
                      </td>
                      <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                        <div>{row.userName}</div>
                        <div className="text-[10px] font-medium text-slate-400">{row.email}</div>
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {row.proofType}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                        <div className="text-[11px] font-semibold text-slate-700">{subDt.date}</div>
                        {subDt.time && <div className="text-[10px] text-slate-400 mt-0.5">{subDt.time}</div>}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                        {row.verificationDate && row.verificationDate !== '—' ? (
                          <>
                            <div className="text-[11px] font-semibold text-slate-700">{verDt.date}</div>
                            {verDt.time && <div className="text-[10px] text-slate-400 mt-0.5">{verDt.time}</div>}
                          </>
                        ) : (
                          <span className="text-slate-400 font-semibold">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${kycCfg.cls}`}
                        >
                          <KycIcon className="w-3 h-3 shrink-0" />
                          <span>{row.kycStatus}</span>
                        </span>
                      </td>
                      <td className="py-2.5 pl-2 pr-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${compCfg.cls}`}
                        >
                          <CompIcon className="w-3 h-3 shrink-0" />
                          <span>{row.complianceStatus}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold">
                    No KYC records match your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRows.length > 0 ? (
            paginatedRows.map((row, idx) => {
              const kycCfg = getKycStyle(row.kycStatus);
              const KycIcon = kycCfg.Icon;
              return (
                <div
                  key={row.id || row.applicationId || idx}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-black text-slate-900 truncate">{row.userName}</p>
                      <p className="text-[11px] font-bold text-indigo-600">
                        {row.applicationId} • {row.userId}
                      </p>
                      <p className="text-[10.5px] font-medium text-slate-500">{row.proofType}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${kycCfg.cls}`}
                    >
                      <KycIcon className="w-3 h-3" />
                      <span>{row.kycStatus}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>Sub: {row.submissionDate}</span>
                    <span className="font-bold text-slate-700">{row.complianceStatus}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No records match your selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {filteredRows.length} records
          </p>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="flex items-center gap-1">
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

            <CustomSelect
              options={PAGE_SIZE_OPTIONS}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
              placement="up"
              buttonClassName="h-[30px] flex items-center justify-between gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[88px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
