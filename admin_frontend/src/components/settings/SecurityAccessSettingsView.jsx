import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Lock,
  Key,
  Monitor,
  Network,
  ShieldAlert,
  Database,
  Smartphone,
  UserCheck,
  Trash2,
  Plus,
  Clock,
  FileText,
  RotateCcw,
  Save,
  Info,
  Check,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import ModalShell from '../common/ModalShell';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import { DEFAULT_SECURITY_SETTINGS } from '../../redux/slices/settingsSlice';

const LOCKOUT_OPTIONS = [
  { label: '10 Minutes', value: '10 Minutes' },
  { label: '15 Minutes', value: '15 Minutes' },
  { label: '30 Minutes', value: '30 Minutes' },
  { label: '60 Minutes', value: '60 Minutes' },
];

const MIN_PASSWORD_OPTIONS = [
  { label: '6 Characters', value: '6 Characters' },
  { label: '8 Characters', value: '8 Characters' },
  { label: '10 Characters', value: '10 Characters' },
  { label: '12 Characters', value: '12 Characters' },
];

const EXPIRY_OPTIONS = [
  { label: '30 Days', value: '30 Days' },
  { label: '60 Days', value: '60 Days' },
  { label: '90 Days', value: '90 Days' },
  { label: 'Never', value: 'Never' },
];

const REUSE_OPTIONS = [
  { label: '3 Passwords', value: '3 Passwords' },
  { label: '5 Passwords', value: '5 Passwords' },
  { label: '10 Passwords', value: '10 Passwords' },
];

const RESET_TOKEN_OPTIONS = [
  { label: '10 Minutes', value: '10 Minutes' },
  { label: '15 Minutes', value: '15 Minutes' },
  { label: '30 Minutes', value: '30 Minutes' },
];

const TIMEOUT_OPTIONS = [
  { label: '15 Minutes', value: '15 Minutes' },
  { label: '30 Minutes', value: '30 Minutes' },
  { label: '60 Minutes', value: '60 Minutes' },
];

const CONCURRENT_SESSION_OPTIONS = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '5', value: '5' },
];

const ACCESS_MODE_OPTIONS = [
  { label: 'Allow Only Listed IPs', value: 'Allow Only Listed IPs' },
  { label: 'Block Listed IPs', value: 'Block Listed IPs' },
];

const SAMESITE_OPTIONS = [
  { label: 'Strict', value: 'Strict' },
  { label: 'Lax', value: 'Lax' },
  { label: 'None', value: 'None' },
];

const ACCESS_LOG_SAMPLE = [
  { id: 1, actor: 'Admin User', event: 'Admin Dashboard Login (MFA Verified)', ip: '103.82.12.45', time: '12 Dec 2026, 10:21 AM', status: 'Allowed' },
  { id: 2, actor: 'Support Staff', event: 'Viewed KYC Audit Queue', ip: '14.139.180.25', time: '12 Dec 2026, 09:42 AM', status: 'Allowed' },
  { id: 3, actor: 'Unknown Client', event: 'Failed Login Attempt x5', ip: '185.199.108.11', time: '11 Dec 2026, 11:18 PM', status: 'Blocked' },
];

function SectionCard({
  icon: Icon,
  title,
  subtitle,
  headerRight,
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
      <div className="relative z-10 flex items-start justify-between gap-2.5 px-4 sm:px-5 py-3 bg-indigo-50/55 border-b border-indigo-100/70">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform mt-0.5">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight truncate">
              {title}
            </h3>
            <p className="text-[11px] sm:text-[11.5px] text-slate-500 font-medium mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>
      <div className="relative z-10 p-4 sm:p-5 flex-1">{children}</div>
    </div>
  );
}

function CheckboxItem({ checked, onChange, label, disabled = false }) {
  return (
    <label
      className={`flex items-center gap-2.5 py-1.5 select-none ${
        disabled ? 'cursor-default' : 'cursor-pointer group/chk'
      }`}
    >
      <button
        type="button"
        onClick={() => !disabled && onChange(!checked)}
        className={`w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center transition-all shrink-0 ${
          checked
            ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xs'
            : 'bg-white border-slate-300 group-hover/chk:border-indigo-400'
        }`}
      >
        {checked && <Check className="w-3 h-3 stroke-[3]" />}
      </button>
      <span className="text-[12px] font-semibold text-slate-800">{label}</span>
    </label>
  );
}

export default function SecurityAccessSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_SECURITY_SETTINGS, ...settings });
  const [rolesModalOpen, setRolesModalOpen] = useState(false);
  const [accessLogsOpen, setAccessLogsOpen] = useState(false);
  const [addIpModalOpen, setAddIpModalOpen] = useState(false);
  const [newIpInput, setNewIpInput] = useState('');

  useEffect(() => {
    setForm({ ...DEFAULT_SECURITY_SETTINGS, ...settings });
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleLoginMethodChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      loginMethods: { ...(prev.loginMethods || {}), [key]: value },
    }));
  };

  const handleAddIp = () => {
    const trimmed = newIpInput.trim();
    if (!trimmed) {
      onToast?.('info', 'Please enter a valid IPv4 address or CIDR range.');
      return;
    }
    if ((form.allowedIps || []).includes(trimmed)) {
      onToast?.('info', `${trimmed} is already listed.`);
      return;
    }
    setForm((prev) => ({ ...prev, allowedIps: [...(prev.allowedIps || []), trimmed] }));
    setNewIpInput('');
    setAddIpModalOpen(false);
    onToast?.('success', `Added IP restriction rule ${trimmed}.`);
  };

  const handleRemoveIp = (ip) => {
    setForm((prev) => ({
      ...prev,
      allowedIps: (prev.allowedIps || []).filter((entry) => entry !== ip),
    }));
    onToast?.('info', `Removed ${ip} from IP restrictions.`);
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    const attempts = Number(form.maxFailedLoginAttempts);
    if (!Number.isFinite(attempts) || attempts < 1) {
      onToast?.('info', 'Max failed login attempts must be at least 1.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Security & access settings saved.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_SECURITY_SETTINGS, ...settings });
    onToast?.('info', 'Reverted unsaved security changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_SECURITY_SETTINGS });
    onToast?.('info', 'Default security policies loaded. Click Save Changes to apply.');
  };

  const selectCls =
    'w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white text-[12px] font-semibold text-slate-800 cursor-pointer';

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Security &amp; Access Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage platform security, access control, sessions and threat protection for EduVora.
          </p>
        </div>
      </div>

      {/* Row 1: Access Control & Roles + Authentication & Account Security */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Users}
          title="Access Control & Roles"
          subtitle="Manage user roles and access permissions."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
          headerRight={
            <button
              type="button"
              onClick={() => setRolesModalOpen(true)}
              className="h-[32px] px-3 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              Manage Roles
            </button>
          }
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3 text-center">Users</th>
                  <th className="py-2.5 px-3">Access Level</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {(form.roles || []).map((r) => (
                  <tr key={r.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                        {r.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums">
                      {Number(r.users).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-medium">{r.accessLevel}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          icon={Lock}
          title="Authentication & Account Security"
          subtitle="Configure login security and account protection."
          flareColor="bg-violet-400/10"
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 divide-y divide-slate-100">
              <SettingsToggleSwitch
                compact
                label="Multi-Factor Authentication (MFA)"
                tooltip="Require OTP verification for privileged admin actions."
                checked={Boolean(form.mfaEnabled)}
                onChange={(v) => handleChange('mfaEnabled', v)}
              />
              <SettingsToggleSwitch
                compact
                label="Account Lockout"
                tooltip="Temporarily lock login after repeated failed attempts."
                checked={Boolean(form.accountLockout)}
                onChange={(v) => handleChange('accountLockout', v)}
              />
              <div className="grid grid-cols-[1fr_140px] items-center gap-2 py-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Max Failed Login Attempts <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={form.maxFailedLoginAttempts}
                  onChange={(e) => handleChange('maxFailedLoginAttempts', e.target.value)}
                  className="h-[34px] px-3 rounded-xl border border-slate-200/90 bg-white text-[12px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400 tabular-nums"
                />
              </div>
              <div className="grid grid-cols-[1fr_140px] items-center gap-2 py-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Account Lockout Duration <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={LOCKOUT_OPTIONS}
                  value={form.accountLockoutDuration}
                  onChange={(v) => handleChange('accountLockoutDuration', v)}
                  buttonClassName={selectCls}
                />
              </div>
              <SettingsToggleSwitch
                compact
                label="Password Change by Admin"
                tooltip="Allow administrators to trigger password reset links."
                checked={Boolean(form.passwordChangeByAdmin)}
                onChange={(v) => handleChange('passwordChangeByAdmin', v)}
              />
            </div>

            <div className="md:col-span-5 md:pl-4 md:border-l md:border-slate-100 space-y-1.5">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[12px] font-bold text-slate-800">Allowed Login Methods</span>
                <Info className="w-3.5 h-3.5 text-indigo-500/80" />
              </div>
              <CheckboxItem
                checked={Boolean(form.loginMethods?.emailPassword)}
                onChange={() => {}}
                label="Email & Password (Mandatory)"
                disabled
              />
              <CheckboxItem
                checked={Boolean(form.loginMethods?.google)}
                onChange={(v) => handleLoginMethodChange('google', v)}
                label="Google Login"
              />
              <CheckboxItem
                checked={Boolean(form.loginMethods?.microsoft)}
                onChange={(v) => handleLoginMethodChange('microsoft', v)}
                label="Microsoft Login"
              />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Password Policy + Session & Access Management + IP & Access Restrictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Key}
          title="Password Policy"
          subtitle="Define password strength and reset rules."
          flareColor="bg-indigo-400/10"
        >
          <div className="space-y-1.5">
            <div className="grid grid-cols-[1fr_132px] items-center gap-2 pb-1">
              <label className="text-[12px] font-bold text-slate-800">
                Minimum Password Length <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={MIN_PASSWORD_OPTIONS}
                value={form.minPasswordLength}
                onChange={(v) => handleChange('minPasswordLength', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="divide-y divide-slate-100">
              <SettingsToggleSwitch
                compact
                label="Require Uppercase (A–Z)"
                checked={Boolean(form.requireUppercase)}
                onChange={(v) => handleChange('requireUppercase', v)}
              />
              <SettingsToggleSwitch
                compact
                label="Require Lowercase (a–z)"
                checked={Boolean(form.requireLowercase)}
                onChange={(v) => handleChange('requireLowercase', v)}
              />
              <SettingsToggleSwitch
                compact
                label="Require Number (0–9)"
                checked={Boolean(form.requireNumber)}
                onChange={(v) => handleChange('requireNumber', v)}
              />
              <SettingsToggleSwitch
                compact
                label="Require Special Character (!@#...)"
                checked={Boolean(form.requireSpecial)}
                onChange={(v) => handleChange('requireSpecial', v)}
              />
            </div>
            <div className="grid grid-cols-[1fr_132px] items-center gap-2 pt-1.5">
              <label className="text-[12px] font-bold text-slate-800 inline-flex items-center gap-1">
                Password Expiry <Info className="w-3.5 h-3.5 text-indigo-500/80" />
              </label>
              <CustomSelect
                options={EXPIRY_OPTIONS}
                value={form.passwordExpiry}
                onChange={(v) => handleChange('passwordExpiry', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="grid grid-cols-[1fr_132px] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Prevent Password Reuse (Last) <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={REUSE_OPTIONS}
                value={form.preventPasswordReuse}
                onChange={(v) => handleChange('preventPasswordReuse', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="grid grid-cols-[1fr_132px] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Password Reset Token Expiry <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={RESET_TOKEN_OPTIONS}
                value={form.passwordResetTokenExpiry}
                onChange={(v) => handleChange('passwordResetTokenExpiry', v)}
                buttonClassName={selectCls}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Monitor}
          title="Session & Access Management"
          subtitle="Control user sessions and device access."
          flareColor="bg-violet-400/10"
        >
          <div className="space-y-2.5">
            <div className="grid grid-cols-[1fr_124px] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                User Session Timeout (Inactivity) <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={TIMEOUT_OPTIONS}
                value={form.userSessionTimeout}
                onChange={(v) => handleChange('userSessionTimeout', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="grid grid-cols-[1fr_124px] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Admin Session Timeout (Inactivity) <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={TIMEOUT_OPTIONS}
                value={form.adminSessionTimeout}
                onChange={(v) => handleChange('adminSessionTimeout', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="grid grid-cols-[1fr_124px] items-center gap-2 pb-1">
              <label className="text-[12px] font-bold text-slate-800">
                Maximum Concurrent Sessions per User <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={CONCURRENT_SESSION_OPTIONS}
                value={form.maxConcurrentSessions}
                onChange={(v) => handleChange('maxConcurrentSessions', v)}
                buttonClassName={selectCls}
              />
            </div>
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1">
              <SettingsToggleSwitch
                compact
                label="Allow Multi-Device Login"
                tooltip="Permit signed-in sessions across mobile & desktop concurrently."
                checked={Boolean(form.allowMultiDeviceLogin)}
                onChange={(v) => handleChange('allowMultiDeviceLogin', v)}
              />
              <SettingsToggleSwitch
                compact
                label="Force Logout on Password Change"
                checked={Boolean(form.forceLogoutOnPasswordChange)}
                onChange={(v) => handleChange('forceLogoutOnPasswordChange', v)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Network}
          title="IP & Access Restrictions"
          subtitle="Restrict or allow access based on IP addresses."
          flareColor="bg-sky-400/10"
          className="md:col-span-2 lg:col-span-1"
        >
          <div className="space-y-3">
            <SettingsToggleSwitch
              compact
              label="IP Restriction"
              tooltip="Enforce IP allowlist/blocklist checks for admin portal access."
              checked={Boolean(form.ipRestriction)}
              onChange={(v) => handleChange('ipRestriction', v)}
            />
            <div className="grid grid-cols-[100px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Access Mode <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={ACCESS_MODE_OPTIONS}
                value={form.accessMode}
                onChange={(v) => handleChange('accessMode', v)}
                buttonClassName={selectCls}
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-800 mb-1.5">
                Allowed IP Addresses <span className="text-rose-500">*</span>
              </label>
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 divide-y divide-slate-100 max-h-[115px] overflow-y-auto">
                {(form.allowedIps || []).map((ip) => (
                  <div key={ip} className="flex items-center justify-between px-3 py-2 text-[12px]">
                    <span className="font-semibold text-slate-800 tabular-nums">{ip}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIp(ip)}
                      className="text-rose-500 hover:text-rose-700 p-0.5 cursor-pointer"
                      title="Remove IP"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAddIpModalOpen(true)}
                className="mt-2.5 w-full h-[34px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add IP Address</span>
              </button>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Security Monitoring + Data Protection + Two-Step Verification */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={ShieldAlert}
          title="Security Monitoring"
          subtitle="Monitor and respond to security events."
          flareColor="bg-emerald-400/10"
        >
          <div className="divide-y divide-slate-100">
            <SettingsToggleSwitch
              compact
              label="Enable Login Audit Logging"
              checked={Boolean(form.loginAuditLogging)}
              onChange={(v) => handleChange('loginAuditLogging', v)}
            />
            <SettingsToggleSwitch
              compact
              label="Enable Critical Action Logging"
              tooltip="Record role edits, payouts, and gateway modifications."
              checked={Boolean(form.criticalActionLogging)}
              onChange={(v) => handleChange('criticalActionLogging', v)}
            />
            <SettingsToggleSwitch
              compact
              label="Suspicious Login Alerts"
              tooltip="Flag logins from new locations or repeated failures."
              checked={Boolean(form.suspiciousLoginAlerts)}
              onChange={(v) => handleChange('suspiciousLoginAlerts', v)}
            />
            <SettingsToggleSwitch
              compact
              label="Email Alert to Admin"
              checked={Boolean(form.emailAlertToAdmin)}
              onChange={(v) => handleChange('emailAlertToAdmin', v)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Database}
          title="Data Protection"
          subtitle="Configure platform data and transport security."
          flareColor="bg-indigo-400/10"
        >
          <div className="divide-y divide-slate-100">
            <SettingsToggleSwitch
              compact
              label="Enforce HTTPS (SSL Only)"
              tooltip="Redirect insecure traffic to HTTPS endpoints."
              checked={Boolean(form.enforceHttps)}
              onChange={(v) => handleChange('enforceHttps', v)}
            />
            <SettingsToggleSwitch
              compact
              label="Secure Cookies (HttpOnly)"
              tooltip="Prevent client-side script access to auth cookies."
              checked={Boolean(form.secureCookies)}
              onChange={(v) => handleChange('secureCookies', v)}
            />
            <div className="grid grid-cols-[1fr_118px] items-center gap-2 py-2">
              <label className="text-[12px] font-bold text-slate-800">Cookie SameSite Policy</label>
              <CustomSelect
                options={SAMESITE_OPTIONS}
                value={form.cookieSameSite}
                onChange={(v) => handleChange('cookieSameSite', v)}
                buttonClassName={selectCls}
              />
            </div>
            <SettingsToggleSwitch
              compact
              label="Data Encryption at Rest"
              tooltip="Encrypt sensitive user and payout data at rest."
              checked={Boolean(form.dataEncryptionAtRest)}
              onChange={(v) => handleChange('dataEncryptionAtRest', v)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Smartphone}
          title="Two-Step Verification (Optional)"
          subtitle="Configure additional verification for sensitive actions."
          flareColor="bg-violet-400/10"
          className="md:col-span-2 lg:col-span-1"
        >
          <p className="text-[12px] font-black text-slate-800 mb-2">Step-Up Verification for:</p>
          <div className="space-y-1">
            <CheckboxItem
              checked={Boolean(form.stepUpWithdrawal)}
              onChange={(v) => handleChange('stepUpWithdrawal', v)}
              label="Withdrawal / Payout Request"
            />
            <CheckboxItem
              checked={Boolean(form.stepUpBankChanges)}
              onChange={(v) => handleChange('stepUpBankChanges', v)}
              label="Bank Information Changes"
            />
            <CheckboxItem
              checked={Boolean(form.stepUpProfileUpdates)}
              onChange={(v) => handleChange('stepUpProfileUpdates', v)}
              label="Sensitive Profile Updates (e.g., Email, Mobile)"
            />
          </div>
        </SectionCard>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Last Updated: <strong className="text-slate-800">{form.lastUpdated || '12 Dec 2026, 10:24 AM'}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span>
            Updated By: <strong className="text-slate-800">{form.updatedBy || 'Admin User'}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setAccessLogsOpen(true)}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Access Logs</span>
          </button>
          <span className="hidden sm:inline text-slate-300">|</span>
          <button
            type="button"
            onClick={() => onViewHistory?.()}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Configuration History</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-end">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="h-[36px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[36px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Manage Roles Modal */}
      <ModalShell
        isOpen={rolesModalOpen}
        onClose={() => setRolesModalOpen(false)}
        title="Role Access Overview"
        icon={Users}
        size="standard"
      >
        <div className="space-y-3">
          {(form.roles || []).map((r) => (
            <div key={r.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-black text-slate-900">{r.role}</p>
                <p className="text-[11px] text-slate-600">{r.accessLevel}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {Number(r.users).toLocaleString('en-IN')} Users • {r.status}
              </span>
            </div>
          ))}
        </div>
      </ModalShell>

      {/* Add IP Modal */}
      <ModalShell
        isOpen={addIpModalOpen}
        onClose={() => setAddIpModalOpen(false)}
        title="Add IP Address / CIDR"
        icon={Network}
        size="compact"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
              IPv4 Address or CIDR Block *
            </label>
            <input
              type="text"
              value={newIpInput}
              onChange={(e) => setNewIpInput(e.target.value)}
              placeholder="e.g., 103.21.58.0/24"
              className="w-full h-[36px] px-3 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddIpModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddIp}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Add IP
            </button>
          </div>
        </div>
      </ModalShell>

      {/* Access Logs Modal */}
      <ModalShell
        isOpen={accessLogsOpen}
        onClose={() => setAccessLogsOpen(false)}
        title="Recent Security & Access Logs"
        icon={ShieldCheck}
        size="standard"
      >
        <div className="space-y-2.5">
          {ACCESS_LOG_SAMPLE.map((log) => (
            <div key={log.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-2">
              <div>
                <p className="text-[12px] font-bold text-slate-900">{log.event}</p>
                <p className="text-[11px] text-slate-500">
                  {log.actor} • IP: {log.ip} • {log.time}
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                  log.status === 'Allowed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {log.status}
              </span>
            </div>
          ))}
        </div>
      </ModalShell>
    </form>
  );
}
