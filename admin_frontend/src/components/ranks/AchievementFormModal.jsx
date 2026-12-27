import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  Trophy,
  AlignLeft,
  Gift,
  Image as ImageIcon,
  Trash2,
  X,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import AchievementBadgeIcon from './AchievementBadgeIcon';

const CRITERIA_TYPE_OPTIONS = [
  { label: 'Direct Package Sales', value: 'PACKAGE_PURCHASE' },
  { label: 'Direct Referrals', value: 'DIRECT_REFERRALS' },
  { label: 'Total Team', value: 'TEAM_MEMBERS' },
  { label: 'Level 2 Members', value: 'LEVEL2_MEMBERS' },
  { label: 'Total Commission', value: 'TOTAL_COMMISSION' },
  { label: 'Rank Level', value: 'RANK_REACHED' },
];

const CONDITION_OPTIONS = [
  { label: 'Equal to or Greater than', value: 'Equal to or Greater than' },
  { label: 'Equal to', value: 'Equal to' },
  { label: 'Greater than', value: 'Greater than' },
];

const LEVEL_OPTIONS = [
  { label: 'All Levels', value: 'All Levels' },
  { label: 'Level 1 (Direct)', value: 'Level 1 (Direct)' },
  { label: 'Level 2', value: 'Level 2' },
  { label: 'Level 1 + Level 2', value: 'Level 1 + Level 2' },
  { label: 'Personal', value: 'Personal' },
];

const REWARD_TYPE_OPTIONS = [
  { label: 'Bonus (Fixed Amount)', value: 'Bonus (Fixed Amount)' },
  { label: 'Trip Voucher', value: 'Trip Voucher' },
  { label: 'Gift Voucher', value: 'Gift Voucher' },
  { label: 'Commission Boost (%)', value: 'Commission Boost (%)' },
  { label: 'Badge Only', value: 'Badge Only' },
];

const ICON_OPTIONS = [
  { id: 'star', label: 'Star' },
  { id: 'users', label: 'Network' },
  { id: 'silver', label: 'Silver' },
  { id: 'gold', label: 'Gold' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'streak', label: 'Streak' },
];

const inferCriteriaFromRow = (row) => {
  if (!row) {
    return {
      criteriaType: 'Package Purchase',
      condition: 'Equal to or Greater than',
      value: '1',
      applicableLevel: 'All Levels',
    };
  }
  if (row.criteriaType) {
    return {
      criteriaType: row.criteriaType,
      condition: row.condition || 'Equal to or Greater than',
      value: row.criteriaValue || '1',
      applicableLevel: row.applicableLevel || 'All Levels',
    };
  }
  const summary = String(row.criteriaSummary || '').toLowerCase();
  if (summary.includes('direct referral')) {
    const num = summary.match(/\d+/)?.[0] || '5';
    return {
      criteriaType: 'Direct Referrals',
      condition: 'Equal to or Greater than',
      value: num,
      applicableLevel: 'Level 1 (Direct)',
    };
  }
  if (summary.includes('rank')) {
    return {
      criteriaType: 'Reach Rank',
      condition: 'Equal to or Greater than',
      value: row.criteriaSummary.replace(/^Reach\s+/i, '').replace(/\.$/, '') || 'Silver Rank',
      applicableLevel: 'All Levels',
    };
  }
  if (summary.includes('business')) {
    const amt = summary.replace(/,/g, '').match(/\d+/)?.[0] || '100000';
    return {
      criteriaType: 'Team Business',
      condition: 'Equal to or Greater than',
      value: amt,
      applicableLevel: 'All Levels',
    };
  }
  if (summary.includes('consecutive days') || summary.includes('login')) {
    const days = summary.match(/\d+/)?.[0] || '30';
    return {
      criteriaType: 'Login Streak',
      condition: 'Equal to or Greater than',
      value: days,
      applicableLevel: 'Personal',
    };
  }
  return {
    criteriaType: 'Package Purchase',
    condition: 'Equal to or Greater than',
    value: '1',
    applicableLevel: 'All Levels',
  };
};

const inferRewardFromRow = (row) => {
  if (!row) return { rewardType: 'Bonus (Fixed Amount)', rewardValue: '500' };
  if (row.rewardType) {
    return { rewardType: row.rewardType, rewardValue: row.rewardValue ?? '500' };
  }
  const r = String(row.reward || '');
  if (/trip voucher/i.test(r)) {
    return { rewardType: 'Trip Voucher', rewardValue: r };
  }
  if (/gift voucher/i.test(r)) {
    return { rewardType: 'Gift Voucher', rewardValue: r };
  }
  if (/%/.test(r)) {
    return { rewardType: 'Commission Boost (%)', rewardValue: r.replace(/[^\d.]/g, '') || '5' };
  }
  const numMatch = r.replace(/,/g, '').match(/\d+/);
  if (numMatch) {
    return { rewardType: 'Bonus (Fixed Amount)', rewardValue: numMatch[0] };
  }
  return { rewardType: 'Bonus (Fixed Amount)', rewardValue: r || '500' };
};

export default function AchievementFormModal({
  isOpen,
  mode = 'create',
  initialAchievement = null,
  onClose,
  onSave,
  onDelete,
}) {
  const dbCategories = useSelector((state) => state.rank?.categories || []);
  const categoryOptions = useMemo(
    () =>
      (dbCategories.length > 0
        ? dbCategories
        : [
            { categoryId: 1, categoryName: 'Sales' },
            { categoryId: 2, categoryName: 'Network' },
            { categoryId: 3, categoryName: 'Earnings' },
            { categoryId: 4, categoryName: 'Rank' },
          ]
      ).map((c) => ({ label: c.categoryName, value: String(c.categoryId) })),
    [dbCategories]
  );

  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [iconType, setIconType] = useState('star');
  const [iconImageUrl, setIconImageUrl] = useState('');

  const [categoryId, setCategoryId] = useState('1');
  const [criteriaType, setCriteriaType] = useState('PACKAGE_PURCHASE');
  const [condition, setCondition] = useState('Equal to or Greater than');
  const [criteriaValue, setCriteriaValue] = useState('1');
  const [applicableLevel, setApplicableLevel] = useState('All Levels');

  const [rewardType, setRewardType] = useState('Bonus (Fixed Amount)');
  const [rewardValue, setRewardValue] = useState('500');
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && initialAchievement) {
      setName(initialAchievement.name || '');
      setShortDescription((initialAchievement.criteriaSummary || initialAchievement.description || '').slice(0, 200));
      setIconType(initialAchievement.iconType || 'star');
      setIconImageUrl(initialAchievement.iconImageUrl || '');
      setCategoryId(String(initialAchievement.categoryId || '1'));

      const inferredCrit = inferCriteriaFromRow(initialAchievement);
      setCriteriaType(initialAchievement.metricType || 'DIRECT_REFERRALS');
      setCondition(inferredCrit.condition);
      setCriteriaValue(String(initialAchievement.targetValue ?? inferredCrit.value ?? '1'));
      setApplicableLevel(inferredCrit.applicableLevel);

      const inferredRew = inferRewardFromRow(initialAchievement);
      setRewardType(inferredRew.rewardType);
      setRewardValue(inferredRew.rewardValue);
      setStatus(initialAchievement.status || 'Active');
    } else {
      setName('');
      setShortDescription('');
      setIconType('star');
      setIconImageUrl('');
      setCategoryId('1');
      setCriteriaType('PACKAGE_PURCHASE');
      setCondition('Equal to or Greater than');
      setCriteriaValue('1');
      setApplicableLevel('All Levels');
      setRewardType('Bonus (Fixed Amount)');
      setRewardValue('500');
      setStatus('Active');
    }
  }, [isOpen, mode, initialAchievement]);

  const handleIconUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setError('Supported icon formats: PNG, JPG, SVG.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Icon file size must be 2 MB or less.');
      e.target.value = '';
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIconImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const formatRewardDisplay = () => {
    const raw = String(rewardValue || '').trim();
    if (rewardType === 'Bonus (Fixed Amount)') {
      const numeric = Number(raw.replace(/,/g, ''));
      if (!Number.isNaN(numeric) && raw !== '') {
        return `₹ ${numeric.toLocaleString('en-IN')} Bonus`;
      }
      return raw || 'Bonus';
    }
    if (rewardType === 'Commission Boost (%)') {
      return raw ? `${raw}% Commission Boost` : 'Commission Boost';
    }
    if (rewardType === 'Trip Voucher') {
      return raw && !/trip voucher/i.test(raw) ? `Trip Voucher (${raw})` : 'Trip Voucher';
    }
    if (rewardType === 'Gift Voucher') {
      return raw && !/gift voucher/i.test(raw) ? `Gift Voucher (${raw})` : 'Gift Voucher';
    }
    return raw || 'Achievement Badge';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Achievement Name is required.');
      return;
    }
    if (!shortDescription.trim()) {
      setError('Short Description is required.');
      return;
    }
    if (!String(criteriaValue).trim()) {
      setError('Criteria Value is required.');
      return;
    }
    if (rewardType !== 'Badge Only' && !String(rewardValue).trim()) {
      setError('Reward Value is required.');
      return;
    }

    onSave?.({
      id: initialAchievement?.id,
      achievementId: initialAchievement?.achievementId,
      name: name.trim(),
      description: shortDescription.trim(),
      criteria: shortDescription.trim(),
      criteriaSummary: shortDescription.trim(),
      iconType,
      iconImageUrl,
      categoryId: Number(categoryId) || 1,
      metricType: criteriaType,
      criteriaType,
      condition,
      targetValue: String(criteriaValue).trim(),
      criteriaValue: String(criteriaValue).trim(),
      applicableLevel,
      rewardType,
      rewardValue: String(rewardValue).trim(),
      reward: formatRewardDisplay(),
      status,
    });
    onClose?.();
  };

  const isCurrencyReward = rewardType === 'Bonus (Fixed Amount)';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={mode === 'edit' ? 'Edit Achievement' : 'Add Achievement'}
      subtitle={
        mode === 'edit'
          ? `Update ${initialAchievement?.name || ''} configuration & criteria`
          : 'Create a new user achievement and earning criteria'
      }
      icon={Trophy}
      size="medium"
      footer={
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div>
            {mode === 'edit' && initialAchievement && (
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onDelete?.(initialAchievement);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200/90 bg-white hover:bg-rose-50 text-rose-600 text-[12px] font-bold cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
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
              <span>{mode === 'edit' ? 'Update Achievement' : 'Save Achievement'}</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
            {error}
          </div>
        )}

        {/* Top Row: Icon Preview + Name/Description */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pb-3 border-b border-slate-100">
          {/* Icon Left */}
          <div className="sm:col-span-3 flex flex-col items-center gap-2">
            <div className="relative w-full max-w-[140px] h-24 rounded-2xl bg-indigo-50/75 border border-indigo-100/90 flex items-center justify-center shadow-2xs overflow-hidden">
              {iconImageUrl ? (
                <>
                  <img
                    src={iconImageUrl}
                    alt={name || 'Achievement Icon'}
                    className="w-16 h-16 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setIconImageUrl('')}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                    title="Reset uploaded icon"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <AchievementBadgeIcon iconType={iconType} size={52} />
              )}
            </div>

            <label className="w-full max-w-[140px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold shadow-2xs cursor-pointer transition-colors">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Change Icon</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                onChange={handleIconUpload}
                className="hidden"
              />
            </label>

            <div className="flex items-center gap-1 flex-wrap justify-center">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setIconImageUrl('');
                    setIconType(opt.id);
                  }}
                  title={opt.label}
                  className={`p-1 rounded-lg border transition-all cursor-pointer ${
                    !iconImageUrl && iconType === opt.id
                      ? 'border-indigo-400 bg-indigo-50 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-indigo-200'
                  }`}
                >
                  <AchievementBadgeIcon iconType={opt.id} size={18} />
                </button>
              ))}
            </div>
          </div>

          {/* Name + Short Description Right */}
          <div className="sm:col-span-9 space-y-2.5">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Achievement Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. First Purchase"
                className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Short Description <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  maxLength={200}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value.slice(0, 200))}
                  placeholder="Purchase any package for the first time."
                  className="w-full px-3.5 py-2 pb-5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                />
                <span className="absolute right-3 bottom-1.5 text-[10.5px] font-semibold text-slate-400 tabular-nums pointer-events-none">
                  {shortDescription.length}/200
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Achievement Criteria */}
        <div className="space-y-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-indigo-600" />
            <h4 className="text-[13.5px] font-black text-indigo-950">Achievement Criteria</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={categoryOptions}
                value={categoryId}
                onChange={setCategoryId}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Criteria Type <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={CRITERIA_TYPE_OPTIONS}
                value={criteriaType}
                onChange={setCriteriaType}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Condition <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={CONDITION_OPTIONS}
                value={condition}
                onChange={setCondition}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Value <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={criteriaValue}
                onChange={(e) => setCriteriaValue(e.target.value)}
                placeholder="e.g. 1"
                className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Applicable Level
              </label>
              <CustomSelect
                options={LEVEL_OPTIONS}
                value={applicableLevel}
                onChange={setApplicableLevel}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Reward & Settings */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-indigo-600" />
            <h4 className="text-[13.5px] font-black text-indigo-950">Reward &amp; Settings</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Reward Type <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={REWARD_TYPE_OPTIONS}
                value={rewardType}
                onChange={setRewardType}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Reward Value <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                {isCurrencyReward && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12.5px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                )}
                <input
                  type="text"
                  disabled={rewardType === 'Badge Only'}
                  value={rewardType === 'Badge Only' ? 'Badge Only' : rewardValue}
                  onChange={(e) => setRewardValue(e.target.value)}
                  placeholder={isCurrencyReward ? '500' : 'Enter reward value'}
                  className={`w-full h-[38px] pr-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 disabled:bg-slate-50 disabled:text-slate-400 ${
                    isCurrencyReward ? 'pl-7' : 'pl-3.5'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-1">
            <span className="text-[12px] font-bold text-slate-700">Status</span>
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
              <span className="text-[12.5px] font-bold text-slate-800">{status}</span>
            </label>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
