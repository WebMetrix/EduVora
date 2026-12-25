import React, { useState, useMemo } from 'react';
import {
  IdCard,
  Users,
  FileCheck2,
  Eye,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldCheck,
  ClipboardCheck,
  Clock,
  RefreshCw,
  UserCheck,
  ShieldAlert,
  Search,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  FileSpreadsheet,
  FileType2,
  BarChart3,
} from 'lucide-react';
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
import ExcelJS from 'exceljs';
import CustomSelect from '../common/CustomSelect';

const DATE_RANGE_OPTIONS = [
  { label: 'Last 30 Days (13 Nov – 12 Dec 2026)', value: 'last_30_days' },
  { label: 'Last 7 Days (06 Dec – 12 Dec 2026)', value: 'last_7_days' },
  { label: 'Last 90 Days (14 Sep – 12 Dec 2026)', value: 'last_90_days' },
];

const KYC_STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Under Review', value: 'Under Review' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Resubmission Required', value: 'Resubmission Required' },
];

const LEVEL_OPTIONS = [
  { label: 'All Levels', value: 'all' },
  { label: 'Level 1', value: 'Level 1' },
  { label: 'Level 2', value: 'Level 2' },
];

const PROOF_TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Aadhaar', value: 'Aadhaar' },
  { label: 'PAN', value: 'PAN' },
  { label: 'Driving License', value: 'Driving License' },
  { label: 'Voter ID', value: 'Voter ID' },
];

const COMPLIANCE_OPTIONS = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Compliant', value: 'Compliant' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Non-Compliant', value: 'Non-Compliant' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const KYC_BADGE = {
  Approved: { Icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' },
  'Under Review': { Icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200/80' },
  Rejected: { Icon: XCircle, cls: 'bg-rose-50 text-rose-700 border-rose-200/80' },
  'Resubmission Required': {
    Icon: RotateCcw,
    cls: 'bg-violet-50 text-violet-700 border-violet-200/80',
  },
};

const COMPLIANCE_BADGE = {
  Compliant: { Icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' },
  Pending: { Icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200/80' },
  'Non-Compliant': { Icon: XCircle, cls: 'bg-rose-50 text-rose-700 border-rose-200/80' },
  Open: { Icon: XCircle, cls: 'bg-rose-50 text-rose-700 border-rose-200/80' },
  'Resubmission Pending': { Icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200/80' },
  Escalated: { Icon: ShieldAlert, cls: 'bg-violet-50 text-violet-700 border-violet-200/80' },
};

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.6,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return { date: parts[0].trim(), time: parts.slice(1).join(',').trim() };
  }
  return { date: String(value), time: '' };
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      <p className="text-[12.5px] font-black text-white tabular-nums">
        {formatInt(payload[0]?.value)} submissions
      </p>
    </div>
  );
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
        {formatInt(item.count)} ({Number(item.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <p className="font-semibold text-slate-300">{label}</p>
      <p className="font-black mt-0.5 tabular-nums">{formatInt(payload[0]?.value)} submissions</p>
    </div>
  );
};

export default function KycComplianceReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    kycStatus: 'all',
    level: 'all',
    proofType: 'all',
    complianceStatus: 'all',
    userQuery: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    kycStatus: 'all',
    level: 'all',
    proofType: 'all',
    complianceStatus: 'all',
    userQuery: '',
  });
  const [granularity, setGranularity] = useState('daily');
  const [tableTab, setTableTab] = useState('kyc');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const baseStatusDist = base.statusDistribution || [];
  const baseProofTypes = base.proofTypes || [];
  const baseKycDetails = base.kycDetails || [];
  const baseSummary = base.complianceSummary || [];
  const baseExceptions = base.complianceExceptions || [];

  const factor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;

  const kpis = useMemo(() => {
    const scale = (v) => Math.round(Number(v || 0) * factor);
    return {
      totalUsers: scale(baseKpis.totalUsers ?? 6842),
      totalUsersGrowthPct: baseKpis.totalUsersGrowthPct ?? 12.9,
      kycSubmitted: scale(baseKpis.kycSubmitted ?? 5924),
      kycSubmittedPct: baseKpis.kycSubmittedPct ?? 86.6,
      underReview: scale(baseKpis.underReview ?? 248),
      underReviewPct: baseKpis.underReviewPct ?? 3.6,
      kycApproved: scale(baseKpis.kycApproved ?? 5548),
      kycApprovedPct: baseKpis.kycApprovedPct ?? 81.1,
      kycRejected: scale(baseKpis.kycRejected ?? 128),
      kycRejectedPct: baseKpis.kycRejectedPct ?? 1.9,
      resubmissionRequired: scale(baseKpis.resubmissionRequired ?? 76),
      resubmissionRequiredPct: baseKpis.resubmissionRequiredPct ?? 1.1,
      complianceCompleted: scale(baseKpis.complianceCompleted ?? 5472),
      complianceCompletedPct: baseKpis.complianceCompletedPct ?? 80.0,
      kycCompletionRatePct: baseKpis.kycCompletionRatePct ?? 86.6,
      kycCompletionDeltaPct: baseKpis.kycCompletionDeltaPct ?? 2.9,
      complianceRatePct: baseKpis.complianceRatePct ?? 80.0,
      complianceRateDeltaPct: baseKpis.complianceRateDeltaPct ?? 3.4,
      avgVerificationTimeDays: baseKpis.avgVerificationTimeDays ?? 1.6,
      avgVerificationTimeDelta: baseKpis.avgVerificationTimeDelta ?? -0.4,
      resubmissionRatePct: baseKpis.resubmissionRatePct ?? 1.3,
      resubmissionRateDelta: baseKpis.resubmissionRateDelta ?? -0.5,
      pendingOver7Days: Math.max(1, scale(baseKpis.pendingOver7Days ?? 24)),
      pendingOver7Delta: baseKpis.pendingOver7Delta ?? 8,
      complianceExceptionsCount: Math.max(1, scale(baseKpis.complianceExceptionsCount ?? 6)),
      complianceExceptionsDelta: baseKpis.complianceExceptionsDelta ?? 2,
    };
  }, [baseKpis, factor]);

  const statusDistData = useMemo(
    () =>
      baseStatusDist.map((item) => ({
        ...item,
        count:
          item.name === 'Approved'
            ? kpis.kycApproved
            : item.name === 'Under Review'
            ? kpis.underReview
            : kpis.kycRejected,
      })),
    [baseStatusDist, kpis.kycApproved, kpis.underReview, kpis.kycRejected]
  );

  const proofBarData = useMemo(() => {
    const list =
      appliedFilters.proofType === 'all'
        ? baseProofTypes
        : baseProofTypes.filter((p) => p.name === appliedFilters.proofType);
    return list.map((p) => ({
      ...p,
      count: Math.max(1, Math.round(p.count * factor)),
      shortLabel: `${p.name} (${p.pct})`,
    }));
  }, [baseProofTypes, appliedFilters.proofType, factor]);

  const chartData = useMemo(() => {
    const raw = base.trends?.[granularity] || [];
    const sliced =
      granularity === 'daily' && appliedFilters.dateRange === 'last_7_days' ? raw.slice(-7) : raw;
    return sliced.map((pt) => ({
      ...pt,
      submissions: Math.round(pt.submissions * (granularity === 'daily' ? 1 : factor)),
    }));
  }, [base.trends, granularity, appliedFilters.dateRange, factor]);

  const filteredKycDetails = useMemo(() => {
    const uq = appliedFilters.userQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    return baseKycDetails.filter((r) => {
      if (appliedFilters.kycStatus !== 'all' && r.kycStatus !== appliedFilters.kycStatus) {
        return false;
      }
      if (appliedFilters.level !== 'all' && r.kycLevel !== appliedFilters.level) {
        return false;
      }
      if (appliedFilters.proofType !== 'all' && r.proofType !== appliedFilters.proofType) {
        return false;
      }
      if (
        appliedFilters.complianceStatus !== 'all' &&
        r.complianceStatus !== appliedFilters.complianceStatus
      ) {
        return false;
      }
      if (uq) {
        const hitUser =
          r.userId.toLowerCase().includes(uq) ||
          r.userName.toLowerCase().includes(uq) ||
          (r.email || '').toLowerCase().includes(uq);
        if (!hitUser) return false;
      }
      if (q) {
        const hit =
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q) ||
          r.proofType.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [baseKycDetails, appliedFilters, searchQuery]);

  const filteredSummary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseSummary;
    return baseSummary.filter(
      (r) =>
        r.ruleName.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
  }, [baseSummary, searchQuery]);

  const filteredExceptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseExceptions.filter((r) => {
      if (appliedFilters.proofType !== 'all' && r.proofType !== appliedFilters.proofType) {
        return false;
      }
      if (q) {
        const hit =
          r.exceptionId.toLowerCase().includes(q) ||
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q) ||
          r.reason.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [baseExceptions, appliedFilters.proofType, searchQuery]);

  const activeRows =
    tableTab === 'kyc'
      ? filteredKycDetails
      : tableTab === 'summary'
      ? filteredSummary
      : filteredExceptions;

  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeRows.slice(start, start + pageSize);
  }, [activeRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied KYC & Compliance report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      kycStatus: 'all',
      level: 'all',
      proofType: 'all',
      complianceStatus: 'all',
      userQuery: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSearchQuery('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const rows = activeRows;
      const sheetName =
        tableTab === 'kyc'
          ? 'KYC Details'
          : tableTab === 'summary'
          ? 'Compliance Summary'
          : 'Compliance Exceptions';
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(sheetName);
        ws.columns =
          tableTab === 'kyc'
            ? [
                { header: '#', key: 'id', width: 8 },
                { header: 'User ID', key: 'userId', width: 12 },
                { header: 'User Name', key: 'userName', width: 18 },
                { header: 'KYC Level', key: 'kycLevel', width: 12 },
                { header: 'Identity Proof Type', key: 'proofType', width: 18 },
                { header: 'Submission Date', key: 'submissionDate', width: 22 },
                { header: 'Verification Date', key: 'verificationDate', width: 22 },
                { header: 'KYC Status', key: 'kycStatus', width: 18 },
                { header: 'Compliance Status', key: 'complianceStatus', width: 18 },
              ]
            : Object.keys(rows[0] || {}).map((k) => ({ header: k, key: k, width: 20 }));
        ws.getRow(1).font = { bold: true };
        rows.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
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
        const keys = rows.length ? Object.keys(rows[0]) : ['id'];
        const csv = [
          keys.join(','),
          ...rows.map((r) =>
            keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')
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
      onToast?.('success', `Exported ${rows.length} ${sheetName} record(s) as ${format}.`);
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const primaryCards = [
    {
      id: 'total-users',
      label: 'Total Users',
      value: formatInt(kpis.totalUsers),
      sub: `▲ +${kpis.totalUsersGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'kyc-submitted',
      label: 'KYC Submitted',
      value: formatInt(kpis.kycSubmitted),
      sub: `(${kpis.kycSubmittedPct}%)`,
      subCls: 'text-slate-500',
      Icon: FileCheck2,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'under-review',
      label: 'Under Review',
      value: formatInt(kpis.underReview),
      sub: `(${kpis.underReviewPct}%)`,
      subCls: 'text-slate-500',
      Icon: Eye,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'kyc-approved',
      label: 'KYC Approved',
      value: formatInt(kpis.kycApproved),
      sub: `(${kpis.kycApprovedPct}%)`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'kyc-rejected',
      label: 'KYC Rejected',
      value: formatInt(kpis.kycRejected),
      sub: `(${kpis.kycRejectedPct}%)`,
      subCls: 'text-slate-500',
      Icon: XCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'resubmission',
      label: 'Resubmission Required',
      value: formatInt(kpis.resubmissionRequired),
      sub: `(${kpis.resubmissionRequiredPct}%)`,
      subCls: 'text-slate-500',
      Icon: RotateCcw,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'compliance-completed',
      label: 'Compliance Completed',
      value: formatInt(kpis.complianceCompleted),
      sub: `(${kpis.complianceCompletedPct}%)`,
      subCls: 'text-slate-500',
      Icon: ShieldCheck,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'kyc-completion-rate',
      label: 'KYC Completion Rate',
      value: `${kpis.kycCompletionRatePct}%`,
      sub: `▲ +${kpis.kycCompletionDeltaPct}%`,
      subCls: 'text-emerald-600',
      Icon: ShieldCheck,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'compliance-completion-rate',
      label: 'Compliance Completion Rate',
      value: `${kpis.complianceRatePct.toFixed(1)}%`,
      sub: `▲ +${kpis.complianceRateDeltaPct}%`,
      subCls: 'text-emerald-600',
      Icon: ClipboardCheck,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'avg-verification-time',
      label: 'Avg. Verification Time',
      value: `${kpis.avgVerificationTimeDays} Days`,
      sub: `▼ ${kpis.avgVerificationTimeDelta} Days`,
      subCls: 'text-emerald-600',
      Icon: Clock,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'resubmission-rate',
      label: 'Resubmission Rate',
      value: `${kpis.resubmissionRatePct}%`,
      sub: `▼ ${kpis.resubmissionRateDelta}%`,
      subCls: 'text-emerald-600',
      Icon: RefreshCw,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'pending-over-7',
      label: 'Pending > 7 Days',
      value: formatInt(kpis.pendingOver7Days),
      sub: `▲ +${kpis.pendingOver7Delta}`,
      subCls: 'text-rose-500',
      Icon: UserCheck,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
    {
      id: 'compliance-exceptions',
      label: 'Compliance Exceptions',
      value: formatInt(kpis.complianceExceptionsCount),
      sub: `▲ +${kpis.complianceExceptionsDelta}`,
      subCls: 'text-rose-500',
      Icon: ShieldAlert,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
  ];

  const startRow = activeRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeRows.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const donutTotal = statusDistData.reduce((s, i) => s + i.count, 0);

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

        {/* Export Dropdown */}
        <div className="relative self-start sm:self-auto shrink-0">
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
              <div
                className="fixed inset-0 z-[10045]"
                onClick={() => setExportMenuOpen(false)}
              />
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

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:flex xl:flex-wrap xl:items-end gap-2.5">
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[255px] xl:shrink-0">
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

          <div className="xl:w-[138px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">KYC Status</label>
            <CustomSelect
              options={KYC_STATUS_OPTIONS}
              value={draftFilters.kycStatus}
              onChange={(val) => setDraftFilters((p) => ({ ...p, kycStatus: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[120px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Verification Level
            </label>
            <CustomSelect
              options={LEVEL_OPTIONS}
              value={draftFilters.level}
              onChange={(val) => setDraftFilters((p) => ({ ...p, level: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[130px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Identity Proof Type
            </label>
            <CustomSelect
              options={PROOF_TYPE_OPTIONS}
              value={draftFilters.proofType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, proofType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[132px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Compliance Status
            </label>
            <CustomSelect
              options={COMPLIANCE_OPTIONS}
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
                value={draftFilters.userQuery}
                onChange={(e) => setDraftFilters((p) => ({ ...p, userQuery: e.target.value }))}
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

      {/* Row 1: 7 Primary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 sm:gap-3 items-stretch">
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
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: KYC Submission Trend */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                KYC Submission Trend
              </h3>
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {['daily', 'weekly', 'monthly'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGranularity(id)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold capitalize transition-all cursor-pointer ${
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

          <div className="relative z-10 h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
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
                  minTickGap={16}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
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
                  dot={{ r: 2, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>KYC Submissions</span>
            </span>
          </div>
        </div>

        {/* Middle: KYC Status Distribution */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              KYC Status Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[140px] h-[140px] shrink-0 flex items-center justify-center">
              <PieChart width={140} height={140}>
                <Pie
                  data={
                    donutTotal > 0
                      ? statusDistData.filter((i) => i.count > 0)
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
                  cx={70}
                  cy={70}
                  innerRadius={44}
                  outerRadius={64}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(donutTotal > 0
                    ? statusDistData.filter((i) => i.count > 0)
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
              {statusDistData.map((item) => (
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
                      ({Number(item.pct).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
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
              <BarChart
                data={proofBarData}
                margin={{ top: 20, right: 6, left: -16, bottom: 8 }}
              >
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

      {/* Row 3: 6 Secondary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3 items-stretch">
        {secondaryCards.map((card) => {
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
                className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16.5px] sm:text-[18px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: Sub-Tabs + Active Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'kyc', label: 'KYC Details' },
            { id: 'summary', label: 'Compliance Summary' },
            { id: 'exceptions', label: 'Compliance Exceptions' },
          ].map((tab) => {
            const active = tableTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTableTab(tab.id);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-[12px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          {/* Header Bar */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                <IdCard className="w-4 h-4" />
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'kyc'
                  ? 'KYC Details'
                  : tableTab === 'summary'
                  ? 'Compliance Summary'
                  : 'Compliance Exceptions'}
              </h3>
            </div>

            <div className="relative w-full sm:w-[270px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by User ID, Name or Email"
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'kyc' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">KYC Level</th>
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
                      const kycCfg = KYC_BADGE[row.kycStatus] || KYC_BADGE.Approved;
                      const KycIcon = kycCfg.Icon;
                      const compCfg =
                        COMPLIANCE_BADGE[row.complianceStatus] || COMPLIANCE_BADGE.Compliant;
                      const CompIcon = compCfg.Icon;
                      const subDt = splitDateTime(row.submissionDate);
                      const verDt =
                        row.verificationDate && row.verificationDate !== '—'
                          ? splitDateTime(row.verificationDate)
                          : null;

                      return (
                        <tr
                          key={row.userId}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-indigo-700 whitespace-nowrap">
                            {row.kycLevel}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.proofType}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">
                              {subDt.date}
                            </div>
                            {subDt.time && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{subDt.time}</div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            {verDt ? (
                              <>
                                <div className="text-[11px] font-semibold text-slate-700">
                                  {verDt.date}
                                </div>
                                {verDt.time && (
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {verDt.time}
                                  </div>
                                )}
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
            ) : tableTab === 'summary' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-2 whitespace-nowrap">#</th>
                    <th className="py-3 px-3 whitespace-nowrap">Compliance Check</th>
                    <th className="py-3 px-3 whitespace-nowrap">Category</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Evaluated</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Compliant</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Pending / Flagged</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Compliance Rate</th>
                    <th className="py-3 pl-3 pr-4 whitespace-nowrap">Last Audited</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-4 pr-2 font-bold text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-extrabold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                        {row.ruleName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-600">{row.category}</td>
                      <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                        {formatInt(row.evaluated)}
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-emerald-700 tabular-nums">
                        {formatInt(row.compliant)}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-600 tabular-nums">
                        {formatInt(row.pendingOrFlagged)}
                      </td>
                      <td className="py-3 px-3 text-center font-black text-indigo-700 tabular-nums">
                        {row.complianceRatePct}%
                      </td>
                      <td className="py-3 pl-3 pr-4 font-medium text-slate-600">{row.lastAudited}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-2 whitespace-nowrap">#</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Exception ID</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Document</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Reason / Issue</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Flagged On</th>
                    <th className="py-3 pl-2.5 pr-4 text-center whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.map((row, idx) => {
                    const compCfg = COMPLIANCE_BADGE[row.status] || COMPLIANCE_BADGE.Open;
                    const CompIcon = compCfg.Icon;
                    return (
                      <tr
                        key={row.exceptionId}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-3 pl-4 pr-2 font-bold text-slate-500 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-2.5 font-extrabold text-indigo-700 tabular-nums">
                          {row.exceptionId}
                        </td>
                        <td className="py-3 px-2.5 font-bold text-slate-700 tabular-nums">
                          {row.userId}
                        </td>
                        <td className="py-3 px-2.5 font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                          {row.userName}
                        </td>
                        <td className="py-3 px-2.5 font-semibold text-slate-700">
                          {row.proofType}
                        </td>
                        <td className="py-3 px-2.5 font-medium text-slate-600">{row.reason}</td>
                        <td className="py-3 px-2.5 font-medium text-slate-600 whitespace-nowrap">
                          {row.flaggedOn}
                        </td>
                        <td className="py-3 pl-2.5 pr-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${compCfg.cls}`}
                          >
                            <CompIcon className="w-3 h-3 shrink-0" />
                            <span>{row.status}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row) => {
                if (tableTab === 'kyc') {
                  const kycCfg = KYC_BADGE[row.kycStatus] || KYC_BADGE.Approved;
                  const KycIcon = kycCfg.Icon;
                  return (
                    <div
                      key={row.userId}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-black text-slate-900 truncate">
                            {row.userName}
                          </p>
                          <p className="text-[11px] font-bold text-indigo-600">
                            {row.userId} • {row.proofType} ({row.kycLevel})
                          </p>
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
                }

                if (tableTab === 'summary') {
                  return (
                    <div
                      key={row.id}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
                    >
                      <p className="text-[13px] font-black text-slate-900">{row.ruleName}</p>
                      <p className="text-[11px] font-semibold text-indigo-600">{row.category}</p>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                        <span>
                          Compliant: <strong>{formatInt(row.compliant)}</strong>
                        </span>
                        <span className="font-black text-indigo-700">
                          {row.complianceRatePct}%
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={row.exceptionId}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
                  >
                    <p className="text-[13px] font-black text-slate-900">
                      {row.userName} ({row.exceptionId})
                    </p>
                    <p className="text-[11px] text-slate-600">{row.reason}</p>
                    <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-1 border-t border-slate-100">
                      <span>{row.proofType}</span>
                      <span className="font-bold text-rose-600">{row.status}</span>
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
              Showing {startRow} – {endRow} of {activeRows.length} records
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
    </div>
  );
}
