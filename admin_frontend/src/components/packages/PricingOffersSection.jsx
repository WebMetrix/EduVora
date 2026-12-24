import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  BadgePercent,
  BadgeCheck,
  History,
  Search,
  Calendar,
  Edit2,
  Eye,
  Trash2,
  FileText,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { AccessPackageIcon } from './contentAccessConfig';
import { OfferIconTile } from './pricingConfig';
import PackagePricingEditModal from './PackagePricingEditModal';
import CreateOfferModal from './CreateOfferModal';
import EditOfferModal from './EditOfferModal';
import PricingDetailsModal from './PricingDetailsModal';
import PricingDeleteModal from './PricingDeleteModal';
import {
  fetchPricingAndOffers,
  updateAdminPackagePricing,
  toggleAdminPackagePricing,
  resetAdminPackagePricing,
  saveAdminOffer,
  toggleAdminOffer,
  deleteAdminOffer,
} from '../../redux/slices/packageSlice';

export default function PricingOffersSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const dispatch = useDispatch();
  const {
    packagePricing,
    offers,
    pricingHistory,
    pricingPackages,
    loading,
  } = useSelector((state) => state.package);

  const [subTab, setSubTab] = useState('pricing');
  const [pkgSearch, setPkgSearch] = useState('');
  const [offerSearch, setOfferSearch] = useState('');
  const [offerFilter, setOfferFilter] = useState('all');
  const [historySearch, setHistorySearch] = useState('');

  const [editingPricingRow, setEditingPricingRow] = useState(null);
  const [editingOffer, setEditingOffer] = useState(null);
  const [viewingDetail, setViewingDetail] = useState(null);
  const [deletingTarget, setDeletingTarget] = useState(null);

  const loadPricing = useCallback(() => {
    dispatch(fetchPricingAndOffers());
  }, [dispatch]);

  useEffect(() => {
    loadPricing();
  }, [loadPricing]);

  const filteredPricing = useMemo(() => {
    const q = pkgSearch.trim().toLowerCase();
    if (!q) return packagePricing;
    return packagePricing.filter((p) => p.packageName.toLowerCase().includes(q));
  }, [packagePricing, pkgSearch]);

  const filteredOffers = useMemo(() => {
    const q = offerSearch.trim().toLowerCase();
    return offers.filter((o) => {
      if (offerFilter === 'active' && !o.active) return false;
      if (offerFilter === 'inactive' && o.active) return false;
      if (offerFilter === 'Percentage' && o.offerType !== 'Percentage') return false;
      if (offerFilter === 'Fixed Amount' && o.offerType !== 'Fixed Amount') return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.applicablePackages.toLowerCase().includes(q) ||
        o.discount.toLowerCase().includes(q)
      );
    });
  }, [offers, offerSearch, offerFilter]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return pricingHistory;
    return pricingHistory.filter(
      (h) =>
        h.target.toLowerCase().includes(q) ||
        h.change.toLowerCase().includes(q) ||
        h.id.toLowerCase().includes(q)
    );
  }, [pricingHistory, historySearch]);

  const togglePricingStatus = async (row) => {
    try {
      await dispatch(toggleAdminPackagePricing(row.packageId || row.id)).unwrap();
      onToast?.(
        !row.active ? 'success' : 'info',
        `${row.packageName} pricing ${!row.active ? 'activated' : 'paused'}.`
      );
      loadPricing();
    } catch (err) {
      onToast?.('error', err || 'Failed to toggle pricing status.');
    }
  };

  const toggleOfferStatus = async (row) => {
    try {
      await dispatch(toggleAdminOffer(row.offerId || row.id)).unwrap();
      onToast?.(
        !row.active ? 'success' : 'info',
        `Offer "${row.title}" ${!row.active ? 'activated' : 'deactivated'}.`
      );
      loadPricing();
    } catch (err) {
      onToast?.('error', err || 'Failed to toggle offer status.');
    }
  };

  const handleSavePricing = async (updated) => {
    try {
      await dispatch(
        updateAdminPackagePricing({
          packageId: updated.packageId || updated.id,
          originalPrice: updated.originalPrice,
          offerPrice: updated.offerPrice,
          validity: updated.validity,
          active: updated.active,
        })
      ).unwrap();
      onToast?.('success', `Updated pricing for ${updated.packageName}.`);
      setEditingPricingRow(null);
      loadPricing();
    } catch (err) {
      onToast?.('error', err || 'Failed to update package pricing.');
    }
  };

  const handleSaveOffer = async (saved) => {
    try {
      const res = await dispatch(saveAdminOffer(saved)).unwrap();
      onToast?.('success', res?.message || `Saved offer "${saved.title}".`);
      if (editingOffer) {
        setEditingOffer(null);
      } else {
        onCloseCreate?.();
      }
      loadPricing();
    } catch (err) {
      onToast?.('error', err || 'Failed to save offer.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    try {
      if (deletingTarget.kind === 'package') {
        await dispatch(
          resetAdminPackagePricing(deletingTarget.data.packageId || deletingTarget.data.id)
        ).unwrap();
        onToast?.('success', `Reset discount pricing for ${deletingTarget.data.packageName}.`);
      } else {
        await dispatch(
          deleteAdminOffer(deletingTarget.data.offerId || deletingTarget.data.id)
        ).unwrap();
        onToast?.('success', `Deleted offer "${deletingTarget.data.title}".`);
      }
      setDeletingTarget(null);
      loadPricing();
    } catch (err) {
      onToast?.('error', err || 'Operation failed.');
    }
  };

  const renderOffersCard = () => (
    <div className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BadgePercent className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-700 tracking-tight">
            Active Offers &amp; Discounts
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-slate-600 shrink-0">Filter:</span>
            <div className="w-full sm:w-44">
              <CustomSelect
                options={[
                  { label: 'All Offers', value: 'all' },
                  { label: 'Active Only', value: 'active' },
                  { label: 'Inactive Only', value: 'inactive' },
                  { label: 'Percentage', value: 'Percentage' },
                  { label: 'Fixed Amount', value: 'Fixed Amount' },
                ]}
                value={offerFilter}
                onChange={setOfferFilter}
                buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl shadow-2xs"
                textClassName="text-[12px] font-bold text-slate-700"
                iconClassName="w-3.5 h-3.5 text-slate-400"
              />
            </div>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={offerSearch}
              onChange={(e) => setOfferSearch(e.target.value)}
              placeholder="Search offer..."
              className="w-full h-9.5 pl-8.5 pr-3 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>
      </div>

      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-3 pl-5 pr-2 w-10">#</th>
              <th className="py-3 px-3">Offer Title</th>
              <th className="py-3 px-3 text-center">Offer Type</th>
              <th className="py-3 px-3 text-center">Discount</th>
              <th className="py-3 px-3">Applicable Packages</th>
              <th className="py-3 px-3">Validity Period</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 pl-3 pr-5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {filteredOffers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold">
                  {loading ? 'Loading offers...' : 'No offers match the current filter.'}
                </td>
              </tr>
            ) : (
              filteredOffers.map((offer, idx) => (
                <tr key={offer.id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="py-3 pl-5 pr-2 font-bold text-slate-700">{idx + 1}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <OfferIconTile themeId={offer.themeId} />
                      <span className="font-bold text-indigo-700">{offer.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <span className="inline-flex px-3 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
                      {offer.offerType}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-black text-slate-900 whitespace-nowrap">
                    {offer.discount}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                    {offer.applicablePackages}
                  </td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                    {offer.validityPeriod === '-' ? (
                      <span className="text-slate-400 font-semibold">-</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        {offer.validityPeriod}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleOfferStatus(offer)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                        offer.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                          : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/70'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          offer.active ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span>{offer.active ? 'Active' : 'Inactive'}</span>
                    </button>
                  </td>
                  <td className="py-3 pl-3 pr-5 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingOffer(offer)}
                        title="Edit Offer"
                        className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewingDetail({ kind: 'offer', data: offer })}
                        title="View Offer Details"
                        className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTarget({ kind: 'offer', data: offer })}
                        title="Delete Offer"
                        className="w-8 h-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (< lg) */}
      <div className="lg:hidden p-3.5 space-y-3">
        {filteredOffers.length === 0 ? (
          <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
            {loading ? 'Loading offers...' : 'No offers match the current filter.'}
          </div>
        ) : (
          filteredOffers.map((offer, idx) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <OfferIconTile themeId={offer.themeId} />
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-bold text-slate-400">#{idx + 1}</span>
                    <h4 className="text-[13.5px] font-black text-indigo-700 leading-tight">
                      {offer.title}
                    </h4>
                    <p className="text-[11px] text-slate-500">{offer.applicablePackages}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleOfferStatus(offer)}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                    offer.active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      offer.active ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {offer.active ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="flex items-center justify-between text-[12px] bg-white rounded-xl p-2.5 border border-slate-200/70">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                  {offer.offerType}
                </span>
                <span className="font-black text-slate-900 text-[14px]">{offer.discount}</span>
              </div>

              {offer.validityPeriod !== '-' && (
                <p className="text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  {offer.validityPeriod}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => setEditingOffer(offer)}
                  className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDetail({ kind: 'offer', data: offer })}
                  className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingTarget({ kind: 'offer', data: offer })}
                  className="py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Sub-Tabs Row */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="inline-flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubTab('pricing')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'pricing'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <Box className="w-4 h-4 shrink-0" />
            <span>Package Pricing</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('offers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'offers'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <BadgeCheck className="w-4 h-4 shrink-0" />
            <span>Offers &amp; Discounts</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'history'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span>Offer History</span>
          </button>
        </div>
      </div>

      {subTab === 'pricing' && (
        <>
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Box className="w-4 h-4 stroke-[2.2]" />
                </div>
                <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-700 tracking-tight">
                  Package Pricing
                </h3>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={pkgSearch}
                  onChange={(e) => setPkgSearch(e.target.value)}
                  placeholder="Search package..."
                  className="w-full h-9.5 pl-8.5 pr-3 rounded-xl border border-slate-200 text-[12px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                    <th className="py-3 pl-5 pr-2 w-10">#</th>
                    <th className="py-3 px-3">Package Name</th>
                    <th className="py-3 px-3 text-center">Original Price (₹)</th>
                    <th className="py-3 px-3 text-center">Offer Price (₹)</th>
                    <th className="py-3 px-3 text-center">Discount</th>
                    <th className="py-3 px-3 text-center">Validity</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 pl-3 pr-5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12.5px]">
                  {filteredPricing.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-700">{idx + 1}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <AccessPackageIcon packageName={row.packageName} />
                          <span className="font-bold text-indigo-700">{row.packageName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-slate-700 tabular-nums">
                        {row.originalPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-center font-black text-slate-900 tabular-nums">
                        {row.offerPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-flex px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                          {row.discountLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center text-slate-500 font-semibold">
                        {row.validity}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => togglePricingStatus(row)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            row.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/70'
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
                      <td className="py-3 pl-3 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingPricingRow(row)}
                            title="Edit Pricing"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingDetail({ kind: 'package', data: row })}
                            title="View Pricing"
                            className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTarget({ kind: 'package', data: row })}
                            title="Reset Discount"
                            className="w-8 h-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden p-3.5 space-y-3">
              {filteredPricing.map((row, idx) => (
                <div
                  key={row.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <AccessPackageIcon packageName={row.packageName} />
                      <div>
                        <span className="text-[10.5px] font-bold text-slate-400">#{idx + 1}</span>
                        <h4 className="text-[13.5px] font-black text-indigo-700 leading-tight">
                          {row.packageName}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePricingStatus(row)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border cursor-pointer ${
                        row.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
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
                      <span className="text-[10px] text-slate-400 font-medium block">Original</span>
                      <span className="font-semibold text-slate-600 line-through">
                        ₹{row.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Offer Price</span>
                      <span className="font-black text-slate-900">
                        ₹{row.offerPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                        {row.discountLabel}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setEditingPricingRow(row)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingDetail({ kind: 'package', data: row })}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTarget({ kind: 'package', data: row })}
                      className="py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {renderOffersCard()}
        </>
      )}

      {subTab === 'offers' && renderOffersCard()}

      {subTab === 'history' && (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-700">
                Offer &amp; Pricing Change History ({filteredHistory.length})
              </h3>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search history logs..."
                className="w-full h-9.5 pl-8.5 pr-3 rounded-xl border border-slate-200 text-[12px] focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                  <th className="py-3 px-4">Log ID</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Offer / Package</th>
                  <th className="py-3 px-4">Change Description</th>
                  <th className="py-3 px-4">Updated By</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold">
                      No pricing or offer change logs yet.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((log) => (
                    <tr key={log.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3 px-4 font-bold text-indigo-600">{log.id}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{log.date}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">{log.target}</td>
                      <td className="py-3 px-4 text-slate-700">{log.change}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700 whitespace-nowrap">{log.actor}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            log.status === 'Inactive'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-100">
            {filteredHistory.map((log) => (
              <div key={log.id} className="p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600">{log.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700">
                    {log.status}
                  </span>
                </div>
                <p className="text-[13px] font-black text-slate-900">{log.target}</p>
                <p className="text-[12px] text-slate-700">{log.change}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>{log.actor}</span>
                  <span>{log.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <PackagePricingEditModal
        item={editingPricingRow}
        isOpen={Boolean(editingPricingRow)}
        onClose={() => setEditingPricingRow(null)}
        onSave={handleSavePricing}
      />

      <CreateOfferModal
        isOpen={Boolean(createOpen)}
        packages={pricingPackages}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveOffer}
      />

      <EditOfferModal
        offer={editingOffer}
        packages={pricingPackages}
        isOpen={Boolean(editingOffer)}
        onClose={() => setEditingOffer(null)}
        onSave={handleSaveOffer}
      />

      <PricingDetailsModal
        detail={viewingDetail}
        isOpen={Boolean(viewingDetail)}
        onClose={() => setViewingDetail(null)}
        onEdit={(detail) => {
          if (detail.kind === 'package') {
            setEditingPricingRow(detail.data);
          } else {
            setEditingOffer(detail.data);
          }
        }}
      />

      <PricingDeleteModal
        target={deletingTarget}
        isOpen={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
