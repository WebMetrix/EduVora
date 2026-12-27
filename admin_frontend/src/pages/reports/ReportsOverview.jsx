import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, Calendar, CheckCircle2, Info, X } from 'lucide-react';
import ExcelJS from 'exceljs';
import { fetchBusinessOverview } from '../../redux/slices/reportSlice';
import CustomSelect from '../../components/common/CustomSelect';
import ReportStatsCards from '../../components/reports/ReportStatsCards';
import PlatformOverviewChart from '../../components/reports/PlatformOverviewChart';
import UserDistributionCard from '../../components/reports/UserDistributionCard';
import ReportDirectoryGrid from '../../components/reports/ReportDirectoryGrid';
import RecentReportExportsCard from '../../components/reports/RecentReportExportsCard';
import UserDistributionReportModal from '../../components/reports/UserDistributionReportModal';
import ReportExportHistoryModal from '../../components/reports/ReportExportHistoryModal';
import UserGrowthReportsView from '../../components/reports/UserGrowthReportsView';
import SalesRevenueReportsView from '../../components/reports/SalesRevenueReportsView';
import NetworkReferralReportsView from '../../components/reports/NetworkReferralReportsView';
import CommissionReportsView from '../../components/reports/CommissionReportsView';
import WalletPayoutReportsView from '../../components/reports/WalletPayoutReportsView';
import PaymentRefundReportsView from '../../components/reports/PaymentRefundReportsView';
import KycComplianceReportsView from '../../components/reports/KycComplianceReportsView';
import ProductEngagementReportsView from '../../components/reports/ProductEngagementReportsView';
import RankAchievementReportsView from '../../components/reports/RankAchievementReportsView';
import ReportsExportHistoryView from '../../components/reports/ReportsExportHistoryView';
import ReportSectionPlaceholder from './ReportSectionPlaceholder';

const SUB_PAGE_META = {
  users: {
    title: 'User & Growth Reports',
    subtitle: 'Analyze user registrations, KYC onboarding funnel, retention, and monthly growth.',
  },
  sales: {
    title: 'Sales & Revenue Reports',
    subtitle: 'Inspect package sales, GST collections, gross revenue, and top-performing plans.',
  },
  network: {
    title: 'Network & Referral Reports',
    subtitle: 'Track referral velocity, multi-level tree expansion, and active leg contributions.',
  },
  commissions: {
    title: 'Commission Reports',
    subtitle: 'Review earned direct and level-wise commissions, approvals, and payout settlements.',
  },
  wallet: {
    title: 'Wallet & Payout Reports',
    subtitle: 'Monitor member wallet inflows, withdrawal requests, holds, and disbursements.',
  },
  payments: {
    title: 'Payment & Refund Reports',
    subtitle: 'Audit payment gateway status, settlements, failed attempts, and issued refunds.',
  },
  kyc: {
    title: 'KYC & Compliance Reports',
    subtitle: 'View verification queues, rejection causes, and compliance audit readiness.',
  },
  ranks: {
    title: 'Rank & Achievement Reports',
    subtitle: 'Explore member rank progression, achievement unlocks, and milestone rewards.',
  },
  products: {
    title: 'Product & Engagement Reports',
    subtitle: 'Measure package adoption, eBook downloads, and audiobook engagement trends.',
  },
  custom: {
    title: 'Custom Reports',
    subtitle: 'Build and schedule custom multi-module reports with tailored filters.',
  },
  future: {
    title: 'Future',
    subtitle: 'Reserved workspace for upcoming predictive analytics and forecasting modules.',
  },
  exports: {
    title: 'Report Export History',
    subtitle: 'Browse and re-download previously generated Excel, CSV, and PDF report exports.',
  },
};

const PERIOD_OPTIONS = [
  { label: 'All Time', value: 'all_time' },
  { label: 'Last 7 Days', value: 'last_7_days' },
  { label: 'Last 30 Days', value: 'last_30_days' },
  { label: 'Last 90 Days', value: 'last_90_days' },
];

export default function ReportsOverview({ defaultTab = 'overview' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    overview,
    overviewLoading,
    overviewError,
    recentExports,
    exportHistory,
    exportHistorySummary,
    exportHistoryPage,
  } = useSelector((state) => state.report);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/users')) return 'users';
    if (pathname.includes('/sales')) return 'sales';
    if (pathname.includes('/network')) return 'network';
    if (pathname.includes('/commissions')) return 'commissions';
    if (pathname.includes('/wallet')) return 'wallet';
    if (pathname.includes('/payments')) return 'payments';
    if (pathname.includes('/kyc')) return 'kyc';
    if (pathname.includes('/ranks')) return 'ranks';
    if (pathname.includes('/products')) return 'products';
    if (pathname.includes('/custom')) return 'custom';
    if (pathname.includes('/future')) return 'future';
    if (pathname.includes('/exports')) return 'exports';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [selectedPeriod, setSelectedPeriod] = useState('all_time');
  const [isUserDistModalOpen, setIsUserDistModalOpen] = useState(false);
  const [isExportHistoryModalOpen, setIsExportHistoryModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  useEffect(() => {
    if (activeTab === 'overview') {
      dispatch(fetchBusinessOverview({ dateRange: selectedPeriod }));
    }
  }, [activeTab, selectedPeriod, dispatch]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  const handleDownloadExport = async (row) => {
    try {
      const safeName = String(row.reportName || 'Report')
        .replace(/[^a-z0-9]+/gi, '_')
        .replace(/^_|_$/g, '');

      if (row.format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('Report Summary');
        ws.columns = [
          { header: 'Report Name', key: 'reportName', width: 28 },
          { header: 'Filters Applied', key: 'filtersApplied', width: 32 },
          { header: 'Date Range', key: 'dateRange', width: 24 },
          { header: 'Exported On', key: 'exportedOn', width: 22 },
          { header: 'Exported By', key: 'exportedBy', width: 16 },
          { header: 'Status', key: 'status', width: 14 },
        ];
        ws.getRow(1).font = { bold: true };
        ws.addRow(row);
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeName}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const csv = [
          'Report Name,Filters Applied,Date Range,Exported On,Exported By,Status',
          `"${row.reportName}","${row.filtersApplied}","${row.dateRange}","${row.exportedOn}","${row.exportedBy}","${row.status}"`,
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeName}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
      showToast('success', `Downloaded ${row.reportName} (${row.format}).`);
    } catch {
      showToast('info', `Prepared ${row.reportName} export.`);
    }
  };

  const toastPortal =
    toast &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border max-w-md ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-indigo-50 border-indigo-200 text-indigo-800'
        }`}
      >
        <div className="flex items-center gap-2 text-[12px] font-bold">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="p-0.5 rounded-md hover:bg-black/5 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>,
      document.body
    );

  if (activeTab === 'users') {
    return (
      <>
        {toastPortal}
        <UserGrowthReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'sales') {
    return (
      <>
        {toastPortal}
        <SalesRevenueReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'network') {
    return (
      <>
        {toastPortal}
        <NetworkReferralReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'commissions') {
    return (
      <>
        {toastPortal}
        <CommissionReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'wallet') {
    return (
      <>
        {toastPortal}
        <WalletPayoutReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'payments') {
    return (
      <>
        {toastPortal}
        <PaymentRefundReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'kyc') {
    return (
      <>
        {toastPortal}
        <KycComplianceReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'products') {
    return (
      <>
        {toastPortal}
        <ProductEngagementReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'ranks') {
    return (
      <>
        {toastPortal}
        <RankAchievementReportsView onToast={showToast} />
      </>
    );
  }

  if (activeTab === 'exports') {
    return (
      <>
        {toastPortal}
        <ReportsExportHistoryView
          data={exportHistoryPage}
          onDownloadExport={handleDownloadExport}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab !== 'overview') {
    const meta = SUB_PAGE_META[activeTab] || SUB_PAGE_META.users;
    return <ReportSectionPlaceholder title={meta.title} subtitle={meta.subtitle} />;
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {toastPortal}

      {/* Header + Date Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Monitor platform performance, track growth and generate detailed reports.
          </p>
        </div>

        <div className="w-full sm:w-[220px] shrink-0">
          <CustomSelect
            options={PERIOD_OPTIONS}
            value={selectedPeriod}
            onChange={setSelectedPeriod}
            leftIcon={<Calendar className="w-4 h-4 text-indigo-600 shrink-0" />}
            align="right"
            buttonClassName="w-full h-[40px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white/95 hover:border-indigo-300 shadow-2xs text-[12px] font-bold text-slate-800 cursor-pointer"
          />
        </div>
      </div>

      {overviewError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{overviewError}</span>
        </div>
      )}

      {/* Row 1: 4 Summary KPI Cards */}
      <ReportStatsCards kpis={overview.kpis} loading={overviewLoading} />

      {/* Row 2: Platform Overview Multi-Line Area Chart + User Distribution Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-8 flex">
          <PlatformOverviewChart data={overview.trendSeries} />
        </div>

        <div className="lg:col-span-4 flex">
          <UserDistributionCard
            distribution={overview.userDistribution}
            onViewReport={() => setIsUserDistModalOpen(true)}
          />
        </div>
      </div>

      {/* Row 3: 12-Tile Reports Navigation Directory */}
      <ReportDirectoryGrid
        onNavigate={(targetPath, tabId) => {
          setActiveTab(tabId);
          navigate(targetPath);
        }}
      />

      {/* Row 4: Recent Report Exports Table / Mobile Cards (left as-is) */}
      <RecentReportExportsCard
        exportsList={recentExports}
        onViewHistory={() => setIsExportHistoryModalOpen(true)}
        onDownloadExport={handleDownloadExport}
      />

      {/* User Distribution Report Dialog */}
      <UserDistributionReportModal
        isOpen={isUserDistModalOpen}
        onClose={() => setIsUserDistModalOpen(false)}
        onToast={showToast}
      />

      {/* Report Export History Dialog */}
      <ReportExportHistoryModal
        isOpen={isExportHistoryModalOpen}
        onClose={() => setIsExportHistoryModalOpen(false)}
        exportsHistory={exportHistory}
        summary={exportHistorySummary}
        onDownloadExport={handleDownloadExport}
        onToast={showToast}
      />
    </div>
  );
}
