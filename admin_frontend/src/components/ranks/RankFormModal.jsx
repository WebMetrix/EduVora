import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Check,
  Users,
  GitBranch,
  Package,
  Coins,
  Gift,
  Settings,
  SlidersHorizontal,
  Plus,
  Trash2,
  Info,
  ArrowLeft,
  ArrowRight,
  Save,
  Sparkles,
  CheckCircle2,
  List,
  Award,
  Upload,
  X,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import RankEmblem from './RankEmblem';

const STEPS = [
  { id: 1, key: 'details', label: 'Rank Details', sublabel: 'Basic information', icon: Trophy },
  { id: 2, key: 'criteria', label: 'Qualification Criteria', sublabel: 'Eligibility conditions', icon: SlidersHorizontal },
  { id: 3, key: 'rewards', label: 'Rewards & Benefits', sublabel: 'Earnings and perks', icon: Gift },
  { id: 4, key: 'settings', label: 'Configuration & Access', sublabel: 'Settings and permissions', icon: Settings },
];

const RANK_VALIDITY_OPTIONS = [
  { label: 'Lifetime (Default)', value: 'Lifetime (Default)' },
  { label: 'Annual (12 Months)', value: 'Annual (12 Months)' },
  { label: 'Quarterly (3 Months)', value: 'Quarterly (3 Months)' },
  { label: 'Monthly (30 Days)', value: 'Monthly (30 Days)' },
];

const ACCESS_PERMISSIONS = [
  { id: 'viewNetwork', title: 'View Network', desc: 'Access to referral network' },
  { id: 'walletOperations', title: 'Wallet Operations', desc: 'View wallet & request withdrawal' },
  { id: 'payoutRequests', title: 'Payout Requests', desc: 'Submit payout requests' },
  { id: 'commissionDetails', title: 'Commission Details', desc: 'View detailed commission reports' },
  { id: 'downloadInvoices', title: 'Download Invoices', desc: 'Download order invoices' },
  { id: 'upgradePackage', title: 'Upgrade Package', desc: 'Allow package upgrade' },
  { id: 'specialBadges', title: 'Special Badges', desc: 'Display rank badge on profile' },
  { id: 'exclusiveContent', title: 'Exclusive Content', desc: 'Access to rank-specific content' },
];

const DEFAULT_PERMISSIONS = {
  viewNetwork: true,
  walletOperations: true,
  payoutRequests: true,
  commissionDetails: false,
  downloadInvoices: true,
  upgradePackage: false,
  specialBadges: false,
  exclusiveContent: false,
};

const CATEGORY_OPTIONS = [
  { label: 'Entry', value: 'Entry' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Leader', value: 'Leader' },
  { label: 'Elite', value: 'Elite' },
];

const BADGE_THEMES = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

const STATUS_OPTIONS = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const OPERATOR_OPTIONS = [
  { label: '≥ (Greater than or equal)', value: '>=' },
  { label: '= (Equal to)', value: '=' },
  { label: '> (Greater than)', value: '>' },
];

const CONDITION_TEMPLATES = [
  {
    key: 'directReferrals',
    label: 'Direct Referrals',
    icon: 'users',
    isCurrency: false,
    defaultValue: '10',
  },
  {
    key: 'totalTeam',
    label: 'Total Team (Level 1 + 2)',
    icon: 'tree',
    isCurrency: false,
    defaultValue: '50',
  },
  {
    key: 'packagePurchase',
    label: 'Package Purchase',
    icon: 'package',
    isCurrency: false,
    defaultValue: '2',
  },
  {
    key: 'personalSalesVolume',
    label: 'Personal Sales Volume',
    icon: 'coins',
    isCurrency: true,
    hasInfo: true,
    defaultValue: '10000',
  },
  {
    key: 'teamSalesVolume',
    label: 'Team Sales Volume',
    icon: 'coins',
    isCurrency: true,
    defaultValue: '25000',
  },
  {
    key: 'activeCourses',
    label: 'Completed Courses',
    icon: 'package',
    isCurrency: false,
    defaultValue: '3',
  },
];

const renderConditionIcon = (iconKey) => {
  switch (iconKey) {
    case 'tree':
      return <GitBranch className="w-4 h-4 text-slate-600 shrink-0" />;
    case 'package':
      return <Package className="w-4 h-4 text-slate-600 shrink-0" />;
    case 'coins':
      return <Coins className="w-4 h-4 text-slate-600 shrink-0" />;
    default:
      return <Users className="w-4 h-4 text-slate-600 shrink-0" />;
  }
};

const buildDefaultConditions = (initialRank) => [
  {
    id: 'cond-direct',
    key: 'directReferrals',
    label: 'Direct Referrals',
    icon: 'users',
    enabled: true,
    operator: '>=',
    value: String(initialRank?.directReferrals ?? 10),
    isCurrency: false,
  },
  {
    id: 'cond-team',
    key: 'totalTeam',
    label: 'Total Team (Level 1 + 2)',
    icon: 'tree',
    enabled: true,
    operator: '>=',
    value: String(initialRank?.totalTeam ?? 50),
    isCurrency: false,
  },
  {
    id: 'cond-package',
    key: 'packagePurchase',
    label: 'Package Purchase',
    icon: 'package',
    enabled: true,
    operator: '>=',
    value: String(initialRank?.packagePurchase ?? 2),
    isCurrency: false,
  },
  {
    id: 'cond-sales',
    key: 'personalSalesVolume',
    label: 'Personal Sales Volume',
    icon: 'coins',
    enabled: true,
    operator: '>=',
    value: String(initialRank?.personalSalesVolume ?? 10000),
    isCurrency: true,
    hasInfo: true,
  },
];

export default function RankFormModal({
  isOpen,
  mode = 'create',
  initialRank = null,
  nextDisplayOrder = 6,
  onClose,
  onSave,
}) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [savedRank, setSavedRank] = useState(null);

  // Step 1: Rank Details
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [badgeTheme, setBadgeTheme] = useState('Platinum');
  const [badgeImageUrl, setBadgeImageUrl] = useState('');
  const [description, setDescription] = useState('');

  // Step 2: Qualification Criteria
  const [criteriaType, setCriteriaType] = useState('AND');
  const [conditions, setConditions] = useState(() => buildDefaultConditions(null));
  const [addTemplateKey, setAddTemplateKey] = useState('teamSalesVolume');
  const [showAddConditionPicker, setShowAddConditionPicker] = useState(false);

  // Step 3: Rewards & Benefits
  const [commissionBonus, setCommissionBonus] = useState('15');
  const [walletReward, setWalletReward] = useState('1500');
  const [extraBenefits, setExtraBenefits] = useState('');

  // Step 4: Configuration & Access
  const [status, setStatus] = useState('Active');
  const [rankValidity, setRankValidity] = useState('Lifetime (Default)');
  const [autoUpgrade, setAutoUpgrade] = useState(true);
  const [permissions, setPermissions] = useState(() => ({ ...DEFAULT_PERMISSIONS }));
  const [displayOnLeaderboard, setDisplayOnLeaderboard] = useState(true);
  const [visibleToMembers, setVisibleToMembers] = useState(true);
  const [priorityOrder, setPriorityOrder] = useState(String(nextDisplayOrder));
  const [remarks, setRemarks] = useState('');

  const resetForNewRank = () => {
    setError('');
    setSavedRank(null);
    setShowAddConditionPicker(false);
    setStep(1);
    setName('');
    setCategory('');
    setBadgeTheme('Platinum');
    setBadgeImageUrl('');
    setDescription('');
    setCriteriaType('AND');
    setConditions(buildDefaultConditions(null));
    setCommissionBonus('15');
    setWalletReward('1500');
    setExtraBenefits('Rank Badge\nPriority Support Access');
    setStatus('Active');
    setRankValidity('Lifetime (Default)');
    setAutoUpgrade(true);
    setPermissions({ ...DEFAULT_PERMISSIONS });
    setDisplayOnLeaderboard(true);
    setVisibleToMembers(true);
    setPriorityOrder(String(nextDisplayOrder));
    setRemarks('');
  };

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSavedRank(null);
    setShowAddConditionPicker(false);
    if (mode === 'edit' && initialRank) {
      setStep(1);
      setName(initialRank.name || '');
      setCategory(initialRank.category || 'Entry');
      setBadgeTheme(initialRank.badgeTheme || 'Bronze');
      setBadgeImageUrl(initialRank.badgeImageUrl || '');
      setDescription((initialRank.description || '').slice(0, 150));
      setCriteriaType(initialRank.criteriaType || 'AND');
      setConditions(
        initialRank.conditions?.length
          ? initialRank.conditions
          : buildDefaultConditions(initialRank)
      );

      const rewardsArr = initialRank.rewards || [];
      const commMatch = rewardsArr.find((r) => /commission/i.test(r))?.match(/\d+/);
      const walletMatch = rewardsArr.find((r) => /wallet reward/i.test(r))?.replace(/,/g, '').match(/\d+/);
      setCommissionBonus(commMatch ? commMatch[0] : '10');
      setWalletReward(walletMatch ? walletMatch[0] : '');
      const others = rewardsArr.filter(
        (r) => !/commission bonus/i.test(r) && !/wallet reward/i.test(r)
      );
      setExtraBenefits(others.join('\n'));

      setStatus(initialRank.status || 'Active');
      setRankValidity(initialRank.rankValidity || 'Lifetime (Default)');
      setAutoUpgrade(initialRank.autoUpgrade ?? true);
      setPermissions(initialRank.permissions ? { ...DEFAULT_PERMISSIONS, ...initialRank.permissions } : { ...DEFAULT_PERMISSIONS });
      setDisplayOnLeaderboard(initialRank.displayOnLeaderboard ?? true);
      setVisibleToMembers(initialRank.visibleToMembers ?? initialRank.status !== 'Inactive');
      setPriorityOrder(String(initialRank.priorityOrder ?? 1));
      setRemarks((initialRank.remarks || '').slice(0, 250));
    } else {
      setStep(1);
      setName('');
      setCategory('');
      setBadgeTheme('Platinum');
      setBadgeImageUrl('');
      setDescription('');
      setCriteriaType('AND');
      setConditions(buildDefaultConditions(null));
      setCommissionBonus('15');
      setWalletReward('1500');
      setExtraBenefits('Rank Badge\nPriority Support Access');
      setStatus('Active');
      setRankValidity('Lifetime (Default)');
      setAutoUpgrade(true);
      setPermissions({ ...DEFAULT_PERMISSIONS });
      setDisplayOnLeaderboard(true);
      setVisibleToMembers(true);
      setPriorityOrder(String(nextDisplayOrder));
      setRemarks('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, initialRank?.id]);

  const handleTogglePermission = (permId) => {
    setPermissions((prev) => ({ ...prev, [permId]: !prev[permId] }));
  };

  const handleBadgeUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setError('Supported badge formats: PNG, JPG, SVG.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Badge file size must be 2 MB or less.');
      e.target.value = '';
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBadgeImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleToggleCondition = (id) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const handleConditionChange = (id, field, val) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c))
    );
  };

  const handleRemoveCondition = (id) => {
    setConditions((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddCondition = () => {
    const tpl =
      CONDITION_TEMPLATES.find((t) => t.key === addTemplateKey) || CONDITION_TEMPLATES[0];
    setConditions((prev) => [
      ...prev,
      {
        id: `cond-${tpl.key}-${Date.now()}`,
        key: tpl.key,
        label: tpl.label,
        icon: tpl.icon,
        enabled: true,
        operator: '>=',
        value: tpl.defaultValue,
        isCurrency: tpl.isCurrency,
        hasInfo: tpl.hasInfo,
      },
    ]);
    setShowAddConditionPicker(false);
  };

  const buildRewardsList = () => {
    const list = [];
    if (Number(commissionBonus) > 0) {
      list.push(`${Number(commissionBonus)}% Commission Bonus`);
    }
    if (Number(walletReward) > 0) {
      list.push(`Wallet Reward: ₹${Number(walletReward).toLocaleString('en-IN')}`);
    }
    const extra = extraBenefits
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    list.push(...extra);
    if (list.length === 0) {
      list.push(`${badgeTheme} Badge`);
    }
    return list;
  };

  const validateCurrentStep = (targetStep = step) => {
    setError('');
    if (targetStep === 1) {
      if (!name.trim()) {
        setError('Please enter a Rank Name before proceeding.');
        return false;
      }
      if (!category) {
        setError('Please select a Rank Category.');
        return false;
      }
      if (!priorityOrder || Number(priorityOrder) < 1) {
        setError('Display Order must be 1 or greater.');
        return false;
      }
    }
    if (targetStep === 2) {
      const activeConds = conditions.filter((c) => c.enabled);
      if (activeConds.length === 0) {
        setError('Enable or add at least one Qualification Condition.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    if (step < 4) {
      setStep((s) => s + 1);
    } else {
      handleFinalSave();
    }
  };

  const handleStepClick = (targetId) => {
    if (targetId > step && !validateCurrentStep(step)) return;
    setError('');
    setStep(targetId);
  };

  const handleFinalSave = () => {
    if (!name.trim()) {
      setStep(1);
      setError('Rank Name is required.');
      return;
    }

    const getCondVal = (key, fallback = 0) => {
      const found = conditions.find((c) => c.key === key && c.enabled);
      return found ? Math.max(0, Number(String(found.value).replace(/,/g, '')) || 0) : fallback;
    };

    const savedPayload = {
      id: initialRank?.id,
      name: name.trim(),
      category: category || 'Entry',
      badgeTheme,
      badgeImageUrl,
      description: description.trim(),
      criteriaType,
      conditions,
      directReferrals: getCondVal('directReferrals', 0),
      totalTeam: getCondVal('totalTeam', 0),
      packagePurchase: getCondVal('packagePurchase', 1),
      personalSalesVolume: getCondVal('personalSalesVolume', 0),
      rewards: buildRewardsList(),
      status,
      rankValidity,
      autoUpgrade,
      permissions,
      displayOnLeaderboard,
      visibleToMembers,
      priorityOrder: Math.max(1, Number(priorityOrder) || 1),
      remarks: remarks.trim(),
    };

    onSave?.(savedPayload);
    setSavedRank(savedPayload);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (savedRank) {
      onClose?.();
      return;
    }
    handleNext();
  };

  const CATEGORY_BADGE_CLS = {
    Entry: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    Growth: 'bg-sky-50 text-sky-700 border-sky-200/80',
    Leader: 'bg-violet-50 text-violet-700 border-violet-200/80',
    Elite: 'bg-rose-50 text-rose-700 border-rose-200/80',
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleFormSubmit}
      title={
        savedRank
          ? mode === 'edit'
            ? 'Edit Rank'
            : 'Add Rank'
          : mode === 'edit'
          ? `Edit Rank — ${initialRank?.name || ''}`
          : 'Add Rank'
      }
      subtitle={
        savedRank
          ? mode === 'edit'
            ? 'Rank updated summary'
            : 'New rank summary'
          : 'Configure rank details, qualification criteria, rewards and settings'
      }
      icon={Trophy}
      size="large"
      headerExtra={
        !savedRank ? (
          <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-white/95 shrink-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {STEPS.map((st) => {
                const isCompleted = st.id < step;
                const isCurrent = st.id === step;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleStepClick(st.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-indigo-50/75 border-indigo-200/90 shadow-2xs'
                        : isCompleted
                        ? 'bg-white border-emerald-200/70 hover:bg-emerald-50/40'
                        : 'bg-white border-slate-200/70 hover:border-indigo-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 transition-all ${
                        isCompleted
                          ? 'bg-indigo-100 text-indigo-700'
                          : isCurrent
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.6]" /> : st.id}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-[11.5px] font-bold truncate leading-tight ${
                          isCurrent ? 'text-indigo-700' : 'text-slate-800'
                        }`}
                      >
                        {st.label}
                      </p>
                      <p className="text-[10px] font-medium text-slate-500 truncate">
                        {st.sublabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null
      }
      footer={
        savedRank ? (
          <div className="flex items-center justify-end gap-2.5 flex-wrap">
            {mode !== 'edit' && (
              <button
                type="button"
                onClick={resetForNewRank}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 cursor-pointer transition-colors"
              >
                Add Another Rank
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 cursor-pointer transition-all"
            >
              <span>View Rank List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep((s) => Math.max(1, s - 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-600 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 cursor-pointer transition-all"
              >
                {step < 4 ? (
                  <>
                    <span>Save &amp; Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Save Rank</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )
      }
    >
      {savedRank ? (
        <div className="space-y-4">
          {/* Success Banner */}
          <div className="flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-emerald-50/95 border border-emerald-200/80 shadow-2xs">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[15px] sm:text-[16px] font-black text-emerald-700">
                  {mode === 'edit' ? 'Rank Updated Successfully!' : 'Rank Created Successfully!'}
                </h3>
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              </div>
              <p className="text-[12px] font-medium text-slate-600 mt-0.5">
                {mode === 'edit'
                  ? 'Your rank configuration updates have been saved to the platform.'
                  : 'The new rank has been added to your platform.'}
              </p>
            </div>
          </div>

          {/* Rank Profile Header */}
          <div className="flex items-center gap-4 p-1">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-indigo-50/70 border border-indigo-100/90 flex items-center justify-center shrink-0 shadow-2xs">
              {savedRank.badgeImageUrl ? (
                <img
                  src={savedRank.badgeImageUrl}
                  alt={savedRank.name}
                  className="w-12 h-12 object-contain"
                />
              ) : (
                <RankEmblem theme={savedRank.badgeTheme || savedRank.name} size={52} />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <h4 className="text-[18px] sm:text-[20px] font-black text-indigo-950 leading-tight truncate">
                {savedRank.name}
              </h4>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                  CATEGORY_BADGE_CLS[savedRank.category] || CATEGORY_BADGE_CLS.Entry
                }`}
              >
                {savedRank.category}
              </span>
              {savedRank.description && (
                <p className="text-[12px] font-medium text-slate-600 leading-snug pt-0.5">
                  {savedRank.description}
                </p>
              )}
            </div>
          </div>

          {/* Rank Details & Qualification Criteria Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <List className="w-4 h-4 text-indigo-600" />
                <h5 className="text-[13px] font-black text-indigo-950">Rank Details</h5>
              </div>

              <div className="space-y-2 text-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Rank Category
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                      CATEGORY_BADGE_CLS[savedRank.category] || CATEGORY_BADGE_CLS.Entry
                    }`}
                  >
                    {savedRank.category}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                    Display Order
                  </span>
                  <span className="font-black text-slate-900 tabular-nums">
                    {savedRank.priorityOrder}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    Status
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                      savedRank.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-rose-50 text-rose-700 border-rose-200/80'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    <span>{savedRank.status}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Award className="w-4 h-4 text-indigo-600" />
                <h5 className="text-[13px] font-black text-indigo-950">Qualification Criteria</h5>
              </div>

              <ul className="space-y-1.5 text-[12px] font-medium text-slate-700">
                {(savedRank.conditions || [])
                  .filter((c) => c.enabled)
                  .map((cond) => (
                    <li key={cond.id} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5] shrink-0" />
                      <span>
                        {cond.label}:{' '}
                        <strong className="text-slate-900">
                          {cond.operator === '>=' ? '≥' : cond.operator}{' '}
                          {cond.isCurrency
                            ? `₹${Number(cond.value || 0).toLocaleString('en-IN')}`
                            : Number(cond.value || 0).toLocaleString('en-IN')}
                        </strong>
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

          {/* Rewards & Benefits Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-indigo-600" />
              <h5 className="text-[13px] font-black text-indigo-950">Rewards &amp; Benefits</h5>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] font-medium text-slate-700">
              {(savedRank.rewards || []).map((reward, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5] shrink-0" />
                  <span>{reward}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-4 items-start">
        {/* Left Step Sidebar */}
        <div className="hidden md:flex md:w-[225px] shrink-0 flex-col gap-1.5 bg-white rounded-2xl border border-slate-200/80 p-2.5 shadow-2xs">
          {STEPS.map((st) => {
            const Icon = st.icon;
            const isCompleted = st.id < step;
            const isCurrent = st.id === step;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleStepClick(st.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[12px] font-bold transition-all cursor-pointer text-left ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                    : 'text-slate-700 hover:bg-indigo-50/60 hover:text-indigo-700'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{st.label}</span>
                </span>
                {isCompleted && (
                  <span className="w-4.5 h-4.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Step Body */}
        <div className="flex-1 min-w-0 w-full rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-3.5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
              {error}
            </div>
          )}

          {/* STEP 1: RANK DETAILS */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-[16px] font-black text-indigo-950">Rank Details</h3>
                <p className="text-[12px] text-slate-500 font-medium mt-0.5">
                  Define the basic information for the new rank.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    Rank Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Silver"
                    className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    Rank Category <span className="text-rose-500">*</span>
                  </label>
                  <CustomSelect
                    options={CATEGORY_OPTIONS}
                    placeholder="Select Category"
                    value={category}
                    onChange={setCategory}
                    buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start">
                {/* Rank Badge / Icon * */}
                <div className="sm:col-span-8">
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
                    Rank Badge / Icon <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="relative w-14 h-14 rounded-2xl border border-slate-200/90 bg-slate-50/70 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                      {badgeImageUrl ? (
                        <>
                          <img
                            src={badgeImageUrl}
                            alt="Uploaded Rank Badge"
                            className="w-10 h-10 object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setBadgeImageUrl('')}
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-slate-800/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                            title="Remove uploaded image"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </>
                      ) : (
                        <RankEmblem theme={badgeTheme} size={42} />
                      )}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Badge</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                          onChange={handleBadgeUpload}
                          className="hidden"
                        />
                      </label>

                      <div className="text-[11px] font-medium text-slate-500 leading-snug">
                        <p>Supported: PNG, JPG, SVG</p>
                        <p>Max size: 2 MB</p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Preset Badge Themes */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="text-[10.5px] font-semibold text-slate-400 mr-0.5">
                      Presets:
                    </span>
                    {BADGE_THEMES.map((theme) => {
                      const active = !badgeImageUrl && badgeTheme === theme;
                      return (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => {
                            setBadgeImageUrl('');
                            setBadgeTheme(theme);
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10.5px] font-bold cursor-pointer transition-all ${
                            active
                              ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200'
                          }`}
                        >
                          <RankEmblem theme={theme} size={14} />
                          <span>{theme}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Display Order * */}
                <div className="sm:col-span-4">
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
                    Display Order <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={priorityOrder}
                    onChange={(e) => setPriorityOrder(e.target.value)}
                    className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[13px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  maxLength={150}
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 150))}
                  placeholder="Brief description about this rank (max 150 characters)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                />
                <div className="text-right text-[11px] font-semibold text-slate-500 mt-1 tabular-nums">
                  {description.length} / 150
                </div>
              </div>

              <div>
                <span className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
                  Status
                </span>
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={status === 'Active'}
                    onClick={() =>
                      setStatus((prev) => (prev === 'Active' ? 'Inactive' : 'Active'))
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      status === 'Active' ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        status === 'Active' ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[12.5px] font-bold text-slate-800">
                    {status === 'Active'
                      ? 'Active (Visible to members)'
                      : 'Inactive (Hidden from members)'}
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 2: QUALIFICATION CRITERIA */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-[16px] font-black text-indigo-950">Qualification Criteria</h3>
                <p className="text-[12px] text-slate-500 font-medium mt-0.5">
                  Define the conditions members must meet to achieve this rank.
                </p>
              </div>

              {/* Criteria Type (AND / OR) */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
                  <span>Criteria Type</span>
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      val: 'AND',
                      title: 'All Conditions (AND)',
                      desc: 'Member must meet all selected criteria',
                    },
                    {
                      val: 'OR',
                      title: 'Any Condition (OR)',
                      desc: 'Member can meet any one of the selected criteria',
                    },
                  ].map((opt) => {
                    const active = criteriaType === opt.val;
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setCriteriaType(opt.val)}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-indigo-400 bg-indigo-50/50 ring-2 ring-indigo-500/10'
                            : 'border-slate-200 bg-white hover:border-indigo-200'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? 'border-indigo-600' : 'border-slate-300'
                          }`}
                        >
                          {active && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-slate-900 leading-snug">
                            {opt.title}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Qualification Conditions List */}
              <div className="space-y-2">
                <span className="block text-[12px] font-bold text-slate-800">
                  Qualification Conditions <span className="text-rose-500">*</span>
                </span>

                <div className="space-y-2">
                  {conditions.map((cond) => (
                    <div
                      key={cond.id}
                      className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 p-2.5 rounded-xl border transition-all ${
                        cond.enabled
                          ? 'border-slate-200/90 bg-white hover:border-indigo-200'
                          : 'border-slate-100 bg-slate-50/70 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={cond.enabled}
                          onChange={() => handleToggleCondition(cond.id)}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600 shrink-0"
                        />
                        {renderConditionIcon(cond.icon)}
                        <span className="text-[12px] font-bold text-slate-800 truncate flex items-center gap-1">
                          {cond.label}
                          {cond.hasInfo && <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                        </span>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pl-0">
                        <div className="flex-1 min-w-[140px] sm:flex-none sm:w-[190px]">
                          <CustomSelect
                            options={OPERATOR_OPTIONS}
                            value={cond.operator}
                            onChange={(val) => handleConditionChange(cond.id, 'operator', val)}
                            disabled={!cond.enabled}
                            buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-800 cursor-pointer"
                          />
                        </div>

                        <div className="relative w-24 sm:w-[105px]">
                          {cond.isCurrency && (
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-500 pointer-events-none">
                              ₹
                            </span>
                          )}
                          <input
                            type="number"
                            min="0"
                            disabled={!cond.enabled}
                            value={cond.value}
                            onChange={(e) => handleConditionChange(cond.id, 'value', e.target.value)}
                            className={`w-full h-[34px] pr-2.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums ${
                              cond.isCurrency ? 'pl-6' : 'pl-2.5'
                            }`}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveCondition(cond.id)}
                          className="w-8 h-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-700 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                          title="Remove Condition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* + Add Condition */}
                {showAddConditionPicker ? (
                  <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80">
                    <div className="flex-1 min-w-[180px]">
                      <CustomSelect
                        options={CONDITION_TEMPLATES.map((t) => ({ label: t.label, value: t.key }))}
                        value={addTemplateKey}
                        onChange={setAddTemplateKey}
                        buttonClassName="w-full h-[34px] flex items-center justify-between gap-2 px-3 rounded-lg border border-slate-200 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCondition}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddConditionPicker(false)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-[11.5px] font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddConditionPicker(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-600 text-[12px] font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Condition</span>
                  </button>
                )}

                {/* Info Notice */}
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-slate-700 text-[11.5px] font-medium">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>
                    {criteriaType === 'AND'
                      ? 'The member will be eligible for this rank when all the selected conditions are met.'
                      : 'The member will be eligible for this rank when any one of the selected conditions is met.'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: REWARDS & BENEFITS */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-[16px] font-black text-indigo-950">Rewards &amp; Benefits</h3>
                <p className="text-[12px] text-slate-500 font-medium mt-0.5">
                  Configure commission bonuses, wallet payouts, and perks unlocked with this rank.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    Commission Bonus (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={commissionBonus}
                      onChange={(e) => setCommissionBonus(e.target.value)}
                      className="w-full h-[38px] pl-3.5 pr-8 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-400">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    One-Time Wallet Reward (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-400">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={walletReward}
                      onChange={(e) => setWalletReward(e.target.value)}
                      placeholder="0"
                      className="w-full h-[38px] pl-7 pr-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Additional Badges, Vouchers &amp; Benefits (one per line)
                </label>
                <textarea
                  rows={4}
                  value={extraBenefits}
                  onChange={(e) => setExtraBenefits(e.target.value)}
                  placeholder={'Gold Badge\nTrip Voucher: ₹10,000'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 resize-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-indigo-800">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Preview in Rank Table</span>
                </div>
                <ul className="space-y-0.5 text-[11.5px] font-semibold text-slate-700">
                  {buildRewardsList().map((r, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIGURATION & ACCESS */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-[16px] font-black text-indigo-950">
                  Configuration &amp; Access
                </h3>
                <p className="text-[12px] text-slate-500 font-medium mt-0.5">
                  Configure rank settings, member permissions and additional options.
                </p>
              </div>

              {/* Rank Settings */}
              <div className="space-y-2">
                <h4 className="text-[13px] font-extrabold text-indigo-950">Rank Settings</h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 p-3.5 rounded-2xl border border-slate-200/80 bg-white">
                  <div className="sm:col-span-6">
                    <label className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-800 mb-1.5">
                      <span>Rank Validity</span>
                      <Info className="w-3.5 h-3.5 text-slate-400" />
                    </label>
                    <CustomSelect
                      options={RANK_VALIDITY_OPTIONS}
                      value={rankValidity}
                      onChange={setRankValidity}
                      buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12px] font-semibold text-slate-800 cursor-pointer"
                    />
                  </div>

                  <div className="sm:col-span-6 sm:border-l sm:border-slate-100 sm:pl-4 flex flex-col justify-center">
                    <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-800 mb-1.5">
                      <span>Auto Upgrade</span>
                      <Info className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoUpgrade}
                        onClick={() => setAutoUpgrade((prev) => !prev)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          autoUpgrade ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            autoUpgrade ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="text-[11.5px] font-medium text-slate-700 leading-snug">
                        Automatically assign this rank when criteria are met
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Member Access Permissions */}
              <div className="space-y-2">
                <div>
                  <h4 className="text-[13px] font-extrabold text-indigo-950">
                    Member Access Permissions
                  </h4>
                  <p className="text-[11.5px] text-slate-500 font-medium">
                    Select the features and privileges that members will get at this rank.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {ACCESS_PERMISSIONS.map((perm) => {
                    const checked = Boolean(permissions[perm.id]);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer select-none ${
                          checked
                            ? 'border-indigo-300/90 bg-indigo-50/40 shadow-2xs'
                            : 'border-slate-200/80 bg-white hover:border-indigo-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleTogglePermission(perm.id)}
                          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[11.5px] font-bold text-slate-900 leading-snug">
                            {perm.title}
                          </p>
                          <p className="text-[10.5px] font-medium text-slate-500 mt-0.5 leading-snug">
                            {perm.desc}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Additional Options */}
              <div className="space-y-2">
                <h4 className="text-[13px] font-extrabold text-indigo-950">Additional Options</h4>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pb-3 border-b border-slate-100">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={displayOnLeaderboard}
                        onClick={() => setDisplayOnLeaderboard((prev) => !prev)}
                        className={`relative mt-0.5 inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          displayOnLeaderboard ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            displayOnLeaderboard ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <div>
                        <p className="text-[12px] font-bold text-slate-900 leading-snug">
                          Display on Leaderboard
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                          Include members of this rank in leaderboards
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 sm:border-l sm:border-slate-100 sm:pl-4 cursor-pointer select-none">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={visibleToMembers}
                        onClick={() => {
                          setVisibleToMembers((prev) => {
                            const next = !prev;
                            setStatus(next ? 'Active' : 'Inactive');
                            return next;
                          });
                        }}
                        className={`relative mt-0.5 inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          visibleToMembers ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            visibleToMembers ? 'translate-x-5.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <div>
                        <p className="text-[12px] font-bold text-slate-900 leading-snug">
                          Visible to Members
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                          Show this rank in rank list and progress section
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start">
                    <div className="sm:col-span-4">
                      <label className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-800 mb-1">
                        <span>Sort Priority</span>
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={priorityOrder}
                        onChange={(e) => setPriorityOrder(e.target.value)}
                        className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[13px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 tabular-nums"
                      />
                    </div>

                    <div className="sm:col-span-8">
                      <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                        Remarks (Optional)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={250}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value.slice(0, 250))}
                        placeholder="Add internal notes or remarks for this rank (max 250 characters)"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                      />
                      <div className="text-right text-[10.5px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                        {remarks.length} / 250
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </ModalShell>
  );
}
