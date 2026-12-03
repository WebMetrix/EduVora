import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Headphones,
  KeyRound,
  Eye,
  Check,
  Boxes,
  Box,
  Search,
  Sparkles,
  Lock,
} from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import {
  PACKAGE_PILL_STYLES,
  PACKAGE_CATALOG,
  PACKAGE_NAMES,
  getMappedPairIdsForPackage,
  getPackageAccessType,
  getMappedPairsDetailsForPackage,
} from './mappingConfig';

export function MappingDetailsModal({
  mapping,
  allMappings = [],
  isOpen,
  onClose,
  onEdit,
}) {
  const [selectedPackage, setSelectedPackage] = useState(PACKAGE_NAMES[0]);
  const [packageSearch, setPackageSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setPackageSearch('');
    setProductSearch('');
    setSelectedPackage(mapping?.packageName || PACKAGE_NAMES[0]);
  }, [isOpen, mapping]);

  const packageCounts = useMemo(() => {
    const counts = {};
    PACKAGE_NAMES.forEach((name) => {
      counts[name] = getMappedPairIdsForPackage(name, allMappings).length;
    });
    return counts;
  }, [allMappings]);

  const filteredPackages = useMemo(() => {
    const q = packageSearch.trim().toLowerCase();
    if (!q) return PACKAGE_CATALOG;
    return PACKAGE_CATALOG.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [packageSearch]);

  const mappedPairs = useMemo(() => {
    if (!selectedPackage) return [];
    const list = getMappedPairsDetailsForPackage(selectedPackage, allMappings);
    if (list.length > 0) return list;

    if (mapping && mapping.packageName === selectedPackage && mapping.productTitle) {
      const baseTitle = mapping.productTitle.replace(/\s*\(Audio\)$/i, '').trim();
      return [
        {
          id: mapping.id || 'single',
          ebookTitle: baseTitle,
          audioTitle: `${baseTitle} (Audio)`,
          ebookMeta: 'PDF • 5.2 MB',
          audioMeta: '3:05:10 • 176.2 MB',
          shortBadge: 'BK',
          coverGradient: 'from-blue-600 via-indigo-700 to-slate-900',
          accessType: mapping.accessType || 'Full Access',
          active: Boolean(mapping.active),
        },
      ];
    }
    return [];
  }, [selectedPackage, allMappings, mapping]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return mappedPairs;
    return mappedPairs.filter(
      (item) =>
        item.ebookTitle.toLowerCase().includes(q) ||
        item.audioTitle.toLowerCase().includes(q)
    );
  }, [mappedPairs, productSearch]);

  if (!isOpen || !mapping) return null;

  const accessType = getPackageAccessType(
    selectedPackage,
    allMappings,
    mapping.accessType || 'Full Access'
  );

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={Eye}
      title="View Package Product Mapping"
      subtitle="Select a package on the left to inspect its paired eBooks & Audio Books."
      size="wide"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
          <p className="text-[11px] font-medium text-slate-400 hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>
              Read-only view. Click Edit Mapping to add or remove mapped products.
            </span>
          </p>
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit?.({
                  ...mapping,
                  packageName: selectedPackage,
                  accessType,
                });
              }}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm hover:shadow-indigo-200 transition-all cursor-pointer"
            >
              Edit Mapping
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        {/* Top Bar: Active Viewing Package + Read-Only Access Type */}
        <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/30 backdrop-blur-xl border border-slate-200/80 px-3.5 py-2.5 shadow-[0_4px_16px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Viewing Target Package
            </span>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-extrabold border ${
                  PACKAGE_PILL_STYLES[selectedPackage] || PACKAGE_PILL_STYLES['Starter Package']
                }`}
              >
                <Box className="w-3 h-3" />
                {selectedPackage}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                • Select any package below to view its mapped eBooks &amp; Audio Books
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <span className="block text-[11px] font-bold text-slate-700 mb-1">
              Access Type
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-bold ${
                accessType === 'Full Access'
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50/90 border-amber-200 text-amber-800'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{accessType}</span>
            </span>
          </div>
        </div>

        {/* Two-Column Split matching Edit Package Product Mapping */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT AREA: Select Package (interactive package selector) */}
          <div className="lg:col-span-5 rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/20 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-linear-to-r from-indigo-50/90 via-violet-50/60 to-white border-b border-indigo-100/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white border border-indigo-200/80 flex items-center justify-center text-indigo-600 shadow-2xs shrink-0">
                  <Boxes className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[12.5px] font-black text-slate-900 truncate">
                    Select Package ({filteredPackages.length})
                  </h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/90 border border-indigo-200/70 text-[10.5px] font-bold text-indigo-700 shrink-0">
                Pick 1
              </span>
            </div>

            <div className="p-2.5 border-b border-slate-100 bg-white/70">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={packageSearch}
                  onChange={(e) => setPackageSearch(e.target.value)}
                  placeholder="Search packages..."
                  className="w-full h-8.5 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 lg:overflow-y-auto lg:h-[268px] lg:max-h-[268px] custom-scrollbar">
              {filteredPackages.length === 0 ? (
                <div className="py-8 text-center text-[12px] font-medium text-slate-400">
                  No packages match "{packageSearch}"
                </div>
              ) : (
                filteredPackages.map((pkg) => {
                  const isSelected = selectedPackage === pkg.name;
                  const liveCount = packageCounts[pkg.name] ?? 0;
                  const PkgIcon = pkg.Icon;

                  return (
                    <button
                      key={pkg.name}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.name)}
                      className={`w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl border transition-all duration-200 cursor-pointer group ${
                        isSelected
                          ? 'bg-indigo-50/75 border-indigo-400 shadow-[0_4px_14px_rgb(99,102,241,0.12)]'
                          : 'bg-white border-slate-200/80 hover:border-indigo-200 hover:bg-indigo-50/25'
                      }`}
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xs'
                            : 'bg-white border-slate-300 text-transparent group-hover:border-indigo-400'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>

                      <div
                        className={`w-9 h-9 rounded-xl bg-linear-to-br ${pkg.badgeClass} flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        <PkgIcon className={`w-4 h-4 ${pkg.iconColor}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`text-[12.5px] font-extrabold truncate ${
                              isSelected ? 'text-indigo-950' : 'text-slate-900'
                            }`}
                          >
                            {pkg.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {liveCount} pairs
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {pkg.code} • {pkg.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT AREA: Mapped eBooks / Audio Books for the selected package (Read-Only) */}
          <div className="lg:col-span-7 rounded-2xl bg-linear-to-br from-white/95 to-emerald-50/15 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-linear-to-r from-emerald-50/90 via-indigo-50/50 to-amber-50/60 border-b border-emerald-100/80 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white border border-emerald-200/80 flex items-center justify-center text-emerald-600 shadow-2xs shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[12.5px] font-black text-slate-900 truncate">
                    Mapped eBooks / Audio Books ({mappedPairs.length})
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200/80 text-slate-600 text-[10.5px] font-bold shrink-0">
                <Lock className="w-3 h-3 text-indigo-500" />
                View Only
              </span>
            </div>

            <div className="p-2.5 border-b border-slate-100 bg-white/70 space-y-1.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search mapped eBooks / Audio Books..."
                  className="w-full h-8.5 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                />
              </div>
              <p className="text-[10.5px] font-semibold text-slate-500 flex items-center gap-1.5 px-0.5">
                <Headphones className="w-3 h-3 text-amber-600 shrink-0" />
                <span>
                  Paired eBooks and Audio Books currently mapped to{' '}
                  <span className="font-bold text-indigo-700">{selectedPackage}</span>.
                </span>
              </p>
            </div>

            <div className="p-2.5 space-y-2 lg:overflow-y-auto lg:h-[244px] lg:max-h-[244px] custom-scrollbar">
              {filteredProducts.length === 0 ? (
                <div className="py-8 text-center text-[12px] font-medium text-slate-400">
                  {mappedPairs.length === 0
                    ? `No eBooks or Audio Books are mapped to ${selectedPackage}.`
                    : `No mapped products match "${productSearch}".`}
                </div>
              ) : (
                filteredProducts.map((pair, idx) => (
                  <div
                    key={pair.id}
                    className="w-full flex items-center gap-2.5 p-2.5 rounded-xl border bg-indigo-50/45 border-indigo-200/80 shadow-[0_2px_10px_rgb(99,102,241,0.05)] transition-all duration-200"
                  >
                    <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <div
                      className={`w-10 h-10 rounded-xl bg-linear-to-br ${pair.coverGradient} flex flex-col items-center justify-center shrink-0 shadow-xs border border-white/15`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-white/95" />
                      <span className="text-[7.5px] font-black text-indigo-100 tracking-wider mt-0.5">
                        {pair.shortBadge}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-extrabold text-slate-900 truncate">
                          {pair.ebookTitle}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                            pair.active
                              ? 'bg-emerald-100/90 text-emerald-700 border-emerald-200/80'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {pair.active ? 'Mapped • Active' : 'Mapped • Inactive'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/70 text-[10px] font-semibold">
                          <BookOpen className="w-2.5 h-2.5" />
                          eBook ({pair.ebookMeta})
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-semibold">
                          <Headphones className="w-2.5 h-2.5" />
                          + Audio ({pair.audioMeta})
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Mapping Summary Footer Card matching Edit Mapping */}
        <div className="rounded-2xl bg-linear-to-r from-indigo-50/80 via-violet-50/50 to-white border border-indigo-100/90 px-4 py-2.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-white border border-indigo-200/80 flex items-center justify-center text-indigo-600 shadow-2xs">
              <Box className="w-4 h-4" />
            </div>
            <span className="text-[13px] font-black text-indigo-950">Mapping Summary</span>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-7 flex-1 sm:justify-end">
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400">Package</span>
              <span className="text-[12.5px] font-extrabold text-slate-900 truncate block">
                {selectedPackage}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400">eBooks</span>
              <span className="text-[12.5px] font-extrabold text-slate-900">
                {mappedPairs.length}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400">Audio Books</span>
              <span className="text-[12.5px] font-extrabold text-slate-900">
                {mappedPairs.length}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400 mb-0.5">
                Access Type
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  accessType === 'Full Access'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    : 'bg-amber-50 text-amber-800 border-amber-200/80'
                }`}
              >
                <KeyRound className="w-3 h-3" />
                {accessType}
              </span>
            </div>
          </div>
        </div>
      </div>
    </PackageModalShell>
  );
}

export default MappingDetailsModal;
