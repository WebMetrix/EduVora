import React, { useState, useEffect, useMemo } from 'react';
import {
  Database,
  Layers,
  Trophy,
  Award,
  Percent,
  CreditCard,
  Landmark,
  MapPin,
  Building2,
  MoreHorizontal,
  Plus,
  Search,
  RotateCcw,
  Download,
  Eye,
  Pencil,
  Copy,
  Trash2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import ModalShell from '../common/ModalShell';
import { downloadCsvFile } from '../../utils/csvExport';
import { DEFAULT_MASTER_DATA_SETTINGS } from '../../redux/slices/settingsSlice';

const MASTER_TABS = [
  {
    key: 'packages',
    label: 'Package Master',
    subtitle: 'Manage product packages, pricing, benefits and status.',
    singular: 'Package',
    detailTitle: 'Package Details',
    detailSubtitle: 'View and manage package information.',
    codeLabel: 'Package Code',
    nameLabel: 'Package Name',
    valueLabel: 'Price (₹)',
    valueDetailLabel: 'Price',
    featuresTitle: 'Package Features / Benefits',
    icon: Layers,
  },
  {
    key: 'ranks',
    label: 'Rank Master',
    subtitle: 'Manage platform ranks, qualification criteria and rewards.',
    singular: 'Rank',
    detailTitle: 'Rank Details',
    detailSubtitle: 'View and manage rank metadata.',
    codeLabel: 'Rank Code',
    nameLabel: 'Rank Name',
    valueLabel: 'Criteria',
    valueDetailLabel: 'Qualification',
    featuresTitle: 'Rank Benefits',
    icon: Trophy,
  },
  {
    key: 'achievements',
    label: 'Achievement Master',
    subtitle: 'Manage achievement badges, milestones and bonus rewards.',
    singular: 'Achievement',
    detailTitle: 'Achievement Details',
    detailSubtitle: 'View and manage achievement metadata.',
    codeLabel: 'Code',
    nameLabel: 'Achievement Name',
    valueLabel: 'Reward',
    valueDetailLabel: 'Bonus Reward',
    featuresTitle: 'Achievement Criteria',
    icon: Award,
  },
  {
    key: 'commissions',
    label: 'Commission Rules',
    subtitle: 'Manage fixed-level referral commission rule masters.',
    singular: 'Rule',
    detailTitle: 'Rule Details',
    detailSubtitle: 'View and manage commission rule parameters.',
    codeLabel: 'Rule Code',
    nameLabel: 'Rule Name',
    valueLabel: 'Rate / Value',
    valueDetailLabel: 'Rate',
    featuresTitle: 'Rule Scope',
    icon: Percent,
  },
  {
    key: 'kycDocs',
    label: 'KYC Document Types',
    subtitle: 'Manage accepted verification document categories.',
    singular: 'Document',
    detailTitle: 'Document Details',
    detailSubtitle: 'View and manage KYC document requirements.',
    codeLabel: 'Doc Code',
    nameLabel: 'Document Type',
    valueLabel: 'Requirement',
    valueDetailLabel: 'Requirement',
    featuresTitle: 'Verification Notes',
    icon: CreditCard,
  },
  {
    key: 'banks',
    label: 'Bank Master',
    subtitle: 'Manage supported banking institutions and IFSC prefixes.',
    singular: 'Bank',
    detailTitle: 'Bank Details',
    detailSubtitle: 'View and manage payout bank metadata.',
    codeLabel: 'Bank Code',
    nameLabel: 'Bank Name',
    valueLabel: 'IFSC Prefix',
    valueDetailLabel: 'IFSC Prefix',
    featuresTitle: 'Settlement Capabilities',
    icon: Landmark,
  },
  {
    key: 'countries',
    label: 'Country & State',
    subtitle: 'Manage country, state and GST region codes.',
    singular: 'State',
    detailTitle: 'Region Details',
    detailSubtitle: 'View and manage state & tax region mapping.',
    codeLabel: 'State Code',
    nameLabel: 'Region Name',
    valueLabel: 'GST Code',
    valueDetailLabel: 'Tax Mapping',
    featuresTitle: 'Compliance Notes',
    icon: MapPin,
  },
  {
    key: 'cities',
    label: 'City Master',
    subtitle: 'Manage serviceable cities and operational clusters.',
    singular: 'City',
    detailTitle: 'City Details',
    detailSubtitle: 'View and manage city master record.',
    codeLabel: 'City Code',
    nameLabel: 'City Name',
    valueLabel: 'State / Region',
    valueDetailLabel: 'Region',
    featuresTitle: 'Cluster Metadata',
    icon: Building2,
  },
  {
    key: 'others',
    label: 'Other Masters',
    subtitle: 'Manage miscellaneous system lookup values and SLAs.',
    singular: 'Record',
    detailTitle: 'Master Details',
    detailSubtitle: 'View and manage reference record.',
    codeLabel: 'Master Code',
    nameLabel: 'Reference Name',
    valueLabel: 'Value',
    valueDetailLabel: 'Value',
    featuresTitle: 'Reference Notes',
    icon: MoreHorizontal,
  },
];

const STATUS_FILTER_OPTIONS = [
  { label: 'All Status', value: 'All Status' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const RECORD_STATUS_OPTIONS = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
];

export default function MasterDataManagementView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_MASTER_DATA_SETTINGS, ...settings });
  const [activeCatKey, setActiveCatKey] = useState(
    settings.activeCategory || DEFAULT_MASTER_DATA_SETTINGS.activeCategory || 'packages'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState(null);
  const [recordModal, setRecordModal] = useState({ open: false, mode: 'add', item: null });

  useEffect(() => {
    setForm({ ...DEFAULT_MASTER_DATA_SETTINGS, ...settings });
  }, [settings]);

  const activeTabMeta = MASTER_TABS.find((t) => t.key === activeCatKey) || MASTER_TABS[0];
  const currentList = (form.masters && form.masters[activeCatKey]) || [];

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currentList.filter((item) => {
      const matchesStatus = statusFilter === 'All Status' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.code?.toLowerCase().includes(q) ||
        item.name?.toLowerCase().includes(q) ||
        String(item.value || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [currentList, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredList.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedItem =
    currentList.find((r) => r.id === selectedId) || filteredList[0] || currentList[0] || null;

  const handleSelectCategory = (key) => {
    setActiveCatKey(key);
    setForm((prev) => ({ ...prev, activeCategory: key }));
    setSearchQuery('');
    setStatusFilter('All Status');
    setPage(1);
    setSelectedId(null);
  };

  const updateCategoryList = (updater) => {
    setForm((prev) => ({
      ...prev,
      masters: {
        ...(prev.masters || {}),
        [activeCatKey]: updater((prev.masters && prev.masters[activeCatKey]) || []),
      },
    }));
  };

  const openAddModal = () => {
    const nextNum = String(currentList.length + 1).padStart(3, '0');
    const prefix = activeCatKey.slice(0, 3).toUpperCase();
    setRecordModal({
      open: true,
      mode: 'add',
      item: {
        code: `${prefix}${nextNum}`,
        name: '',
        numericValue: '',
        value: '',
        status: 'Active',
        sortOrder: currentList.length + 1,
        validity: 'Lifetime',
        featuresText: '',
      },
    });
  };

  const openEditModal = (item) => {
    setRecordModal({
      open: true,
      mode: 'edit',
      item: {
        ...item,
        featuresText: (item.features || []).join('\n'),
      },
    });
  };

  const handleSaveRecordModal = () => {
    const item = recordModal.item;
    if (!item?.code?.trim() || !item?.name?.trim()) {
      onToast?.('info', 'Code and Name are required.');
      return;
    }
    const parsedFeatures = String(item.featuresText || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const cleanNum = item.numericValue || item.value || '-';
    const formattedVal =
      activeCatKey === 'packages' && !String(cleanNum).includes('₹')
        ? `₹ ${cleanNum}`
        : item.value || cleanNum;

    const recordObj = {
      id: item.id || item.code.trim(),
      code: item.code.trim(),
      name: item.name.trim(),
      numericValue: String(cleanNum),
      value: String(formattedVal),
      status: item.status || 'Active',
      sortOrder: Number(item.sortOrder) || 1,
      validity: item.validity || 'Lifetime',
      features: parsedFeatures,
    };

    if (recordModal.mode === 'add') {
      updateCategoryList((list) => [...list, recordObj]);
      setSelectedId(recordObj.id);
      onToast?.('success', `Added ${activeTabMeta.singular} "${recordObj.name}".`);
    } else {
      updateCategoryList((list) => list.map((r) => (r.id === item.id ? recordObj : r)));
      onToast?.('success', `Updated ${activeTabMeta.singular} "${recordObj.name}".`);
    }
    setRecordModal({ open: false, mode: 'add', item: null });
  };

  const handleDuplicate = (item) => {
    const copyId = `${item.code}-COPY-${Date.now().toString().slice(-3)}`;
    const duplicated = {
      ...item,
      id: copyId,
      code: `${item.code}_COPY`,
      name: `${item.name} (Copy)`,
      sortOrder: currentList.length + 1,
    };
    updateCategoryList((list) => [...list, duplicated]);
    setSelectedId(duplicated.id);
    onToast?.('success', `Duplicated "${item.name}".`);
  };

  const handleToggleStatus = (item) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    updateCategoryList((list) =>
      list.map((r) => (r.id === item.id ? { ...r, status: nextStatus } : r))
    );
    onToast?.('info', `${item.name} marked as ${nextStatus}.`);
  };

  const handleDelete = (item) => {
    updateCategoryList((list) => list.filter((r) => r.id !== item.id));
    if (selectedId === item.id) setSelectedId(null);
    onToast?.('info', `Deleted "${item.name}" from ${activeTabMeta.label}.`);
  };

  const handleExport = () => {
    downloadCsvFile(
      `eduvora-${activeCatKey}-master.csv`,
      ['#', activeTabMeta.codeLabel, activeTabMeta.nameLabel, activeTabMeta.valueLabel, 'Status', 'Sort Order'],
      filteredList.map((r, i) => [
        i + 1,
        r.code,
        r.name,
        r.numericValue || r.value,
        r.status,
        r.sortOrder,
      ])
    );
    onToast?.('success', `Exported ${filteredList.length} ${activeTabMeta.label} records.`);
  };

  const handleSaveAll = (e) => {
    e?.preventDefault?.();
    onSave?.(form);
    onToast?.('success', 'Master data configuration saved.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_MASTER_DATA_SETTINGS, ...settings });
    onToast?.('info', 'Reverted unsaved master data changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_MASTER_DATA_SETTINGS });
    onToast?.('info', 'Default master data restored. Click Save Changes to apply.');
  };

  const startRow = filteredList.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredList.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const ActiveTabIcon = activeTabMeta.icon;

  return (
    <form onSubmit={handleSaveAll} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Database className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Master Data Management
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage platform master data, reference values and configuration data for EduVora.
          </p>
        </div>
      </div>

      {/* Category Tile Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-5 xl:grid-cols-9 gap-2 sm:gap-2.5">
        {MASTER_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.key === activeCatKey;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelectCategory(tab.key)}
              className={`relative overflow-hidden flex flex-col items-center justify-center gap-1.5 px-2 py-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer group ${
                active
                  ? 'bg-indigo-50/80 border-indigo-500 text-indigo-800 shadow-[0_4px_16px_rgba(99,102,241,0.16)]'
                  : 'bg-white border-slate-200/80 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/35 hover:-translate-y-0.5'
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                  active ? 'text-indigo-600' : 'text-indigo-500/80'
                }`}
              />
              <span className="text-[11px] font-bold leading-tight line-clamp-2">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Split Panel: Table Left + Detail Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left Master Table Card */}
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/10 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 bg-indigo-50/55 border-b border-indigo-100/70">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <Database className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] sm:text-[16px] font-black text-indigo-950 tracking-tight truncate">
                  {activeTabMeta.label}
                </h3>
                <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium mt-0.5">
                  {activeTabMeta.subtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="h-[34px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add {activeTabMeta.singular}</span>
            </button>
          </div>

          <div className="relative z-10 p-4 sm:p-5 flex-1 flex flex-col">
            {/* Search & Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search by ${activeTabMeta.singular.toLowerCase()} name or code...`}
                  className="w-full h-[34px] pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11.5px] font-bold text-slate-700">Status</span>
                  <CustomSelect
                    options={STATUS_FILTER_OPTIONS}
                    value={statusFilter}
                    onChange={(v) => {
                      setStatusFilter(v);
                      setPage(1);
                    }}
                    buttonClassName="h-[34px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-700 cursor-pointer min-w-[115px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All Status');
                    setPage(1);
                  }}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80 flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                    <th className="py-2.5 px-3 w-10">#</th>
                    <th className="py-2.5 px-3">{activeTabMeta.codeLabel}</th>
                    <th className="py-2.5 px-3">{activeTabMeta.nameLabel}</th>
                    <th className="py-2.5 px-3 text-right">{activeTabMeta.valueLabel}</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-center">Sort Order</th>
                    <th className="py-2.5 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12px]">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                        No {activeTabMeta.label.toLowerCase()} records match your filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((row, idx) => {
                      const isSelected = selectedItem?.id === row.id;
                      return (
                        <tr
                          key={row.id}
                          onClick={() => setSelectedId(row.id)}
                          className={`transition-colors cursor-pointer ${
                            isSelected ? 'bg-indigo-50/70' : 'hover:bg-indigo-50/35'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-semibold text-slate-500">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">{row.code}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">{row.name}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-700 tabular-nums">
                            {row.numericValue || row.value}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                row.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold text-slate-700">
                            {row.sortOrder}
                          </td>
                          <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedId(row.id)}
                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-100/70 cursor-pointer"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(row)}
                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-100/70 cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicate(row)}
                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-100/70 cursor-pointer"
                                title="Duplicate"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(row)}
                                className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                title="Delete"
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

            {/* Mobile Stacked Cards */}
            <div className="md:hidden space-y-2.5">
              {paginatedRows.map((row) => {
                const isSelected = selectedItem?.id === row.id;
                return (
                  <div
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-400'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[12.5px] font-black text-slate-900">
                          {row.name} <span className="text-indigo-600 font-bold">({row.code})</span>
                        </p>
                        <p className="text-[11px] font-semibold text-slate-600">
                          {activeTabMeta.valueDetailLabel}: {row.value} • Order: {row.sortOrder}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          row.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-3 pt-1 border-t border-slate-100 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(row);
                        }}
                        className="text-indigo-600"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicate(row);
                        }}
                        className="text-indigo-600"
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(row);
                        }}
                        className="text-rose-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100">
              <p className="text-[11.5px] font-semibold text-slate-500">
                Showing {startRow} – {endRow} of {filteredList.length} records
              </p>
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {pageNumbers.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPage(n)}
                      className={`w-7 h-7 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        n === safePage
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500">Rows per page</span>
                  <CustomSelect
                    options={PAGE_SIZE_OPTIONS}
                    value={pageSize}
                    onChange={(v) => {
                      setPageSize(Number(v));
                      setPage(1);
                    }}
                    placement="up"
                    buttonClassName="h-[28px] flex items-center justify-between gap-1 px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[54px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Detail Card */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col">
          <div className="absolute top-0 right-0 w-44 h-44 bg-violet-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="relative z-10 flex items-start justify-between gap-2 px-4 sm:px-5 py-3 bg-indigo-50/55 border-b border-indigo-100/70">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <ActiveTabIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight truncate">
                  {activeTabMeta.detailTitle}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  {activeTabMeta.detailSubtitle}
                </p>
              </div>
            </div>
            {selectedItem && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${
                  selectedItem.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {selectedItem.status}
              </span>
            )}
          </div>

          <div className="relative z-10 p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
            {!selectedItem ? (
              <p className="text-[12px] text-slate-400 font-medium text-center py-8">
                Select any row to inspect details.
              </p>
            ) : (
              <>
                <div className="space-y-4">
                  <div className="space-y-2 text-[12px]">
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">{activeTabMeta.codeLabel}</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-800">{selectedItem.code}</span>
                    </div>
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">{activeTabMeta.nameLabel}</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-800">{selectedItem.name}</span>
                    </div>
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">{activeTabMeta.valueDetailLabel}</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-800">{selectedItem.value}</span>
                    </div>
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">Sort Order</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-semibold text-slate-700">{selectedItem.sortOrder}</span>
                    </div>
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">Validity</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-semibold text-slate-700">{selectedItem.validity}</span>
                    </div>
                    <div className="grid grid-cols-[115px_12px_1fr] items-center">
                      <span className="font-bold text-slate-800">Status</span>
                      <span className="text-slate-400">:</span>
                      <span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            selectedItem.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {selectedItem.status}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-[12px] font-black text-indigo-950 mb-2">
                      {activeTabMeta.featuresTitle}
                    </p>
                    <div className="rounded-xl border border-indigo-100/80 bg-indigo-50/35 p-3 space-y-2">
                      {(selectedItem.features || []).length === 0 ? (
                        <p className="text-[11.5px] text-slate-400">No additional notes listed.</p>
                      ) : (
                        selectedItem.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-[11.5px] font-medium text-slate-700">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedItem)}
                    className="h-[34px] inline-flex items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(selectedItem)}
                    className="h-[34px] inline-flex items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(selectedItem)}
                    className={`h-[34px] inline-flex items-center justify-center gap-1 rounded-xl border text-[11.5px] font-bold cursor-pointer ${
                      selectedItem.status === 'Active'
                        ? 'border-rose-200 bg-white hover:bg-rose-50 text-rose-600'
                        : 'border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{selectedItem.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Last Updated: <strong className="text-slate-800">{form.lastUpdated || '12 Dec 2026, 10:24 AM'}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>
            Updated By: <strong className="text-slate-800">{form.updatedBy || 'Admin User'}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <button
            type="button"
            onClick={() => onViewHistory?.()}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Configuration History</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-end">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="h-[36px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[36px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Add/Edit Record Modal */}
      <ModalShell
        isOpen={recordModal.open}
        onClose={() => setRecordModal({ open: false, mode: 'add', item: null })}
        title={
          recordModal.mode === 'add'
            ? `Add ${activeTabMeta.singular}`
            : `Edit ${activeTabMeta.singular}`
        }
        icon={ActiveTabIcon}
        size="standard"
      >
        {recordModal.item && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                  {activeTabMeta.codeLabel} *
                </label>
                <input
                  type="text"
                  value={recordModal.item.code}
                  onChange={(e) =>
                    setRecordModal((p) => ({ ...p, item: { ...p.item, code: e.target.value } }))
                  }
                  className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                  {activeTabMeta.nameLabel} *
                </label>
                <input
                  type="text"
                  value={recordModal.item.name}
                  onChange={(e) =>
                    setRecordModal((p) => ({ ...p, item: { ...p.item, name: e.target.value } }))
                  }
                  className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                  {activeTabMeta.valueDetailLabel}
                </label>
                <input
                  type="text"
                  value={recordModal.item.numericValue}
                  onChange={(e) =>
                    setRecordModal((p) => ({
                      ...p,
                      item: { ...p.item, numericValue: e.target.value, value: e.target.value },
                    }))
                  }
                  className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold focus:outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Status</label>
                <CustomSelect
                  options={RECORD_STATUS_OPTIONS}
                  value={recordModal.item.status}
                  onChange={(v) =>
                    setRecordModal((p) => ({ ...p, item: { ...p.item, status: v } }))
                  }
                  buttonClassName="w-full h-[36px] flex items-center justify-between px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Sort Order</label>
                <input
                  type="number"
                  min="1"
                  value={recordModal.item.sortOrder}
                  onChange={(e) =>
                    setRecordModal((p) => ({ ...p, item: { ...p.item, sortOrder: e.target.value } }))
                  }
                  className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                {activeTabMeta.featuresTitle} (one per line)
              </label>
              <textarea
                rows={4}
                value={recordModal.item.featuresText || ''}
                onChange={(e) =>
                  setRecordModal((p) => ({ ...p, item: { ...p.item, featuresText: e.target.value } }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[12px] font-medium focus:outline-none focus:border-indigo-400 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRecordModal({ open: false, mode: 'add', item: null })}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRecordModal}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
              >
                Save {activeTabMeta.singular}
              </button>
            </div>
          </div>
        )}
      </ModalShell>
    </form>
  );
}
