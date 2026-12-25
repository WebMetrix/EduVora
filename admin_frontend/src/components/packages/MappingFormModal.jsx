import React, { useState, useEffect, useMemo } from 'react';
import {
  GitBranch,
  BookOpen,
  Headphones,
  KeyRound,
  Check,
  Boxes,
  Box,
  Search,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import {
  getPackagePillStyle,
  getPackageVisual,
  getPairCoverGradient,
  ACCESS_TYPES,
  getMappedPairIdsForPackage,
  getPackageAccessType,
} from './mappingConfig';

export function MappingFormModal({
  isOpen,
  onClose,
  initialMapping,
  allMappings = [],
  packages = [],
  pairedProducts = [],
  onSave,
}) {
  const isEditing = Boolean(initialMapping);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [selectedPairIds, setSelectedPairIds] = useState([]);
  const [accessType, setAccessType] = useState('Full Access');
  const [packageSearch, setPackageSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPackageSearch('');
    setProductSearch('');

    const defaultPkgId = initialMapping?.packageId || packages[0]?.packageId || null;
    setSelectedPackageId(defaultPkgId);
    if (defaultPkgId) {
      setSelectedPairIds(getMappedPairIdsForPackage(defaultPkgId, allMappings, pairedProducts));
      setAccessType(
        initialMapping?.accessType && ACCESS_TYPES.includes(initialMapping.accessType)
          ? initialMapping.accessType
          : getPackageAccessType(defaultPkgId, allMappings, 'Full Access')
      );
    } else {
      setSelectedPairIds([]);
      setAccessType('Full Access');
    }
  }, [isOpen, initialMapping, packages, allMappings, pairedProducts]);

  const handleSelectPackage = (pkgId) => {
    setError('');
    setSelectedPackageId(pkgId);
    setSelectedPairIds(getMappedPairIdsForPackage(pkgId, allMappings, pairedProducts));
    setAccessType(getPackageAccessType(pkgId, allMappings, 'Full Access'));
  };

  const toggleProductPair = (pairId) => {
    setError('');
    setSelectedPairIds((prev) =>
      prev.includes(pairId) ? prev.filter((id) => id !== pairId) : [...prev, pairId]
    );
  };

  const selectedPkgObj = useMemo(
    () => packages.find((p) => Number(p.packageId) === Number(selectedPackageId)) || packages[0] || null,
    [packages, selectedPackageId]
  );

  const packageCounts = useMemo(() => {
    const counts = {};
    packages.forEach((p) => {
      counts[p.packageId] = getMappedPairIdsForPackage(p.packageId, allMappings, pairedProducts).length;
    });
    return counts;
  }, [packages, allMappings, pairedProducts]);

  const filteredPackages = useMemo(() => {
    const q = packageSearch.trim().toLowerCase();
    const list = packages.map(getPackageVisual);
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q)
    );
  }, [packages, packageSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return pairedProducts;
    return pairedProducts.filter(
      (item) =>
        item.ebookTitle.toLowerCase().includes(q) ||
        item.audioTitle.toLowerCase().includes(q)
    );
  }, [pairedProducts, productSearch]);

  const allFilteredSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((p) => selectedPairIds.includes(p.id));

  const toggleSelectAllProducts = () => {
    setError('');
    if (allFilteredSelected) {
      const visibleIds = new Set(filteredProducts.map((p) => p.id));
      setSelectedPairIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      setSelectedPairIds((prev) =>
        Array.from(new Set([...prev, ...filteredProducts.map((p) => p.id)]))
      );
    }
  };

  if (!isOpen) return null;

  const selectedPairs = pairedProducts.filter((p) => selectedPairIds.includes(p.id));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPackageId) {
      setError('Please select a package on the left panel.');
      return;
    }

    onSave({
      packageId: selectedPackageId,
      packageName: selectedPkgObj?.name || 'Package',
      ebookIds: selectedPairs.map((p) => p.ebookId).filter(Boolean),
      chapterIds: selectedPairs.map((p) => p.chapterId).filter(Boolean),
      accessType,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={GitBranch}
      title={isEditing ? 'Edit Package Product Mapping' : 'Create Package Product Mapping'}
      subtitle="Select a package and toggle eBooks to automatically sync paired Audio Books."
      size="wide"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
          <p className="text-[11px] font-medium text-slate-400 hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>
              Unchecking or checking any eBook automatically updates its paired Audio Book.
            </span>
          </p>
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm hover:shadow-indigo-200 transition-all cursor-pointer"
            >
              {isEditing ? 'Update Mapping' : 'Save Mapping'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        {error && (
          <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
            {error}
          </div>
        )}

        <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/30 backdrop-blur-xl border border-slate-200/80 px-3.5 py-2.5 shadow-[0_4px_16px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Editing Target Package
            </span>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-extrabold border ${getPackagePillStyle(
                  selectedPkgObj?.name
                )}`}
              >
                <Box className="w-3 h-3" />
                {selectedPkgObj?.name || 'Select Package'}
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                • Click any package below to auto-load its mapped eBooks
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <span className="block text-[11px] font-bold text-slate-700 mb-1">
              Access Type <span className="text-rose-500">*</span>
            </span>
            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              {ACCESS_TYPES.map((type) => {
                const active = accessType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAccessType(type)}
                    className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-50/85 border-indigo-400 text-indigo-700 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-200 hover:text-indigo-600'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                        active ? 'border-indigo-600 bg-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {active && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                    </span>
                    <span className="whitespace-nowrap">{type}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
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
                  const isSelected = Number(selectedPackageId) === Number(pkg.packageId);
                  const liveCount = isSelected
                    ? selectedPairIds.length
                    : packageCounts[pkg.packageId] ?? 0;
                  const PkgIcon = pkg.Icon;

                  return (
                    <button
                      key={pkg.packageId}
                      type="button"
                      onClick={() => handleSelectPackage(pkg.packageId)}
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

          <div className="lg:col-span-7 rounded-2xl bg-linear-to-br from-white/95 to-emerald-50/15 backdrop-blur-xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-linear-to-r from-emerald-50/90 via-indigo-50/50 to-amber-50/60 border-b border-emerald-100/80 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-white border border-emerald-200/80 flex items-center justify-center text-emerald-600 shadow-2xs shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[12.5px] font-black text-slate-900 truncate">
                    Mapped eBooks / Audio Books ({selectedPairIds.length})
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleSelectAllProducts}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                {allFilteredSelected ? (
                  <>
                    <Square className="w-3 h-3" /> Clear Visible
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-3 h-3" /> Select All
                  </>
                )}
              </button>
            </div>

            <div className="p-2.5 border-b border-slate-100 bg-white/70 space-y-1.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search eBooks / Audio Books..."
                  className="w-full h-8.5 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                />
              </div>
              <p className="text-[10.5px] font-semibold text-slate-500 flex items-center gap-1.5 px-0.5">
                <Headphones className="w-3 h-3 text-amber-600 shrink-0" />
                <span>
                  eBooks automatically pair with their Audio Book when selected or unselected.
                </span>
              </p>
            </div>

            <div className="p-2.5 space-y-2 lg:overflow-y-auto lg:h-[244px] lg:max-h-[244px] custom-scrollbar">
              {filteredProducts.length === 0 ? (
                <div className="py-8 text-center text-[12px] font-medium text-slate-400">
                  {pairedProducts.length === 0
                    ? 'No eBooks created yet. Upload an EBook first.'
                    : `No eBooks match "${productSearch}"`}
                </div>
              ) : (
                filteredProducts.map((pair) => {
                  const isChecked = selectedPairIds.includes(pair.id);
                  const grad = getPairCoverGradient(pair.coverTheme);

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => toggleProductPair(pair.id)}
                      className={`w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl border transition-all duration-200 cursor-pointer group ${
                        isChecked
                          ? 'bg-indigo-50/65 border-indigo-300 shadow-[0_3px_12px_rgb(99,102,241,0.09)]'
                          : 'bg-white border-slate-200/80 hover:border-indigo-200 hover:bg-slate-50/70'
                      }`}
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                          isChecked
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xs'
                            : 'bg-white border-slate-300 text-transparent group-hover:border-indigo-400'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>

                      <div
                        className={`w-10 h-10 rounded-xl bg-linear-to-br ${grad} flex flex-col items-center justify-center shrink-0 shadow-xs border border-white/15`}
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
                          {isChecked && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold shrink-0">
                              Mapped
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/70 text-[10px] font-semibold">
                            <BookOpen className="w-2.5 h-2.5" />
                            {pair.ebookMeta}
                          </span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 text-[10px] font-semibold">
                            <Headphones className="w-2.5 h-2.5" />
                            + Audio ({pair.audioMeta})
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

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
                {selectedPkgObj?.name || '-'}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400">eBooks</span>
              <span className="text-[12.5px] font-extrabold text-slate-900">
                {selectedPairIds.length}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] font-semibold text-slate-400">Audio Books</span>
              <span className="text-[12.5px] font-extrabold text-slate-900">
                {selectedPairIds.length}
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

export default MappingFormModal;
