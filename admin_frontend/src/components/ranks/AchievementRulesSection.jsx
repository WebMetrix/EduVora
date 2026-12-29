import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  RotateCcw,
  Plus,
  Trophy,
  Users,
  Layers,
  TrendingUp,
  Star,
  Award,
  Calendar,
  Gem,
  ShoppingCart,
  GitBranch,
  Crown,
  Gift,
  Pencil,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import AchievementRulesStatsCards from './AchievementRulesStatsCards';
import AchievementRuleFormModal from './AchievementRuleFormModal';
import DeleteAchievementRuleModal from './DeleteAchievementRuleModal';
import {
  fetchAchievementRules,
  createAchievement,
  updateAchievement,
  duplicateAchievement,
  deleteAchievement,
} from '../../redux/slices/rankSlice';

const TYPE_PILLS = {
  Purchase: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Referral: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Network: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Business: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Rank: 'bg-purple-50 text-purple-700 border-purple-200/70',
  Milestone: 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
};

const TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Purchase', value: 'Purchase' },
  { label: 'Referral', value: 'Referral' },
  { label: 'Network', value: 'Network' },
  { label: 'Business', value: 'Business' },
  { label: 'Rank', value: 'Rank' },
  { label: 'Milestone', value: 'Milestone' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

function RuleBadge({ iconType }) {
  switch (iconType) {
    case 'users':
      return (
        <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
          <Users className="w-4.5 h-4.5" />
        </div>
      );
    case 'layers':
      return (
        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0">
          <Layers className="w-4.5 h-4.5" />
        </div>
      );
    case 'chart':
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
          <TrendingUp className="w-4.5 h-4.5" />
        </div>
      );
    case 'star':
      return (
        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-500 flex items-center justify-center shrink-0">
          <Star className="w-4.5 h-4.5 fill-amber-400" />
        </div>
      );
    case 'medal':
      return (
        <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-200/80 text-violet-600 flex items-center justify-center shrink-0">
          <Award className="w-4.5 h-4.5" />
        </div>
      );
    case 'calendar':
      return (
        <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
          <Calendar className="w-4.5 h-4.5" />
        </div>
      );
    case 'diamond':
      return (
        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center shrink-0">
          <Gem className="w-4.5 h-4.5" />
        </div>
      );
    default:
      return (
        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-500 flex items-center justify-center shrink-0">
          <Trophy className="w-4.5 h-4.5" />
        </div>
      );
  }
}

function CriteriaIcon({ criteriaIcon }) {
  switch (criteriaIcon) {
    case 'cart':
      return <ShoppingCart className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    case 'tree':
      return <GitBranch className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    case 'layers':
      return <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    case 'crown':
      return <Crown className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    case 'calendar':
      return <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    case 'trophy':
      return <Trophy className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
    default:
      return <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
  }
}

export default function AchievementRulesSection({ onToast }) {
  const dispatch = useDispatch();
  const {
    achievementRules = [],
    achievementRulesStats = {},
    achievementRulesPagination = { page: 1, limit: 8, total: 0, totalPages: 1 },
  } = useSelector((state) => state.rank);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const [ruleForm, setRuleForm] = useState({
    isOpen: false,
    mode: 'create',
    rule: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(
      fetchAchievementRules({
        search: searchQuery,
        type: typeFilter,
        status: statusFilter,
        page,
        limit: itemsPerPage,
      })
    );
  }, [dispatch, searchQuery, typeFilter, statusFilter, page]);

  const reloadRules = () =>
    dispatch(
      fetchAchievementRules({
        search: searchQuery,
        type: typeFilter,
        status: statusFilter,
        page,
        limit: itemsPerPage,
      })
    );

  const totalRecords = Number(achievementRulesPagination.total ?? achievementRules.length);
  const totalPages = Math.max(1, Number(achievementRulesPagination.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = achievementRules;

  const handleSaveRule = async (payload) => {
    try {
      const categoryByType = {
        Purchase: 1,
        Referral: 2,
        Network: 2,
        Business: 3,
        Rank: 4,
        Milestone: 2,
      };
      const firstCond = payload.conditions?.[0] || {};
      const requestBody = {
        achievementId: payload.achievementId,
        name: payload.name,
        description: payload.description,
        criteria: payload.criteriaText || payload.description,
        categoryId: payload.categoryId || categoryByType[payload.type] || 1,
        criteriaType: firstCond.criteria || payload.type,
        targetValue: firstCond.value || payload.targetValue || 1,
        reward: payload.reward,
        iconType: payload.iconType,
        status: payload.status,
      };

      if (ruleForm.mode === 'edit' && (payload.achievementId || payload.id)) {
        await dispatch(updateAchievement(requestBody)).unwrap();
        onToast?.('success', `Achievement rule "${payload.name}" updated successfully.`);
      } else {
        await dispatch(createAchievement(requestBody)).unwrap();
        onToast?.('success', `Achievement rule "${payload.name}" created successfully.`);
      }
      await reloadRules();
    } catch (err) {
      onToast?.('error', err || 'Unable to save achievement rule.');
    }
  };

  const handleDuplicate = async (rule) => {
    try {
      await dispatch(duplicateAchievement(rule.achievementId || rule.id)).unwrap();
      await reloadRules();
      onToast?.('success', `Duplicated "${rule.name}" rule.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to duplicate rule.');
    }
  };

  const handleConfirmDelete = async (rule) => {
    try {
      const res = await dispatch(deleteAchievement(rule.achievementId || rule.id)).unwrap();
      await reloadRules();
      onToast?.('success', res?.message || `Deleted "${rule.name}" rule.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to delete rule.');
    }
  };

  const handleToggleStatus = async (rule) => {
    const nextStatus = rule.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await dispatch(
        updateAchievement({
          achievementId: rule.achievementId || rule.id,
          status: nextStatus,
        })
      ).unwrap();
      await reloadRules();
      onToast?.('success', `"${rule.name}" marked as ${nextStatus}.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to update rule status.');
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setStatusFilter('all');
    setPage(1);
  };

  const startRow = totalRecords === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endRow = Math.min(safePage * itemsPerPage, totalRecords);
  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Summary KPI Cards */}
      <AchievementRulesStatsCards
        totalRules={achievementRulesStats.totalRules ?? achievementRules.length}
        activeRules={achievementRulesStats.activeRules ?? 0}
        inactiveRules={achievementRulesStats.inactiveRules ?? 0}
        totalAchievements={achievementRulesStats.totalAchievements ?? 0}
      />

      {/* Row 2: Main Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header Row */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 pt-4 pb-3 border-b border-slate-100">
          <h3 className="text-[16px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
            Achievement Rules
          </h3>

          <button
            type="button"
            onClick={() => setRuleForm({ isOpen: true, mode: 'create', rule: null })}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="relative z-20 px-4 sm:px-5 py-3 border-b border-slate-100 bg-slate-50/40">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by achievement name, type or keyword..."
                className="w-full h-[38px] pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-[140px] sm:flex-initial">
                <span className="text-[12px] font-bold text-slate-600 whitespace-nowrap">
                  Type
                </span>
                <div className="w-full sm:w-[155px]">
                  <CustomSelect
                    options={TYPE_OPTIONS}
                    value={typeFilter}
                    onChange={(val) => {
                      setTypeFilter(val);
                      setPage(1);
                    }}
                    buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 flex-1 min-w-[140px] sm:flex-initial">
                <span className="text-[12px] font-bold text-slate-600 whitespace-nowrap">
                  Status
                </span>
                <div className="w-full sm:w-[150px]">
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
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="w-[38px] h-[38px] rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-700 inline-flex items-center justify-center shadow-2xs transition-colors cursor-pointer shrink-0"
                title="Reset Filters"
                aria-label="Reset Filters"
              >
                <RotateCcw className="w-4 h-4" />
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
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Type</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Qualification Criteria</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Reward</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const typeCls = TYPE_PILLS[row.type] || TYPE_PILLS.Purchase;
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
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="transition-transform duration-300 group-hover/row:scale-110 shrink-0">
                            {row.iconImageUrl ? (
                              <img
                                src={row.iconImageUrl}
                                alt={row.name}
                                className="w-9 h-9 rounded-xl object-contain border border-slate-200 bg-slate-50 p-0.5"
                              />
                            ) : (
                              <RuleBadge iconType={row.iconType} />
                            )}
                          </div>
                          <div className="min-w-0 leading-snug">
                            <p className="font-extrabold text-indigo-950 group-hover/row:text-indigo-700 transition-colors truncate">
                              {row.name}
                            </p>
                            <p className="text-[11px] font-medium text-slate-500 truncate max-w-[260px]">
                              {row.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold border ${typeCls}`}
                        >
                          {row.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 font-semibold text-slate-700">
                          <CriteriaIcon criteriaIcon={row.criteriaIcon} />
                          <span>{row.criteriaText}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 font-extrabold text-slate-900">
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
                            onClick={() =>
                              setRuleForm({ isOpen: true, mode: 'edit', rule: row })
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title="Edit Rule"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(row)}
                            className="w-7 h-7 rounded-lg border border-sky-200/80 bg-white hover:bg-sky-50 text-sky-600 hover:text-sky-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title="Duplicate Rule"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="w-7 h-7 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-700 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title="Delete Rule"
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
                    No achievement rules match your search or filters.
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
              const typeCls = TYPE_PILLS[row.type] || TYPE_PILLS.Purchase;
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
                          className="w-9 h-9 rounded-xl object-contain border border-slate-200 bg-slate-50 p-0.5 shrink-0"
                        />
                      ) : (
                        <RuleBadge iconType={row.iconType} />
                      )}
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-black text-slate-900 truncate">
                          {row.name}
                        </p>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border mt-0.5 ${typeCls}`}
                        >
                          {row.type}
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

                  <p className="text-[11.5px] font-medium text-slate-500 leading-snug">
                    {row.description}
                  </p>

                  <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-700">
                    <CriteriaIcon criteriaIcon={row.criteriaIcon} />
                    <span>{row.criteriaText}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[12px] font-bold text-indigo-700 bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100/70">
                    <Gift className="w-3.5 h-3.5 shrink-0" />
                    <span>{row.reward}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRuleForm({ isOpen: true, mode: 'edit', rule: row })}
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
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-[12px] font-semibold text-slate-400">
              No achievement rules match your search or filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[12px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {totalRecords}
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

      {/* Add / Edit Achievement Rule Modal */}
      <AchievementRuleFormModal
        isOpen={ruleForm.isOpen}
        mode={ruleForm.mode}
        rule={ruleForm.rule}
        onClose={() => setRuleForm((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveRule}
        onDelete={setDeleteTarget}
      />

      {/* Delete Achievement Rule Confirmation Modal */}
      <DeleteAchievementRuleModal
        rule={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
