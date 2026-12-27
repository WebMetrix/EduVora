import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Info,
  Target,
  Gift,
  Plus,
  Trash2,
  Image as ImageIcon,
  Users,
  Layers,
  TrendingUp,
  Star,
  Award,
  Calendar,
  Gem,
  X,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';

const TYPE_OPTIONS = [
  { label: 'Purchase', value: 'Purchase' },
  { label: 'Referral', value: 'Referral' },
  { label: 'Network', value: 'Network' },
  { label: 'Business', value: 'Business' },
  { label: 'Rank', value: 'Rank' },
  { label: 'Milestone', value: 'Milestone' },
];

const CRITERIA_OPTIONS = [
  { label: 'Purchase Count', value: 'Purchase Count' },
  { label: 'Package Status', value: 'Package Status' },
  { label: 'Direct Referrals', value: 'Direct Referrals' },
  { label: 'Total Team', value: 'Total Team' },
  { label: 'Team Business Volume', value: 'Team Business Volume' },
  { label: 'Active Referrals', value: 'Active Referrals' },
  { label: 'Rank', value: 'Rank' },
  { label: 'Monthly Team Business', value: 'Monthly Team Business' },
  { label: 'Top Performer Position', value: 'Top Performer Position' },
];

const CONDITION_OPTIONS = [
  { label: 'Greater than or equal to (≥)', value: 'Greater than or equal to (≥)' },
  { label: 'Equals', value: 'Equals' },
  { label: 'Greater than (>)', value: 'Greater than (>)' },
  { label: 'Less than or equal to (≤)', value: 'Less than or equal to (≤)' },
];

const STATUS_VALUE_OPTIONS = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const RANK_VALUE_OPTIONS = [
  { label: 'Bronze', value: 'Bronze' },
  { label: 'Silver', value: 'Silver' },
  { label: 'Gold', value: 'Gold' },
  { label: 'Platinum', value: 'Platinum' },
  { label: 'Diamond', value: 'Diamond' },
];

const REWARD_TYPE_OPTIONS = [
  { label: 'Bonus (Fixed Amount)', value: 'Bonus (Fixed Amount)' },
  { label: 'Commission Boost (%)', value: 'Commission Boost (%)' },
  { label: 'Trip Voucher', value: 'Trip Voucher' },
  { label: 'Gift Voucher', value: 'Gift Voucher' },
  { label: 'Badge Only', value: 'Badge Only' },
];

const ICON_PRESETS = [
  { id: 'trophy', Icon: Trophy, cls: 'bg-amber-50 border-amber-200/80 text-amber-500' },
  { id: 'users', Icon: Users, cls: 'bg-sky-50 border-sky-200/80 text-sky-600' },
  { id: 'layers', Icon: Layers, cls: 'bg-indigo-50 border-indigo-200/80 text-indigo-600' },
  { id: 'chart', Icon: TrendingUp, cls: 'bg-emerald-50 border-emerald-200/80 text-emerald-600' },
  { id: 'star', Icon: Star, cls: 'bg-amber-50 border-amber-200/80 text-amber-500' },
  { id: 'medal', Icon: Award, cls: 'bg-violet-50 border-violet-200/80 text-violet-600' },
  { id: 'calendar', Icon: Calendar, cls: 'bg-sky-50 border-sky-200/80 text-sky-600' },
  { id: 'diamond', Icon: Gem, cls: 'bg-blue-50 border-blue-200/80 text-blue-600' },
];

const inferInitialConditions = (rule) => {
  if (rule?.conditions?.length) return rule.conditions;
  const text = String(rule?.criteriaText || '');
  if (/direct.*package|purchase/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Purchase Count',
        condition: 'Greater than or equal to (≥)',
        value: text.match(/\d+/)?.[0] || '1',
      },
    ];
  }
  if (/level 2/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Level 2 Members',
        condition: 'Greater than or equal to (≥)',
        value: text.match(/\d+/)?.[0] || '1',
      },
    ];
  }
  if (/direct referrals/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Direct Referrals',
        condition: 'Greater than or equal to (≥)',
        value: text.match(/\d+/)?.[0] || '5',
      },
    ];
  }
  if (/total team/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Total Team',
        condition: 'Greater than or equal to (≥)',
        value: text.match(/\d+/)?.[0] || '25',
      },
    ];
  }
  if (/commission|team business volume/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Team Business Volume',
        condition: 'Greater than or equal to (≥)',
        value: text.replace(/,/g, '').match(/\d+/)?.[0] || '100000',
      },
    ];
  }
  if (/active referrals/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Active Referrals',
        condition: 'Greater than or equal to (≥)',
        value: text.match(/\d+/)?.[0] || '10',
      },
    ];
  }
  if (/rank\s*=/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Rank',
        condition: 'Equals',
        value: text.split('=')[1]?.trim() || 'Silver',
      },
    ];
  }
  if (/monthly team business/i.test(text)) {
    return [
      {
        id: 'c-1',
        criteria: 'Monthly Team Business',
        condition: 'Greater than or equal to (≥)',
        value: text.replace(/,/g, '').match(/\d+/)?.[0] || '50000',
      },
    ];
  }
  return [
    {
      id: 'c-1',
      criteria: 'Top Performer Position',
      condition: 'Less than or equal to (≤)',
      value: text.match(/\d+/)?.[0] || '10',
    },
  ];
};

const inferRewardFromRule = (rule) => {
  if (rule?.rewardType) {
    return { rewardType: rule.rewardType, rewardValue: String(rule.rewardValue ?? '100') };
  }
  const r = String(rule?.reward || '');
  if (/trip voucher/i.test(r)) return { rewardType: 'Trip Voucher', rewardValue: r };
  if (/gift voucher/i.test(r)) return { rewardType: 'Gift Voucher', rewardValue: r };
  if (/%/.test(r)) {
    return { rewardType: 'Commission Boost (%)', rewardValue: r.replace(/[^\d.]/g, '') || '10' };
  }
  const num = r.replace(/,/g, '').match(/\d+/)?.[0];
  return { rewardType: 'Bonus (Fixed Amount)', rewardValue: num || '100' };
};

export default function AchievementRuleFormModal({
  isOpen,
  mode = 'create',
  rule = null,
  onClose,
  onSave,
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [iconType, setIconType] = useState('trophy');
  const [iconImageUrl, setIconImageUrl] = useState('');

  const [criteriaLogic, setCriteriaLogic] = useState('AND');
  const [conditions, setConditions] = useState([
    { id: 'c-1', criteria: '', condition: '', value: '' },
  ]);

  const [rewardType, setRewardType] = useState('');
  const [rewardValue, setRewardValue] = useState('');
  const [autoAssignment, setAutoAssignment] = useState(true);
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && rule) {
      setName(rule.name || '');
      setType(rule.type || 'Purchase');
      setDescription((rule.description || '').slice(0, 200));
      setIconType(rule.iconType || 'trophy');
      setIconImageUrl(rule.iconImageUrl || '');
      setCriteriaLogic(rule.criteriaLogic || 'AND');
      setConditions(inferInitialConditions(rule));

      const rew = inferRewardFromRule(rule);
      setRewardType(rew.rewardType);
      setRewardValue(rew.rewardValue);
      setAutoAssignment(rule.autoAssignment ?? true);
      setStatus(rule.status || 'Active');
    } else {
      setName('');
      setType('');
      setDescription('');
      setIconType('trophy');
      setIconImageUrl('');
      setCriteriaLogic('AND');
      setConditions([{ id: `c-${Date.now()}`, criteria: '', condition: '', value: '' }]);
      setRewardType('');
      setRewardValue('');
      setAutoAssignment(true);
      setStatus('Active');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, rule?.id]);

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

  const handleConditionChange = (id, field, val) => {
    setConditions((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, [field]: val };
        if (field === 'criteria') {
          if (val === 'Package Status') {
            next.condition = 'Equals';
            next.value = 'Active';
          } else if (val === 'Rank') {
            next.condition = 'Equals';
            next.value = 'Silver';
          } else if (!c.condition) {
            next.condition = 'Greater than or equal to (≥)';
          }
        }
        return next;
      })
    );
  };

  const handleAddConditionRow = () => {
    setConditions((prev) => [
      ...prev,
      { id: `c-${Date.now()}-${prev.length}`, criteria: '', condition: '', value: '' },
    ]);
  };

  const handleRemoveConditionRow = (id) => {
    if (conditions.length <= 1) {
      setError('At least one qualification criterion row is required.');
      return;
    }
    setError('');
    setConditions((prev) => prev.filter((c) => c.id !== id));
  };

  const buildCriteriaSummary = () => {
    const first = conditions[0];
    if (!first || !first.criteria) return 'Custom Qualification Criteria';
    const opSymbol = first.condition.includes('≥')
      ? '≥'
      : first.condition.includes('≤')
      ? '≤'
      : first.condition.includes('>')
      ? '>'
      : '=';
    const isMoney = /business/i.test(first.criteria);
    const valText =
      isMoney && !Number.isNaN(Number(first.value))
        ? `₹ ${Number(first.value).toLocaleString('en-IN')}`
        : first.value;
    return `${first.criteria} ${opSymbol} ${valText}`.trim();
  };

  const buildCriteriaIcon = () => {
    const c = (conditions[0]?.criteria || '').toLowerCase();
    if (c.includes('purchase')) return 'cart';
    if (c.includes('team') && !c.includes('business')) return 'tree';
    if (c.includes('business')) return 'layers';
    if (c.includes('rank')) return 'crown';
    if (c.includes('monthly')) return 'calendar';
    if (c.includes('top')) return 'trophy';
    return 'users';
  };

  const buildRewardLabel = () => {
    const raw = String(rewardValue || '').trim();
    if (rewardType === 'Bonus (Fixed Amount)') {
      const n = Number(raw.replace(/,/g, ''));
      return !Number.isNaN(n) && raw !== '' ? `₹ ${n.toLocaleString('en-IN')} Bonus` : `${raw} Bonus`;
    }
    if (rewardType === 'Commission Boost (%)') return `${raw}% Commission Boost`;
    if (rewardType === 'Badge Only') return 'Achievement Badge';
    return raw ? `${rewardType} (${raw})` : rewardType;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Achievement Name is required.');
      return;
    }
    if (!type) {
      setError('Please select an Achievement Type.');
      return;
    }
    const invalidRow = conditions.find(
      (c) => !c.criteria || !c.condition || !String(c.value).trim()
    );
    if (invalidRow) {
      setError('Complete all Criteria, Condition, and Value fields.');
      return;
    }
    if (!rewardType) {
      setError('Please select a Reward Type.');
      return;
    }
    if (rewardType !== 'Badge Only' && !String(rewardValue).trim()) {
      setError('Please enter a Reward Value.');
      return;
    }

    const activePreset = ICON_PRESETS.find((p) => p.id === iconType) || ICON_PRESETS[0];

    onSave?.({
      ...(rule || {}),
      id: rule?.id,
      achievementId: rule?.achievementId,
      categoryId: rule?.categoryId,
      name: name.trim(),
      type,
      description: description.trim() || `Earn ${name.trim()} achievement.`,
      iconType: activePreset.id,
      iconImageUrl,
      criteriaLogic,
      conditions,
      criteriaIcon: buildCriteriaIcon(),
      criteriaText: buildCriteriaSummary(),
      rewardType,
      rewardValue: String(rewardValue).trim(),
      reward: buildRewardLabel(),
      autoAssignment,
      status,
      createdBy: rule?.createdBy || 'Admin User',
      createdOn: rule?.createdOn || '-',
      lastUpdatedBy: 'Admin User',
      lastUpdatedOn: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) + ', ' + new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    });
    onClose?.();
  };

  const activePreset = ICON_PRESETS.find((p) => p.id === iconType) || ICON_PRESETS[0];
  const ActivePresetIcon = activePreset.Icon;
  const isMoneyReward = rewardType === 'Bonus (Fixed Amount)';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={mode === 'edit' ? 'Edit Achievement Rule' : 'Add Achievement Rule'}
      subtitle={
        mode === 'edit'
          ? `Update rule conditions & reward for ${rule?.name || ''}`
          : 'Configure criteria, conditions and rewards for a new achievement rule'
      }
      icon={Trophy}
      size="large"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {mode === 'edit' ? (
            <div className="flex items-start gap-2 text-[10.5px] font-medium text-slate-500 leading-snug">
              <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <p>
                  Created By:{' '}
                  <strong className="text-slate-700">{rule?.createdBy || 'Admin User'}</strong>{' '}
                  <span className="mx-1 text-slate-300">|</span> Created On:{' '}
                  <strong className="text-slate-700">
                    {rule?.createdOn || '-'}
                  </strong>
                </p>
                <p>
                  Last Updated By:{' '}
                  <strong className="text-slate-700">{rule?.lastUpdatedBy || 'Admin User'}</strong>{' '}
                  <span className="mx-1 text-slate-300">|</span> Last Updated On:{' '}
                  <strong className="text-slate-700">
                    {rule?.lastUpdatedOn || '-'}
                  </strong>
                </p>
              </div>
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5 justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-600 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 cursor-pointer transition-all"
            >
              {mode === 'edit' ? 'Update Rule' : 'Save Rule'}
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

        {/* Top Row: Icon + Basic Details Card */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          {/* Left Icon Uploader */}
          <div className="sm:col-span-3 flex flex-col items-center gap-2">
            <div className="relative w-full max-w-[140px] h-24 rounded-2xl bg-indigo-50/75 border border-indigo-100/90 flex items-center justify-center shadow-2xs overflow-hidden">
              {iconImageUrl ? (
                <>
                  <img
                    src={iconImageUrl}
                    alt={name || 'Achievement Rule Icon'}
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
                <ActivePresetIcon className="w-11 h-11 text-amber-400" />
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

            <div className="flex items-center gap-1 flex-wrap justify-center max-w-[150px]">
              {ICON_PRESETS.map((item) => {
                const Icon = item.Icon;
                const active = !iconImageUrl && iconType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIconImageUrl('');
                      setIconType(item.id);
                    }}
                    className={`p-1 rounded-lg border transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-400 bg-indigo-50 shadow-2xs'
                        : 'border-slate-200/80 bg-white hover:border-indigo-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Basic Details Card */}
          <div className="sm:col-span-9 rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs">
            <div className="flex items-center gap-2 px-3.5 py-2 bg-indigo-50/55 border-b border-slate-100">
              <Info className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[12.5px] font-black text-indigo-950">Basic Details</h4>
            </div>

            <div className="p-3.5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    Achievement Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., First Purchase"
                    className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                    Achievement Type <span className="text-rose-500">*</span>
                  </label>
                  <CustomSelect
                    options={TYPE_OPTIONS}
                    placeholder="Select Type"
                    value={type}
                    onChange={setType}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Short Description
                </label>
                <div className="relative">
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={description}
                    onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                    placeholder="e.g., Complete your first package purchase."
                    className="w-full px-3 py-2 pb-5 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 resize-none"
                  />
                  <span className="absolute right-2.5 bottom-1.5 text-[10.5px] font-semibold text-slate-400 tabular-nums pointer-events-none">
                    {description.length}/200
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section: Qualification Criteria */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-600" />
                <h4 className="text-[14px] font-black text-indigo-950">Qualification Criteria</h4>
              </div>
              <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">
                Define the condition(s) that a user must meet to earn this achievement.
              </p>
            </div>

            {(mode === 'edit' || conditions.length > 1) && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-700">
                  <span>Criteria Logic</span>
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/80">
                  {['AND', 'OR'].map((logic) => (
                    <button
                      key={logic}
                      type="button"
                      onClick={() => setCriteriaLogic(logic)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-all cursor-pointer ${
                        criteriaLogic === logic
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {logic}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-3 rounded-2xl bg-indigo-50/35 border border-indigo-100/80 space-y-2.5">
            {conditions.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Criteria <span className="text-rose-500">*</span>
                  </label>
                  <CustomSelect
                    options={CRITERIA_OPTIONS}
                    placeholder="Select Criteria"
                    value={row.criteria}
                    onChange={(val) => handleConditionChange(row.id, 'criteria', val)}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Condition <span className="text-rose-500">*</span>
                  </label>
                  <CustomSelect
                    options={CONDITION_OPTIONS}
                    placeholder="Select Condition"
                    value={row.condition}
                    onChange={(val) => handleConditionChange(row.id, 'condition', val)}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Value <span className="text-rose-500">*</span>
                  </label>
                  {row.criteria === 'Package Status' ? (
                    <CustomSelect
                      options={STATUS_VALUE_OPTIONS}
                      value={row.value}
                      onChange={(val) => handleConditionChange(row.id, 'value', val)}
                      buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                    />
                  ) : row.criteria === 'Rank' ? (
                    <CustomSelect
                      options={RANK_VALUE_OPTIONS}
                      value={row.value}
                      onChange={(val) => handleConditionChange(row.id, 'value', val)}
                      buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer"
                    />
                  ) : (
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => handleConditionChange(row.id, 'value', e.target.value)}
                      placeholder="Enter value"
                      className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                    />
                  )}
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveConditionRow(row.id)}
                    className="w-9 h-[36px] rounded-xl border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-700 inline-flex items-center justify-center transition-colors cursor-pointer"
                    title="Remove Criteria"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddConditionRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Criteria</span>
            </button>
          </div>
        </div>

        {/* Bottom Section: Reward & Settings */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[14px] font-black text-indigo-950">Reward &amp; Settings</h4>
            </div>
            <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">
              Set the reward and other options for this achievement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Reward Type <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={REWARD_TYPE_OPTIONS}
                placeholder="Select Reward Type"
                value={rewardType}
                onChange={setRewardType}
                buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12px] font-semibold text-slate-800 cursor-pointer"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Reward Value <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                {isMoneyReward && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                )}
                <input
                  type="text"
                  disabled={rewardType === 'Badge Only'}
                  value={rewardType === 'Badge Only' ? 'Badge Only' : rewardValue}
                  onChange={(e) => setRewardValue(e.target.value)}
                  placeholder="e.g., 100"
                  className={`w-full h-[38px] pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 disabled:bg-slate-50 disabled:text-slate-400 ${
                    isMoneyReward ? 'pl-7' : 'pl-3'
                  }`}
                />
              </div>
            </div>

            <div className="sm:col-span-4 pt-2.5 border-t border-slate-100 sm:pt-0 sm:border-t-0 sm:border-l sm:pl-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-700">
                  <span>Auto Assignment</span>
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoAssignment}
                    onClick={() => setAutoAssignment((prev) => !prev)}
                    className={`relative inline-flex h-5.5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                      autoAssignment ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        autoAssignment ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[11.5px] font-bold text-slate-800 w-12">
                    {autoAssignment ? 'Enable' : 'Disable'}
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-bold text-slate-700">Status</span>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={status === 'Active'}
                    onClick={() =>
                      setStatus((prev) => (prev === 'Active' ? 'Inactive' : 'Active'))
                    }
                    className={`relative inline-flex h-5.5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                      status === 'Active' ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        status === 'Active' ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[11.5px] font-bold text-slate-800 w-12">{status}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
