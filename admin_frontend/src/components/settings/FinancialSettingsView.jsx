import React, { useState, useEffect, useMemo } from 'react';
import {
  Coins,
  CalendarRange,
  FileText,
  Wallet,
  Settings,
  Lock,
  Info,
  Clock,
  RotateCcw,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import { DEFAULT_FINANCIAL_SETTINGS } from '../../redux/slices/settingsSlice';

const CURRENCY_POSITION_OPTIONS = [
  { label: 'Before Amount (₹1,000)', value: 'Before Amount (₹1,000)' },
  { label: 'After Amount (1,000₹)', value: 'After Amount (1,000₹)' },
];

const DECIMAL_OPTIONS = [
  { label: '2', value: '2' },
  { label: '0', value: '0' },
];

const PROCESSING_TIME_OPTIONS = [
  { label: '1 – 3 Business Days', value: '1 – 3 Business Days' },
  { label: 'Instant (UPI / IMPS)', value: 'Instant (UPI / IMPS)' },
  { label: '3 – 5 Business Days', value: '3 – 5 Business Days' },
];

function SectionCard({ icon: Icon, title, subtitle, flareColor = 'bg-indigo-400/10', children }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col h-full">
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

export default function FinancialSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_FINANCIAL_SETTINGS, ...settings });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...DEFAULT_FINANCIAL_SETTINGS, ...settings });
    setErrors({});
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const currencyPreview = useMemo(() => {
    const numStr = form.decimalPlaces === '2' ? '1,000.00' : '1,000';
    return form.currencyPosition.startsWith('Before') ? `₹${numStr}` : `${numStr} ₹`;
  }, [form.currencyPosition, form.decimalPlaces]);

  const validate = () => {
    const next = {};
    const gst = Number(form.gstRate);
    if (!Number.isFinite(gst) || gst < 0 || gst > 100) next.gstRate = 'Enter 0–100%.';
    const tds = Number(form.tdsRate);
    if (!Number.isFinite(tds) || tds < 0 || tds > 100) next.tdsRate = 'Enter 0–100%.';
    if (!String(form.minWithdrawalAmount || '').trim()) {
      next.minWithdrawalAmount = 'Required.';
    }
    if (!String(form.maxWithdrawalAmount || '').trim()) {
      next.maxWithdrawalAmount = 'Required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!validate()) {
      onToast?.('info', 'Please review the highlighted financial inputs.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Financial settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_FINANCIAL_SETTINGS, ...settings });
    setErrors({});
    onToast?.('info', 'Reverted unsaved financial changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_FINANCIAL_SETTINGS });
    setErrors({});
    onToast?.('info', 'Default financial values loaded. Click Save Changes to apply.');
  };

  const inputCls =
    'w-full h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all tabular-nums';

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Coins className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Financial Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Configure currency, taxation, withdrawal limits and other financial parameters for
            EduVora.
          </p>
        </div>
      </div>

      {/* 2x3 Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Card 1: Currency & Localization */}
        <SectionCard
          icon={Coins}
          title="Currency & Localization"
          subtitle="Configure currency and financial display preferences."
          flareColor="bg-indigo-400/10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Default Currency <span className="text-rose-500">*</span>
            </label>
            <div className="h-[36px] px-3 rounded-xl border border-slate-200/90 bg-slate-100/75 flex items-center justify-between text-[13px] font-bold text-slate-700">
              <span>{form.defaultCurrency}</span>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Currency Position <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={CURRENCY_POSITION_OPTIONS}
              value={form.currencyPosition}
              onChange={(val) => handleChange('currencyPosition', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Amount Decimal Places <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={DECIMAL_OPTIONS}
              value={form.decimalPlaces}
              onChange={(val) => handleChange('decimalPlaces', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Currency Format (Preview)
            </label>
            <div className="h-[36px] px-3 rounded-xl bg-indigo-50/75 border border-indigo-100 flex items-center justify-center text-[13.5px] font-black text-indigo-950 tabular-nums">
              {currencyPreview}
            </div>
          </div>
        </SectionCard>

        {/* Card 2: Financial Year Configuration */}
        <SectionCard
          icon={CalendarRange}
          title="Financial Year Configuration"
          subtitle="Define the financial year for reporting and statements."
          flareColor="bg-violet-400/10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Financial Year Start Month <span className="text-rose-500">*</span>
            </label>
            <div className="h-[36px] px-3 rounded-xl border border-slate-200/90 bg-slate-100/75 flex items-center justify-between text-[13px] font-bold text-slate-700">
              <span>{form.fyStartMonth}</span>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Financial Year End Month
            </label>
            <div className="h-[36px] px-3 rounded-xl border border-slate-200/90 bg-slate-100/60 flex items-center text-[13px] font-semibold text-slate-600">
              {form.fyEndMonth}
            </div>
          </div>

          <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/75 border border-indigo-100 text-[11.5px] font-medium text-indigo-950/85 leading-relaxed mt-1">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              Financial year is used for reports, commission statements and tax calculations.
            </span>
          </div>
        </SectionCard>

        {/* Card 3: Taxation Settings */}
        <SectionCard
          icon={FileText}
          title="Taxation Settings"
          subtitle="Configure applicable taxes for products and services."
          flareColor="bg-purple-400/10"
        >
          <ToggleSwitch
            label="Apply GST"
            checked={Boolean(form.applyGst)}
            onChange={(v) => handleChange('applyGst', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              GST Rate (%) <span className="text-rose-500">*</span>
            </label>
            <div>
              <input
                type="number"
                step="0.01"
                value={form.gstRate}
                onChange={(e) => handleChange('gstRate', e.target.value)}
                className={inputCls}
              />
              {errors.gstRate && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.gstRate}</p>
              )}
            </div>
          </div>

          <ToggleSwitch
            label="TDS Applicable"
            tooltip="Deduct TDS automatically on eligible commission payouts."
            checked={Boolean(form.tdsApplicable)}
            onChange={(v) => handleChange('tdsApplicable', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              TDS Rate (%) <span className="text-rose-500">*</span>
            </label>
            <div>
              <input
                type="number"
                step="0.01"
                value={form.tdsRate}
                onChange={(e) => handleChange('tdsRate', e.target.value)}
                className={inputCls}
              />
              {errors.tdsRate && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.tdsRate}</p>
              )}
            </div>
          </div>
        </SectionCard>

        {/* Card 4: Withdrawal Settings */}
        <SectionCard
          icon={Wallet}
          title="Withdrawal Settings"
          subtitle="Configure member withdrawal and payout limits."
          flareColor="bg-indigo-400/10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Minimum Withdrawal Amount <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
              <span className="pl-3 pr-1 text-[13px] font-bold text-slate-500">₹</span>
              <input
                type="text"
                value={form.minWithdrawalAmount}
                onChange={(e) => handleChange('minWithdrawalAmount', e.target.value)}
                className="flex-1 min-w-0 h-full pr-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Maximum Withdrawal Amount <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
              <span className="pl-3 pr-1 text-[13px] font-bold text-slate-500">₹</span>
              <input
                type="text"
                value={form.maxWithdrawalAmount}
                onChange={(e) => handleChange('maxWithdrawalAmount', e.target.value)}
                className="flex-1 min-w-0 h-full pr-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800 flex items-center gap-1">
              <span>Daily Withdrawal Limit</span>
              <Info className="w-3.5 h-3.5 text-indigo-500/80 shrink-0" />
            </label>
            <input
              type="number"
              min="1"
              value={form.dailyWithdrawalLimit}
              onChange={(e) => handleChange('dailyWithdrawalLimit', e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Withdrawal Processing Time <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={PROCESSING_TIME_OPTIONS}
              value={form.withdrawalProcessingTime}
              onChange={(val) => handleChange('withdrawalProcessingTime', val)}
              textClassName="text-[12.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <ToggleSwitch
            label="Auto Approval (Within Limit)"
            tooltip="Automatically approve verified KYC withdrawal requests within daily limits."
            checked={Boolean(form.autoApprovalWithinLimit)}
            onChange={(v) => handleChange('autoApprovalWithinLimit', v)}
          />
        </SectionCard>

        {/* Card 5: Platform Fees & Charges */}
        <SectionCard
          icon={Coins}
          title="Platform Fees & Charges"
          subtitle="Configure platform, processing and other applicable charges."
          flareColor="bg-violet-400/10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-[225px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800 flex items-center gap-1">
              <span>Platform Fee on Package Purchase</span>
              <Info className="w-3.5 h-3.5 text-indigo-500/80 shrink-0" />
            </label>
            <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
              <input
                type="number"
                step="0.01"
                value={form.platformFeePurchase}
                onChange={(e) => handleChange('platformFeePurchase', e.target.value)}
                className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
              />
              <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[12px] font-bold text-slate-600 inline-flex items-center">
                %
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[225px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800 flex items-center gap-1">
              <span>Withdrawal Processing Fee</span>
              <Info className="w-3.5 h-3.5 text-indigo-500/80 shrink-0" />
            </label>
            <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
              <input
                type="number"
                step="0.01"
                value={form.withdrawalProcessingFee}
                onChange={(e) => handleChange('withdrawalProcessingFee', e.target.value)}
                className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
              />
              <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[12px] font-bold text-slate-600 inline-flex items-center">
                %
              </span>
            </div>
          </div>

          <ToggleSwitch
            label="Charge GST on Platform Fee"
            checked={Boolean(form.chargeGstOnPlatformFee)}
            onChange={(v) => handleChange('chargeGstOnPlatformFee', v)}
          />
          <ToggleSwitch
            label="Charge GST on Withdrawal Fee"
            checked={Boolean(form.chargeGstOnWithdrawalFee)}
            onChange={(v) => handleChange('chargeGstOnWithdrawalFee', v)}
          />
        </SectionCard>

        {/* Card 6: Additional Financial Settings */}
        <SectionCard
          icon={Settings}
          title="Additional Financial Settings"
          subtitle="Other financial configuration and behaviour."
          flareColor="bg-indigo-400/10"
        >
          <ToggleSwitch
            label="Enable Wallet System"
            tooltip="Enable internal earnings wallets for referral payouts."
            checked={Boolean(form.enableWalletSystem)}
            onChange={(v) => handleChange('enableWalletSystem', v)}
          />
          <ToggleSwitch
            label="Allow Partial Withdrawal"
            tooltip="Let users withdraw less than their full available balance."
            checked={Boolean(form.allowPartialWithdrawal)}
            onChange={(v) => handleChange('allowPartialWithdrawal', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[225px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
            <label className="text-[12.5px] font-bold text-slate-800">
              Minimum Wallet Balance for Withdrawal
            </label>
            <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400">
              <span className="pl-3 pr-1 text-[13px] font-bold text-slate-500">₹</span>
              <input
                type="text"
                value={form.minWalletBalance}
                onChange={(e) => handleChange('minWalletBalance', e.target.value)}
                className="flex-1 min-w-0 h-full pr-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <ToggleSwitch
            label="Refund to Wallet (Instead of Source)"
            tooltip="Credit approved refunds to member wallet instead of original payment method."
            checked={Boolean(form.refundToWallet)}
            onChange={(v) => handleChange('refundToWallet', v)}
          />
        </SectionCard>
      </div>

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
