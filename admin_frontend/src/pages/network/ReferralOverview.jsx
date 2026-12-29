import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle } from 'lucide-react';
import DateRangePicker from '../../components/common/DateRangePicker';
import ReferralOverviewStats from '../../components/network/ReferralOverviewStats';
import ReferralGrowthChart from '../../components/network/ReferralGrowthChart';
import UserStatusDistributionCard from '../../components/network/UserStatusDistributionCard';
import ReferralLevelBarChart from '../../components/network/ReferralLevelBarChart';
import ReferralHealthCard from '../../components/network/ReferralHealthCard';
import ReferralQuickActionsCard from '../../components/network/ReferralQuickActionsCard';
import ReferralLevelTable from '../../components/network/ReferralLevelTable';
import { fetchReferralOverview } from '../../redux/slices/networkSlice';

export default function ReferralOverview() {
  const dispatch = useDispatch();
  const { overview, loadingOverview, error } = useSelector((state) => state.network);

  const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    dispatch(fetchReferralOverview({ dateRange }));
  }, [dispatch, dateRange]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header Row matching screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
        {/* Left: Title & Subtitle */}
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Network & Referrals
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Get a complete view of the platform's referral structure and performance.
          </p>
        </div>

        {/* Right: Breadcrumbs & Date Filter */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
            <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
              Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <span className="hover:text-indigo-600 transition-colors">Network & Referrals</span>
            <span className="text-slate-300">/</span>
            <span className="text-indigo-600 font-bold">Referral Overview</span>
          </nav>

          {/* Date Picker Button */}
          <DateRangePicker
            variant="header"
            value={dateRange}
            onChange={setDateRange}
            placeholder="All Time"
            clearable
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Row 1: 4 Stat Counter Cards */}
      <ReferralOverviewStats kpis={overview.kpis} loading={loadingOverview} />

      {/* Row 2: 2 Visual Analytics Charts (Referral Growth Trend + User Status Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col h-full">
          <ReferralGrowthChart trend={overview.trend} />
        </div>
        <div className="lg:col-span-5 flex flex-col h-full">
          <UserStatusDistributionCard kpis={overview.kpis} />
        </div>
      </div>

      {/* Row 3: 3 Grid Cards (Referral Level Distribution + Referral Health + Quick Actions) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Referral Level Distribution Bar Chart */}
        <div className="md:col-span-1 lg:col-span-4 flex flex-col h-full">
          <ReferralLevelBarChart kpis={overview.kpis} />
        </div>

        {/* Referral Health Progress Card */}
        <div className="md:col-span-1 lg:col-span-4 flex flex-col h-full">
          <ReferralHealthCard health={overview.health} />
        </div>

        {/* Quick Actions Card */}
        <div className="md:col-span-2 lg:col-span-4 flex flex-col h-full">
          <ReferralQuickActionsCard />
        </div>
      </div>

      {/* Row 4: Referral Overview by Level Table */}
      <ReferralLevelTable levels={overview.levels} />
    </div>
  );
}
