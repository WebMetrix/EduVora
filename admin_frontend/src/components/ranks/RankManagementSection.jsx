import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Plus,
  Users,
  IndianRupee,
  BadgeCheck,
  Gift,
  Check,
  XCircle,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import RankEmblem from './RankEmblem';
import RankManagementStatsCards from './RankManagementStatsCards';
import RankFormModal from './RankFormModal';
import EditRankModal from './EditRankModal';
import DeleteRankModal from './DeleteRankModal';
import {
  fetchRanksList,
  createRank,
  updateRank,
  deleteRank,
} from '../../redux/slices/rankSlice';

const CATEGORY_PILLS = {
  Entry: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Growth: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Leader: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Elite: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const CATEGORY_OPTIONS = [
  { label: 'All Categories', value: 'all' },
  { label: 'Entry', value: 'Entry' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Leader', value: 'Leader' },
  { label: 'Elite', value: 'Elite' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
];

export default function RankManagementSection({ onToast }) {
  const dispatch = useDispatch();
  const {
    ranks = [],
    managementStats = {},
    ranksPagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  } = useSelector((state) => state.rank);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(
      fetchRanksList({
        search: searchQuery,
        status: statusFilter,
        category: categoryFilter,
        page,
        limit: pageSize,
      })
    );
  }, [dispatch, searchQuery, statusFilter, categoryFilter, page, pageSize]);

  const reloadRanks = () =>
    dispatch(
      fetchRanksList({
        search: searchQuery,
        status: statusFilter,
        category: categoryFilter,
        page,
        limit: pageSize,
      })
    );

  const totalPages = Math.max(1, Number(ranksPagination.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const paginatedRanks = ranks;

  const handleOpenCreate = () => {
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (rank) => {
    setEditTarget(rank);
  };

  const handleCreateRank = async (payload) => {
    try {
      await dispatch(createRank(payload)).unwrap();
      await reloadRanks();
      onToast?.('success', `"${payload.name}" rank added successfully.`);
    } catch (err) {
      onToast?.('error', err || 'Failed to add rank.');
    }
  };

  const handleUpdateRank = async (payload) => {
    try {
      await dispatch(updateRank(payload)).unwrap();
      await reloadRanks();
      onToast?.('success', `"${payload.name}" rank updated successfully.`);
    } catch (err) {
      onToast?.('error', err || 'Failed to update rank.');
    }
  };

  const handleConfirmDelete = async (rank) => {
    try {
      const res = await dispatch(deleteRank(rank.rankId || rank.id)).unwrap();
      await reloadRanks();
      onToast?.('success', res?.message || `"${rank.name}" rank removed.`);
    } catch (err) {
      onToast?.('error', err || 'Failed to remove rank.');
    }
  };

  const handleToggleStatus = async (rank) => {
    const nextStatus = rank.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await dispatch(updateRank({ ...rank, status: nextStatus })).unwrap();
      await reloadRanks();
      onToast?.('success', `"${rank.name}" rank marked as ${nextStatus}.`);
    } catch (err) {
      onToast?.('error', err || 'Failed to toggle rank status.');
    }
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Summary Stat Cards */}
      <RankManagementStatsCards
        totalRanks={managementStats.totalRanks ?? ranks.length}
        membersWithRank={managementStats.membersWithRank ?? 0}
        thisMonthUpgrades={managementStats.thisMonthUpgrades ?? 0}
        thisMonthDowngrades={managementStats.thisMonthDowngrades ?? 0}
      />

      {/* Row 2: Filter Toolbar */}
      <div className="relative z-20 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_28px_rgb(99,102,241,0.10)] hover:border-indigo-200 transition-all duration-300">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
            {/* Search by Rank Name */}
            <div className="sm:col-span-5 flex flex-col justify-end">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by Rank Name"
                  className="w-full h-[38px] pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
              <CustomSelect
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 transition-colors text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>

            {/* Rank Category Filter */}
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Rank Category
              </label>
              <CustomSelect
                options={CATEGORY_OPTIONS}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setPage(1);
                }}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 transition-colors text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-1.5 h-[38px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rank</span>
          </button>
        </div>
      </div>

      {/* Row 3: Ranks Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 pl-5 pr-2 whitespace-nowrap">#</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Rank Name</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Rank Badge</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Category</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Qualification Criteria</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Rewards / Benefits</th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">Members</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
              {paginatedRanks.length > 0 ? (
                paginatedRanks.map((row, idx) => {
                  const categoryCls = CATEGORY_PILLS[row.category] || CATEGORY_PILLS.Entry;
                  const isActive = row.status === 'Active';
                  return (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3.5 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>

                      <td className="py-3.5 px-3 font-extrabold text-indigo-950 group-hover/row:text-indigo-700 transition-colors whitespace-nowrap">
                        {row.name}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex justify-center transition-transform duration-300 group-hover/row:scale-110">
                          {row.badgeImageUrl ? (
                            <img
                              src={row.badgeImageUrl}
                              alt={`${row.name} Badge`}
                              className="w-9 h-9 object-contain"
                            />
                          ) : (
                            <RankEmblem theme={row.badgeTheme || row.name} size={38} />
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold border ${categoryCls}`}
                        >
                          {row.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-1 text-[11.5px] font-medium text-slate-700 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>
                              Direct Referrals: <strong className="text-slate-900">≥ {row.directReferrals}</strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <IndianRupee className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>
                              Min Business:{' '}
                              <strong className="text-slate-900">
                                ≥ ₹ {Number(row.minimumBusiness || 0).toLocaleString('en-IN')}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <BadgeCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>
                              Qualified Directs:{' '}
                              <strong className="text-slate-900">≥ {row.packagePurchase}</strong>
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <Gift className="w-4 h-4" />
                          </div>
                          <ul className="space-y-0.5 text-[11.5px] font-medium text-slate-700">
                            {(row.rewards || []).map((reward, rIdx) => (
                              <li key={rIdx} className="flex items-center gap-1.5 whitespace-nowrap">
                                <span className="w-1 h-1 rounded-full bg-indigo-500 shrink-0" />
                                <span>{reward}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-black text-slate-900 tabular-nums whitespace-nowrap">
                        {Number(row.members || 0).toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(row)}
                          title="Click to toggle status"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all hover:scale-105 ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                              : 'bg-rose-50 text-rose-700 border-rose-200/80'
                          }`}
                        >
                          {isActive ? (
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          <span>{row.status}</span>
                        </button>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(row)}
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title="Edit Rank"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="w-7 h-7 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-700 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                            title="Delete Rank"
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
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold">
                    No ranks match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-3">
          {paginatedRanks.length > 0 ? (
            paginatedRanks.map((row) => {
              const categoryCls = CATEGORY_PILLS[row.category] || CATEGORY_PILLS.Entry;
              const isActive = row.status === 'Active';
              return (
                <div
                  key={row.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {row.badgeImageUrl ? (
                        <img
                          src={row.badgeImageUrl}
                          alt={`${row.name} Badge`}
                          className="w-9 h-9 object-contain shrink-0"
                        />
                      ) : (
                        <RankEmblem theme={row.badgeTheme || row.name} size={36} />
                      )}
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-black text-slate-900 truncate">
                          {row.name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${categoryCls}`}
                          >
                            {row.category}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                            {Number(row.members || 0).toLocaleString('en-IN')} members
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(row)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-bold border shrink-0 ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-rose-50 text-rose-700 border-rose-200/80'
                      }`}
                    >
                      {isActive ? <Check className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>{row.status}</span>
                    </button>
                  </div>

                  <div className="space-y-1 text-[11.5px] font-medium text-slate-700">
                    <p>Direct Referrals: <strong>≥ {row.directReferrals}</strong></p>
                    <p>Min Business: <strong>≥ ₹ {Number(row.minimumBusiness || 0).toLocaleString('en-IN')}</strong></p>
                    <p>Qualified Directs: <strong>≥ {row.packagePurchase}</strong></p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Rewards / Benefits
                    </span>
                    <ul className="space-y-0.5 text-[11.5px] font-semibold text-slate-700">
                      {(row.rewards || []).map((reward, rIdx) => (
                        <li key={rIdx} className="flex items-center gap-1.5">
                          <Gift className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span>{reward}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(row)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 text-[12px] font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(row)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-rose-200 bg-rose-50/50 text-rose-600 text-[12px] font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-[12px] font-semibold text-slate-400">
              No ranks match the selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 bg-slate-50/40">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-600">
            <span>Show</span>
            <CustomSelect
              options={PAGE_SIZE_OPTIONS}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
              placement="up"
              buttonClassName="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-800 cursor-pointer min-w-[60px]"
            />
            <span>entries</span>
          </div>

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

      {/* Add Rank 4-Step Wizard Modal */}
      <RankFormModal
        isOpen={isAddModalOpen}
        mode="create"
        nextDisplayOrder={ranks.length + 1}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleCreateRank}
      />

      {/* Edit Rank Modal */}
      <EditRankModal
        rank={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleUpdateRank}
      />

      {/* Delete Rank Confirmation Modal */}
      <DeleteRankModal
        rank={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
