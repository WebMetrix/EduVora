import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  KeyRound,
  Lock,
  Shield,
  Key,
  ShieldCheck,
  Info,
  Mail,
  Clock,
  FileText,
  RotateCcw,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import { DEFAULT_AUTH_SETTINGS } from '../../redux/slices/settingsSlice';

const MFA_METHOD_OPTIONS = [
  { label: 'Email OTP', value: 'Email OTP' },
  { label: 'Authenticator App (TOTP)', value: 'Authenticator App (TOTP)' },
  { label: 'SMS OTP', value: 'SMS OTP' },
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

function UnitNumberInput({ label, required, value, onChange, unit, error }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[195px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
      <label className="text-[12.5px] font-bold text-slate-800">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div>
        <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all">
          <input
            type="number"
            min="1"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 bg-transparent focus:outline-none tabular-nums"
          />
          {unit && (
            <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[11.5px] font-semibold text-slate-600 inline-flex items-center shrink-0">
              {unit}
            </span>
          )}
        </div>
        {error && <p className="text-[11px] font-semibold text-rose-500 mt-1">{error}</p>}
      </div>
    </div>
  );
}

const GoogleBadge = () => (
  <span className="w-5 h-5 rounded-full bg-white border border-slate-200 shadow-2xs inline-flex items-center justify-center text-[11px] font-black text-rose-500">
    G
  </span>
);

const MicrosoftBadge = () => (
  <span className="w-5 h-5 rounded-md bg-slate-50 border border-slate-200 inline-grid grid-cols-2 gap-0.5 p-1">
    <span className="bg-[#F25022] rounded-[1px]" />
    <span className="bg-[#7FBA00] rounded-[1px]" />
    <span className="bg-[#00A4EF] rounded-[1px]" />
    <span className="bg-[#FFB900] rounded-[1px]" />
  </span>
);

export default function RegistrationAuthSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_AUTH_SETTINGS, ...settings });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ ...DEFAULT_AUTH_SETTINGS, ...settings });
    setErrors({});
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    const numCheck = (val, label) => {
      const n = Number(val);
      return !Number.isFinite(n) || n < 1 ? `${label} must be at least 1.` : '';
    };
    const e1 = numCheck(form.otpExpiryMinutes, 'OTP Expiry Duration');
    if (e1) next.otpExpiryMinutes = e1;
    const e2 = numCheck(form.otpResendSeconds, 'OTP Resend Interval');
    if (e2) next.otpResendSeconds = e2;
    const e3 = numCheck(form.maxOtpAttempts, 'Maximum OTP Attempts');
    if (e3) next.maxOtpAttempts = e3;
    const e4 = numCheck(form.maxLoginAttempts, 'Maximum Login Attempts');
    if (e4) next.maxLoginAttempts = e4;
    const e5 = numCheck(form.accountLockoutMinutes, 'Account Lockout Duration');
    if (e5) next.accountLockoutMinutes = e5;
    const e6 = numCheck(form.sessionTimeoutMinutes, 'Session Timeout');
    if (e6) next.sessionTimeoutMinutes = e6;
    const e7 = numCheck(form.minPasswordLength, 'Minimum Password Length');
    if (e7) next.minPasswordLength = e7;
    const e8 = numCheck(form.mfaOtpExpiryMinutes, 'MFA OTP Expiry Duration');
    if (e8) next.mfaOtpExpiryMinutes = e8;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!validate()) {
      onToast?.('info', 'Please check numeric policy values before saving.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Registration & authentication settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_AUTH_SETTINGS, ...settings });
    setErrors({});
    onToast?.('info', 'Reverted unsaved authentication policy changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_AUTH_SETTINGS });
    setErrors({});
    onToast?.('info', 'Default policy values loaded. Click Save Changes to apply.');
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <UserPlus className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Registration &amp; Authentication Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Configure user registration, OTP, password and login policies for EduVora.
          </p>
        </div>
      </div>

      {/* 2x3 Policy Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Card 1: Registration Settings */}
        <SectionCard
          icon={UserPlus}
          title="Registration Settings"
          subtitle="Configure new user registration and verification rules."
          flareColor="bg-indigo-400/10"
        >
          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              label="Allow New Member Registration"
              tooltip="Enable or pause public member sign-ups."
              checked={Boolean(form.allowNewRegistration)}
              onChange={(v) => handleChange('allowNewRegistration', v)}
            />
            <ToggleSwitch
              label="Referral Code Mandatory"
              tooltip="Require a valid sponsor referral code during sign-up."
              checked={Boolean(form.referralCodeMandatory)}
              onChange={(v) => handleChange('referralCodeMandatory', v)}
            />
            <ToggleSwitch
              label="Email OTP Verification (During Registration)"
              tooltip="Verify applicant email via OTP before account creation."
              checked={Boolean(form.emailOtpVerification)}
              onChange={(v) => handleChange('emailOtpVerification', v)}
            />
            <ToggleSwitch
              label="Mobile Number (Optional)"
              tooltip="Allow users to register without entering a mobile number."
              checked={Boolean(form.mobileNumberOptional)}
              onChange={(v) => handleChange('mobileNumberOptional', v)}
            />
          </div>
        </SectionCard>

        {/* Card 2: Authentication Options */}
        <SectionCard
          icon={KeyRound}
          title="Authentication Options"
          subtitle="Manage available login methods for users."
          flareColor="bg-violet-400/10"
        >
          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              leadingIcon={<GoogleBadge />}
              label="Google Login"
              tooltip="Allow sign-in via Google OAuth."
              checked={Boolean(form.googleLogin)}
              onChange={(v) => handleChange('googleLogin', v)}
            />
            <ToggleSwitch
              leadingIcon={<MicrosoftBadge />}
              label="Microsoft Login"
              tooltip="Allow sign-in via Microsoft Entra / Azure AD."
              checked={Boolean(form.microsoftLogin)}
              onChange={(v) => handleChange('microsoftLogin', v)}
            />
            <ToggleSwitch
              leadingIcon={<Mail className="w-4 h-4 text-indigo-600" />}
              label="Email & Password Login"
              tooltip="Allow standard email and password sign-in."
              checked={Boolean(form.emailPasswordLogin)}
              onChange={(v) => handleChange('emailPasswordLogin', v)}
            />
          </div>
        </SectionCard>

        {/* Card 3: OTP Configuration */}
        <SectionCard
          icon={Lock}
          title="OTP Configuration"
          subtitle="Configure OTP validity and attempt limits."
          flareColor="bg-purple-400/10"
        >
          <UnitNumberInput
            label="OTP Expiry Duration"
            required
            value={form.otpExpiryMinutes}
            onChange={(v) => handleChange('otpExpiryMinutes', v)}
            unit="Minutes"
            error={errors.otpExpiryMinutes}
          />
          <UnitNumberInput
            label="OTP Resend Interval"
            required
            value={form.otpResendSeconds}
            onChange={(v) => handleChange('otpResendSeconds', v)}
            unit="Seconds"
            error={errors.otpResendSeconds}
          />
          <UnitNumberInput
            label="Maximum OTP Attempts"
            required
            value={form.maxOtpAttempts}
            onChange={(v) => handleChange('maxOtpAttempts', v)}
            error={errors.maxOtpAttempts}
          />
        </SectionCard>

        {/* Card 4: Login & Account Security */}
        <SectionCard
          icon={Shield}
          title="Login & Account Security"
          subtitle="Configure login attempts, lockout and session policies."
          flareColor="bg-indigo-400/10"
        >
          <UnitNumberInput
            label="Maximum Login Attempts"
            required
            value={form.maxLoginAttempts}
            onChange={(v) => handleChange('maxLoginAttempts', v)}
            error={errors.maxLoginAttempts}
          />
          <UnitNumberInput
            label="Account Lockout Duration"
            required
            value={form.accountLockoutMinutes}
            onChange={(v) => handleChange('accountLockoutMinutes', v)}
            unit="Minutes"
            error={errors.accountLockoutMinutes}
          />
          <UnitNumberInput
            label="Session Timeout (Inactivity)"
            required
            value={form.sessionTimeoutMinutes}
            onChange={(v) => handleChange('sessionTimeoutMinutes', v)}
            unit="Minutes"
            error={errors.sessionTimeoutMinutes}
          />
          <div className="pt-1 border-t border-slate-100">
            <ToggleSwitch
              label="Remember Me (Keep Me Logged In)"
              tooltip="Issue persistent refresh sessions when users check Remember Me."
              checked={Boolean(form.rememberMe)}
              onChange={(v) => handleChange('rememberMe', v)}
            />
          </div>
        </SectionCard>

        {/* Card 5: Password Policy */}
        <SectionCard
          icon={Key}
          title="Password Policy"
          subtitle="Set password complexity and security rules."
          flareColor="bg-violet-400/10"
        >
          <UnitNumberInput
            label="Minimum Password Length"
            required
            value={form.minPasswordLength}
            onChange={(v) => handleChange('minPasswordLength', v)}
            unit="Characters"
            error={errors.minPasswordLength}
          />
          <div className="divide-y divide-slate-100 pt-1">
            <ToggleSwitch
              label="Require Uppercase Letter (A-Z)"
              checked={Boolean(form.requireUppercase)}
              onChange={(v) => handleChange('requireUppercase', v)}
            />
            <ToggleSwitch
              label="Require Lowercase Letter (a-z)"
              checked={Boolean(form.requireLowercase)}
              onChange={(v) => handleChange('requireLowercase', v)}
            />
            <ToggleSwitch
              label="Require Number (0-9)"
              checked={Boolean(form.requireNumber)}
              onChange={(v) => handleChange('requireNumber', v)}
            />
            <ToggleSwitch
              label="Require Special Character (!@#$%^&*)"
              checked={Boolean(form.requireSpecialChar)}
              onChange={(v) => handleChange('requireSpecialChar', v)}
            />
          </div>
        </SectionCard>

        {/* Card 6: Admin Security Settings */}
        <SectionCard
          icon={ShieldCheck}
          title="Admin Security Settings"
          subtitle="Additional security for admin accounts."
          flareColor="bg-indigo-400/10"
        >
          <ToggleSwitch
            label="Admin Multi-Factor Authentication (MFA)"
            tooltip="Require MFA verification on every administrator sign-in."
            checked={Boolean(form.adminMfaEnabled)}
            onChange={(v) => handleChange('adminMfaEnabled', v)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[195px_1fr] items-start sm:items-center gap-1.5 sm:gap-3 pt-1">
            <label className="text-[12.5px] font-bold text-slate-800">
              MFA Method <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={MFA_METHOD_OPTIONS}
              value={form.mfaMethod}
              onChange={(val) => handleChange('mfaMethod', val)}
              textClassName="text-[13px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <UnitNumberInput
            label="MFA OTP Expiry Duration"
            required
            value={form.mfaOtpExpiryMinutes}
            onChange={(v) => handleChange('mfaOtpExpiryMinutes', v)}
            unit="Minutes"
            error={errors.mfaOtpExpiryMinutes}
          />
        </SectionCard>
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
