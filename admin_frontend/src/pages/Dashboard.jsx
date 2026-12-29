import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  User, Users, ShoppingCart, IndianRupee,
  ShieldCheck, Wallet, Boxes
} from 'lucide-react';
import DateRangePicker from '../components/common/DateRangePicker';
import AdminToastPortal, { useAdminToast } from '../components/common/AdminToastPortal';
import StatCard from '../components/dashboard/StatCard';
import RegistrationTrendChart from '../components/dashboard/RegistrationTrendChart';
import RevenueOverviewChart from '../components/dashboard/RevenueOverviewChart';
import StatusDonutCard from '../components/dashboard/StatusDonutCard';
import RecentUsersTable from '../components/dashboard/RecentUsersTable';
import RecentOrdersTable from '../components/dashboard/RecentOrdersTable';
import KycStatusModal from '../components/dashboard/KycStatusModal';
import OrderStatusModal from '../components/dashboard/OrderStatusModal';
import PayoutRequestsModal from '../components/dashboard/PayoutRequestsModal';
import RecentOrdersModal from '../components/dashboard/RecentOrdersModal';
import RecentUsersModal from '../components/dashboard/RecentUsersModal';
import {
  fetchAdminDashboardOverview,
  fetchAdminDashboardChart,
  setTrendFilter,
  setRevenueFilter,
  clearDashboardError,
} from '../redux/slices/dashboardSlice';

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const {
    stats,
    registrationTrend,
    revenueOverview,
    donuts,
    recentUsers,
    recentOrders,
    trendFilter,
    revenueFilter,
    loading,
    chartLoading,
    error,
  } = useSelector((state) => state.dashboard);

  const { toast, showToast, dismissToast } = useAdminToast(4000);

  useEffect(() => {
    if (error) {
      showToast('error', error);
      dispatch(clearDashboardError());
    }
  }, [error, dispatch, showToast]);

  const adminUser = useSelector((state) => state.auth?.user);

  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [isOrderStatusModalOpen, setIsOrderStatusModalOpen] = useState(false);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [isRecentOrdersModalOpen, setIsRecentOrdersModalOpen] = useState(false);
  const [isRecentUsersModalOpen, setIsRecentUsersModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState(DEFAULT_DATE_RANGE);

  // Fetch overview bundle whenever global dashboard date range updates
  useEffect(() => {
    dispatch(
      fetchAdminDashboardOverview({
        dateRange,
        trendPeriod: trendFilter,
        revenuePeriod: revenueFilter,
      })
    );
  }, [dispatch, dateRange]);

  // Listen to sidebar custom events to trigger view modals
  useEffect(() => {
    const handleOpenUsers = () => setIsRecentUsersModalOpen(true);
    const handleOpenKyc = () => setIsKycModalOpen(true);

    window.addEventListener('open-recent-users-modal', handleOpenUsers);
    window.addEventListener('open-kyc-modal', handleOpenKyc);

    return () => {
      window.removeEventListener('open-recent-users-modal', handleOpenUsers);
      window.removeEventListener('open-kyc-modal', handleOpenKyc);
    };
  }, []);

  const handleTrendPeriodChange = (period) => {
    dispatch(setTrendFilter(period));
    dispatch(fetchAdminDashboardChart({ kind: 'registration', period, dateRange }));
  };

  const handleRevenuePeriodChange = (period) => {
    dispatch(setRevenueFilter(period));
    dispatch(fetchAdminDashboardChart({ kind: 'revenue', period, dateRange }));
  };

  const adminFirstName = adminUser?.fullName?.split(' ')?.[0] || 'Admin';

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4 lg:gap-5 animate-fade-in">
      {/* Top Header Row: Title & Date Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Dashboard
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Welcome back, {adminFirstName}! Here&apos;s an overview of your platform performance and key activity.
          </p>
        </div>

        {/* Date Filter Button */}
        <DateRangePicker
          variant="header"
          value={dateRange}
          onChange={(val) => setDateRange(val || DEFAULT_DATE_RANGE)}
          placeholder="All Time"
          clearable={true}
        />
      </div>

      {/* Row 1: Four Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Users"
          value={loading ? '...' : stats.totalUsers}
          trend={stats.totalUsersTrend}
          trendPositive={stats.totalUsersPositive}
          subtitle={stats.totalUsersSub}
          icon={User}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          flareColor="bg-indigo-400/10"
        />
        <StatCard
          title="Active Users"
          value={loading ? '...' : stats.activeUsers}
          trend={stats.activeUsersTrend}
          trendPositive={stats.activeUsersPositive}
          subtitle={stats.activeUsersSub}
          icon={Users}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          flareColor="bg-emerald-400/10"
        />
        <StatCard
          title="Total Orders"
          value={loading ? '...' : stats.totalOrders}
          trend={stats.totalOrdersTrend}
          trendPositive={stats.totalOrdersPositive}
          subtitle={stats.totalOrdersSub}
          icon={ShoppingCart}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
          flareColor="bg-orange-400/10"
        />
        <StatCard
          title="Total Revenue"
          value={loading ? '...' : stats.totalRevenue}
          trend={stats.totalRevenueTrend}
          trendPositive={stats.totalRevenuePositive}
          subtitle={stats.totalRevenueSub}
          icon={IndianRupee}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
          flareColor="bg-rose-400/10"
        />
      </div>

      {/* Row 2: Two Big Analytics Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5 sm:gap-4 lg:gap-5">
        <RegistrationTrendChart
          data={registrationTrend}
          period={trendFilter}
          onPeriodChange={handleTrendPeriodChange}
          loading={loading || chartLoading?.registration}
        />
        <RevenueOverviewChart
          data={revenueOverview}
          period={revenueFilter}
          onPeriodChange={handleRevenuePeriodChange}
          loading={loading || chartLoading?.revenue}
        />
      </div>

      {/* Row 3: Three Donut Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5">
        <StatusDonutCard
          title="KYC Status"
          icon={ShieldCheck}
          total={donuts.kyc?.total || '0'}
          onViewAll={() => setIsKycModalOpen(true)}
          items={donuts.kyc?.items || []}
        />

        <StatusDonutCard
          title="Payout Requests"
          icon={Wallet}
          total={donuts.payouts?.total || '0'}
          onViewAll={() => setIsPayoutModalOpen(true)}
          items={donuts.payouts?.items || []}
        />

        <StatusDonutCard
          title="Order Status"
          icon={Boxes}
          total={donuts.orders?.total || '0'}
          onViewAll={() => setIsOrderStatusModalOpen(true)}
          items={donuts.orders?.items || []}
        />
      </div>

      {/* Row 4: Two Recent Activity Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5 sm:gap-4 lg:gap-5 items-stretch">
        <RecentUsersTable
          users={recentUsers}
          loading={loading}
          onViewAll={() => setIsRecentUsersModalOpen(true)}
        />
        <RecentOrdersTable
          orders={recentOrders}
          loading={loading}
          onViewAll={() => setIsRecentOrdersModalOpen(true)}
        />
      </div>

      {/* Modals Window Boxes */}
      <KycStatusModal
        isOpen={isKycModalOpen}
        onClose={() => setIsKycModalOpen(false)}
      />

      <OrderStatusModal
        isOpen={isOrderStatusModalOpen}
        onClose={() => setIsOrderStatusModalOpen(false)}
      />

      <PayoutRequestsModal
        isOpen={isPayoutModalOpen}
        onClose={() => setIsPayoutModalOpen(false)}
      />

      <RecentOrdersModal
        isOpen={isRecentOrdersModalOpen}
        onClose={() => setIsRecentOrdersModalOpen(false)}
      />

      <RecentUsersModal
        isOpen={isRecentUsersModalOpen}
        onClose={() => setIsRecentUsersModalOpen(false)}
      />

      <AdminToastPortal toast={toast} onClose={dismissToast} />
    </div>
  );
}
