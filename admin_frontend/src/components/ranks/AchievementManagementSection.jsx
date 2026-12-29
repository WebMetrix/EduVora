import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  RotateCcw,
  Trophy,
  Settings,
  BarChart2,
  Gift,
  Pencil,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import CustomSelect from '../common/CustomSelect';
import AchievementStatsCards from './AchievementStatsCards';
import AchievementBadgeIcon from './AchievementBadgeIcon';
import AchievementFormModal from './AchievementFormModal';
import DeleteAchievementModal from './DeleteAchievementModal';
import {
  fetchAchievementsList,
  createAchievement,
  updateAchievement,
  duplicateAchievement,
  deleteAchievement,
} from '../../redux/slices/rankSlice';

const CATEGORY_PILLS = {
  Sales: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Network: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Earnings: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Rank: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Onboarding: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Growth: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Performance: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Engagement: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

const STATUS_OPTIONS = [
  { label: 'Status: All', value: 'all' },
  { label: 'Status: Active', value: 'Active' },
  { label: 'Status: Inactive', value: 'Inactive' },
];

export default function AchievementManagementSection({
  onToast,
  createOpen = false,
  onCloseCreate,
  onOpenRules,
}) {
  const dispatch = useDispatch();
  const {
    achievements = [],
    achievementStats = {},
    achievementAnalytics = [],
    categories = [],
    achievementsPagination = { page: 1, limit: 6, total: 0, totalPages: 1 },
  } = useSelector((state) => state.rank);

  const [subTab, setSubTab] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    achievement: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categoryOptions = useMemo(
    () => [
      { label: 'Category: All', value: 'all' },
      ...categories.map((c) => ({
        label: c.categoryName,
        value: String(c.categoryId),
      })),
    ],
    [categories]
  );

  useEffect(() => {
    dispatch(
      fetchAchievementsList({
        search: searchQuery,
        status: statusFilter,
        categoryId: categoryFilter,
        page,
        limit: itemsPerPage,
      })
    );
  }, [dispatch, searchQuery, statusFilter, categoryFilter, page]);

  useEffect(() => {
    if (createOpen) {
      setFormState({ isOpen: true, mode: 'create', achievement: null });
    }
  }, [createOpen]);

  const reloadAchievements = () =>
    dispatch(
      fetchAchievementsList({
        search: searchQuery,
        status: statusFilter,
        categoryId: categoryFilter,
        page,
        limit: itemsPerPage,
      })
    );

  const totalRecords = Number(achievementsPagination.total ?? achievements.length);
  const totalPages = Math.max(1, Number(achievementsPagination.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = achievements;

  const analyticsData = useMemo(
    () => achievementAnalytics || [],
    [achievementAnalytics]
  );

  const handleCloseForm = () => {
    setFormState((prev) => ({ ...prev, isOpen: false }));
    onCloseCreate?.();
  };

  const handleOpenEdit = (item) => {
    setFormState({ isOpen: true, mode: 'edit', achievement: item });
  };

  const handleSave = async (payload) => {
    try {
      if (formState.mode === 'edit' && (payload.achievementId || payload.id)) {
        await dispatch(updateAchievement(payload)).unwrap();
        onToast?.('success', `"${payload.name}" achievement updated successfully.`);
      } else {
        await dispatch(createAchievement(payload)).unwrap();
        onToast?.('success', `"${payload.name}" achievement created successfully.`);
      }
      await reloadAchievements();
    } catch (err) {
      onToast?.('error', err || 'Unable to save achievement.');
    }
  };

  const handleDuplicate = async (item) => {
    try {
      await dispatch(duplicateAchievement(item.achievementId || item.id)).unwrap();
      await reloadAchievements();
      onToast?.('success', `Duplicated "${item.name}" achievement.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to duplicate achievement.');
    }
  };

  const handleConfirmDelete = async (item) => {
    try {
      const res = await dispatch(deleteAchievement(item.achievementId || item.id)).unwrap();
      await reloadAchievements();
      onToast?.('success', res?.message || `"${item.name}" achievement deleted.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to delete achievement.');
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await dispatch(
        updateAchievement({
          achievementId: item.achievementId || item.id,
          status: nextStatus,
        })
      ).unwrap();
      await reloadAchievements();
      onToast?.('success', `"${item.name}" marked as ${nextStatus}.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to update achievement status.');
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setPage(1);
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);
  const startRow = totalRecords === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endRow = Math.min(safePage * itemsPerPage, totalRecords);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Summary KPI Stat Cards */}
      <AchievementStatsCards stats={achievementStats} />

      {/* Row 2: Sub-tabs Switcher + Mobile Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="overflow-x-auto no-scrollbar py-1 -my-1">
          <div className="inline-flex items-center p-1 rounded-2xl bg-white/95 border border-slate-200/80 shadow-2xs min-w-max">
            <button
              type="button"
              onClick={() => setSubTab('list')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-bold transition-all cursor-pointer ${
                subTab === 'list'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                  : 'text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/50'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Achievements</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenRules?.()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-bold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span>Achievement Rules</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('analytics')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-bold transition-all cursor-pointer ${
                subTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                  : 'text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/50'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 shrink-0" />
              <span>Achievement Analytics</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFormState({ isOpen: true, mode: 'create', achievement: null })}
          className="sm:hidden inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {subTab === 'analytics' ? (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group space-y-4">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900">
                Achievements Earned by Category
              </h3>
              <p className="text-[12px] font-medium text-slate-500">
                Breakdown of cumulative member unlocks across achievement categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubTab('list')}
              className="px-3.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 text-[12px] font-bold hover:bg-indigo-100/70 transition-colors cursor-pointer"
            >
              Back to List
            </button>
          </div>

          <div className="relative z-10 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11.5 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                />
                <Bar dataKey="earned" name="Members Earned" fill="#4F46E5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        /* Main Filter + Table Container */
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          {/* Filter Toolbar */}
          <div className="relative z-20 p-3.5 sm:p-4 border-b border-slate-100 bg-slate-50/40">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              {/* Search */}
              <div className="sm:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search achievement by name, ID or criteria..."
                  className="w-full h-[38px] pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              {/* Status Filter */}
              <div className="sm:col-span-3">
                <CustomSelect
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={(val) => {
                    setStatusFilter(val);
                    setPage(1);
                  }}
                  buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
                />
              </div>

              {/* Category Filter */}
              <div className="sm:col-span-3">
                <CustomSelect
                  options={categoryOptions}
                  value={categoryFilter}
                  value={categoryFilter}
                  onChange={(val) => {
                    setCategoryFilter(val);
                    setPage(1);
                  }}
                  buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
                />
              </div>

              {/* Reset Button */}
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold shadow-2xs transition-all cursor-pointer shrink-0"
                  title="Reset Filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 pl-5 pr-2 whitespace-nowrap">#</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Achievement Name</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Category</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Criteria (Summary)</th>
                  <th className="py-3.5 px-3 whitespace-nowrap">Reward / Benefit</th>
                  <th className="py-3.5 px-3 text-center whitespace-nowrap">Status</th>
                  <th className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((row, idx) => {
                    const catCls = CATEGORY_PILLS[row.category] || CATEGORY_PILLS.Onboarding;
                    const isActive = row.status === 'Active';
                    return (
                      <tr
                        key={row.id}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-3.5 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * itemsPerPage + idx + 1}
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="transition-transform duration-300 group-hover/row:scale-110 shrink-0">
                              {row.iconImageUrl ? (
                                <img
                                  src={row.iconImageUrl}
                                  alt={row.name}
                                  className="w-8 h-8 rounded-xl object-contain border border-slate-200 bg-slate-50 p-0.5"
                                />
                              ) : (
                                <AchievementBadgeIcon iconType={row.iconType} size={32} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="font-extrabold text-indigo-950 group-hover/row:text-indigo-700 transition-colors whitespace-nowrap">
                                {row.name}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold border ${catCls}`}
                          >
                            {row.category}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 font-medium text-slate-700 max-w-[270px] leading-snug">
                          {row.criteriaSummary}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 font-bold text-slate-800">
                            <Gift className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>{row.reward}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(row)}
                            title="Click to toggle status"
                            className={`inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all hover:scale-105 ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                : 'bg-rose-50 text-rose-700 border-rose-200/80'
                            }`}
                          >
                            {row.status}
                          </button>
                        </td>

                        <td className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(row)}
                              className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                              title="Edit Achievement"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(row)}
                              className="w-7 h-7 rounded-lg border border-sky-200/80 bg-white hover:bg-sky-50 text-sky-600 hover:text-sky-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                              title="Duplicate Achievement"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="w-7 h-7 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-700 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                              title="Delete Achievement"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                      No achievements match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-3">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row) => {
                const catCls = CATEGORY_PILLS[row.category] || CATEGORY_PILLS.Onboarding;
                const isActive = row.status === 'Active';
                return (
                  <div
                    key={row.id}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {row.iconImageUrl ? (
                          <img
                            src={row.iconImageUrl}
                            alt={row.name}
                            className="w-8 h-8 rounded-xl object-contain border border-slate-200 bg-slate-50 p-0.5 shrink-0"
                          />
                        ) : (
                          <AchievementBadgeIcon iconType={row.iconType} size={34} />
                        )}
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-black text-slate-900 truncate">
                            {row.name}
                          </p>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border mt-0.5 ${catCls}`}
                          >
                            {row.category}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(row)}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold border shrink-0 ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                            : 'bg-rose-50 text-rose-700 border-rose-200/80'
                        }`}
                      >
                        {row.status}
                      </button>
                    </div>

                    <p className="text-[12px] font-medium text-slate-700 leading-snug">
                      {row.criteriaSummary}
                    </p>

                    <div className="flex items-center gap-2 text-[12px] font-bold text-indigo-700 bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100/70">
                      <Gift className="w-3.5 h-3.5 shrink-0" />
                      <span>{row.reward}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(row)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(row)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-sky-200 bg-sky-50/50 text-sky-700 text-[11.5px] font-bold cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(row)}
                        className="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/50 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-[12px] font-semibold text-slate-400">
                No achievements match your current filters.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[12px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {totalRecords} achievements
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 hover:text-indigo-600 inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`w-8 h-8 rounded-lg text-[12px] font-bold inline-flex items-center justify-center border transition-all cursor-pointer ${
                    num === safePage
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 hover:text-indigo-600 inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Achievement Modal */}
      <AchievementFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialAchievement={formState.achievement}
        onClose={handleCloseForm}
        onSave={handleSave}
        onDelete={setDeleteTarget}
      />

      {/* Delete Achievement Modal */}
      <DeleteAchievementModal
        achievement={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
