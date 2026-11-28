import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  Percent,
  Layers,
  Settings,
  Info,
  BarChart3,
  Check,
  X,
  Save,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';

const ALL_PACKAGES = [
  {
    id: 'Starter Package',
    short: 'Starter',
    pillClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  },
  {
    id: 'Growth Package',
    short: 'Growth',
    pillClass: 'bg-sky-50 text-sky-700 border-sky-200/70',
  },
  {
    id: 'Pro Package',
    short: 'Pro',
    pillClass: 'bg-amber-50 text-amber-700 border-amber-200/70',
  },
  {
    id: 'Elite Package',
    short: 'Elite',
    pillClass: 'bg-violet-50 text-violet-700 border-violet-200/70',
  },
];

const INITIAL_RULES = [
  {
    id: 'rule-1',
    name: 'Default Referral Commission',
    active: true,
    commissionType: 'percentage', // 'percentage' | 'fixed'
    level1: '10.00',
    level2: '5.00',
    packages: ['Starter Package', 'Growth Package', 'Pro Package', 'Elite Package'],
    description: 'Default 2-level referral commission rule for all active packages.',
    updatedOn: '28 Oct 2026, 11:20 AM',
    updatedBy: 'Admin User',
  },
];

const formatValueDisplay = (val, type) => {
  const num = Number(val);
  const formatted = Number.isFinite(num) ? num.toFixed(2) : '0.00';
  return type === 'percentage' ? `${formatted}%` : `₹${formatted}`;
};

const formatNowLabel = () => {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

export default function CommissionRulesSection({ onToast }) {
  const [rules, setRules] = useState(INITIAL_RULES);
  const [editingId, setEditingId] = useState(INITIAL_RULES[0].id);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState(() => ({ ...INITIAL_RULES[0] }));
  const [errorMsg, setErrorMsg] = useState('');
  const [pkgMenuOpen, setPkgMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pkgDropdownRef = useRef(null);
  const formCardRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (pkgDropdownRef.current && !pkgDropdownRef.current.contains(e.target)) {
        setPkgMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const currentSavedRule = rules.find((r) => r.id === editingId) || rules[0];

  const handleTogglePackage = (pkgName) => {
    setErrorMsg('');
    setDraft((prev) => {
      const exists = prev.packages.includes(pkgName);
      const next = exists
        ? prev.packages.filter((p) => p !== pkgName)
        : [...prev.packages, pkgName];
      return { ...prev, packages: next };
    });
  };

  const handleSelectRuleToEdit = (rule) => {
    setIsCreating(false);
    setEditingId(rule.id);
    setDraft({ ...rule, packages: [...rule.packages] });
    setErrorMsg('');
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleStartAddRule = () => {
    setIsCreating(true);
    setEditingId(null);
    setErrorMsg('');
    setDraft({
      id: `rule-${Date.now()}`,
      name: '',
      active: true,
      commissionType: 'percentage',
      level1: '10.00',
      level2: '5.00',
      packages: ['Starter Package', 'Growth Package', 'Pro Package', 'Elite Package'],
      description: '',
      updatedOn: formatNowLabel(),
      updatedBy: 'Admin User',
    });
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleCancel = () => {
    setErrorMsg('');
    setPkgMenuOpen(false);
    setIsCreating(false);
    const fallback = currentSavedRule || rules[0];
    if (fallback) {
      setEditingId(fallback.id);
      setDraft({ ...fallback, packages: [...fallback.packages] });
    }
  };

  const handleSaveRule = (e) => {
    e.preventDefault();
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter a rule name.');
      return;
    }
    const l1 = Number(draft.level1);
    const l2 = Number(draft.level2);
    if (!Number.isFinite(l1) || l1 < 0 || !Number.isFinite(l2) || l2 < 0) {
      setErrorMsg('Level 1 and Level 2 commission values must be valid non-negative numbers.');
      return;
    }
    if (draft.commissionType === 'percentage' && l1 + l2 > 100) {
      setErrorMsg('Combined Level 1 + Level 2 percentage cannot exceed 100%.');
      return;
    }
    if (draft.packages.length === 0) {
      setErrorMsg('Select at least one applicable package.');
      return;
    }

    const saved = {
      ...draft,
      name: trimmedName,
      level1: l1.toFixed(2),
      level2: l2.toFixed(2),
      description: draft.description.trim(),
      updatedOn: formatNowLabel(),
      updatedBy: 'Admin User',
    };

    if (isCreating) {
      setRules((prev) => [...prev, saved]);
      setIsCreating(false);
      setEditingId(saved.id);
      setDraft(saved);
      onToast?.('success', `Rule "${saved.name}" created successfully.`);
    } else {
      setRules((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
      setDraft(saved);
      onToast?.('success', `Rule "${saved.name}" updated successfully.`);
    }
    setErrorMsg('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (rules.length <= 1) {
      onToast?.('info', 'At least one commission rule must remain active in the system.');
      setDeleteTarget(null);
      return;
    }
    const nextRules = rules.filter((r) => r.id !== deleteTarget.id);
    setRules(nextRules);
    if (editingId === deleteTarget.id && nextRules[0]) {
      setEditingId(nextRules[0].id);
      setDraft({ ...nextRules[0], packages: [...nextRules[0].packages] });
      setIsCreating(false);
    }
    onToast?.('success', `Deleted rule "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  const kpiCards = [
    {
      id: 'levels',
      title: 'Referral Levels',
      value: '2',
      icon: Users,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'l1-comm',
      title: 'Level 1 Commission',
      value: formatValueDisplay(draft.level1, draft.commissionType),
      icon: Percent,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'l2-comm',
      title: 'Level 2 Commission',
      value: formatValueDisplay(draft.level2, draft.commissionType),
      icon: Percent,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'packages-count',
      title: 'Applicable Packages',
      value: String(draft.packages.length),
      icon: Layers,
      iconBg: 'bg-sky-100/80',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  const applicableSummaryLabel =
    draft.packages.length === ALL_PACKAGES.length
      ? `All Active Packages (${ALL_PACKAGES.length})`
      : draft.packages.length === 0
      ? 'None Selected (0)'
      : `${draft.packages.map((p) => p.replace(' Package', '')).join(', ')} (${draft.packages.length})`;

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
                <h3 className="text-[20px] sm:text-[24px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                  {card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Rule Configuration Form (Left) + How It Works / Summary (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left: Commission Rule Configuration Form */}
        <form
          ref={formCardRef}
          onSubmit={handleSaveRule}
          className="xl:col-span-7 relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Settings className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight">
                {isCreating ? 'Create New Commission Rule' : 'Commission Rule Configuration'}
              </h3>
            </div>
            {isCreating && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                New Rule Mode
              </span>
            )}
          </div>

          <div className="p-4 sm:p-5 flex flex-col gap-4">
            {errorMsg && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
                {errorMsg}
              </div>
            )}

            {/* Rule Name & Status Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1">
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  Rule Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => {
                    setErrorMsg('');
                    setDraft((prev) => ({ ...prev, name: e.target.value }));
                  }}
                  placeholder="e.g. Default Referral Commission"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div className="sm:w-44 shrink-0">
                <span className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  Rule Status
                </span>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, active: !prev.active }))}
                  className="inline-flex items-center gap-2.5 cursor-pointer py-1.5"
                >
                  <span
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                      draft.active ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                        draft.active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                  <span
                    className={`text-[12.5px] font-bold ${
                      draft.active ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {draft.active ? 'Active' : 'Inactive'}
                  </span>
                </button>
              </div>
            </div>

            {/* Commission Type Radios */}
            <div>
              <span className="block text-[12px] font-bold text-slate-700 mb-2">
                Commission Type <span className="text-rose-500">*</span>
              </span>
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-slate-800">
                  <input
                    type="radio"
                    name="commissionType"
                    checked={draft.commissionType === 'percentage'}
                    onChange={() =>
                      setDraft((prev) => ({ ...prev, commissionType: 'percentage' }))
                    }
                    className="w-4 h-4 text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                  <span>Percentage of Package Price</span>
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-slate-700">
                  <input
                    type="radio"
                    name="commissionType"
                    checked={draft.commissionType === 'fixed'}
                    onChange={() => setDraft((prev) => ({ ...prev, commissionType: 'fixed' }))}
                    className="w-4 h-4 text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                  <span>Fixed Amount</span>
                </label>
              </div>
            </div>

            {/* Level 1 & Level 2 Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  Level 1 Commission <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-stretch h-10 rounded-xl border border-slate-200/90 overflow-hidden focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/15 bg-white">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={draft.level1}
                    onChange={(e) => {
                      setErrorMsg('');
                      setDraft((prev) => ({ ...prev, level1: e.target.value }));
                    }}
                    className="flex-1 min-w-0 px-3.5 text-[13px] font-bold text-slate-900 focus:outline-none tabular-nums"
                  />
                  <span className="w-10 bg-slate-100/90 border-l border-slate-200/80 flex items-center justify-center text-[12.5px] font-bold text-slate-600">
                    {draft.commissionType === 'percentage' ? '%' : '₹'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  Level 2 Commission <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-stretch h-10 rounded-xl border border-slate-200/90 overflow-hidden focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/15 bg-white">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={draft.level2}
                    onChange={(e) => {
                      setErrorMsg('');
                      setDraft((prev) => ({ ...prev, level2: e.target.value }));
                    }}
                    className="flex-1 min-w-0 px-3.5 text-[13px] font-bold text-slate-900 focus:outline-none tabular-nums"
                  />
                  <span className="w-10 bg-slate-100/90 border-l border-slate-200/80 flex items-center justify-center text-[12.5px] font-bold text-slate-600">
                    {draft.commissionType === 'percentage' ? '%' : '₹'}
                  </span>
                </div>
              </div>
            </div>

            {/* Applicable Packages Multi-Select Chips */}
            <div className="relative" ref={pkgDropdownRef}>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                Applicable Packages <span className="text-rose-500">*</span>
              </label>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setPkgMenuOpen((o) => !o)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPkgMenuOpen((o) => !o);
                  }
                }}
                className="min-h-[42px] px-2.5 py-1.5 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {draft.packages.length === 0 ? (
                    <span className="text-[12.5px] text-slate-400 px-1">
                      Select packages...
                    </span>
                  ) : (
                    draft.packages.map((pkgName) => (
                      <span
                        key={pkgName}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/90 border border-indigo-200/70 text-[11.5px] font-bold text-indigo-700"
                      >
                        <span>{pkgName}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePackage(pkgName);
                          }}
                          className="text-indigo-400 hover:text-indigo-800 cursor-pointer"
                          title={`Remove ${pkgName}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                    pkgMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>

              {pkgMenuOpen && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-indigo-100 shadow-xl py-1.5 z-30">
                  {ALL_PACKAGES.map((pkg) => {
                    const selected = draft.packages.includes(pkg.id);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handleTogglePackage(pkg.id)}
                        className="w-full px-3.5 py-2 flex items-center justify-between text-[12.5px] font-semibold text-slate-700 hover:bg-indigo-50/70 cursor-pointer"
                      >
                        <span>{pkg.id}</span>
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            selected
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Description Optional */}
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                Description (Optional)
              </label>
              <div className="relative">
                <textarea
                  rows={3}
                  maxLength={250}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Describe when and how this commission rule applies..."
                  className="w-full px-3.5 py-2.5 pb-6 rounded-xl border border-slate-200/90 bg-white text-[13px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                />
                <span className="absolute right-3 bottom-2 text-[11px] font-semibold text-slate-400 tabular-nums">
                  {draft.description.length}/250
                </span>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5 text-slate-500" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isCreating ? 'Create Rule' : 'Update Rule'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: How It Works + Commission Rule Summary */}
        <div className="xl:col-span-5 flex flex-col gap-4 sm:gap-5">
          {/* How It Works */}
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-indigo-100/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Info className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
                How It Works
              </h3>
            </div>

            <div className="p-4 sm:p-5 relative">
              <div className="space-y-4 relative before:content-[''] before:absolute before:left-[13px] before:top-4 before:bottom-4 before:w-[2px] before:bg-indigo-100">
                <div className="relative flex items-start gap-3">
                  <span className="relative z-10 w-7 h-7 rounded-full bg-indigo-100/90 text-indigo-700 text-[12px] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="text-[12.5px] font-medium text-slate-700 pt-1 leading-relaxed">
                    Member purchases a package.
                  </p>
                </div>

                <div className="relative flex items-start gap-3">
                  <span className="relative z-10 w-7 h-7 rounded-full bg-indigo-100/90 text-indigo-700 text-[12px] font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="text-[12.5px] font-medium text-slate-700 pt-1 leading-relaxed">
                    System checks the sponsor chain (Level 1 &amp; Level 2).
                  </p>
                </div>

                <div className="relative flex items-start gap-3">
                  <span className="relative z-10 w-7 h-7 rounded-full bg-indigo-100/90 text-indigo-700 text-[12px] font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <p className="text-[12.5px] font-medium text-slate-700 pt-1 leading-relaxed">
                    Commission is calculated and credited to eligible members as per the configured{' '}
                    {draft.commissionType === 'percentage' ? 'percentages' : 'fixed amounts'}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Commission Rule Summary */}
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-indigo-100/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
                Commission Rule Summary
              </h3>
            </div>

            <div className="p-4 sm:p-5 divide-y divide-slate-100 text-[12.5px]">
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Commission Plan</span>
                <span className="font-semibold text-slate-800">2-Level Referral</span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Commission Type</span>
                <span className="font-semibold text-slate-800 text-right">
                  {draft.commissionType === 'percentage'
                    ? 'Percentage of Package Price'
                    : 'Fixed Amount'}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Level 1 Commission</span>
                <span className="font-black text-slate-900 tabular-nums">
                  {formatValueDisplay(draft.level1, draft.commissionType)}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Level 2 Commission</span>
                <span className="font-black text-slate-900 tabular-nums">
                  {formatValueDisplay(draft.level2, draft.commissionType)}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Applicable Packages</span>
                <span className="font-semibold text-slate-800 text-right">
                  {applicableSummaryLabel}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Status</span>
                {draft.active ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    <Check className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    Inactive
                  </span>
                )}
              </div>
              <div className="pt-2.5 flex items-center justify-between gap-3">
                <span className="font-bold text-slate-700">Last Updated</span>
                <span className="font-medium text-slate-600 text-right">
                  {currentSavedRule?.updatedOn || draft.updatedOn} (
                  {currentSavedRule?.updatedBy || 'Admin User'})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Configured Rules Table Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight">
              Configured Rules ({rules.length})
            </h3>
          </div>

          <button
            type="button"
            onClick={handleStartAddRule}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 text-slate-800 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            <span>Add Rule</span>
          </button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/75 text-[11.5px] font-bold text-slate-700">
                <th className="py-2.5 pl-5 pr-3">#</th>
                <th className="py-2.5 px-3">Rule Name</th>
                <th className="py-2.5 px-3">Commission Type</th>
                <th className="py-2.5 px-3">Level 1</th>
                <th className="py-2.5 px-3">Level 2</th>
                <th className="py-2.5 px-3">Applicable Packages</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Updated On</th>
                <th className="py-2.5 pl-3 pr-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {rules.map((rule, idx) => {
                const isSelected = editingId === rule.id && !isCreating;
                return (
                  <tr
                    key={rule.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-indigo-50/35' : 'hover:bg-indigo-50/25'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-3 font-semibold text-slate-600">{idx + 1}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {rule.name}
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-medium whitespace-nowrap">
                      {rule.commissionType === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatValueDisplay(rule.level1, rule.commissionType)}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatValueDisplay(rule.level2, rule.commissionType)}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ALL_PACKAGES.filter((p) => rule.packages.includes(p.id)).map((pkg) => (
                          <span
                            key={pkg.id}
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${pkg.pillClass}`}
                          >
                            {pkg.short}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {rule.active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {rule.updatedOn}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectRuleToEdit(rule)}
                          title="Edit Rule"
                          className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rule)}
                          title="Delete Rule"
                          className="w-8 h-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (< md) */}
        <div className="md:hidden p-3.5 space-y-3">
          {rules.map((rule, idx) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold text-slate-400">#{idx + 1}</span>
                  <h4 className="text-[13.5px] font-black text-slate-900">{rule.name}</h4>
                  <p className="text-[11px] font-medium text-slate-500">
                    {rule.commissionType === 'percentage' ? 'Percentage' : 'Fixed Amount'} · Updated{' '}
                    {rule.updatedOn}
                  </p>
                </div>
                {rule.active ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                    <Check className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                    Inactive
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[12px] bg-white rounded-xl p-2.5 border border-slate-200/70">
                <div>
                  <span className="text-slate-400 font-medium block text-[11px]">Level 1</span>
                  <span className="font-black text-slate-900">
                    {formatValueDisplay(rule.level1, rule.commissionType)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block text-[11px]">Level 2</span>
                  <span className="font-black text-slate-900">
                    {formatValueDisplay(rule.level2, rule.commissionType)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {ALL_PACKAGES.filter((p) => rule.packages.includes(p.id)).map((pkg) => (
                  <span
                    key={pkg.id}
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${pkg.pillClass}`}
                  >
                    {pkg.short}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectRuleToEdit(rule)}
                  className="flex-1 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Rule
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rule)}
                  className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[12px] font-bold inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Rule Confirmation Modal */}
      {deleteTarget &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="text-[15.5px] font-black text-slate-900">Delete Commission Rule</h4>
                  <p className="text-[12.5px] text-slate-600 mt-1">
                    Are you sure you want to delete{' '}
                    <span className="font-bold text-slate-900">{deleteTarget.name}</span>? This
                    action removes the rule from future commission calculations.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold cursor-pointer"
                >
                  Delete Rule
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
