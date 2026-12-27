import React, { useState, useEffect } from 'react';
import { Pencil, Trophy, Gift, Check, Image as ImageIcon, Save, X } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import RankEmblem from './RankEmblem';

const CATEGORY_OPTIONS = [
  { label: 'Entry', value: 'Entry' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Leader', value: 'Leader' },
  { label: 'Elite', value: 'Elite' },
];

const BADGE_THEMES = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

export default function EditRankModal({ rank, onClose, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Entry');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [status, setStatus] = useState('Active');
  const [badgeTheme, setBadgeTheme] = useState('Bronze');
  const [badgeImageUrl, setBadgeImageUrl] = useState('');

  // Qualification Criteria
  const [directReferrals, setDirectReferrals] = useState('0');
  const [minimumBusiness, setMinimumBusiness] = useState('0');
  const [packagePurchase, setPackagePurchase] = useState('1');

  // Rewards & Benefits
  const [commissionBonus, setCommissionBonus] = useState('5');
  const [includeBadge, setIncludeBadge] = useState(true);
  const [bonusRewardType, setBonusRewardType] = useState('Wallet Reward');
  const [bonusRewardAmount, setBonusRewardAmount] = useState('');

  const [error, setError] = useState('');

  useEffect(() => {
    if (!rank) return;
    setError('');
    setName(rank.name || '');
    setDescription(
      (
        rank.description ||
        `High-performing members in the ${rank.name || 'selected'} rank tier.`
      ).slice(0, 200)
    );
    setCategory(rank.category || 'Entry');
    setDisplayOrder(String(rank.priorityOrder ?? 1));
    setStatus(rank.status || 'Active');
    setBadgeTheme(rank.badgeTheme || rank.name || 'Bronze');
    setBadgeImageUrl(rank.badgeImageUrl || '');

    setDirectReferrals(String(rank.directReferrals ?? 0));
    setMinimumBusiness(String(rank.minimumBusiness ?? rank.personalSalesVolume ?? 0));
    setPackagePurchase(String(rank.packagePurchase ?? 0));

    const rewardsArr = rank.rewards || [];
    const commMatch = rewardsArr.find((r) => /commission/i.test(r))?.match(/\d+/);
    setCommissionBonus(commMatch ? commMatch[0] : '0');
    setIncludeBadge(
      rewardsArr.some((r) => /badge/i.test(r)) || rewardsArr.length === 0
    );

    const tripLine = rewardsArr.find((r) => /trip voucher/i.test(r));
    const walletLine = rewardsArr.find((r) => /wallet reward/i.test(r));
    if (tripLine) {
      setBonusRewardType('Trip Voucher');
      const amt = tripLine.replace(/,/g, '').match(/\d+/);
      setBonusRewardAmount(amt ? amt[0] : '');
    } else if (walletLine) {
      setBonusRewardType('Wallet Reward');
      const amt = walletLine.replace(/,/g, '').match(/\d+/);
      setBonusRewardAmount(amt ? amt[0] : '');
    } else {
      setBonusRewardType(rank.category === 'Leader' || rank.category === 'Elite' ? 'Trip Voucher' : 'Wallet Reward');
      setBonusRewardAmount('');
    }
  }, [rank]);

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
        setBadgeImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Rank Name is required.');
      return;
    }
    if (!category) {
      setError('Rank Category is required.');
      return;
    }

    const builtRewards = [];
    if (Number(commissionBonus) > 0) {
      builtRewards.push(`${Number(commissionBonus)}% Commission Bonus`);
    }
    if (includeBadge) {
      builtRewards.push(`${trimmedName} Badge`);
    }
    if (Number(bonusRewardAmount) > 0) {
      builtRewards.push(
        `${bonusRewardType}: ₹${Number(bonusRewardAmount).toLocaleString('en-IN')}`
      );
    }

    const updatedConditions = (rank?.conditions || []).length
      ? rank.conditions.map((c) => {
          if (c.key === 'directReferrals') {
            return { ...c, value: String(Math.max(0, Number(directReferrals) || 0)) };
          }
          if (c.key === 'totalTeam') {
            return { ...c, value: String(Math.max(0, Number(totalTeam) || 0)) };
          }
          if (c.key === 'packagePurchase') {
            return { ...c, value: String(Math.max(0, Number(packagePurchase) || 0)) };
          }
          return c;
        })
      : undefined;

    onSave?.({
      ...rank,
      id: rank?.id,
      rankId: rank?.rankId,
      name: trimmedName,
      description: description.trim(),
      category,
      priorityOrder: Math.max(1, Number(displayOrder) || 1),
      status,
      badgeTheme,
      badgeImageUrl,
      directReferrals: Math.max(0, Number(directReferrals) || 0),
      minimumBusiness: Math.max(0, Number(minimumBusiness) || 0),
      packagePurchase: Math.max(0, Number(packagePurchase) || 0),
      ...(updatedConditions ? { conditions: updatedConditions } : {}),
      rewards: builtRewards.length > 0 ? builtRewards : [`${trimmedName} Badge`],
    });
    onClose?.();
  };

  return (
    <ModalShell
      isOpen={Boolean(rank)}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Edit Rank"
      subtitle={rank ? `Update ${rank.name} rank details, criteria & rewards` : ''}
      icon={Pencil}
      size="medium"
      footer={
        <div className="flex items-center justify-end gap-2.5">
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
            <Save className="w-3.5 h-3.5" />
            <span>Update Rank</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
            {error}
          </div>
        )}

        {/* Top Section: Icon Left + Form Right */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          {/* Icon Column */}
          <div className="sm:col-span-3 flex flex-col items-center gap-2.5">
            <div className="relative w-28 h-28 rounded-2xl bg-indigo-50/75 border border-indigo-100/90 flex items-center justify-center shadow-2xs overflow-hidden">
              {badgeImageUrl ? (
                <>
                  <img
                    src={badgeImageUrl}
                    alt={name || 'Rank Icon'}
                    className="w-20 h-20 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setBadgeImageUrl('')}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800/75 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                    title="Reset uploaded icon"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <RankEmblem theme={badgeTheme} size={82} />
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
                    setBadgeImageUrl('');
                    setBadgeTheme(theme);
                  }}
                  title={`Use ${theme} emblem`}
                  className={`p-1 rounded-lg border transition-all cursor-pointer ${
                    !badgeImageUrl && badgeTheme === theme
                      ? 'border-indigo-400 bg-indigo-50 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-indigo-200'
                  }`}
                >
                  <RankEmblem theme={theme} size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Fields Column */}
          <div className="sm:col-span-9 space-y-2.5">
            {/* Rank Name */}
            <div className="grid grid-cols-1 sm:grid-cols-12 sm:items-center gap-1.5 sm:gap-3">
              <label className="sm:col-span-4 text-[12px] font-bold text-slate-700">
                Rank Name <span className="text-rose-500">*</span>
              </label>
              <div className="sm:col-span-8">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            {/* Description */}
            <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-1.5 sm:gap-3">
              <label className="sm:col-span-4 text-[12px] font-bold text-slate-700 sm:pt-2">
                Description
              </label>
              <div className="sm:col-span-8">
                <div className="relative">
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={description}
                    onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                    className="w-full px-3 py-2 pb-5 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-none"
                  />
                  <span className="absolute right-2.5 bottom-1.5 text-[10.5px] font-semibold text-slate-400 tabular-nums pointer-events-none">
                    {description.length} / 200
                  </span>
                </div>
              </div>
            </div>

            {/* Rank Category */}
            <div className="grid grid-cols-1 sm:grid-cols-12 sm:items-center gap-1.5 sm:gap-3">
              <label className="sm:col-span-4 text-[12px] font-bold text-slate-700">
                Rank Category <span className="text-rose-500">*</span>
              </label>
              <div className="sm:col-span-8">
                <CustomSelect
                  options={CATEGORY_OPTIONS}
                  value={category}
                  onChange={setCategory}
                  buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-[12.5px] font-semibold text-slate-800 cursor-pointer"
                />
              </div>
            </div>

            {/* Display Order */}
            <div className="grid grid-cols-1 sm:grid-cols-12 sm:items-center gap-1.5 sm:gap-3">
              <label className="sm:col-span-4 text-[12px] font-bold text-slate-700">
                Display Order <span className="text-rose-500">*</span>
              </label>
              <div className="sm:col-span-8">
                <input
                  type="number"
                  min="1"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="w-full sm:w-44 h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                />
              </div>
            </div>

            {/* Status Segmented Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-12 sm:items-center gap-1.5 sm:gap-3">
              <label className="sm:col-span-4 text-[12px] font-bold text-slate-700">
                Status <span className="text-rose-500">*</span>
              </label>
              <div className="sm:col-span-8">
                <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setStatus('Active')}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
                      status === 'Active'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status === 'Active' && <Check className="w-3 h-3 stroke-[2.6]" />}
                    <span>Active</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('Inactive')}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
                      status === 'Inactive'
                        ? 'bg-slate-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>Inactive</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 2 Cards: Qualification Criteria & Rewards/Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Qualification Criteria Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50/60 border-b border-slate-100">
              <Trophy className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[13px] font-black text-indigo-950">Qualification Criteria</h4>
            </div>

            <div className="p-3.5 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">Direct Referrals</span>
                <div className="relative w-28">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-slate-500 pointer-events-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={directReferrals}
                    onChange={(e) => setDirectReferrals(e.target.value)}
                    className="w-full h-[32px] pl-6 pr-2.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">Min Business (₹)</span>
                <div className="relative w-28">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={minimumBusiness}
                    onChange={(e) => setMinimumBusiness(e.target.value)}
                    className="w-full h-[32px] pl-6 pr-2.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">Qualified Directs</span>
                <div className="relative w-28">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-slate-500 pointer-events-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={packagePurchase}
                    onChange={(e) => setPackagePurchase(e.target.value)}
                    className="w-full h-[32px] pl-6 pr-2.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Rewards & Benefits Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50/60 border-b border-slate-100">
              <Gift className="w-4 h-4 text-indigo-600" />
              <h4 className="text-[13px] font-black text-indigo-950">Rewards &amp; Benefits</h4>
            </div>

            <div className="p-3.5 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">Commission Bonus</span>
                <div className="relative w-28">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={commissionBonus}
                    onChange={(e) => setCommissionBonus(e.target.value)}
                    className="w-full h-[32px] pl-2.5 pr-6 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-slate-500 pointer-events-none">
                    %
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 min-h-[32px]">
                <span className="font-semibold text-slate-700 truncate">
                  {name.trim() || badgeTheme} Badge
                </span>
                <div className="w-28 flex items-center">
                  <input
                    type="checkbox"
                    checked={includeBadge}
                    onChange={(e) => setIncludeBadge(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700">{bonusRewardType}</span>
                <div className="relative w-28">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-slate-500 pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={bonusRewardAmount}
                    onChange={(e) => setBonusRewardAmount(e.target.value)}
                    className="w-full h-[32px] pl-6 pr-2.5 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400 tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
