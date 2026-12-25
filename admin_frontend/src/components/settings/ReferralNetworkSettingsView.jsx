import React, { useState, useEffect } from 'react';
import {
  Network,
  Eye,
  QrCode,
  Coins,
  Flag,
  Settings,
  Lock,
  Info,
  Users,
  Clock,
  FileText,
  RotateCcw,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import { DEFAULT_NETWORK_SETTINGS } from '../../redux/slices/settingsSlice';

const PLAN_TYPE_OPTIONS = [
  { label: 'Fixed Level', value: 'Fixed Level' },
  { label: 'Unilevel', value: 'Unilevel' },
];

const CODE_FORMAT_OPTIONS = [
  { label: 'Alphanumeric', value: 'Alphanumeric' },
  { label: 'Numeric Only', value: 'Numeric Only' },
  { label: 'Alphabetic', value: 'Alphabetic' },
];

const COMMISSION_TYPE_OPTIONS = [
  { label: 'Percentage', value: 'Percentage' },
  { label: 'Flat (₹)', value: 'Flat (₹)' },
];

const ACTIVATION_BASIS_OPTIONS = [
  { label: 'Package Purchase', value: 'Package Purchase' },
  { label: 'First Login', value: 'First Login' },
  { label: 'KYC Verified', value: 'KYC Verified' },
];

const ACTIVATION_TIME_OPTIONS = [
  { label: 'Immediate (After Payment Success)', value: 'Immediate (After Payment Success)' },
  { label: 'After 24 Hours Cooling Period', value: 'After 24 Hours Cooling Period' },
];

const TREE_DEPTH_OPTIONS = [
  { label: '2 Levels', value: '2 Levels' },
  { label: '1 Level', value: '1 Level' },
];

function SectionCard({
  icon: Icon,
  title,
  subtitle,
  flareColor = 'bg-indigo-400/10',
  className = '',
  children,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col ${className}`}
    >
      <div
        className={`absolute top-0 right-0 w-48 h-48 ${flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
      />
      <div className="relative z-10 flex items-start gap-2.5 px-4 sm:px-5 py-3 bg-indigo-50/55 border-b border-indigo-100/70">
        <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform mt-0.5">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
            {title}
          </h3>
          <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="relative z-10 p-4 sm:p-5 space-y-3 flex-1">{children}</div>
    </div>
  );
}

function ToggleSwitch(props) {
  return <SettingsToggleSwitch {...props} />;
}

export default function ReferralNetworkSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_NETWORK_SETTINGS, ...settings });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...DEFAULT_NETWORK_SETTINGS, ...settings });
    setErrors({});
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    const len = Number(form.referralCodeLength);
    if (!Number.isFinite(len) || len < 4 || len > 16) {
      next.referralCodeLength = 'Length must be between 4 and 16.';
    }
    const l1 = Number(form.level1CommissionValue);
    if (!Number.isFinite(l1) || l1 < 0) next.level1CommissionValue = 'Enter a valid value.';
    const l2 = Number(form.level2CommissionValue);
    if (!Number.isFinite(l2) || l2 < 0) next.level2CommissionValue = 'Enter a valid value.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!validate()) {
      onToast?.('info', 'Please check highlighted referral parameters before saving.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Referral & network settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_NETWORK_SETTINGS, ...settings });
    setErrors({});
    onToast?.('info', 'Reverted unsaved referral & network changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_NETWORK_SETTINGS });
    setErrors({});
    onToast?.('info', 'Default referral settings loaded. Click Save Changes to apply.');
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Network className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Referral &amp; Network Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Configure global referral and network behaviour for EduVora.
          </p>
        </div>
      </div>

      {/* Row 1: Network Configuration + Referral Plan Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Network}
          title="Network Configuration"
          subtitle="Define the referral network structure and depth."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[165px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Referral Plan Type <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={PLAN_TYPE_OPTIONS}
              value={form.planType}
              onChange={(val) => handleChange('planType', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[165px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Network Level Depth <span className="text-rose-500">*</span>
            </label>
            <div className="h-[36px] px-3 rounded-xl border border-slate-200/90 bg-slate-100/75 flex items-center justify-between text-[13px] font-bold text-slate-700">
              <span>{form.networkDepth}</span>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/75 border border-indigo-100 text-[11.5px] font-medium text-indigo-950/85 leading-relaxed">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              Two-level referral network is enabled (Level 1 and Level 2). Changing the level may
              impact existing network and commissions.
            </span>
          </div>
        </SectionCard>

        <SectionCard
          icon={Eye}
          title="Referral Plan Preview"
          subtitle="Visual representation of the current referral structure."
          flareColor="bg-violet-400/10"
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-[1fr_205px] gap-4 items-center">
            {/* Hierarchy Visual */}
            <div className="flex flex-col items-center gap-2 py-1 overflow-x-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                <Users className="w-4 h-4 shrink-0" />
                <div className="text-left leading-tight">
                  <p className="text-[11.5px] font-black">You</p>
                  <p className="text-[9.5px] text-indigo-100">(Sponsor)</p>
                </div>
              </div>

              <div className="w-36 h-3 border-t-2 border-l-2 border-r-2 border-indigo-200 rounded-t-md" />

              <div className="grid grid-cols-2 gap-3 w-full max-w-[330px]">
                {[0, 1].map((idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-900">
                      <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <div className="leading-tight">
                        <p className="text-[11px] font-black">Level 1</p>
                        <p className="text-[9px] text-slate-500">(Direct Referrals)</p>
                      </div>
                    </div>

                    <div className="w-20 h-2.5 border-t-2 border-l-2 border-r-2 border-emerald-200 rounded-t-sm" />

                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      {[0, 1].map((cIdx) => (
                        <div
                          key={cIdx}
                          className="inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-center"
                        >
                          <Users className="w-3 h-3 shrink-0" />
                          <div className="leading-tight">
                            <p className="text-[9.5px] font-black">Level 2</p>
                            <p className="text-[8px] text-emerald-700/80">(Indirect)</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Plan Summary */}
            <div className="rounded-2xl bg-indigo-50/55 border border-indigo-100/90 p-3.5 space-y-2 text-[11.5px]">
              <h4 className="text-[12.5px] font-black text-indigo-950 border-b border-indigo-100 pb-1.5">
                Plan Summary
              </h4>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">Network Levels</span>
                <span className="font-black text-slate-900">{form.networkDepth}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">Level 1</span>
                <span className="font-bold text-slate-800">Direct Referrals</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">Level 2</span>
                <span className="font-bold text-slate-800">Indirect Referrals</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600">Commission</span>
                <span className="font-bold text-indigo-700">Configurable</span>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Referral Code Settings + Commission Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={QrCode}
          title="Referral Code Settings"
          subtitle="Configure referral code generation and usage rules."
          flareColor="bg-indigo-400/10"
        >
          <ToggleSwitch
            label="Referral Code Mandatory"
            required
            locked
            checked={Boolean(form.referralCodeMandatory)}
            onChange={(v) => handleChange('referralCodeMandatory', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">Referral Code Format</label>
            <CustomSelect
              options={CODE_FORMAT_OPTIONS}
              value={form.referralCodeFormat}
              onChange={(val) => handleChange('referralCodeFormat', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Referral Code Length <span className="text-rose-500">*</span>
            </label>
            <div>
              <input
                type="number"
                min="4"
                max="16"
                value={form.referralCodeLength}
                onChange={(e) => handleChange('referralCodeLength', e.target.value)}
                className="w-full h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white text-[13px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400 tabular-nums"
              />
              {errors.referralCodeLength && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">
                  {errors.referralCodeLength}
                </p>
              )}
            </div>
          </div>

          <ToggleSwitch
            label="Allow Custom Referral Code"
            tooltip="Permit members to customize their referral code once."
            checked={Boolean(form.allowCustomReferralCode)}
            onChange={(v) => handleChange('allowCustomReferralCode', v)}
          />
          <ToggleSwitch
            label="Referral Link Encryption"
            tooltip="Encode sponsor ID inside shareable referral URLs."
            checked={Boolean(form.referralLinkEncryption)}
            onChange={(v) => handleChange('referralLinkEncryption', v)}
          />
        </SectionCard>

        <SectionCard
          icon={Coins}
          title="Commission Settings"
          subtitle="Configure referral commission for each network level."
          flareColor="bg-purple-400/10"
        >
          <ToggleSwitch
            label="Enable Referral Commission"
            required
            checked={Boolean(form.enableReferralCommission)}
            onChange={(v) => handleChange('enableReferralCommission', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Level 1 Commission Type <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={COMMISSION_TYPE_OPTIONS}
              value={form.level1CommissionType}
              onChange={(val) => handleChange('level1CommissionType', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Level 1 Commission Value <span className="text-rose-500">*</span>
            </label>
            <div>
              <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
                <input
                  type="number"
                  step="0.01"
                  value={form.level1CommissionValue}
                  onChange={(e) => handleChange('level1CommissionValue', e.target.value)}
                  className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
                />
                <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[12px] font-bold text-slate-600 inline-flex items-center">
                  {form.level1CommissionType === 'Percentage' ? '%' : '₹'}
                </span>
              </div>
              {errors.level1CommissionValue && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">
                  {errors.level1CommissionValue}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Level 2 Commission Type <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={COMMISSION_TYPE_OPTIONS}
              value={form.level2CommissionType}
              onChange={(val) => handleChange('level2CommissionType', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Level 2 Commission Value <span className="text-rose-500">*</span>
            </label>
            <div>
              <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
                <input
                  type="number"
                  step="0.01"
                  value={form.level2CommissionValue}
                  onChange={(e) => handleChange('level2CommissionValue', e.target.value)}
                  className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
                />
                <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[12px] font-bold text-slate-600 inline-flex items-center">
                  {form.level2CommissionType === 'Percentage' ? '%' : '₹'}
                </span>
              </div>
              {errors.level2CommissionValue && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">
                  {errors.level2CommissionValue}
                </p>
              )}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Referral Activation Settings + Network Display Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Flag}
          title="Referral Activation Settings"
          subtitle="Define when a referral is considered active in the network."
          flareColor="bg-indigo-400/10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Referral Activation Basis <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={ACTIVATION_BASIS_OPTIONS}
              value={form.activationBasis}
              onChange={(val) => handleChange('activationBasis', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">Activation Time</label>
            <CustomSelect
              options={ACTIVATION_TIME_OPTIONS}
              value={form.activationTime}
              onChange={(val) => handleChange('activationTime', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <ToggleSwitch
            label="Include Only Active Users in Network"
            tooltip="Exclude unpaid or suspended members from team totals."
            checked={Boolean(form.includeOnlyActiveUsers)}
            onChange={(v) => handleChange('includeOnlyActiveUsers', v)}
          />
        </SectionCard>

        <SectionCard
          icon={Network}
          title="Network Display Settings"
          subtitle="Configure how network information is shown to users."
          flareColor="bg-violet-400/10"
        >
          <ToggleSwitch
            label="Show Genealogy Tree to Users"
            checked={Boolean(form.showGenealogyTree)}
            onChange={(v) => handleChange('showGenealogyTree', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[195px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Maximum Tree Depth (User View) <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={TREE_DEPTH_OPTIONS}
              value={form.maxTreeDepthUserView}
              onChange={(val) => handleChange('maxTreeDepthUserView', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <ToggleSwitch
            label="Show Level-wise Team Count"
            checked={Boolean(form.showLevelWiseCount)}
            onChange={(v) => handleChange('showLevelWiseCount', v)}
          />
          <ToggleSwitch
            label="Show Team Growth Metrics"
            checked={Boolean(form.showTeamGrowthMetrics)}
            onChange={(v) => handleChange('showTeamGrowthMetrics', v)}
          />
        </SectionCard>
      </div>

      {/* Row 4: Advanced Options */}
      <SectionCard
        icon={Settings}
        title="Advanced Options"
        subtitle="Additional referral and network related configurations."
        flareColor="bg-indigo-400/10"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="pt-1 md:pt-0">
            <ToggleSwitch
              label="Prevent Self-Referral"
              tooltip="Disallow signing up with your own referral code."
              checked={Boolean(form.preventSelfReferral)}
              onChange={(v) => handleChange('preventSelfReferral', v)}
            />
          </div>
          <div className="pt-2 md:pt-0 md:pl-5">
            <ToggleSwitch
              label="Prevent Circular Referral"
              tooltip="Block downward referral cycles across sponsors."
              checked={Boolean(form.preventCircularReferral)}
              onChange={(v) => handleChange('preventCircularReferral', v)}
            />
          </div>
          <div className="pt-2 md:pt-0 md:pl-5">
            <ToggleSwitch
              label="Include Inactive Users in Reports"
              checked={Boolean(form.includeInactiveInReports)}
              onChange={(v) => handleChange('includeInactiveInReports', v)}
            />
          </div>
        </div>
      </SectionCard>

      {/* Footer Bar */}
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 px-4 sm:px-5 py-3.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-200 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Last Updated: {settings.lastUpdated || '12 Dec 2026, 10:24 AM'}</span>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>Updated By: {settings.updatedBy || 'Admin User'}</span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-1.5 font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Configuration History</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="col-span-2 sm:col-span-1 h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50/70 text-indigo-800 text-[12.5px] font-bold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="h-[38px] inline-flex items-center justify-center px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-bold cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </form>
  );
}
