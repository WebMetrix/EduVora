import React, { useState, useEffect } from 'react';
import {
  Settings,
  FileText,
  Globe,
  Calendar,
  CalendarRange,
  CheckCircle2,
  AlertTriangle,
  Ban,
  Clock,
  Info,
  RotateCcw,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { DEFAULT_GENERAL_SETTINGS } from '../../redux/slices/settingsSlice';

const STATUS_OPTIONS = [
  {
    label: 'Active',
    value: 'Active',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
  },
  {
    label: 'Maintenance',
    value: 'Maintenance',
    icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />,
  },
  {
    label: 'Inactive',
    value: 'Inactive',
    icon: <Ban className="w-3.5 h-3.5 text-rose-500" />,
  },
];

const LANGUAGE_OPTIONS = [
  { label: 'English', value: 'English' },
  { label: 'Hindi', value: 'Hindi' },
  { label: 'Bengali', value: 'Bengali' },
  { label: 'Tamil', value: 'Tamil' },
];

const COUNTRY_OPTIONS = [
  { label: 'India', value: 'India' },
  { label: 'United States', value: 'United States' },
  { label: 'United Arab Emirates', value: 'United Arab Emirates' },
  { label: 'United Kingdom', value: 'United Kingdom' },
];

const CURRENCY_OPTIONS = [
  { label: 'INR (₹)', value: 'INR (₹)' },
  { label: 'USD ($)', value: 'USD ($)' },
  { label: 'AED (د.إ)', value: 'AED (د.إ)' },
  { label: 'GBP (£)', value: 'GBP (£)' },
];

const TIMEZONE_OPTIONS = [
  { label: 'Asia/Kolkata (GMT+05:30)', value: 'Asia/Kolkata (GMT+05:30)' },
  { label: 'UTC (GMT+00:00)', value: 'UTC (GMT+00:00)' },
  { label: 'Asia/Dubai (GMT+04:00)', value: 'Asia/Dubai (GMT+04:00)' },
  { label: 'America/New_York (GMT-05:00)', value: 'America/New_York (GMT-05:00)' },
];

const DATE_FORMAT_OPTIONS = [
  { label: 'DD/MM/YYYY', value: 'DD/MM/YYYY' },
  { label: 'MM/DD/YYYY', value: 'MM/DD/YYYY' },
  { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' },
];

const TIME_FORMAT_OPTIONS = [
  { label: '12 Hour (HH:MM AM/PM)', value: '12 Hour (HH:MM AM/PM)' },
  { label: '24 Hour (HH:MM)', value: '24 Hour (HH:MM)' },
];

const PAGINATION_OPTIONS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '25', value: '25' },
  { label: '50', value: '50' },
];

const FINANCIAL_YEAR_OPTIONS = [
  { label: 'April', value: 'April' },
  { label: 'January', value: 'January' },
  { label: 'July', value: 'July' },
  { label: 'October', value: 'October' },
];

function SettingRow({ label, required, error, children }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[165px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
      <label className="text-[12.5px] font-bold text-slate-800">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="min-w-0">
        {children}
        {error && <p className="text-[11px] font-semibold text-rose-500 mt-1">{error}</p>}
      </div>
    </div>
  );
}

function SettingsCard({ icon: Icon, title, subtitle, flareColor = 'bg-indigo-400/10', children }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col h-full">
      <div
        className={`absolute top-0 right-0 w-48 h-48 ${flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
      />

      <div className="relative z-10 flex items-start gap-2.5 px-4 sm:px-5 py-3.5 bg-indigo-50/55 border-b border-indigo-100/70">
        <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform mt-0.5">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
            {title}
          </h3>
          <p className="text-[11.5px] text-slate-500 font-medium mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="relative z-10 p-4 sm:p-5 space-y-3.5 flex-1">{children}</div>
    </div>
  );
}

export default function GeneralSettingsView({ settings = {}, onSave, onViewHistory, onToast }) {
  const [form, setForm] = useState({
    applicationName: settings.applicationName || DEFAULT_GENERAL_SETTINGS.applicationName,
    applicationTagline: settings.applicationTagline || DEFAULT_GENERAL_SETTINGS.applicationTagline,
    applicationUrl: settings.applicationUrl || DEFAULT_GENERAL_SETTINGS.applicationUrl,
    supportEmail: settings.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
    applicationStatus: settings.applicationStatus || DEFAULT_GENERAL_SETTINGS.applicationStatus,
    defaultLanguage: settings.defaultLanguage || DEFAULT_GENERAL_SETTINGS.defaultLanguage,
    defaultCountry: settings.defaultCountry || DEFAULT_GENERAL_SETTINGS.defaultCountry,
    defaultCurrency: settings.defaultCurrency || DEFAULT_GENERAL_SETTINGS.defaultCurrency,
    defaultTimezone: settings.defaultTimezone || DEFAULT_GENERAL_SETTINGS.defaultTimezone,
    dateFormat: settings.dateFormat || DEFAULT_GENERAL_SETTINGS.dateFormat,
    timeFormat: settings.timeFormat || DEFAULT_GENERAL_SETTINGS.timeFormat,
    defaultPaginationSize:
      settings.defaultPaginationSize || DEFAULT_GENERAL_SETTINGS.defaultPaginationSize,
    financialYearStart: settings.financialYearStart || DEFAULT_GENERAL_SETTINGS.financialYearStart,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      applicationName: settings.applicationName || DEFAULT_GENERAL_SETTINGS.applicationName,
      applicationTagline:
        settings.applicationTagline || DEFAULT_GENERAL_SETTINGS.applicationTagline,
      applicationUrl: settings.applicationUrl || DEFAULT_GENERAL_SETTINGS.applicationUrl,
      supportEmail: settings.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
      applicationStatus: settings.applicationStatus || DEFAULT_GENERAL_SETTINGS.applicationStatus,
      defaultLanguage: settings.defaultLanguage || DEFAULT_GENERAL_SETTINGS.defaultLanguage,
      defaultCountry: settings.defaultCountry || DEFAULT_GENERAL_SETTINGS.defaultCountry,
      defaultCurrency: settings.defaultCurrency || DEFAULT_GENERAL_SETTINGS.defaultCurrency,
      defaultTimezone: settings.defaultTimezone || DEFAULT_GENERAL_SETTINGS.defaultTimezone,
      dateFormat: settings.dateFormat || DEFAULT_GENERAL_SETTINGS.dateFormat,
      timeFormat: settings.timeFormat || DEFAULT_GENERAL_SETTINGS.timeFormat,
      defaultPaginationSize:
        settings.defaultPaginationSize || DEFAULT_GENERAL_SETTINGS.defaultPaginationSize,
      financialYearStart:
        settings.financialYearStart || DEFAULT_GENERAL_SETTINGS.financialYearStart,
    });
    setErrors({});
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.applicationName.trim()) next.applicationName = 'Application Name is required.';
    if (!form.applicationTagline.trim()) next.applicationTagline = 'Application Tagline is required.';
    if (!form.applicationUrl.trim()) {
      next.applicationUrl = 'Application URL is required.';
    } else if (!/^https?:\/\/.+/i.test(form.applicationUrl.trim())) {
      next.applicationUrl = 'Enter a valid URL starting with http:// or https://.';
    }
    if (!form.supportEmail.trim()) {
      next.supportEmail = 'Support Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.supportEmail.trim())) {
      next.supportEmail = 'Enter a valid email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!validate()) {
      onToast?.('info', 'Please check the required fields before saving.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'General settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({
      applicationName: settings.applicationName || DEFAULT_GENERAL_SETTINGS.applicationName,
      applicationTagline:
        settings.applicationTagline || DEFAULT_GENERAL_SETTINGS.applicationTagline,
      applicationUrl: settings.applicationUrl || DEFAULT_GENERAL_SETTINGS.applicationUrl,
      supportEmail: settings.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
      applicationStatus: settings.applicationStatus || DEFAULT_GENERAL_SETTINGS.applicationStatus,
      defaultLanguage: settings.defaultLanguage || DEFAULT_GENERAL_SETTINGS.defaultLanguage,
      defaultCountry: settings.defaultCountry || DEFAULT_GENERAL_SETTINGS.defaultCountry,
      defaultCurrency: settings.defaultCurrency || DEFAULT_GENERAL_SETTINGS.defaultCurrency,
      defaultTimezone: settings.defaultTimezone || DEFAULT_GENERAL_SETTINGS.defaultTimezone,
      dateFormat: settings.dateFormat || DEFAULT_GENERAL_SETTINGS.dateFormat,
      timeFormat: settings.timeFormat || DEFAULT_GENERAL_SETTINGS.timeFormat,
      defaultPaginationSize:
        settings.defaultPaginationSize || DEFAULT_GENERAL_SETTINGS.defaultPaginationSize,
      financialYearStart:
        settings.financialYearStart || DEFAULT_GENERAL_SETTINGS.financialYearStart,
    });
    setErrors({});
    onToast?.('info', 'Reverted unsaved changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_GENERAL_SETTINGS });
    setErrors({});
    onToast?.('info', 'Default values loaded. Click Save Changes to apply.');
  };

  const statusBadgeIcon =
    form.applicationStatus === 'Active' ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
    ) : form.applicationStatus === 'Maintenance' ? (
      <AlertTriangle className="w-4 h-4 text-amber-500" />
    ) : (
      <Ban className="w-4 h-4 text-rose-500" />
    );

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            General Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage the basic application-wide configuration of EduVora.
          </p>
        </div>
      </div>

      {/* 2x2 Configuration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Card 1: Application Information */}
        <SettingsCard
          icon={FileText}
          title="Application Information"
          subtitle="Configure the core application details and contact information."
          flareColor="bg-indigo-400/10"
        >
          <SettingRow label="Application Name" required error={errors.applicationName}>
            <input
              type="text"
              value={form.applicationName}
              onChange={(e) => handleChange('applicationName', e.target.value)}
              placeholder="Enter application name"
              className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
          </SettingRow>

          <SettingRow label="Application Tagline" required error={errors.applicationTagline}>
            <input
              type="text"
              value={form.applicationTagline}
              onChange={(e) => handleChange('applicationTagline', e.target.value)}
              placeholder="Enter tagline"
              className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
          </SettingRow>

          <SettingRow label="Application URL" required error={errors.applicationUrl}>
            <input
              type="url"
              value={form.applicationUrl}
              onChange={(e) => handleChange('applicationUrl', e.target.value)}
              placeholder="https://example.com"
              className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
          </SettingRow>

          <SettingRow label="Support Email" required error={errors.supportEmail}>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => handleChange('supportEmail', e.target.value)}
              placeholder="support@example.com"
              className="w-full h-[38px] px-3.5 rounded-xl border border-slate-200/90 bg-white text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
          </SettingRow>

          <SettingRow label="Application Status">
            <CustomSelect
              options={STATUS_OPTIONS}
              value={form.applicationStatus}
              onChange={(val) => handleChange('applicationStatus', val)}
              leftIcon={statusBadgeIcon}
              textClassName={`text-[12.5px] font-bold ${
                form.applicationStatus === 'Active'
                  ? 'text-emerald-700'
                  : form.applicationStatus === 'Maintenance'
                  ? 'text-amber-700'
                  : 'text-rose-600'
              }`}
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-white cursor-pointer"
            />
          </SettingRow>
        </SettingsCard>

        {/* Card 2: Localization */}
        <SettingsCard
          icon={Globe}
          title="Localization"
          subtitle="Set the default language, country, currency and timezone for the platform."
          flareColor="bg-violet-400/10"
        >
          <SettingRow label="Default Language" required>
            <CustomSelect
              options={LANGUAGE_OPTIONS}
              value={form.defaultLanguage}
              onChange={(val) => handleChange('defaultLanguage', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>

          <SettingRow label="Default Country" required>
            <CustomSelect
              options={COUNTRY_OPTIONS}
              value={form.defaultCountry}
              onChange={(val) => handleChange('defaultCountry', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>

          <SettingRow label="Default Currency" required>
            <CustomSelect
              options={CURRENCY_OPTIONS}
              value={form.defaultCurrency}
              onChange={(val) => handleChange('defaultCurrency', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>

          <SettingRow label="Default Timezone" required>
            <CustomSelect
              options={TIMEZONE_OPTIONS}
              value={form.defaultTimezone}
              onChange={(val) => handleChange('defaultTimezone', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>
        </SettingsCard>

        {/* Card 3: Display Preferences */}
        <SettingsCard
          icon={Calendar}
          title="Display Preferences"
          subtitle="Configure date, time and list display preferences for the application."
          flareColor="bg-purple-400/10"
        >
          <SettingRow label="Date Format" required>
            <CustomSelect
              options={DATE_FORMAT_OPTIONS}
              value={form.dateFormat}
              onChange={(val) => handleChange('dateFormat', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>

          <SettingRow label="Time Format" required>
            <CustomSelect
              options={TIME_FORMAT_OPTIONS}
              value={form.timeFormat}
              onChange={(val) => handleChange('timeFormat', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>

          <SettingRow label="Default Pagination Size" required>
            <CustomSelect
              options={PAGINATION_OPTIONS}
              value={form.defaultPaginationSize}
              onChange={(val) => handleChange('defaultPaginationSize', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </SettingRow>
        </SettingsCard>

        {/* Card 4: Financial Year */}
        <SettingsCard
          icon={CalendarRange}
          title="Financial Year"
          subtitle="Configure the start month of your financial year for reports and calculations."
          flareColor="bg-indigo-400/10"
        >
          <SettingRow label="Financial Year Start" required>
            <CustomSelect
              options={FINANCIAL_YEAR_OPTIONS}
              value={form.financialYearStart}
              onChange={(val) => handleChange('financialYearStart', val)}
              textClassName="text-[13px] font-semibold text-slate-700"
              buttonClassName="w-full h-[38px] flex items-center justify-between gap-2 px-3.5 rounded-xl border border-slate-200/90 bg-slate-50/75 hover:bg-white cursor-pointer"
            />
          </SettingRow>

          <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-indigo-50/75 border border-indigo-100/90 text-[12px] font-medium text-indigo-950/85 leading-relaxed mt-2">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              This setting is used for financial reports, commission statements and business
              summaries.
            </span>
          </div>
        </SettingsCard>
      </div>

      {/* Footer Meta & Actions Bar */}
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
