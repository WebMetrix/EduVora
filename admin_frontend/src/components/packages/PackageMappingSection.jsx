import React, { useState, useMemo } from 'react';
import {
  Box,
  Boxes,
  BookOpen,
  Headphones,
  RotateCcw,
  Search,
  KeyRound,
  Edit2,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { PACKAGE_PILL_STYLES, PACKAGE_NAMES } from './mappingConfig';
import CreateMappingModal from './CreateMappingModal';
import EditMappingModal from './EditMappingModal';
import MappingDetailsModal from './MappingDetailsModal';
import DeleteMappingModal from './DeleteMappingModal';

const INITIAL_MAPPINGS = [
  {
    id: 'map-1',
    packageName: 'Starter Package',
    productType: 'eBook',
    productTitle: 'AI for Beginners',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-2',
    packageName: 'Starter Package',
    productType: 'Audio Book',
    productTitle: 'AI for Beginners (Audio)',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-3',
    packageName: 'Pro Package',
    productType: 'eBook',
    productTitle: 'Advanced AI Tools',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-4',
    packageName: 'Pro Package',
    productType: 'Audio Book',
    productTitle: 'Advanced AI Tools (Audio)',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-5',
    packageName: 'Premium Package',
    productType: 'eBook',
    productTitle: 'Productivity with AI',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-6',
    packageName: 'Premium Package',
    productType: 'Audio Book',
    productTitle: 'Productivity with AI (Audio)',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-7',
    packageName: 'Elite Package',
    productType: 'eBook',
    productTitle: 'AI for Business Growth',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-8',
    packageName: 'Elite Package',
    productType: 'Audio Book',
    productTitle: 'AI for Business Growth (Audio)',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-9',
    packageName: 'Pro Package',
    productType: 'eBook',
    productTitle: 'Leadership & Team Playbook',
    accessType: 'Full Access',
    active: true,
  },
  {
    id: 'map-10',
    packageName: 'Elite Package',
    productType: 'Audio Book',
    productTitle: 'ScaleUp Audio Masterclass',
    accessType: 'Full Access',
    active: false,
  },
];

export default function PackageMappingSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const [mappings, setMappings] = useState(INITIAL_MAPPINGS);
  const [draftFilters, setDraftFilters] = useState({
    packageName: 'all',
    productType: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [editingMapping, setEditingMapping] = useState(null);
  const [viewingMapping, setViewingMapping] = useState(null);
  const [deletingMapping, setDeletingMapping] = useState(null);

  const hasActiveFilters = useMemo(() => {
    return (
      appliedFilters.packageName !== 'all' ||
      appliedFilters.productType !== 'all' ||
      appliedFilters.status !== 'all'
    );
  }, [appliedFilters]);

  const filteredMappings = useMemo(() => {
    return mappings.filter((m) => {
      if (appliedFilters.packageName !== 'all' && m.packageName !== appliedFilters.packageName) {
        return false;
      }
      if (appliedFilters.productType !== 'all' && m.productType !== appliedFilters.productType) {
        return false;
      }
      if (appliedFilters.status === 'active' && !m.active) return false;
      if (appliedFilters.status === 'inactive' && m.active) return false;
      return true;
    });
  }, [mappings, appliedFilters]);

  const addedDelta = mappings.length - INITIAL_MAPPINGS.length;
  const totalCatalogCount = hasActiveFilters ? filteredMappings.length : 24 + addedDelta;

  const totalPages = Math.max(1, Math.ceil(totalCatalogCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedMappings = useMemo(() => {
    if (hasActiveFilters) {
      return filteredMappings.slice((safePage - 1) * pageSize, safePage * pageSize);
    }
    const start = ((safePage - 1) * pageSize) % filteredMappings.length;
    const out = [];
    for (let i = 0; i < Math.min(pageSize, filteredMappings.length); i++) {
      out.push(filteredMappings[(start + i) % filteredMappings.length]);
    }
    return out;
  }, [filteredMappings, hasActiveFilters, safePage, pageSize]);

  const showingFrom = filteredMappings.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo =
    filteredMappings.length === 0 ? 0 : Math.min(safePage * pageSize, totalCatalogCount);

  const allPageSelected =
    pagedMappings.length > 0 && pagedMappings.every((r) => selectedIds.includes(r.id));

  const toggleSelectAll = () => {
    if (allPageSelected) {
      const pageSet = new Set(pagedMappings.map((m) => m.id));
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...pagedMappings.map((m) => m.id)])));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleStatus = (id) => {
    setMappings((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextActive = !m.active;
        onToast?.(
          nextActive ? 'success' : 'info',
          `Mapping "${m.productTitle}" (${m.packageName}) ${nextActive ? 'enabled' : 'disabled'}.`
        );
        return { ...m, active: nextActive };
      })
    );
  };

  const handleBulkToggle = (activeState) => {
    if (selectedIds.length === 0) return;
    const idSet = new Set(selectedIds);
    setMappings((prev) =>
      prev.map((m) => (idSet.has(m.id) ? { ...m, active: activeState } : m))
    );
    onToast?.(
      'success',
      `${activeState ? 'Enabled' : 'Disabled'} ${selectedIds.length} selected mapping(s).`
    );
    setSelectedIds([]);
  };

  const handleSaveModal = ({ packageName, selectedPairs, accessType }) => {
    setMappings((prev) => {
      const otherPackages = prev.filter((m) => m.packageName !== packageName);
      const existingForPkg = prev.filter((m) => m.packageName === packageName);

      const nextForPkg = [];
      const ts = Date.now();

      selectedPairs.forEach((pair, idx) => {
        const existingEbook = existingForPkg.find(
          (m) =>
            m.productType === 'eBook' &&
            m.productTitle.toLowerCase() === pair.ebookTitle.toLowerCase()
        );
        const existingAudio = existingForPkg.find(
          (m) =>
            m.productType === 'Audio Book' &&
            m.productTitle.toLowerCase() === pair.audioTitle.toLowerCase()
        );

        nextForPkg.push({
          ...(existingEbook || {}),
          id: existingEbook?.id || `map-${ts}-ebk-${idx}`,
          packageName,
          productType: 'eBook',
          productTitle: pair.ebookTitle,
          accessType,
          active: existingEbook ? existingEbook.active : true,
        });

        nextForPkg.push({
          ...(existingAudio || {}),
          id: existingAudio?.id || `map-${ts}-aud-${idx}`,
          packageName,
          productType: 'Audio Book',
          productTitle: pair.audioTitle,
          accessType,
          active: existingAudio ? existingAudio.active : true,
        });
      });

      return [...nextForPkg, ...otherPackages];
    });

    onToast?.(
      'success',
      `Updated ${packageName}: ${selectedPairs.length} eBook(s) & ${selectedPairs.length} Audio Book(s) mapped (${accessType}).`
    );
    if (editingMapping) {
      setEditingMapping(null);
    } else {
      onCloseCreate?.();
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingMapping) return;
    setMappings((prev) => prev.filter((m) => m.id !== deletingMapping.id));
    setSelectedIds((prev) => prev.filter((id) => id !== deletingMapping.id));
    onToast?.('success', `Removed mapping for "${deletingMapping.productTitle}".`);
    setDeletingMapping(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      packageName: 'all',
      productType: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSelectedIds([]);
    setPage(1);
  };

  const ebooksDelta =
    mappings.filter((m) => m.productType === 'eBook').length -
    INITIAL_MAPPINGS.filter((m) => m.productType === 'eBook').length;
  const audioDelta =
    mappings.filter((m) => m.productType === 'Audio Book').length -
    INITIAL_MAPPINGS.filter((m) => m.productType === 'Audio Book').length;

  const kpiCards = [
    {
      id: 'total-mappings',
      title: 'Total Mappings',
      value: String(totalCatalogCount),
      icon: Box,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'packages-count',
      title: 'Packages',
      value: '4',
      icon: Boxes,
      iconBg: 'bg-sky-100/80',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
    {
      id: 'ebooks-count',
      title: 'eBooks',
      value: String(18 + ebooksDelta),
      icon: BookOpen,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'audiobooks-count',
      title: 'Audio Books',
      value: String(18 + audioDelta),
      icon: Headphones,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
  ];

  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Dashboard-Style KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-44 h-44 ${card.flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 flex-1 min-w-0">
                <span className="block text-[11.5px] sm:text-[12px] font-semibold text-slate-500 truncate">
                  {card.title}
                </span>
                <h3 className="text-[22px] sm:text-[25px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                  {card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Filters Card */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
      >
        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Package</label>
          <CustomSelect
            options={[
              { label: 'All Packages', value: 'all' },
              ...PACKAGE_NAMES.map((p) => ({ label: p, value: p })),
            ]}
            value={draftFilters.packageName}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, packageName: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            Product Type
          </label>
          <CustomSelect
            options={[
              { label: 'All Types', value: 'all' },
              { label: 'eBook', value: 'eBook' },
              { label: 'Audio Book', value: 'Audio Book' },
            ]}
            value={draftFilters.productType}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, productType: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-3">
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

        <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 h-10 px-4 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            className="flex-1 h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {/* Bulk Action Bar when rows selected */}
      {selectedIds.length > 0 && (
        <div className="rounded-2xl bg-indigo-50/85 border border-indigo-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
          <span className="text-[12.5px] font-bold text-indigo-900">
            {selectedIds.length} mapping(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkToggle(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold cursor-pointer"
            >
              Enable Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkToggle(false)}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-white text-slate-700 text-[11.5px] font-bold cursor-pointer"
            >
              Disable Selected
            </button>
          </div>
        </div>
      )}

      {/* Row 3: Mappings Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                <th className="py-3 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all mappings on page"
                    className="w-4 h-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-2 w-10">#</th>
                <th className="py-3 px-3">Package Name</th>
                <th className="py-3 px-3">Product Type</th>
                <th className="py-3 px-3">Product Title</th>
                <th className="py-3 px-3 text-center">Access Type</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 pl-3 pr-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {pagedMappings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold">
                    No package product mappings match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedMappings.map((row, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  const checked = selectedIds.includes(row.id);
                  const pkgPill =
                    PACKAGE_PILL_STYLES[row.packageName] ||
                    PACKAGE_PILL_STYLES['Starter Package'];
                  const isEbook = row.productType === 'eBook';

                  return (
                    <tr
                      key={`${row.id}-${rowNum}`}
                      className={`transition-colors ${
                        checked ? 'bg-indigo-50/45' : 'hover:bg-indigo-50/25'
                      }`}
                    >
                      <td className="py-3 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectRow(row.id)}
                          aria-label={`Select ${row.productTitle}`}
                          className="w-4 h-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
                        />
                      </td>

                      <td className="py-3 px-2 font-bold text-slate-700 tabular-nums">{rowNum}</td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-[11.5px] font-bold border ${pkgPill}`}
                        >
                          {row.packageName}
                        </span>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11.5px] font-bold border ${
                            isEbook
                              ? 'bg-indigo-50/80 text-indigo-700 border-indigo-200/70'
                              : 'bg-amber-50/90 text-amber-800 border-amber-200/70'
                          }`}
                        >
                          {isEbook ? (
                            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                          ) : (
                            <Headphones className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          <span>{row.productType}</span>
                        </span>
                      </td>

                      <td className="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">
                        {row.productTitle}
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                          <KeyRound className="w-3 h-3" />
                          <span>{row.accessType}</span>
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleStatus(row.id)}
                          title="Toggle mapping status"
                          className="inline-flex items-center cursor-pointer"
                        >
                          <span
                            className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                              row.active ? 'bg-indigo-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transform transition-transform ${
                                row.active ? 'translate-x-4.5' : 'translate-x-0'
                              }`}
                            />
                          </span>
                        </button>
                      </td>

                      <td className="py-3 pl-3 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingMapping(row)}
                            title="Edit Mapping"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingMapping(row)}
                            title="View Mapping"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMapping(row)}
                            title="Remove Mapping"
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

        {/* Mobile Stacked Cards (< lg) */}
        <div className="lg:hidden p-3.5 space-y-3">
          {pagedMappings.length > 0 && (
            <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-[12px] font-bold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 accent-indigo-600"
                />
                Select all on page ({pagedMappings.length})
              </span>
              {selectedIds.length > 0 && (
                <span className="text-indigo-600">{selectedIds.length} selected</span>
              )}
            </label>
          )}

          {pagedMappings.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
              No package product mappings match the selected filters.
            </div>
          ) : (
            pagedMappings.map((row, idx) => {
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              const checked = selectedIds.includes(row.id);
              const pkgPill =
                PACKAGE_PILL_STYLES[row.packageName] ||
                PACKAGE_PILL_STYLES['Starter Package'];
              const isEbook = row.productType === 'eBook';

              return (
                <div
                  key={`${row.id}-${rowNum}`}
                  className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 transition-colors ${
                    checked
                      ? 'border-indigo-300 bg-indigo-50/35'
                      : 'border-slate-200/80 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectRow(row.id)}
                        className="w-4 h-4 mt-1 rounded border-slate-300 accent-indigo-600 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${pkgPill}`}
                          >
                            {row.packageName}
                          </span>
                        </div>
                        <h4 className="text-[13.5px] font-black text-slate-900 mt-1 leading-tight">
                          {row.productTitle}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStatus(row.id)}
                      className="inline-flex items-center cursor-pointer shrink-0"
                    >
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          row.active ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
                            row.active ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                        isEbook
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                          : 'bg-amber-50 text-amber-800 border-amber-200/70'
                      }`}
                    >
                      {isEbook ? (
                        <BookOpen className="w-3 h-3" />
                      ) : (
                        <Headphones className="w-3 h-3" />
                      )}
                      {row.productType}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                      <KeyRound className="w-3 h-3" /> {row.accessType}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/70">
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
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11.5px] text-slate-500 font-medium">
            Showing {showingFrom} – {showingTo} of {totalCatalogCount} mappings
          </span>

          <div className="flex items-center gap-2.5 justify-end flex-wrap">
            <div className="w-30">
              <CustomSelect
                options={[
                  { label: '8 per page', value: 8 },
                  { label: '10 per page', value: 10 },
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
                onClick={() => setPage(1)}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {pageNumbers.map((p) => (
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
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateMappingModal
        isOpen={Boolean(createOpen)}
        allMappings={mappings}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditMappingModal
        mapping={editingMapping}
        isOpen={Boolean(editingMapping)}
        allMappings={mappings}
        onClose={() => setEditingMapping(null)}
        onSave={handleSaveModal}
      />

      <MappingDetailsModal
        mapping={viewingMapping}
        allMappings={mappings}
        isOpen={Boolean(viewingMapping)}
        onClose={() => setViewingMapping(null)}
        onEdit={(m) => setEditingMapping(m)}
      />

      <DeleteMappingModal
        mapping={deletingMapping}
        isOpen={Boolean(deletingMapping)}
        onClose={() => setDeletingMapping(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
