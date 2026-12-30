import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Box,
  BookOpen,
  Headphones,
  Tag,
  Info,
  Layers,
  Lock,
  History,
  CheckCircle2,
  Star,
  Flame,
  Eye,
  EyeOff,
  Calendar,
  BarChart3,
  ExternalLink,
} from 'lucide-react';
import {
  PackageBadgeTile,
} from './packageCatalogConfig';

export function PackageDetailsModal({ pkg, isOpen, onClose, onEdit, onToast }) {
  const [detailTab, setDetailTab] = useState('overview');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      setDetailTab('overview');
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !pkg || typeof document === 'undefined') return null;

  const totalProducts = (pkg.ebooksCount || 0) + (pkg.audiobooksCount || 0);
  const slugName = (pkg.name || 'package').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const displayTags = pkg.allTags?.length
    ? pkg.allTags
    : pkg.tags?.length
      ? pkg.tags
      : [];
  const categoryLabel = pkg.category || 'Skill Development';
  const levelLabel = pkg.difficulty || 'Intermediate';
  const detailedDesc = pkg.detailedDescription || pkg.description || '-';
  const ebooksList = Array.isArray(pkg.ebooks) ? pkg.ebooks : [];
  const audioList = Array.isArray(pkg.audiobooks) ? pkg.audiobooks : [];
  const savingsAmt = Math.max(0, (pkg.mrp || 0) - (pkg.price || 0));

  const DETAIL_TABS = [
    { id: 'overview', label: 'Overview', Icon: Info },
    { id: 'products', label: `Products (${totalProducts})`, Icon: Layers },
    { id: 'pricing', label: 'Pricing & Offers', Icon: Tag },
    { id: 'access', label: 'Access & Availability', Icon: Lock },
    { id: 'activity', label: 'Activity Log', Icon: History },
  ];

  const activityEntries = Array.isArray(pkg.activity) && pkg.activity.length > 0
    ? pkg.activity
    : [
      {
        date: '-',
        actor: 'System',
        action: `Package ${pkg.code} loaded with ${totalProducts} mapped product(s)`,
      },
    ];

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[90vh] md:h-[620px] lg:h-[670px] md:max-h-[92vh] md:max-w-5xl bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in z-10 border border-slate-200/90">
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <Box className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900 whitespace-nowrap">
              View Package Details
            </h2>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline truncate">
              • Complete information about this package, including content, pricing and access settings.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer shrink-0"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-3 custom-scrollbar bg-slate-50/30 text-[12px]">
          <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/35 backdrop-blur-xl border border-indigo-100/70 p-3 md:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.09)] hover:border-indigo-200 transition-all duration-300 group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
              <div className="flex items-start gap-3.5 min-w-0">
                <PackageBadgeTile pkg={pkg} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10.5px] font-bold border border-indigo-200/70">
                      {pkg.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${pkg.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${pkg.active ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                      />
                      {pkg.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="text-[16px] sm:text-[18px] font-black text-indigo-800 mt-1 leading-tight">
                    {pkg.name}
                  </h3>
                  <p className="text-[11.5px] text-slate-600 mt-0.5 line-clamp-2">
                    {pkg.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 text-indigo-700">
                      <BookOpen className="w-3.5 h-3.5" /> {pkg.ebooksCount} EBooks
                    </span>
                    <span className="inline-flex items-center gap-1 text-indigo-700">
                      <Headphones className="w-3.5 h-3.5" /> {pkg.audiobooksCount} Audio Books
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50/80 border border-indigo-100 text-indigo-700 inline-flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Category: {categoryLabel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50/80 border border-indigo-100 text-indigo-700 inline-flex items-center gap-1">
                      <BarChart3 className="w-3 h-3" /> Level: {levelLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-indigo-50/80 border border-indigo-100 px-4 py-3 shrink-0 md:min-w-[195px] flex md:flex-col items-center md:items-start justify-between gap-2">
                <div>
                  <span className="block text-[11px] font-bold text-slate-600">
                    Package Price
                  </span>
                  <span className="block text-[20px] sm:text-[23px] font-black text-indigo-700 leading-tight mt-0.5 tabular-nums">
                    ₹{(pkg.price || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[12px] text-slate-500 line-through font-semibold tabular-nums">
                    ₹{(pkg.mrp || 0).toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10.5px] font-black">
                    {pkg.discountPct}% OFF
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar py-1 -my-0.5 px-0.5 -mx-0.5">
            <div className="flex md:grid md:grid-cols-5 gap-2 min-w-max md:min-w-0">
              {DETAIL_TABS.map((t) => {
                const TabIcon = t.Icon;
                const active = detailTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDetailTab(t.id)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-[11.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${active
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-600/20'
                      : 'bg-white border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5'
                      }`}
                  >
                    <TabIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {detailTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-7 rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-200 transition-colors">
                <h4 className="text-[13.5px] font-black text-indigo-800 pb-2.5 border-b border-slate-100">
                  Package Information
                </h4>
                <div className="divide-y divide-slate-100/80 text-[12px]">
                  {[
                    { k: 'Package Code', v: pkg.code, bold: true },
                    { k: 'Package Name', v: pkg.name, bold: true },
                    { k: 'Category', v: categoryLabel },
                    { k: 'Difficulty Level', v: levelLabel },
                    { k: 'Short Description', v: pkg.description },
                    { k: 'Detailed Description', v: detailedDesc },
                    { k: 'Tags', v: displayTags.length > 0 ? displayTags.join(', ') : '-' },
                    { k: 'Courses Linked', v: `${pkg.coursesCount || 0} Course(s)` },
                    { k: 'Last Updated', v: pkg.updatedOn && pkg.updatedOn !== '-' ? pkg.updatedOn : '-' },
                  ].map((row) => (
                    <div
                      key={row.k}
                      className="py-1.5 grid grid-cols-12 gap-2 items-start"
                    >
                      <span className="col-span-5 sm:col-span-4 font-bold text-slate-700">
                        {row.k}
                      </span>
                      <span className="col-span-1 text-center text-slate-400 font-bold">:</span>
                      <span
                        className={`col-span-6 sm:col-span-7 text-slate-700 leading-snug ${row.bold ? 'font-bold text-slate-900' : 'font-medium'
                          }`}
                      >
                        {row.v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-200 transition-colors">
                  <h4 className="text-[13.5px] font-black text-indigo-800 pb-2.5 border-b border-slate-100">
                    Package Image
                  </h4>
                  <div className="flex items-center gap-3.5 pt-3">
                    <PackageBadgeTile pkg={pkg} size="lg" />
                    <div className="flex-1 min-w-0 space-y-1 text-[11.5px]">
                      {pkg.coverImagePath ? (
                        <>
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-5 font-bold text-slate-700">File Name</span>
                            <span className="col-span-1 text-slate-400">:</span>
                            <span className="col-span-6 text-slate-800 font-medium truncate">
                              {pkg.coverImagePath.split(/[\\/]/).pop() || `${slugName}.jpg`}
                            </span>
                          </div>
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-5 font-bold text-slate-700">Type</span>
                            <span className="col-span-1 text-slate-400">:</span>
                            <span className="col-span-6 text-slate-800 font-medium">Uploaded Cover Image</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-5 font-bold text-slate-700">Display</span>
                            <span className="col-span-1 text-slate-400">:</span>
                            <span className="col-span-6 text-slate-800 font-medium">Default Theme Badge</span>
                          </div>
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-5 font-bold text-slate-700">Theme</span>
                            <span className="col-span-1 text-slate-400">:</span>
                            <span className="col-span-6 text-slate-800 font-medium capitalize">{pkg.theme || 'purple'}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-200 transition-colors">
                  <h4 className="text-[13.5px] font-black text-indigo-800 pb-2.5 border-b border-slate-100">
                    Package Status &amp; Highlights
                  </h4>
                  <div className="divide-y divide-slate-100/80 pt-1 text-[12px]">
                    <div className="py-1.5 grid grid-cols-12 items-center gap-1">
                      <span className="col-span-5 font-bold text-slate-700 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        Status
                      </span>
                      <span className="col-span-1 text-slate-400">:</span>
                      <span
                        className={`col-span-6 font-bold ${pkg.active ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                      >
                        {pkg.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="py-1.5 grid grid-cols-12 items-center gap-1">
                      <span className="col-span-5 font-bold text-slate-700 inline-flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        Featured
                      </span>
                      <span className="col-span-1 text-slate-400">:</span>
                      <span className="col-span-6 font-semibold text-slate-800">
                        {pkg.featured ?? pkg.active ? 'Yes' : 'No'}
                      </span>
                    </div>

                    <div className="py-1.5 grid grid-cols-12 items-center gap-1">
                      <span className="col-span-5 font-bold text-slate-700 inline-flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        Bestseller
                      </span>
                      <span className="col-span-1 text-slate-400">:</span>
                      <span className="col-span-6 font-semibold text-slate-800">
                        {pkg.bestseller ? 'Yes' : 'No'}
                      </span>
                    </div>

                    <div className="py-1.5 grid grid-cols-12 items-center gap-1">
                      <span className="col-span-5 font-bold text-slate-700 inline-flex items-center gap-1.5">
                        {pkg.visible ? (
                          <Eye className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        Visibility
                      </span>
                      <span className="col-span-1 text-slate-400">:</span>
                      <span className="col-span-6 font-semibold text-slate-800">
                        {pkg.visible ? 'Visible to Users' : 'Hidden'}
                      </span>
                    </div>

                    <div className="py-1.5 grid grid-cols-12 items-center gap-1">
                      <span className="col-span-5 font-bold text-slate-700 inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        Availability
                      </span>
                      <span className="col-span-1 text-slate-400">:</span>
                      <span className="col-span-6 font-semibold text-slate-800">
                        {pkg.accessDuration || 'Lifetime Access'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {detailTab === 'products' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="text-[13px] font-black text-indigo-800 inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Included EBooks ({pkg.ebooksCount})
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10.5px] font-bold">
                    PDF / ePub
                  </span>
                </div>
                <div className="space-y-1.5">
                  {ebooksList.length === 0 ? (
                    <p className="text-[12px] text-slate-400 py-3 text-center">No EBooks mapped to this package yet.</p>
                  ) : ebooksList.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-100 text-[12px]"
                    >
                      <span className="font-bold text-slate-800">
                        {idx + 1}. {item.title || item}
                      </span>
                      <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Mapped
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="text-[13px] font-black text-indigo-800 inline-flex items-center gap-1.5">
                    <Headphones className="w-4 h-4 text-sky-600" />
                    Included Audio Books ({pkg.audiobooksCount})
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10.5px] font-bold">
                    MP3 / Streaming
                  </span>
                </div>
                <div className="space-y-1.5">
                  {audioList.length === 0 ? (
                    <p className="text-[12px] text-slate-400 py-3 text-center">No Audio Books mapped to this package yet.</p>
                  ) : audioList.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-100 text-[12px]"
                    >
                      <span className="font-bold text-slate-800">
                        {idx + 1}. {item.title || item}
                      </span>
                      <span className="text-[10.5px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                        Mapped
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {detailTab === 'pricing' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5 shadow-2xs">
                <h4 className="text-[13px] font-black text-indigo-800 pb-2 border-b border-slate-100">
                  Pricing Breakdown
                </h4>
                <div className="divide-y divide-slate-100 text-[12px]">
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Original Price (MRP)</span>
                    <span className="font-semibold text-slate-700 line-through">
                      ₹{(pkg.mrp || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Current Offer Price</span>
                    <span className="font-black text-indigo-700 text-[14px]">
                      ₹{(pkg.price || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Customer Savings</span>
                    <span className="font-bold text-emerald-700">
                      ₹{savingsAmt.toLocaleString('en-IN')} ({pkg.discountPct}% OFF)
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5 shadow-2xs">
                <h4 className="text-[13px] font-black text-indigo-800 pb-2 border-b border-slate-100">
                  Sales &amp; Referral Commission
                </h4>
                <div className="divide-y divide-slate-100 text-[12px]">
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Total Purchases</span>
                    <span className="font-black text-slate-900">
                      {(pkg.sales || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Level 1 Commission (10%)</span>
                    <span className="font-bold text-indigo-700">
                      ₹{Math.round((pkg.price || 0) * 0.1).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="font-bold text-slate-600">Level 2 Commission (5%)</span>
                    <span className="font-bold text-sky-700">
                      ₹{Math.round((pkg.price || 0) * 0.05).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {detailTab === 'access' && (
            <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs">
              <h4 className="text-[13px] font-black text-indigo-800 pb-2 border-b border-slate-100 mb-2">
                Access &amp; Availability Rules
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[11px]">
                    Storefront Listing
                  </span>
                  <span className="font-bold text-slate-900 mt-0.5 block">
                    {pkg.visible ? 'Visible to All Users' : 'Hidden from Catalog'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[11px]">
                    Access Duration
                  </span>
                  <span className="font-bold text-slate-900 mt-0.5 block">
                    {pkg.accessDuration || 'Lifetime Access'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[11px]">
                    EBook PDF Download
                  </span>
                  <span className="font-bold text-emerald-700 mt-0.5 block">
                    {pkg.allowPdfDownload ?? true ? 'Allowed (Watermarked)' : 'Stream Only'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-semibold block text-[11px]">
                    Offline Audio Caching
                  </span>
                  <span className="font-bold text-emerald-700 mt-0.5 block">
                    {pkg.allowAudioOffline ?? true ? 'Enabled in App' : 'Online Streaming Only'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {detailTab === 'activity' && (
            <div className="rounded-xl md:rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
              <h4 className="text-[13px] font-black text-indigo-800 pb-2 border-b border-slate-100">
                Recent Activity Log
              </h4>
              <div className="divide-y divide-slate-100">
                {activityEntries.map((entry, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[12px]"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{entry.action}</p>
                      <p className="text-[11px] text-slate-500">By {entry.actor}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                      {entry.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 md:px-5 py-2.5 md:py-3 border-t border-slate-100 bg-white flex items-center justify-between gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => {
              onToast?.('info', `Opening storefront preview for "${pkg.name}" (${pkg.code}).`);
            }}
            className="px-3.5 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 text-indigo-700 text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Package (User View)</span>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(pkg);
              }}
              className="px-4 py-2 rounded-xl border border-indigo-200/90 bg-indigo-50/60 hover:bg-indigo-100/70 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
            >
              Edit Package
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-slate-50 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default PackageDetailsModal;
