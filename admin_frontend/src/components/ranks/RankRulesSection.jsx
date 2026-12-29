import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Filter,
  Users,
  Layers,
  Gift,
  Pencil,
  Copy,
  Trash2,
  Zap,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { RankBadge } from './RankProgressionTableCard';
import RankRulesStatsCards from './RankRulesStatsCards';
import RankRuleFormModal from './RankRuleFormModal';
import DeleteRankRuleModal from './DeleteRankRuleModal';
import {
  fetchRankRules,
  saveRankRule,
  duplicateRankRule,
  deleteRank,
} from '../../redux/slices/rankSlice';

const STATUS_OPTIONS = [
  { label: 'Status: All', value: 'all' },
  { label: 'Status: Active', value: 'Active' },
  { label: 'Status: Inactive', value: 'Inactive' },
];

export default function RankRulesSection({ onToast }) {
  const dispatch = useDispatch();
  const {
    rankRules = [],
    rankRulesStats = {},
    rankRulesPagination = { page: 1, limit: 5, total: 0, totalPages: 1 },
  } = useSelector((state) => state.rank);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const [selectedRuleId, setSelectedRuleId] = useState(null);
  const [ruleForm, setRuleForm] = useState({
    isOpen: false,
    mode: 'edit',
    rule: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(
      fetchRankRules({
        search: searchQuery,
        status: statusFilter,
        page,
        limit: itemsPerPage,
      })
    );
  }, [dispatch, searchQuery, statusFilter, page]);

  const reloadRules = () =>
    dispatch(
      fetchRankRules({
        search: searchQuery,
        status: statusFilter,
        page,
        limit: itemsPerPage,
      })
    );

  const filteredRules = rankRules;

  useEffect(() => {
    if (!filteredRules.length) {
      setSelectedRuleId(null);
      return;
    }
    if (!filteredRules.some((r) => r.id === selectedRuleId)) {
      setSelectedRuleId(filteredRules[0].id);
    }
  }, [filteredRules, selectedRuleId]);

  const selectedRule = useMemo(
    () =>
      filteredRules.find((r) => r.id === selectedRuleId) ||
      filteredRules[0] ||
      null,
    [filteredRules, selectedRuleId]
  );

  const totalRecords = Number(rankRulesPagination.total ?? filteredRules.length);
  const totalPages = Math.max(1, Number(rankRulesPagination.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const paginatedRules = filteredRules;

  const handleSaveRule = async (payload) => {
    try {
      await dispatch(saveRankRule(payload)).unwrap();
      await reloadRules();
      onToast?.(
        'success',
        ruleForm.mode === 'edit'
          ? `Rank rule for "${payload.rankName}" updated successfully.`
          : `Rank rule for "${payload.rankName}" created successfully.`
      );
    } catch (err) {
      onToast?.('error', err || 'Unable to save rank rule.');
    }
  };

  const handleDuplicate = async (rule) => {
    try {
      await dispatch(duplicateRankRule(rule.rankId || rule.id)).unwrap();
      await reloadRules();
      onToast?.('success', `Duplicated rank rule for "${rule.rankName}".`);
    } catch (err) {
      onToast?.('error', err || 'Unable to duplicate rank rule.');
    }
  };

  const handleConfirmDelete = async (rule) => {
    try {
      const res = await dispatch(deleteRank(rule.rankId || rule.id)).unwrap();
      await reloadRules();
      onToast?.('success', res?.message || `Deleted rank rule for "${rule.rankName}".`);
    } catch (err) {
      onToast?.('error', err || 'Unable to delete rank rule.');
    }
  };

  const handleToggleStatus = async (rule) => {
    const nextStatus = rule.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await dispatch(saveRankRule({ ...rule, status: nextStatus })).unwrap();
      await reloadRules();
      onToast?.('success', `"${rule.rankName}" rule marked as ${nextStatus}.`);
    } catch (err) {
      onToast?.('error', err || 'Unable to update rank rule status.');
    }
  };

  const startRow = totalRecords === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endRow = Math.min(safePage * itemsPerPage, totalRecords);
  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Summary KPI Cards */}
      <RankRulesStatsCards
        totalRanks={rankRulesStats.totalRanks ?? rankRules.length}
        activeRules={rankRulesStats.activeRules ?? 0}
        autoAssignmentEnabled={rankRulesStats.autoAssignmentEnabled ?? false}
        totalRewards={rankRulesStats.totalRewards ?? 0}
      />

      {/* Row 2: Master–Detail Split (8 cols Left Table + 4 cols Right Details Panel) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Rank Rules Table Card */}
        <div className="xl:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          {/* Card Header + Search & Filter */}
          <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100">
            <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
              Rank Rules
            </h3>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto">
              <div className="relative w-full sm:w-[225px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by rank name..."
                  className="w-full h-[36px] pl-9 pr-3 rounded-xl border border-slate-200/90 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              {showFilters && (
                <div className="w-[140px]">
                  <CustomSelect
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onChange={(val) => {
                      setStatusFilter(val);
                      setPage(1);
                    }}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  showFilters || statusFilter !== 'all'
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-2xs'
                    : 'border-slate-200/90 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
                title="Filter Rank Rules"
              >
                <Filter className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setRuleForm({ isOpen: true, mode: 'create', rule: null })}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Rule</span>
              </button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 pl-5 pr-2 whitespace-nowrap">#</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Rank Name</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Qualification Criteria</th>
                  <th className="py-3 px-2.5 whitespace-nowrap">Reward</th>
                  <th className="py-3 px-2.5 text-center whitespace-nowrap">Status</th>
                  <th className="py-3 pl-2.5 pr-5 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
                {paginatedRules.length > 0 ? (
                  paginatedRules.map((row, idx) => {
                    const isSelected = selectedRule?.id === row.id;
                    const isActive = row.status === 'Active';
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedRuleId(row.id)}
                        className={`group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer ${
                          isSelected ? 'bg-amber-50/45' : ''
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * itemsPerPage + idx + 1}
                        </td>

                        <td className="py-3.5 px-2.5 whitespace-nowrap">
                          <RankBadge rank={row.rankName} />
                        </td>

                        <td className="py-3.5 px-2.5">
                          <div className="space-y-1 text-[11.5px] font-medium text-slate-700 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span>
                                Direct Referrals:{' '}
                                <strong className="text-slate-900">≥ {row.directReferrals}</strong>
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span>
                                Team Business:{' '}
                                <strong className="text-slate-900">
                                  ≥ ₹ {Number(row.teamBusiness || 0).toLocaleString('en-IN')}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-2.5 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 font-extrabold text-slate-900 tabular-nums">
                            <Gift className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>₹ {Number(row.rewardValue || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-2.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStatus(row);
                            }}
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

                        <td className="py-3.5 pl-2.5 pr-5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRuleForm({ isOpen: true, mode: 'edit', rule: row });
                              }}
                              className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                              title="Edit Rule"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicate(row);
                              }}
                              className="w-7 h-7 rounded-lg border border-sky-200/80 bg-white hover:bg-sky-50 text-sky-600 hover:text-sky-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                              title="Duplicate Rule"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTarget(row);
                              }}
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
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                      No rank rules match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-3">
            {paginatedRules.length > 0 ? (
              paginatedRules.map((row) => {
                const isSelected = selectedRule?.id === row.id;
                const isActive = row.status === 'Active';
                return (
                  <div
                    key={row.id}
                    onClick={() => setSelectedRuleId(row.id)}
                    className={`p-3.5 rounded-2xl border transition-all space-y-2.5 cursor-pointer ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-50/25 shadow-sm'
                        : 'border-slate-200/80 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                      <RankBadge rank={row.rankName} />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleStatus(row);
                        }}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold border ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                            : 'bg-rose-50 text-rose-700 border-rose-200/80'
                        }`}
                      >
                        {row.status}
                      </button>
                    </div>

                    <div className="space-y-1 text-[11.5px] font-medium text-slate-700">
                      <p>
                        Direct Referrals: <strong>≥ {row.directReferrals}</strong>
                      </p>
                      <p>
                        Team Business:{' '}
                        <strong>≥ ₹ {Number(row.teamBusiness || 0).toLocaleString('en-IN')}</strong>
                      </p>
                      <p className="text-indigo-700 font-bold">
                        Reward: ₹ {Number(row.rewardValue || 0).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRuleForm({ isOpen: true, mode: 'edit', rule: row });
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicate(row);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-sky-200 bg-sky-50/50 text-sky-700 text-[11.5px] font-bold cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(row);
                        }}
                        className="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/50 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
                No rank rules match your search or filters.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 bg-slate-50/40 mt-auto">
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

        {/* Right: Rank Rule Details Panel */}
        <div className="xl:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <h3 className="text-[15px] sm:text-[16px] font-black text-indigo-950 tracking-tight">
                Rank Rule Details
              </h3>
            </div>
            {selectedRule && (
              <button
                type="button"
                onClick={() => setRuleForm({ isOpen: true, mode: 'edit', rule: selectedRule })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200/80 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-700 text-[11px] font-bold transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}
          </div>

          {selectedRule ? (
            <div className="relative z-10 space-y-3 pt-3.5 flex-1">
              {/* Selected Rank Header Banner */}
              <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/90">
                <RankBadge rank={selectedRule.rankName} />
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                    selectedRule.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                      : 'bg-rose-50 text-rose-700 border-rose-200/80'
                  }`}
                >
                  {selectedRule.status}
                </span>
              </div>

              {/* Detail Key-Value Rows */}
              <div className="divide-y divide-slate-100 text-[12px]">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Users className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Direct Referrals</span>
                  </span>
                  <span className="font-black text-slate-900 tabular-nums">
                    ≥ {selectedRule.directReferrals}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Team Business Volume</span>
                  </span>
                  <span className="font-black text-slate-900 tabular-nums">
                    ≥ ₹ {Number(selectedRule.teamBusiness || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Gift className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Reward Type</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200/70 text-[11px] font-bold text-slate-700">
                    {selectedRule.rewardType}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Gift className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Reward Value</span>
                  </span>
                  <span className="font-black text-slate-900 tabular-nums">
                    ₹ {Number(selectedRule.rewardValue || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Zap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Auto Assignment</span>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                      selectedRule.autoAssignment
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {selectedRule.autoAssignment ? 'Yes' : 'No'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Rule Last Updated</span>
                  </span>
                  <span className="font-bold text-slate-800 text-right">
                    {selectedRule.lastUpdated}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-[12px] font-semibold text-slate-400">
              Select a rank rule to inspect details.
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Rank Rule Modal */}
      <RankRuleFormModal
        isOpen={ruleForm.isOpen}
        mode={ruleForm.mode}
        rule={ruleForm.rule}
        nextRankOrder={rankRules.length + 1}
        onClose={() => setRuleForm((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveRule}
        onDelete={setDeleteTarget}
      />

      {/* Delete Rank Rule Confirmation Modal */}
      <DeleteRankRuleModal
        rule={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
