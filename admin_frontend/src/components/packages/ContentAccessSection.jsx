import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Layers,
  BookOpen,
  Headphones,
  Search,
  Edit2,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { AccessPackageIcon } from './contentAccessConfig';
import CreateAccessMappingModal from './CreateAccessMappingModal';
import EditAccessMappingModal from './EditAccessMappingModal';
import AccessMappingDetailsModal from './AccessMappingDetailsModal';
import DeleteAccessMappingModal from './DeleteAccessMappingModal';
import {
  fetchContentAccess,
  saveContentAccessMapping,
  toggleContentAccessStatus,
  deleteContentAccessMapping,
  toggleAccessMatrixPermission,
} from '../../redux/slices/packageSlice';

export default function ContentAccessSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const dispatch = useDispatch();
  const {
    accessMappings,
    ebookPermissions,
    audioPermissions,
    accessPackages,
    loading,
  } = useSelector((state) => state.package);

  const [subTab, setSubTab] = useState('mapping');
  const [draftFilters, setDraftFilters] = useState({
    packageId: 'all',
    contentType: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [editingMapping, setEditingMapping] = useState(null);
  const [viewingMapping, setViewingMapping] = useState(null);
  const [deletingMapping, setDeletingMapping] = useState(null);

  const loadAccess = useCallback(() => {
    dispatch(
      fetchContentAccess({
        packageId: appliedFilters.packageId,
        status: appliedFilters.status,
      })
    );
  }, [dispatch, appliedFilters]);

  useEffect(() => {
    loadAccess();
  }, [loadAccess]);

  const filteredMappings = useMemo(() => {
    return accessMappings.filter((row) => {
      if (appliedFilters.contentType === 'ebooks' && row.ebooksMapped <= 0) return false;
      if (appliedFilters.contentType === 'audio' && row.audiobooksMapped <= 0) return false;
      return true;
    });
  }, [accessMappings, appliedFilters.contentType]);

  const totalPages = Math.max(1, Math.ceil(filteredMappings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedMappings = filteredMappings.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const showingFrom = filteredMappings.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, filteredMappings.length);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const toggleStatus = async (row) => {
    try {
      await dispatch(toggleContentAccessStatus(row.packageId)).unwrap();
      onToast?.(
        !row.active ? 'success' : 'info',
        `${row.packageName} content access ${!row.active ? 'activated' : 'paused'}.`
      );
      loadAccess();
    } catch (err) {
      onToast?.('error', err || 'Failed to toggle content access.');
    }
  };

  const handleSaveModal = async (saved) => {
    try {
      await dispatch(saveContentAccessMapping(saved)).unwrap();
      onToast?.('success', `Saved content access mapping for ${saved.packageName}.`);
      if (editingMapping) {
        setEditingMapping(null);
      } else {
        onCloseCreate?.();
      }
      loadAccess();
    } catch (err) {
      onToast?.('error', err || 'Failed to save access mapping.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMapping) return;
    try {
      await dispatch(deleteContentAccessMapping(deletingMapping.packageId)).unwrap();
      onToast?.('success', `Reset & deactivated access mapping for ${deletingMapping.packageName}.`);
      setDeletingMapping(null);
      loadAccess();
    } catch (err) {
      onToast?.('error', err || 'Failed to remove access mapping.');
    }
  };

  const toggleMatrixPermission = async (kind, item, field) => {
    try {
      if (field.type === 'flag') {
        await dispatch(
          toggleAccessMatrixPermission({
            kind,
            itemId: item.id,
            allowFlag: !field.current,
          })
        ).unwrap();
      } else {
        await dispatch(
          toggleAccessMatrixPermission({
            kind,
            itemId: item.id,
            packageId: field.packageId,
          })
        ).unwrap();
      }
      onToast?.('success', 'Content permission matrix updated.');
      loadAccess();
    } catch (err) {
      onToast?.('error', err || 'Failed to update permission matrix.');
    }
  };

  const totalMappingsDisplay = accessMappings.reduce((sum, m) => sum + (m.totalContent || 0), 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Sub-Tabs Row */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="inline-flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubTab('mapping')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'mapping'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Access Mapping</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('ebook')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'ebook'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>eBook Access</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('audio')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'audio'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <Headphones className="w-4 h-4 shrink-0" />
            <span>Audio Book Access</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
      >
        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Package</label>
          <CustomSelect
            options={[
              { label: 'All Packages', value: 'all' },
              ...accessPackages.map((p) => ({
                label: p.packageName,
                value: String(p.packageId),
              })),
            ]}
            value={draftFilters.packageId}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, packageId: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            Content Type
          </label>
          <CustomSelect
            options={[
              { label: 'All Content', value: 'all' },
              { label: 'eBooks & Audio Books', value: 'both' },
              { label: 'eBooks Only', value: 'ebooks' },
              { label: 'Audio Books Only', value: 'audio' },
            ]}
            value={draftFilters.contentType}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, contentType: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-4">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Status</label>
          <CustomSelect
            options={[
              { label: 'All Status', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ]}
            value={draftFilters.status}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2 flex items-center">
          <button
            type="submit"
            className="w-full h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {subTab === 'mapping' ? (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[15px] sm:text-[17px] font-black text-indigo-700 tracking-tight">
                Package Content Access Mapping
              </h3>
            </div>

            <span className="px-3.5 py-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/40 text-[12px] font-bold text-slate-800">
              Total Mapped Items:{' '}
              <span className="text-indigo-700 font-black">{totalMappingsDisplay}</span>
            </span>
          </div>

          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                  <th className="py-3 pl-5 pr-2 w-10">#</th>
                  <th className="py-3 px-3">Package</th>
                  <th className="py-3 px-3 text-center">eBooks Mapped</th>
                  <th className="py-3 px-3 text-center">Audio Books Mapped</th>
                  <th className="py-3 px-3 text-center">Total Content</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3">Last Updated</th>
                  <th className="py-3 pl-3 pr-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {loading && pagedMappings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold">
                      Loading access mappings...
                    </td>
                  </tr>
                ) : pagedMappings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold">
                      No content access mappings match the selected filters.
                    </td>
                  </tr>
                ) : (
                  pagedMappings.map((row, idx) => {
                    const rowNum = (safePage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="py-3.5 pl-5 pr-2 font-bold text-slate-700">{rowNum}</td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <AccessPackageIcon packageName={row.packageName} />
                            <span className="font-bold text-slate-900">{row.packageName}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                            <BookOpen className="w-4 h-4 text-indigo-600" />
                            <span>{row.ebooksMapped}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                            <Headphones className="w-4 h-4 text-indigo-600" />
                            <span>{row.audiobooksMapped}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span className="inline-flex min-w-10 justify-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[12px] font-black">
                            {row.totalContent}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleStatus(row)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                              row.active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                row.active ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                            />
                            <span>{row.active ? 'Active' : 'Inactive'}</span>
                          </button>
                        </td>

                        <td className="py-3.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                          {row.lastUpdated}
                        </td>

                        <td className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingMapping(row)}
                              title="Edit Access Mapping"
                              className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewingMapping(row)}
                              title="View Mapped Content"
                              className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingMapping(row)}
                              title="Reset Access Mapping"
                              className="w-8 h-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden p-3.5 space-y-3">
            {pagedMappings.length === 0 ? (
              <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
                No content access mappings match the selected filters.
              </div>
            ) : (
              pagedMappings.map((row, idx) => {
                const rowNum = (safePage - 1) * pageSize + idx + 1;
                return (
                  <div
                    key={row.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AccessPackageIcon packageName={row.packageName} />
                        <div className="min-w-0">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <h4 className="text-[14px] font-black text-slate-900 leading-tight">
                            {row.packageName}
                          </h4>
                          <p className="text-[11px] text-slate-500">{row.lastUpdated}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleStatus(row)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                          row.active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            row.active ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                        {row.active ? 'Active' : 'Inactive'}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-white rounded-xl p-2.5 border border-slate-200/70 text-[11.5px]">
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block">eBooks</span>
                        <span className="font-bold text-indigo-700 inline-flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" /> {row.ebooksMapped}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block">Audio</span>
                        <span className="font-bold text-sky-700 inline-flex items-center gap-1">
                          <Headphones className="w-3.5 h-3.5" /> {row.audiobooksMapped}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-medium block">Total</span>
                        <span className="font-black text-slate-900">{row.totalContent}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setEditingMapping(row)}
                        className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewingMapping(row)}
                        className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingMapping(row)}
                        className="py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Reset
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11.5px] text-slate-500 font-medium">
              Showing {showingFrom} to {showingTo} of {filteredMappings.length} entries
            </span>

            <div className="flex items-center gap-2.5 justify-end">
              <div className="w-30">
                <CustomSelect
                  options={[
                    { label: '10 per page', value: 10 },
                    { label: '5 per page', value: 5 },
                  ]}
                  value={pageSize}
                  onChange={(val) => {
                    setPageSize(Number(val));
                    setPage(1);
                  }}
                  buttonClassName="w-full h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-lg"
                  textClassName="text-[11.5px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-7 h-7 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                        safePage === p
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Sub-tabs 2 & 3: Dynamic Permission Matrix */
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                {subTab === 'ebook' ? (
                  <BookOpen className="w-4 h-4" />
                ) : (
                  <Headphones className="w-4 h-4" />
                )}
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-700">
                {subTab === 'ebook'
                  ? 'eBook Package Access Matrix'
                  : 'Audio Book Package Access Matrix'}
              </h3>
            </div>
            <span className="text-[11.5px] font-bold text-slate-500">
              Tap cells to toggle package access
            </span>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Title</th>
                  {accessPackages.map((pkg) => (
                    <th key={pkg.packageId} className="py-3 px-3 text-center whitespace-nowrap">
                      {pkg.shortName || pkg.packageName}
                    </th>
                  ))}
                  <th className="py-3 px-4 text-center whitespace-nowrap">
                    {subTab === 'ebook' ? 'PDF Download' : 'Offline Stream'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {(subTab === 'ebook' ? ebookPermissions : audioPermissions).length === 0 ? (
                  <tr>
                    <td colSpan={accessPackages.length + 3} className="py-10 text-center text-slate-400 font-semibold">
                      No {subTab === 'ebook' ? 'EBooks' : 'Audio Books'} available yet.
                    </td>
                  </tr>
                ) : (
                  (subTab === 'ebook' ? ebookPermissions : audioPermissions).map((item) => {
                    const extraEnabled = Boolean(subTab === 'ebook' ? item.download : item.offline);
                    return (
                      <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-indigo-600 whitespace-nowrap">{item.code}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{item.title}</td>
                        {accessPackages.map((pkg) => {
                          const enabled = (item.packageIds || []).includes(pkg.packageId);
                          return (
                            <td key={pkg.packageId} className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleMatrixPermission(subTab, item, {
                                    type: 'tier',
                                    packageId: pkg.packageId,
                                  })
                                }
                                className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                                  enabled
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                    : 'bg-slate-50 border-slate-200 text-slate-300'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              toggleMatrixPermission(subTab, item, {
                                type: 'flag',
                                current: extraEnabled,
                              })
                            }
                            className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                              extraEnabled
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : 'bg-slate-50 border-slate-200 text-slate-300'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-100 p-3.5 space-y-3">
            {(subTab === 'ebook' ? ebookPermissions : audioPermissions).map((item) => {
              const extraEnabled = Boolean(subTab === 'ebook' ? item.download : item.offline);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2.5"
                >
                  <div>
                    <span className="text-[11px] font-bold text-indigo-600">{item.code}</span>
                    <h4 className="text-[13.5px] font-black text-slate-900">{item.title}</h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {accessPackages.map((pkg) => {
                      const enabled = (item.packageIds || []).includes(pkg.packageId);
                      return (
                        <button
                          key={pkg.packageId}
                          type="button"
                          onClick={() =>
                            toggleMatrixPermission(subTab, item, {
                              type: 'tier',
                              packageId: pkg.packageId,
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                            enabled
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          {enabled ? '✓ ' : ''}
                          {pkg.shortName || pkg.packageName}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        toggleMatrixPermission(subTab, item, {
                          type: 'flag',
                          current: extraEnabled,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                        extraEnabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}
                    >
                      {extraEnabled ? '✓ ' : ''}
                      {subTab === 'ebook' ? 'PDF Download' : 'Offline Audio'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateAccessMappingModal
        isOpen={Boolean(createOpen)}
        packages={accessPackages}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditAccessMappingModal
        mapping={editingMapping}
        packages={accessPackages}
        isOpen={Boolean(editingMapping)}
        onClose={() => setEditingMapping(null)}
        onSave={handleSaveModal}
      />

      <AccessMappingDetailsModal
        mapping={viewingMapping}
        isOpen={Boolean(viewingMapping)}
        onClose={() => setViewingMapping(null)}
        onEdit={(m) => setEditingMapping(m)}
      />

      <DeleteAccessMappingModal
        mapping={deletingMapping}
        isOpen={Boolean(deletingMapping)}
        onClose={() => setDeletingMapping(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
