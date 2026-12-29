import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle } from 'lucide-react';
import { fetchWalletOverview } from '../../redux/slices/walletSlice';
import WalletStatsCards from '../../components/wallet/WalletStatsCards';
import WalletCharts from '../../components/wallet/WalletCharts';
import WalletBottomSection from '../../components/wallet/WalletBottomSection';
import WalletTransactionModal from '../../components/wallet/WalletTransactionModal';
import UserWalletManagementSection from '../../components/wallet/UserWalletManagementSection';
import WalletTransactionsSection from '../../components/wallet/WalletTransactionsSection';
import WalletAdjustmentsSection from '../../components/wallet/WalletAdjustmentsSection';
import WalletAuditHistorySection from '../../components/wallet/WalletAuditHistorySection';
import WalletSectionPlaceholder from './WalletSectionPlaceholder';

const SUB_PAGE_META = {
  users: {
    title: 'User Wallet Management',
    subtitle: 'Inspect and manage individual member wallet balances, holds, and withdrawal eligibility.',
  },
  transactions: {
    title: 'Wallet Transactions',
    subtitle: 'Browse all wallet credits, debits, adjustments, and hold ledger entries across EduVora.',
  },
  adjustments: {
    title: 'Wallet Adjustments',
    subtitle: 'Apply and track authorized manual wallet credits, debits, and hold releases.',
  },
  reconciliation: {
    title: 'Wallet Reconciliation',
    subtitle: 'Cross-check platform wallet balances against payouts and commission settlements.',
  },
  history: {
    title: 'Wallet Audit History',
    subtitle: 'Review chronological wallet state changes and admin audit logs.',
  },
};

export default function WalletOverview({ defaultTab = 'overview' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { overview, error } = useSelector((state) => state.wallet);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/users')) return 'users';
    if (pathname.includes('/transactions')) return 'transactions';
    if (pathname.includes('/adjustments')) return 'adjustments';
    if (pathname.includes('/reconciliation')) return 'reconciliation';
    if (pathname.includes('/history')) return 'history';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  useEffect(() => {
    if (activeTab === 'overview') {
      dispatch(fetchWalletOverview());
    }
  }, [dispatch, activeTab]);

  if (activeTab === 'users') {
    return <UserWalletManagementSection />;
  }

  if (activeTab === 'transactions') {
    return <WalletTransactionsSection />;
  }

  if (activeTab === 'adjustments') {
    return <WalletAdjustmentsSection />;
  }

  if (activeTab === 'history') {
    return <WalletAuditHistorySection />;
  }

  if (activeTab !== 'overview') {
    const meta = SUB_PAGE_META[activeTab] || SUB_PAGE_META.reconciliation;
    return <WalletSectionPlaceholder title={meta.title} subtitle={meta.subtitle} />;
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Header + Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Wallet Overview
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Monitor the overall wallet position and transaction activity across EduVora.
          </p>
        </div>

        <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0 sm:pt-1">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/wallet/overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Wallet Management
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Wallet Overview</span>
        </nav>
      </div>

      {/* Row 1: 4 KPI Cards with mini sparkline waves */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-[12.5px] font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <WalletStatsCards kpis={overview.kpis} loading={overview.loading} />

      {/* Row 2: Multi-Line Wallet Balance Trend + Donut Balance Distribution */}
      <WalletCharts
        trendData={overview.trendData}
        distribution={overview.distribution}
      />

      {/* Row 3: Recent Wallet Transactions + Key Insights */}
      <WalletBottomSection
        recentTransactions={overview.recentTransactions}
        insights={overview.insights}
        onViewAll={() => navigate('/wallet/transactions')}
        onSelectTransaction={setSelectedTransaction}
      />

      {/* Detail Popup Modal when clicking a transaction */}
      <WalletTransactionModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
}
