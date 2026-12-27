import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRanksOverview } from '../../redux/slices/rankSlice';
import {
  Home,
  Trophy,
  Award,
  Sliders,
  Settings,
  CheckCircle2,
  AlertCircle,
  Info,
  Plus,
  X,
} from 'lucide-react';
import RankStatsCards from '../../components/ranks/RankStatsCards';
import RankDistributionCard from '../../components/ranks/RankDistributionCard';
import RankProgressOverviewCard from '../../components/ranks/RankProgressOverviewCard';
import RecentAchievementsCard from '../../components/ranks/RecentAchievementsCard';
import RankProgressionTableCard from '../../components/ranks/RankProgressionTableCard';
import RankQuickActionsCard from '../../components/ranks/RankQuickActionsCard';
import MemberProgressionModal from '../../components/ranks/MemberProgressionModal';
import RecentAchievementsModal from '../../components/ranks/RecentAchievementsModal';
import RankProgressDetailsModal from '../../components/ranks/RankProgressDetailsModal';
import RankManagementSection from '../../components/ranks/RankManagementSection';
import AchievementManagementSection from '../../components/ranks/AchievementManagementSection';
import RankRulesSection from '../../components/ranks/RankRulesSection';
import AchievementRulesSection from '../../components/ranks/AchievementRulesSection';

const TABS = [
  {
    id: 'overview',
    label: 'Overview',
    pageTitle: 'Ranks & Achievements – Overview',
    path: '/ranks/overview',
    icon: Home,
    subtitle: 'Monitor rank performance, achievement progress and related activities across all users.',
  },
  {
    id: 'management',
    label: 'Rank Management',
    pageTitle: 'Rank Management',
    path: '/ranks/management',
    icon: Trophy,
    subtitle: 'Create, update and manage ranks for your platform. Set rank criteria, rewards and eligibility rules.',
  },
  {
    id: 'achievements',
    label: 'Achievement Management',
    pageTitle: 'Achievement Management',
    path: '/ranks/achievements',
    icon: Award,
    subtitle: 'Create, manage and configure user achievements and their earning criteria.',
  },
  {
    id: 'rank-rules',
    label: 'Rank Rules',
    pageTitle: 'Ranks & Achievements – Rank Rules',
    path: '/ranks/rank-rules',
    icon: Sliders,
    subtitle: 'Configure rank qualification rules, criteria and rewards for auto rank assignment.',
  },
  {
    id: 'achievement-rules',
    label: 'Achievement Rules',
    pageTitle: 'Achievement Rules',
    path: '/ranks/achievement-rules',
    icon: Settings,
    subtitle: 'Configure the criteria, conditions and rewards for achievements (badges, milestones, special goals, etc.).',
  },
];

export default function RankOverview({ defaultTab = 'overview' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { overview, error } = useSelector((state) => state.rank);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/management')) return 'management';
    if (pathname.includes('/achievements')) return 'achievements';
    if (pathname.includes('/rank-rules')) return 'rank-rules';
    if (pathname.includes('/achievement-rules')) return 'achievement-rules';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [selectedMember, setSelectedMember] = useState(null);
  const [isRecentAchievementsOpen, setIsRecentAchievementsOpen] = useState(false);
  const [isProgressDetailsOpen, setIsProgressDetailsOpen] = useState(false);
  const [createAchievementOpen, setCreateAchievementOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
    setCreateAchievementOpen(false);
  }, [location.pathname, defaultTab]);

  useEffect(() => {
    if (activeTab === 'overview') {
      dispatch(fetchRanksOverview());
    }
  }, [dispatch, activeTab]);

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

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  const goToTab = (path, tabId) => {
    setActiveTab(tabId);
    navigate(path);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Portal Toast */}
      {toast &&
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
        )}
      {/* Header + Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {currentTabConfig.pageTitle}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            {currentTabConfig.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0 sm:pt-1">
          <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
            <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
              Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to="/ranks/overview"
              onClick={() => setActiveTab('overview')}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Ranks &amp; Achievements
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-indigo-600 font-bold">{currentTabConfig.label}</span>
          </nav>

          {activeTab === 'achievements' && (
            <button
              type="button"
              onClick={() => setCreateAchievementOpen(true)}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Achievement</span>
            </button>
          )}
        </div>
      </div>

      {/* 5 Navigation Tab Cards */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="grid grid-flow-col auto-cols-max xl:grid-flow-row xl:grid-cols-5 gap-2.5 min-w-max xl:min-w-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToTab(tab.path, tab.id)}
                className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border text-[11.5px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                    : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs shadow-2xs'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-[12.5px] font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {activeTab === 'overview' ? (
        <>
          {/* Row 1: 4 Summary KPI Stat Cards */}
          <RankStatsCards kpis={overview.kpis} />

          {/* Row 2: Rank Distribution Donut + Rank Progress Overview + Recent Achievements */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-4 flex">
              <RankDistributionCard distribution={overview.rankDistribution} />
            </div>

            <div className="lg:col-span-4 flex">
              <RankProgressOverviewCard
                progressOverview={overview.rankProgressOverview}
                onViewDetails={() => setIsProgressDetailsOpen(true)}
              />
            </div>

            <div className="lg:col-span-4 flex">
              <RecentAchievementsCard
                achievements={overview.recentAchievements}
                onViewAll={() => setIsRecentAchievementsOpen(true)}
                onSelectAchievement={() => setIsRecentAchievementsOpen(true)}
              />
            </div>
          </div>

          {/* Row 3: Rank Progression (Recent) Table + Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-8 flex">
              <RankProgressionTableCard
                rows={overview.recentProgression}
                onViewAllRanks={() => goToTab('/ranks/management', 'management')}
                onSelectMember={setSelectedMember}
              />
            </div>

            <div className="lg:col-span-4 flex">
              <RankQuickActionsCard
                onNavigate={(targetPath) => {
                  const matched = TABS.find((t) => t.path === targetPath);
                  if (matched) goToTab(matched.path, matched.id);
                }}
              />
            </div>
          </div>
        </>
      ) : activeTab === 'management' ? (
        <RankManagementSection onToast={showToast} />
      ) : activeTab === 'achievements' ? (
        <AchievementManagementSection
          onToast={showToast}
          createOpen={createAchievementOpen}
          onCloseCreate={() => setCreateAchievementOpen(false)}
          onOpenRules={() => goToTab('/ranks/achievement-rules', 'achievement-rules')}
        />
      ) : activeTab === 'rank-rules' ? (
        <RankRulesSection onToast={showToast} />
      ) : (
        <AchievementRulesSection onToast={showToast} />
      )}

      {/* Member Progression Detail Modal */}
      <MemberProgressionModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
        onManageRanks={() => goToTab('/ranks/management', 'management')}
      />

      {/* Recent Achievements View All Modal */}
      <RecentAchievementsModal
        isOpen={isRecentAchievementsOpen}
        onClose={() => setIsRecentAchievementsOpen(false)}
        achievements={overview.recentAchievements}
      />

      {/* Rank Progress Breakdown Modal */}
      <RankProgressDetailsModal
        isOpen={isProgressDetailsOpen}
        onClose={() => setIsProgressDetailsOpen(false)}
        progressOverview={overview.rankProgressOverview}
        onOpenRankRules={() => goToTab('/ranks/rank-rules', 'rank-rules')}
      />
    </div>
  );
}
