import React, { useState, useMemo } from 'react';
import {
  Box,
  CheckCircle2,
  PauseCircle,
  Briefcase,
  Search,
  RotateCcw,
  BookOpen,
  Headphones,
  Eye,
  EyeOff,
  Edit2,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { PackageBadgeTile } from './packageCatalogConfig';
import CreatePackageModal from './CreatePackageModal';
import EditPackageModal from './EditPackageModal';
import PackageDetailsModal from './PackageDetailsModal';
import DeletePackageModal from './DeletePackageModal';

const INITIAL_PACKAGES = [
  {
    id: 'pkg-1',
    code: 'PKG001',
    name: 'Starter Package',
    shortLabel: 'Starter Package',
    description: 'Essential knowledge to begin your learning journey.',
    ebooksCount: 3,
    audiobooksCount: 3,
    tags: ['AI for Everyone', 'Digital Productivity'],
    extraCount: 1,
    mrp: 1999,
    price: 999,
    discountPct: 50,
    sales: 1248,
    active: true,
    visible: true,
    theme: 'purple',
  },
  {
    id: 'pkg-2',
    code: 'PKG002',
    name: 'Growth Package',
    shortLabel: 'Growth Package',
    description: 'Expand your skills with practical and advanced topics.',
    ebooksCount: 5,
    audiobooksCount: 5,
    tags: ['AI for Business', 'Personal Finance'],
    extraCount: 3,
    mrp: 3999,
    price: 2499,
    discountPct: 38,
    sales: 842,
    active: true,
    visible: true,
    theme: 'blue',
  },
  {
    id: 'pkg-3',
    code: 'PKG003',
    name: 'Pro Package',
    shortLabel: 'Pro Package',
    description: 'A comprehensive package for serious learners and professionals.',
    ebooksCount: 8,
    audiobooksCount: 8,
    tags: ['Leadership Mastery', 'Business Strategy'],
    extraCount: 6,
    mrp: 6999,
    price: 4999,
    discountPct: 29,
    sales: 546,
    active: true,
    visible: true,
    theme: 'amber',
  },
  {
    id: 'pkg-4',
    code: 'PKG004',
    name: 'Premium Package',
    shortLabel: 'Premium Package',
    description: 'Our most complete learning collection with premium content.',
    ebooksCount: 12,
    audiobooksCount: 12,
    tags: ['AI Mastery', 'Entrepreneur Mindset'],
    extraCount: 10,
    mrp: 9999,
    price: 7499,
    discountPct: 25,
    sales: 210,
    active: false,
    visible: false,
    theme: 'dark',
  },
];

export default function PackageCatalogSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const [packages, setPackages] = useState(INITIAL_PACKAGES);
  const [draftFilters, setDraftFilters] = useState({
    search: '',
    status: 'all',
    visibility: 'all',
    priceRange: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [editingPackage, setEditingPackage] = useState(null);
  const [viewingPackage, setViewingPackage] = useState(null);
  const [deletingPackage, setDeletingPackage] = useState(null);

  const filteredPackages = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (appliedFilters.status === 'active' && !pkg.active) return false;
      if (appliedFilters.status === 'inactive' && pkg.active) return false;
      if (appliedFilters.visibility === 'visible' && !pkg.visible) return false;
      if (appliedFilters.visibility === 'hidden' && pkg.visible) return false;
      if (appliedFilters.priceRange === 'under_1500' && pkg.price >= 1500) return false;
      if (
        appliedFilters.priceRange === '1500_5000' &&
        (pkg.price < 1500 || pkg.price > 5000)
      ) {
        return false;
      }
      if (appliedFilters.priceRange === 'above_5000' && pkg.price <= 5000) return false;
      if (q) {
        const hit =
          pkg.name.toLowerCase().includes(q) ||
          pkg.code.toLowerCase().includes(q) ||
          pkg.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [packages, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredPackages.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedPackages = filteredPackages.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const totalCount = packages.length;
  const activeCount = packages.filter((p) => p.active).length;
  const inactiveCount = packages.filter((p) => !p.active).length;
  const totalPurchases = packages.reduce((sum, p) => sum + p.sales, 0);

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      search: '',
      status: 'all',
      visibility: 'all',
      priceRange: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const togglePackageStatus = (id) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== id) return pkg;
        const nextActive = !pkg.active;
        onToast?.(
          nextActive ? 'success' : 'info',
          `${pkg.name} marked as ${nextActive ? 'Active' : 'Inactive'}.`
        );
        return { ...pkg, active: nextActive };
      })
    );
  };

  const togglePackageVisibility = (id) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== id) return pkg;
        const nextVisible = !pkg.visible;
        onToast?.(
          'info',
          `${pkg.name} storefront visibility set to ${nextVisible ? 'Visible' : 'Hidden'}.`
        );
        return { ...pkg, visible: nextVisible };
      })
    );
  };

  const handleDuplicate = (pkg) => {
    const nextNum = packages.length + 1;
    const code = `PKG${String(nextNum).padStart(3, '0')}`;
    const clone = {
      ...pkg,
      id: `pkg-${Date.now()}`,
      code,
      name: `${pkg.name} (Copy)`,
      shortLabel: pkg.shortLabel,
      sales: 0,
      active: false,
      visible: false,
    };
    setPackages((prev) => [...prev, clone]);
    onToast?.('success', `Duplicated "${pkg.name}" as ${code}.`);
  };

  const handleSaveModal = (savedPkg) => {
    if (editingPackage) {
      setPackages((prev) => prev.map((p) => (p.id === savedPkg.id ? savedPkg : p)));
      onToast?.('success', `Updated package "${savedPkg.name}".`);
      setEditingPackage(null);
    } else {
      setPackages((prev) => [...prev, savedPkg]);
      onToast?.('success', `Created new package "${savedPkg.name}".`);
      onCloseCreate?.();
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingPackage) return;
    setPackages((prev) => prev.filter((p) => p.id !== deletingPackage.id));
    onToast?.('success', `Deleted package "${deletingPackage.name}".`);
    setDeletingPackage(null);
  };

  const kpiCards = [
    {
      id: 'total-packages',
      title: 'Total Packages',
      value: String(totalCount),
      icon: Box,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active-packages',
      title: 'Active Packages',
      value: String(activeCount),
      icon: CheckCircle2,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'inactive-packages',
      title: 'Inactive Packages',
      value: String(inactiveCount),
      icon: PauseCircle,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'total-purchases',
      title: 'Total Purchases',
      value: totalPurchases.toLocaleString('en-IN'),
      icon: Briefcase,
      iconBg: 'bg-sky-100/80',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  const showingFrom = filteredPackages.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, filteredPackages.length);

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

      {/* Row 2: Filters Bar */}
      <form
        onSubmit={handleApply}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 2xl:flex 2xl:items-end gap-3 items-end"
      >
        <div className="sm:col-span-2 lg:col-span-4 2xl:flex-1 2xl:min-w-[200px]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search by Package Name or Code"
              className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        </div>

        <div className="lg:col-span-4 2xl:w-[155px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Status</label>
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

        <div className="lg:col-span-4 2xl:w-[155px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Visibility</label>
          <CustomSelect
            options={[
              { label: 'All Visibility', value: 'all' },
              { label: 'Visible', value: 'visible' },
              { label: 'Hidden', value: 'hidden' },
            ]}
            value={draftFilters.visibility}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, visibility: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-8 2xl:w-[180px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-500 mb-1">Price Range</label>
          <CustomSelect
            options={[
              { label: 'All Prices', value: 'all' },
              { label: 'Under ₹1,500', value: 'under_1500' },
              { label: '₹1,500 – ₹5,000', value: '1500_5000' },
              { label: 'Above ₹5,000', value: 'above_5000' },
            ]}
            value={draftFilters.priceRange}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, priceRange: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-4 2xl:w-[195px] 2xl:shrink-0 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 cursor-pointer transition-colors"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {/* Row 3: Packages Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                <th className="py-3 pl-5 pr-2 w-10">#</th>
                <th className="py-3 px-3">Package Details</th>
                <th className="py-3 px-3">Included Products (EBook + Audio)</th>
                <th className="py-3 px-3">Pricing</th>
                <th className="py-3 px-3 text-center">Sales</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-center">Visibility</th>
                <th className="py-3 pl-3 pr-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {pagedPackages.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold">
                    No packages match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedPackages.map((pkg, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  return (
                    <tr key={pkg.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-4 pl-5 pr-2 font-bold text-slate-700 align-middle">
                        {rowNum}
                      </td>

                      {/* Package Details */}
                      <td className="py-4 px-3 max-w-[300px]">
                        <div className="flex items-start gap-3.5">
                          <PackageBadgeTile pkg={pkg} />
                          <div className="min-w-0">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10.5px] font-bold">
                              {pkg.code}
                            </span>
                            <h4 className="text-[14px] font-black text-indigo-700 mt-1 leading-tight">
                              {pkg.name}
                            </h4>
                            <p className="text-[11.5px] text-slate-600 mt-0.5 leading-snug line-clamp-2">
                              {pkg.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Included Products */}
                      <td className="py-4 px-3">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-4 text-[12px] font-bold text-indigo-700">
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                              {pkg.ebooksCount} EBooks
                            </span>
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <Headphones className="w-3.5 h-3.5 text-indigo-600" />
                              {pkg.audiobooksCount} Audio Books
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(pkg.tags || []).map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded-full bg-indigo-50/75 border border-indigo-100 text-[11px] font-semibold text-indigo-800 whitespace-nowrap"
                              >
                                {tag}
                              </span>
                            ))}
                            {pkg.extraCount > 0 && (
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] font-bold text-indigo-700 whitespace-nowrap">
                                +{pkg.extraCount} more
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Pricing */}
                      <td className="py-4 px-3 whitespace-nowrap">
                        <div className="flex flex-col items-start">
                          <span className="text-[11.5px] text-slate-400 line-through font-medium">
                            ₹{pkg.mrp.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[14.5px] font-black text-indigo-700 leading-tight">
                            ₹{pkg.price.toLocaleString('en-IN')}
                          </span>
                          <span className="mt-1 px-2 py-0.5 rounded-md bg-emerald-100/90 text-emerald-700 text-[10.5px] font-bold">
                            {pkg.discountPct}% OFF
                          </span>
                        </div>
                      </td>

                      {/* Sales */}
                      <td className="py-4 px-3 text-center font-bold text-slate-800 tabular-nums whitespace-nowrap">
                        {pkg.sales.toLocaleString('en-IN')}
                      </td>

                      {/* Status Toggle Switch */}
                      <td className="py-4 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => togglePackageStatus(pkg.id)}
                          className="inline-flex items-center gap-2 cursor-pointer"
                          title={`Toggle status for ${pkg.name}`}
                        >
                          <span
                            className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                              pkg.active ? 'bg-indigo-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transform transition-transform ${
                                pkg.active ? 'translate-x-4.5' : 'translate-x-0'
                              }`}
                            />
                          </span>
                          <span
                            className={`text-[12px] font-bold ${
                              pkg.active ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {pkg.active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>

                      {/* Visibility Badge */}
                      <td className="py-4 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => togglePackageVisibility(pkg.id)}
                          title="Click to toggle storefront visibility"
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            pkg.visible
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                          }`}
                        >
                          {pkg.visible ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          <span>{pkg.visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 pl-3 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingPackage(pkg)}
                            title="Edit Package"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingPackage(pkg)}
                            title="View Package Details"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(pkg)}
                            title="Duplicate Package"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingPackage(pkg)}
                            title="Delete Package"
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
        <div className="lg:hidden p-3.5 space-y-3.5">
          {pagedPackages.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-slate-400 font-semibold">
              No packages match the selected filters.
            </div>
          ) : (
            pagedPackages.map((pkg, idx) => {
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              return (
                <div
                  key={pkg.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-3"
                >
                  {/* Top Row: Thumbnail + Title + Visibility */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <PackageBadgeTile pkg={pkg} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10.5px] font-bold">
                            {pkg.code}
                          </span>
                        </div>
                        <h4 className="text-[14px] font-black text-indigo-700 mt-0.5 leading-tight">
                          {pkg.name}
                        </h4>
                        <p className="text-[11.5px] text-slate-600 mt-0.5 line-clamp-2">
                          {pkg.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePackageVisibility(pkg.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                        pkg.visible
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {pkg.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {pkg.visible ? 'Visible' : 'Hidden'}
                    </button>
                  </div>

                  {/* Included Products */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200/70 space-y-2">
                    <div className="flex items-center gap-4 text-[11.5px] font-bold text-indigo-700">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" /> {pkg.ebooksCount} EBooks
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Headphones className="w-3.5 h-3.5" /> {pkg.audiobooksCount} Audio Books
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(pkg.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-indigo-50 text-[10.5px] font-semibold text-indigo-800"
                        >
                          {tag}
                        </span>
                      ))}
                      {pkg.extraCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10.5px] font-bold text-indigo-700">
                          +{pkg.extraCount} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Pricing, Sales & Status Switch */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] font-black text-indigo-700">
                        ₹{pkg.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-slate-400 line-through">
                        ₹{pkg.mrp.toLocaleString('en-IN')}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                        {pkg.discountPct}% OFF
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        · {pkg.sales.toLocaleString('en-IN')} sales
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePackageStatus(pkg.id)}
                      className="inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          pkg.active ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
                            pkg.active ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                      <span
                        className={`text-[11.5px] font-bold ${
                          pkg.active ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {pkg.active ? 'Active' : 'Inactive'}
                      </span>
                    </button>
                  </div>

                  {/* Mobile Actions */}
                  <div className="grid grid-cols-4 gap-2 pt-1.5 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setEditingPackage(pkg)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingPackage(pkg)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(pkg)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingPackage(pkg)}
                      className="py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Del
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
            Showing {showingFrom} to {showingTo} of {filteredPackages.length} entries
          </span>

          <div className="flex items-center gap-1 justify-end">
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

      {/* Modals */}
      <CreatePackageModal
        isOpen={Boolean(createOpen)}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditPackageModal
        pkg={editingPackage}
        isOpen={Boolean(editingPackage)}
        onClose={() => setEditingPackage(null)}
        onSave={handleSaveModal}
        onDelete={(pkg) => setDeletingPackage(pkg)}
      />

      <PackageDetailsModal
        pkg={viewingPackage}
        isOpen={Boolean(viewingPackage)}
        onClose={() => setViewingPackage(null)}
        onEdit={(pkg) => setEditingPackage(pkg)}
        onToast={onToast}
      />

      <DeletePackageModal
        pkg={deletingPackage}
        isOpen={Boolean(deletingPackage)}
        onClose={() => setDeletingPackage(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
