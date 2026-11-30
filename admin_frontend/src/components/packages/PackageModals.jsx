import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Box,
  BookOpen,
  Headphones,
  Crown,
  TrendingUp,
  Trophy,
  Gem,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  AlertTriangle,
  Tag,
  Edit2,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

export const THEME_OPTIONS = [
  {
    id: 'purple',
    label: 'Royal Purple',
    tileGradient: 'from-violet-600 via-purple-600 to-indigo-700',
    iconColor: 'text-amber-300',
    Icon: Crown,
  },
  {
    id: 'blue',
    label: 'Ocean Blue',
    tileGradient: 'from-sky-600 via-blue-700 to-indigo-900',
    iconColor: 'text-sky-200',
    Icon: TrendingUp,
  },
  {
    id: 'amber',
    label: 'Classic Gold',
    tileGradient: 'from-amber-400 via-amber-600 to-stone-900',
    iconColor: 'text-amber-200',
    Icon: Trophy,
  },
  {
    id: 'dark',
    label: 'Executive Obsidian',
    tileGradient: 'from-slate-800 via-stone-900 to-amber-950',
    iconColor: 'text-amber-300',
    Icon: Gem,
  },
];

const WIZARD_TABS = [
  { id: 'basic', label: 'Basic Details' },
  { id: 'products', label: 'Products & Content' },
  { id: 'pricing', label: 'Pricing & Offers' },
  { id: 'access', label: 'Access & Visibility' },
];

const SUGGESTED_TAGS = [
  'AI',
  'Productivity',
  'Career Growth',
  'Finance',
  'Leadership',
  'Marketing',
  'Entrepreneurship',
];

const CATALOG_EBOOKS = [
  'AI for Everyone',
  'Digital Productivity',
  'AI for Business',
  'Personal Finance',
  'Leadership Mastery',
  'Business Strategy',
  'Mindset & Success',
  'Career Growth Toolkit',
];

const CATALOG_AUDIO = [
  'AI for Everyone (Audio)',
  'Productivity Mastery (Audio)',
  'Personal Finance Basics',
  'Mindfulness & Meditation',
  'Leadership Essentials',
  'Startup Fundamentals',
];

export function PackageBadgeTile({ pkg, size = 'md' }) {
  if (pkg.imagePreview) {
    const dims = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-14 h-14 rounded-2xl';
    return (
      <img
        src={pkg.imagePreview}
        alt={pkg.name}
        className={`${dims} object-cover shrink-0 shadow-md border border-indigo-100`}
      />
    );
  }

  const theme = THEME_OPTIONS.find((t) => t.id === pkg.theme) || THEME_OPTIONS[0];
  const TileIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-16 h-16 rounded-2xl p-1.5' : 'w-14 h-14 rounded-2xl p-1.5';
  const iconDims = size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.tileGradient} flex flex-col items-center justify-center text-center shadow-md border border-white/20 select-none`}
    >
      <TileIcon className={`${iconDims} ${theme.iconColor} drop-shadow-sm`} />
      <span className="text-[8.5px] font-black text-white leading-tight mt-0.5 line-clamp-2 tracking-tight">
        {pkg.shortLabel || pkg.name}
      </span>
    </div>
  );
}

function ToggleSwitch({ checked, onChange, title, subtitle }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/35 backdrop-blur-xl border border-indigo-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.12)] hover:border-indigo-300 hover:-translate-y-0.5 transition-all duration-300 group flex items-start gap-2.5 text-left cursor-pointer w-full"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-400/10 rounded-full blur-[35px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
      <span
        className={`relative z-10 w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 mt-0.5 ${
          checked ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
      <div className="relative z-10 min-w-0">
        <span className="block text-[12px] font-bold text-slate-900 leading-tight">
          {title}
        </span>
        <span className="block text-[10.5px] font-medium text-slate-500 mt-0.5 leading-snug">
          {subtitle}
        </span>
      </div>
    </button>
  );
}

export function PackageFormModal({ isOpen, onClose, initialPackage, onSave }) {
  const isEditing = Boolean(initialPackage);
  const [activeStep, setActiveStep] = useState('basic');
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const tagBoxRef = useRef(null);
  const detailTextRef = useRef(null);

  const [form, setForm] = useState({
    code: 'PKG005',
    name: 'Advanced Learning Package',
    imagePreview: '',
    shortDescription:
      'Advanced collection of EBooks and audio content to build deeper knowledge and practical skills.',
    detailedDescription:
      'A comprehensive package designed for learners who want to go beyond the basics. It includes expert-curated EBooks and their audio versions to help you learn, practice and apply the knowledge effectively.',
    category: 'Skill Development',
    difficulty: 'Intermediate',
    textFormat: 'Normal',
    tags: ['AI', 'Productivity', 'Career Growth'],
    active: true,
    featured: true,
    bestseller: false,
    selectedEbooks: ['AI for Everyone', 'Digital Productivity', 'AI for Business', 'Personal Finance'],
    selectedAudio: ['AI for Everyone (Audio)', 'Productivity Mastery (Audio)', 'Personal Finance Basics'],
    mrp: '4999',
    price: '2999',
    accessDuration: 'Lifetime Access',
    allowPdfDownload: true,
    allowAudioOffline: true,
    visible: true,
    theme: 'purple',
  });

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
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

  useEffect(() => {
    const handleOutside = (e) => {
      if (tagBoxRef.current && !tagBoxRef.current.contains(e.target)) {
        setTagDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setActiveStep('basic');
    setTagInput('');
    setTagDropdownOpen(false);

    if (initialPackage) {
      setForm({
        code: initialPackage.code,
        name: initialPackage.name,
        imagePreview: initialPackage.imagePreview || '',
        shortDescription: initialPackage.description || '',
        detailedDescription:
          initialPackage.detailedDescription ||
          'A comprehensive package designed for learners who want to go beyond the basics. It includes expert-curated EBooks and their audio versions to help you learn, practice and apply the knowledge effectively.',
        category: initialPackage.category || 'Skill Development',
        difficulty: initialPackage.difficulty || 'Intermediate',
        textFormat: 'Normal',
        tags: initialPackage.tags?.length ? initialPackage.tags : ['AI', 'Productivity'],
        active: initialPackage.active,
        featured: Boolean(initialPackage.featured),
        bestseller: Boolean(initialPackage.bestseller),
        selectedEbooks: CATALOG_EBOOKS.slice(
          0,
          Math.max(1, Math.min(CATALOG_EBOOKS.length, initialPackage.ebooksCount || 3))
        ),
        selectedAudio: CATALOG_AUDIO.slice(
          0,
          Math.max(1, Math.min(CATALOG_AUDIO.length, initialPackage.audiobooksCount || 3))
        ),
        mrp: String(initialPackage.mrp || 3999),
        price: String(initialPackage.price || 2499),
        accessDuration: initialPackage.accessDuration || 'Lifetime Access',
        allowPdfDownload: initialPackage.allowPdfDownload ?? true,
        allowAudioOffline: initialPackage.allowAudioOffline ?? true,
        visible: initialPackage.visible ?? true,
        theme: initialPackage.theme || 'purple',
      });
    } else {
      setForm({
        code: `PKG00${Math.floor(Math.random() * 4) + 5}`,
        name: 'Advanced Learning Package',
        imagePreview: '',
        shortDescription:
          'Advanced collection of EBooks and audio content to build deeper knowledge and practical skills.',
        detailedDescription:
          'A comprehensive package designed for learners who want to go beyond the basics. It includes expert-curated EBooks and their audio versions to help you learn, practice and apply the knowledge effectively.',
        category: 'Skill Development',
        difficulty: 'Intermediate',
        textFormat: 'Normal',
        tags: ['AI', 'Productivity', 'Career Growth'],
        active: true,
        featured: true,
        bestseller: false,
        selectedEbooks: ['AI for Everyone', 'Digital Productivity', 'AI for Business', 'Personal Finance'],
        selectedAudio: ['AI for Everyone (Audio)', 'Productivity Mastery (Audio)', 'Personal Finance Basics'],
        mrp: '4999',
        price: '2999',
        accessDuration: 'Lifetime Access',
        allowPdfDownload: true,
        allowAudioOffline: true,
        visible: true,
        theme: 'purple',
      });
    }
  }, [isOpen, initialPackage]);

  if (!isOpen || typeof document === 'undefined') return null;

  const mrpNum = Number(form.mrp) || 0;
  const priceNum = Number(form.price) || 0;
  const discountPct =
    mrpNum > priceNum && mrpNum > 0 ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Package image must be 2 MB or smaller.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imagePreview: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const applyRichFormat = (prefix, suffix = '') => {
    const el = detailTextRef.current;
    if (!el) return;
    const start = el.selectionStart ?? form.detailedDescription.length;
    const end = el.selectionEnd ?? start;
    const selected = form.detailedDescription.slice(start, end) || 'text';
    const nextText =
      form.detailedDescription.slice(0, start) +
      prefix +
      selected +
      suffix +
      form.detailedDescription.slice(end);
    setForm((prev) => ({ ...prev, detailedDescription: nextText.slice(0, 1000) }));
  };

  const addTag = (raw) => {
    const clean = raw.trim();
    if (!clean) return;
    setForm((prev) => {
      if (prev.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, tags: [...prev.tags, clean] };
    });
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  };

  const toggleCatalogItem = (field, itemTitle) => {
    setForm((prev) => {
      const exists = prev[field].includes(itemTitle);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((i) => i !== itemTitle)
          : [...prev[field], itemTitle],
      };
    });
  };

  const validateBasicStep = () => {
    if (!form.code.trim() || !form.name.trim()) {
      setError('Package Code and Package Name are required.');
      return false;
    }
    if (!form.shortDescription.trim()) {
      setError('Short Description is required.');
      return false;
    }
    return true;
  };

  const handleSaveAndNext = () => {
    setError('');
    const currentIndex = WIZARD_TABS.findIndex((t) => t.id === activeStep);

    if (activeStep === 'basic' && !validateBasicStep()) return;
    if (activeStep === 'pricing' && (priceNum <= 0 || mrpNum < priceNum)) {
      setError('Offer Price must be greater than 0 and cannot exceed MRP.');
      return;
    }

    if (currentIndex < WIZARD_TABS.length - 1) {
      setActiveStep(WIZARD_TABS[currentIndex + 1].id);
      return;
    }

    if (!validateBasicStep()) {
      setActiveStep('basic');
      return;
    }
    if (priceNum <= 0 || mrpNum < priceNum) {
      setActiveStep('pricing');
      setError('Offer Price must be greater than 0 and cannot exceed MRP.');
      return;
    }

    onSave({
      ...(initialPackage || {}),
      id: initialPackage?.id || `pkg-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      shortLabel: form.name.trim(),
      imagePreview: form.imagePreview,
      description: form.shortDescription.trim(),
      detailedDescription: form.detailedDescription.trim(),
      category: form.category,
      difficulty: form.difficulty,
      ebooksCount: form.selectedEbooks.length,
      audiobooksCount: form.selectedAudio.length,
      tags: form.tags.slice(0, 2),
      extraCount: Math.max(0, form.selectedEbooks.length - 2),
      mrp: mrpNum,
      price: priceNum,
      discountPct,
      sales: initialPackage?.sales ?? 0,
      theme: form.theme,
      active: form.active,
      featured: form.featured,
      bestseller: form.bestseller,
      visible: form.visible,
      accessDuration: form.accessDuration,
      allowPdfDownload: form.allowPdfDownload,
      allowAudioOffline: form.allowAudioOffline,
    });
  };

  const currentIdx = WIZARD_TABS.findIndex((t) => t.id === activeStep);
  const isLastStep = currentIdx === WIZARD_TABS.length - 1;
  const activeTheme = THEME_OPTIONS.find((t) => t.id === form.theme) || THEME_OPTIONS[0];

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      {/* Backdrop overlay */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Main Modal Window Box — matched identically to Dashboard KYC Status modal */}
      <div className="w-full h-[90vh] md:h-[620px] lg:h-[670px] md:max-h-[92vh] md:max-w-5xl bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in z-10 border border-slate-200/90">
        {/* Mobile Drag Handle Bar */}
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Compact Header matched with Dashboard KYC Status & Payout Request Details */}
        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <Box className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900 whitespace-nowrap">
              {isEditing ? `Edit ${initialPackage.name}` : 'Create Package'}
            </h2>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline truncate">
              • Create a new purchasable package by setting its details, content and availability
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

        {/* 4 Wizard Navigation Tabs */}
        <div className="border-b border-slate-100 bg-slate-50/40 px-4 md:px-5 shrink-0 overflow-x-auto no-scrollbar">
          <div className="flex md:grid md:grid-cols-4 gap-2 md:gap-0 min-w-max md:min-w-0">
            {WIZARD_TABS.map((tab) => {
              const isActive = activeStep === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setError('');
                    setActiveStep(tab.id);
                  }}
                  className={`py-2.5 px-3 md:px-2 text-[12px] md:text-[12.5px] font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-indigo-600 text-indigo-700 bg-white'
                      : 'border-transparent text-slate-600 hover:text-indigo-600'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-3 custom-scrollbar bg-slate-50/30">
          {error && (
            <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
              {error}
            </div>
          )}

          {activeStep === 'basic' && (
            <>
              {/* Upper Card: Image + Code + Name + Short Desc */}
              <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/25 backdrop-blur-xl border border-slate-200/80 p-3 md:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
                  <div className="md:col-span-5 flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      {form.imagePreview ? (
                        <img
                          src={form.imagePreview}
                          alt="Package preview"
                          className="w-20 h-20 rounded-2xl object-cover border border-indigo-200 shadow-sm"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-indigo-100 via-violet-100 to-indigo-200/80 border border-indigo-200/70 flex items-center justify-center shadow-inner">
                          <div className="w-11 h-11 rounded-full bg-white/60 flex items-center justify-center">
                            <Box className="w-5.5 h-5.5 text-indigo-600" />
                          </div>
                        </div>
                      )}

                      <label
                        title="Upload package cover image"
                        className="absolute -top-1.5 -right-1.5 w-6.5 h-6.5 rounded-full bg-white border border-indigo-200 shadow-md flex items-center justify-center text-indigo-600 hover:bg-indigo-50 cursor-pointer transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          onChange={handleImagePick}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="text-[10.5px] font-medium text-slate-600 leading-relaxed">
                      <p className="text-[11.5px] font-bold text-slate-800 mb-0.5">
                        Package Image <span className="text-rose-500">*</span>
                      </p>
                      <p>Recommended: 400 × 400 px</p>
                      <p>Formats: JPG, PNG, WebP · Max: 2 MB</p>
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                      Package Code <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={form.code}
                        onChange={(e) => {
                          setError('');
                          setForm((prev) => ({ ...prev, code: e.target.value }));
                        }}
                        placeholder="PKG005"
                        className="w-full h-9 pl-3 pr-8 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                      />
                      {form.code.trim().length >= 3 && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                      Package Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setError('');
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                      }}
                      placeholder="Advanced Learning Package"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>

                {/* Short Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11.5px] font-bold text-slate-700">
                      Short Description <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
                      {form.shortDescription.length} / 150
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={150}
                    value={form.shortDescription}
                    onChange={(e) => {
                      setError('');
                      setForm((prev) => ({ ...prev, shortDescription: e.target.value }));
                    }}
                    placeholder="Enter a concise package summary..."
                    className="w-full h-9 px-3 rounded-xl border border-slate-200/90 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              {/* Middle Card: Detailed Description + Category / Difficulty / Tags */}
              <div className="relative rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/20 backdrop-blur-xl border border-slate-200/80 p-3 md:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 space-y-3">
                {/* Detailed Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11.5px] font-bold text-slate-700">
                      Detailed Description
                    </label>
                    <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
                      {form.detailedDescription.length} / 1,000
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200/90 overflow-hidden bg-white focus-within:border-indigo-400">
                    <div className="px-2.5 py-1 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center gap-1">
                      <div className="w-26">
                        <CustomSelect
                          value={form.textFormat}
                          onChange={(val) => setForm((prev) => ({ ...prev, textFormat: val }))}
                          options={[
                            { label: 'Normal', value: 'Normal' },
                            { label: 'Heading', value: 'Heading' },
                            { label: 'Subheading', value: 'Subheading' },
                          ]}
                          buttonClassName="w-full h-6.5 flex items-center justify-between gap-1 px-2 bg-white border border-slate-200 rounded-md"
                          textClassName="text-[11px] font-bold text-slate-700"
                          iconClassName="w-3 h-3 text-slate-400"
                        />
                      </div>
                      <div className="h-3.5 w-px bg-slate-200 mx-1" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat('**', '**')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('_', '_')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('<u>', '</u>')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Underline className="w-3.5 h-3.5" />
                      </button>
                      <div className="h-3.5 w-px bg-slate-200 mx-1" />
                      <button
                        type="button"
                        onClick={() => applyRichFormat('\n• ')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('\n1. ')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('[', '](https://eduvora.in)')}
                        className="w-6.5 h-6.5 rounded hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <textarea
                      ref={detailTextRef}
                      rows={2}
                      maxLength={1000}
                      value={form.detailedDescription}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, detailedDescription: e.target.value }))
                      }
                      placeholder="Write detailed curriculum and benefits..."
                      className="w-full px-3 py-2 text-[12px] text-slate-800 leading-snug focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Category, Difficulty Level & Tags side-by-side on desktop */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                  <div className="md:col-span-3">
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <CustomSelect
                      value={form.category}
                      onChange={(val) => setForm((prev) => ({ ...prev, category: val }))}
                      options={[
                        { label: 'Skill Development', value: 'Skill Development' },
                        { label: 'AI & Technology', value: 'AI & Technology' },
                        { label: 'Finance & Wealth', value: 'Finance & Wealth' },
                        { label: 'Leadership & Business', value: 'Leadership & Business' },
                        { label: 'Career Growth', value: 'Career Growth' },
                      ]}
                      buttonClassName="w-full h-9 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs"
                      textClassName="text-[12px] font-semibold text-slate-800"
                      iconClassName="w-3.5 h-3.5 text-slate-500"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                      Difficulty Level
                    </label>
                    <CustomSelect
                      value={form.difficulty}
                      onChange={(val) => setForm((prev) => ({ ...prev, difficulty: val }))}
                      options={[
                        { label: 'Beginner', value: 'Beginner' },
                        { label: 'Intermediate', value: 'Intermediate' },
                        { label: 'Advanced', value: 'Advanced' },
                        { label: 'All Levels', value: 'All Levels' },
                      ]}
                      buttonClassName="w-full h-9 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs"
                      textClassName="text-[12px] font-semibold text-slate-800"
                      iconClassName="w-3.5 h-3.5 text-slate-500"
                    />
                  </div>

                  <div className="md:col-span-6 relative" ref={tagBoxRef}>
                    <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                      Tags
                    </label>
                    <div className="min-h-[36px] px-2 py-1 rounded-xl border border-slate-200/90 bg-white focus-within:border-indigo-400 flex items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1 flex-1">
                        {form.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50/90 border border-indigo-200/70 text-[11px] font-bold text-indigo-700"
                          >
                            <span>{tag}</span>
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="text-indigo-400 hover:text-indigo-800 cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',') {
                              e.preventDefault();
                              addTag(tagInput);
                            }
                          }}
                          placeholder="Add tags..."
                          className="flex-1 min-w-[75px] h-6 px-1 text-[11.5px] font-medium text-slate-700 focus:outline-none bg-transparent"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setTagDropdownOpen((o) => !o)}
                        className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            tagDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {tagDropdownOpen && (
                      <div className="absolute left-0 right-0 bottom-full mb-1.5 bg-white rounded-xl border border-indigo-100 shadow-xl py-1.5 px-2 flex flex-wrap gap-1.5 z-30">
                        {SUGGESTED_TAGS.map((t) => {
                          const already = form.tags.includes(t);
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => (already ? removeTag(t) : addTag(t))}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                already
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              {already ? `✓ ${t}` : `+ ${t}`}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom 3 Switch Cards with Dashboard glassmorphic hover effects */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <ToggleSwitch
                  checked={form.active}
                  onChange={(val) => setForm((prev) => ({ ...prev, active: val }))}
                  title="Active"
                  subtitle="Make this package available for users."
                />
                <ToggleSwitch
                  checked={form.featured}
                  onChange={(val) => setForm((prev) => ({ ...prev, featured: val }))}
                  title="Featured"
                  subtitle="Show this package on the top."
                />
                <ToggleSwitch
                  checked={form.bestseller}
                  onChange={(val) => setForm((prev) => ({ ...prev, bestseller: val }))}
                  title="Bestseller"
                  subtitle="Highlight as a popular package."
                />
              </div>
            </>
          )}

          {activeStep === 'products' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/30 border border-indigo-100/70 p-4 space-y-2.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                <div className="flex items-center justify-between">
                  <h4 className="text-[13px] font-black text-slate-900 inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Included EBooks
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold">
                    {form.selectedEbooks.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATALOG_EBOOKS.map((bookTitle) => {
                    const checked = form.selectedEbooks.includes(bookTitle);
                    return (
                      <label
                        key={bookTitle}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-300 cursor-pointer text-[12px] font-semibold text-slate-800"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCatalogItem('selectedEbooks', bookTitle)}
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <span className="truncate">{bookTitle}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-sky-50/30 border border-sky-100/70 p-4 space-y-2.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                <div className="flex items-center justify-between">
                  <h4 className="text-[13px] font-black text-slate-900 inline-flex items-center gap-1.5">
                    <Headphones className="w-4 h-4 text-sky-600" />
                    Included Audio Books
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[11px] font-bold">
                    {form.selectedAudio.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATALOG_AUDIO.map((audioTitle) => {
                    const checked = form.selectedAudio.includes(audioTitle);
                    return (
                      <label
                        key={audioTitle}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-sky-300 cursor-pointer text-[12px] font-semibold text-slate-800"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCatalogItem('selectedAudio', audioTitle)}
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <span className="truncate">{audioTitle}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeStep === 'pricing' && (
            <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/25 border border-slate-200/80 p-4 space-y-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold text-slate-800 mb-1.5">
                    Original Price / MRP (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.mrp}
                    onChange={(e) => {
                      setError('');
                      setForm((prev) => ({ ...prev, mrp: e.target.value }));
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-slate-800 mb-1.5">
                    Offer Price (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => {
                      setError('');
                      setForm((prev) => ({ ...prev, price: e.target.value }));
                    }}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-black text-indigo-700 focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-50/75 border border-emerald-200/70 text-[12.5px]">
                <span className="font-bold text-emerald-800 inline-flex items-center gap-1.5">
                  <Tag className="w-4 h-4" /> Auto-calculated Package Discount
                </span>
                <span className="font-black text-emerald-700 text-[14px]">
                  {discountPct}% OFF
                </span>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-[12px] space-y-1">
                <p className="font-bold text-indigo-900">Referral Commission Estimate</p>
                <p className="text-slate-600">
                  Level 1 Direct (10%):{' '}
                  <span className="font-black text-slate-900">
                    ₹{Math.round(priceNum * 0.1).toLocaleString('en-IN')}
                  </span>{' '}
                  · Level 2 Indirect (5%):{' '}
                  <span className="font-black text-slate-900">
                    ₹{Math.round(priceNum * 0.05).toLocaleString('en-IN')}
                  </span>
                </p>
              </div>
            </div>
          )}

          {activeStep === 'access' && (
            <div className="rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/25 border border-slate-200/80 p-4 space-y-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
              <div>
                <label className="block text-[12px] font-bold text-slate-800 mb-2">
                  Package Card Theme Preview
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {THEME_OPTIONS.map((t) => {
                    const Icon = t.Icon;
                    const selected = form.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, theme: t.id }))}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer transition-all bg-white ${
                          selected
                            ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                            : 'border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg bg-linear-to-br ${t.tileGradient} flex items-center justify-center shrink-0`}
                        >
                          <Icon className={`w-4 h-4 ${t.iconColor}`} />
                        </span>
                        <span className="text-[11.5px] font-bold text-slate-800 truncate">
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-bold text-slate-800 mb-1.5">
                    Access Validity Duration
                  </label>
                  <CustomSelect
                    value={form.accessDuration}
                    onChange={(val) => setForm((prev) => ({ ...prev, accessDuration: val }))}
                    options={[
                      { label: 'Lifetime Access', value: 'Lifetime Access' },
                      { label: '1 Year Access', value: '1 Year Access' },
                      { label: '6 Months Access', value: '6 Months Access' },
                    ]}
                    buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 rounded-xl"
                    textClassName="text-[12.5px] font-semibold text-slate-800"
                    iconClassName="w-4 h-4 text-slate-500"
                  />
                </div>

                <div className="flex items-end">
                  <ToggleSwitch
                    checked={form.visible}
                    onChange={(val) => setForm((prev) => ({ ...prev, visible: val }))}
                    title={form.visible ? 'Visible on Storefront' : 'Hidden from Storefront'}
                    subtitle="Control public listing visibility."
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-[12.5px] font-bold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.allowPdfDownload}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, allowPdfDownload: e.target.checked }))
                    }
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  <span>Allow EBook PDF Download</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.allowAudioOffline}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, allowAudioOffline: e.target.checked }))
                    }
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  <span>Allow Audio Offline Caching</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-4 md:px-5 py-2.5 md:py-3 border-t border-slate-100 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {currentIdx > 0 && (
              <button
                type="button"
                onClick={() => setActiveStep(WIZARD_TABS[currentIdx - 1].id)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
              Step {currentIdx + 1} of {WIZARD_TABS.length} · Theme: {activeTheme.label}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-slate-50 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAndNext}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <span>
                {isLastStep
                  ? isEditing
                    ? 'Save Package'
                    : 'Create Package'
                  : 'Save & Next'}
              </span>
              {!isLastStep && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PackageDetailsModal({ pkg, isOpen, onClose, onEdit }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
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

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[88vh] md:h-auto md:max-h-[86vh] md:max-w-[800px] bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in z-10 border border-slate-200/90">
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <Eye className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900 whitespace-nowrap">
              Package Details
            </h2>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline truncate">
              • {pkg.code} — {pkg.name}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 md:p-4 space-y-3 custom-scrollbar bg-slate-50/30 text-[12.5px]">
          <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/70 p-3.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-center gap-3.5">
            <PackageBadgeTile pkg={pkg} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10.5px] font-bold border border-indigo-100">
                  {pkg.code}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                    pkg.active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {pkg.active ? 'Active' : 'Inactive'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                    pkg.visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {pkg.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {pkg.visible ? 'Visible' : 'Hidden'}
                </span>
              </div>
              <h3 className="text-[16px] font-black text-slate-900 mt-1">{pkg.name}</h3>
              <p className="text-[12px] text-slate-600 mt-0.5">{pkg.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Offer Price</span>
              <span className="text-[16px] font-black text-indigo-700">
                ₹{pkg.price.toLocaleString('en-IN')}
              </span>
              <span className="block text-[11px] text-slate-400 line-through">
                ₹{pkg.mrp.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Discount</span>
              <span className="inline-flex mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                {pkg.discountPct}% OFF
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Total Sales</span>
              <span className="text-[16px] font-black text-slate-900">
                {pkg.sales.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 space-y-2 shadow-2xs">
            <h4 className="text-[12px] font-bold text-slate-800">Bundled Learning Content</h4>
            <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold text-indigo-700">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100">
                <BookOpen className="w-3.5 h-3.5" /> {pkg.ebooksCount} EBooks
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
                <Headphones className="w-3.5 h-3.5" /> {pkg.audiobooksCount} Audio Books
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(pkg.tags || []).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold"
                >
                  {t}
                </span>
              ))}
              {pkg.extraCount > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                  +{pkg.extraCount} more included titles
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="px-4 md:px-5 py-2.5 border-t border-slate-100 bg-white flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(pkg);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Edit Package
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function DeletePackageModal({ pkg, isOpen, onClose, onConfirm }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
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

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-[24px] shadow-2xl border border-rose-100 p-5 flex flex-col gap-4 relative mt-auto md:mt-0 modal-slide-up md:modal-fade-in z-10">
        <div
          onClick={onClose}
          className="w-full flex justify-center pb-1 md:hidden cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[15.5px] font-black text-slate-900">Delete Package</h4>
            <p className="text-[12.5px] text-slate-600 mt-1">
              Remove <span className="font-bold text-slate-900">{pkg.name}</span> ({pkg.code})?
              Existing customer enrollments remain intact, but the bundle will no longer be sold.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Confirm Delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
