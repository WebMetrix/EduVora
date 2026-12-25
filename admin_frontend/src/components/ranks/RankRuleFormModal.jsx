import React, { useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  Layers,
  Users,
  Gift,
  Info,
  Image as ImageIcon,
  Trash2,
  Crown,
  X,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import RankEmblem from './RankEmblem';

const OPERATOR_OPTIONS = [
  { label: 'Greater than or equal to (≥)', value: '>=' },
  { label: 'Equal to (=)', value: '=' },
  { label: 'Greater than (>)', value: '>' },
];

const REWARD_TYPE_OPTIONS = [
  { label: 'Bonus (Fixed Amount)', value: 'Bonus (Fixed Amount)' },
  { label: 'Commission Boost (%)', value: 'Commission Boost (%)' },
  { label: 'Trip Voucher', value: 'Trip Voucher' },
  { label: 'Wallet Credit', value: 'Wallet Credit' },
];

const BADGE_THEMES = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

export default function RankRuleFormModal({
  isOpen,
  mode = 'edit',
  rule = null,
  nextRankOrder = 6,
  onClose,
  onSave,
  onDelete,
}) {
  const [rankName, setRankName] = useState('');
  const [rankOrder, setRankOrder] = useState('1');
  const [status, setStatus] = useState('Active');
  const [description, setDescription] = useState('');
  const [badgeTheme, setBadgeTheme] = useState('Gold');
  const [iconImageUrl, setIconImageUrl] = useState('');

  const [directReferralsOp, setDirectReferralsOp] = useState('>=');
  const [directReferrals, setDirectReferrals] = useState('10');
  const [teamBusinessOp, setTeamBusinessOp] = useState('>=');
  const [teamBusiness, setTeamBusiness] = useState('100000');

  const [rewardType, setRewardType] = useState('Bonus (Fixed Amount)');
  const [rewardValue, setRewardValue] = useState('2000');
  const [autoAssignment, setAutoAssignment] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && rule) {
      setRankName(rule.rankName || '');
      setRankOrder(String(rule.rankOrder ?? 3));
      setStatus(rule.status || 'Active');
      setDescription(
        (
          rule.description ||
          `Earn ${rule.rankName || ''} rank by achieving required referrals and team business.`
        ).slice(0, 200)
      );
      setBadgeTheme(rule.badgeTheme || rule.rankName || 'Gold');
      setIconImageUrl(rule.iconImageUrl || '');
      setDirectReferralsOp(rule.directReferralsOp || '>=');
      setDirectReferrals(String(rule.directReferrals ?? 0));
      setTeamBusinessOp(rule.teamBusinessOp || '>=');
      setTeamBusiness(String(rule.teamBusiness ?? 0));
      setRewardType(rule.rewardType || 'Bonus (Fixed Amount)');
      setRewardValue(String(rule.rewardValue ?? 0));
      setAutoAssignment(rule.autoAssignment ?? true);
    } else {
      setRankName('');
      setRankOrder(String(nextRankOrder));
      setStatus('Active');
      setDescription('');
      setBadgeTheme('Gold');
      setIconImageUrl('');
      setDirectReferralsOp('>=');
      setDirectReferrals('10');
      setTeamBusinessOp('>=');
      setTeamBusiness('100000');
      setRewardType('Bonus (Fixed Amount)');
      setRewardValue('2000');
      setAutoAssignment(true);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rankName.trim()) {
      setError('Rank Name is required.');
      return;
    }
    if (!rankOrder || Number(rankOrder) < 1) {
      setError('Rank Order must be 1 or greater.');
      return;
    }

    onSave?.({
      ...(rule || {}),
      id: rule?.id,
      rankName: rankName.trim(),
      rankOrder: Math.max(1, Number(rankOrder) || 1),
      status,
      description: description.trim(),
      badgeTheme,
      iconImageUrl,
      directReferralsOp,
      directReferrals: Math.max(0, Number(directReferrals) || 0),
      teamBusinessOp,
      teamBusiness: Math.max(0, Number(teamBusiness) || 0),
      rewardType,
      rewardValue: Math.max(0, Number(String(rewardValue).replace(/,/g, '')) || 0),
      autoAssignment,
    });
    onClose?.();
  };

  const isPercentReward = rewardType === 'Commission Boost (%)';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={mode === 'edit' ? 'Edit Rank Rule' : 'Add Rank Rule'}
      subtitle={
        mode === 'edit'
          ? `Update qualification rule for ${rule?.rankName || ''}`
          : 'Configure qualification criteria and reward rule for a rank'
      }
      icon={SlidersHorizontal}
      size="large"
      footer={
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div>
            {mode === 'edit' && rule && (
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onDelete?.(rule);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200/90 bg-white hover:bg-rose-50 text-rose-600 text-[12px] font-bold cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Rule</span>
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
              <span>{mode === 'edit' ? 'Update Rule' : 'Save Rule'}</span>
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

        {/* Top Row: Icon Preview + Rank Name / Order / Status / Short Description */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start pb-3 border-b border-slate-100">
          {/* Icon Column */}
          <div className="sm:col-span-3 flex flex-col items-center gap-2">
            <div className="relative w-full max-w-[140px] h-24 rounded-2xl bg-indigo-50/75 border border-indigo-100/90 flex items-center justify-center shadow-2xs overflow-hidden">
              {iconImageUrl ? (
                <>
                  <img
                    src={iconImageUrl}
                    alt={rankName || 'Rank Rule Icon'}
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
              ) : badgeTheme === 'Gold' && !rule ? (
                <Crown className="w-12 h-12 text-amber-400 fill-amber-400" />
              ) : (
                <RankEmblem theme={badgeTheme} size={52} />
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
              {BADGE_THEMES.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => {
                    setIconImageUrl('');
                    setBadgeTheme(theme);
                  }}
                  title={theme}
                  className={`p-1 rounded-lg border transition-all cursor-pointer ${
                    !iconImageUrl && badgeTheme === theme
                      ? 'border-indigo-400 bg-indigo-50 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-indigo-200'
                  }`}
                >
                  <RankEmblem theme={theme} size={15} />
                </button>
              ))}
            </div>
          </div>

          {/* Right Form Fields */}
          <div className="sm:col-span-9 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-6">
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Rank Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={rankName}
                  onChange={(e) => setRankName(e.target.value)}
                  placeholder="e.g. Gold"
                  className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Rank Order <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={rankOrder}
                  onChange={(e) => setRankOrder(e.target.value)}
                  className="w-full h-[38px] px-3 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                />
              </div>

              <div className="sm:col-span-3">
                <span className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
                  Status
                </span>
                <label className="inline-flex items-center gap-2 h-[32px] cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={status === 'Active'}
                    onClick={() =>
                      setStatus((prev) => (prev === 'Active' ? 'Inactive' : 'Active'))
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                      status === 'Active' ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        status === 'Active' ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[12px] font-bold text-slate-800">{status}</span>
                </label>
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
                  placeholder="Earn Gold rank by achieving required referrals and team business."
                  className="w-full px-3.5 py-2 pb-5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                />
                <span className="absolute right-3 bottom-1.5 text-[10.5px] font-semibold text-slate-400 tabular-nums pointer-events-none">
                  {description.length}/200
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section: Qualification Criteria */}
        <div className="space-y-2.5 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[14px] font-black text-indigo-950">Qualification Criteria</h4>
            </div>
            <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">
              Define the criteria that a user must meet to qualify for this rank.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 p-3.5 rounded-2xl bg-indigo-50/35 border border-indigo-100/80">
            {/* Direct Referrals */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
                <Users className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Direct Referrals <span className="text-rose-500">*</span>
                </span>
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <CustomSelect
                    options={OPERATOR_OPTIONS}
                    value={directReferralsOp}
                    onChange={setDirectReferralsOp}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
                <input
                  type="number"
                  min="0"
                  value={directReferrals}
                  onChange={(e) => setDirectReferrals(e.target.value)}
                  className="w-24 h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                />
              </div>
            </div>

            {/* Team Business Volume */}
            <div className="space-y-1.5 md:border-l md:border-indigo-100 md:pl-3.5">
              <label className="flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
                <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Team Business Volume <span className="text-rose-500">*</span>
                </span>
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <CustomSelect
                    options={OPERATOR_OPTIONS}
                    value={teamBusinessOp}
                    onChange={setTeamBusinessOp}
                    buttonClassName="w-full h-[36px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-800 cursor-pointer"
                  />
                </div>
                <div className="relative w-28">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={teamBusiness}
                    onChange={(e) => setTeamBusiness(e.target.value)}
                    className="w-full h-[36px] pl-6 pr-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Reward & Settings */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[14px] font-black text-indigo-950">Reward &amp; Settings</h4>
            </div>
            <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">
              Configure the reward and assignment settings for this rank.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                {!isPercentReward && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12.5px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                )}
                <input
                  type="number"
                  min="0"
                  value={rewardValue}
                  onChange={(e) => setRewardValue(e.target.value)}
                  className={`w-full h-[38px] rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums ${
                    isPercentReward ? 'pl-3.5 pr-7' : 'pl-7 pr-3.5'
                  }`}
                />
                {isPercentReward && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] font-bold text-slate-500 pointer-events-none">
                    %
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-5 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-slate-800">
                <span>Auto Assignment</span>
                <Info className="w-3.5 h-3.5 text-slate-400" />
              </span>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoAssignment}
                  onClick={() => setAutoAssignment((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    autoAssignment ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      autoAssignment ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-[12px] font-bold text-slate-800">
                  {autoAssignment ? 'Enable' : 'Disable'}
                </span>
              </label>
            </div>

            <div className="sm:col-span-7 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-indigo-50/60 border border-indigo-100/90 text-[11px] font-medium text-slate-600 leading-snug">
              <Info className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                When enabled, users who meet the criteria will be automatically assigned this rank.
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
