import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  ShieldCheck,
  Send,
  FileText,
  Bell,
  Sliders,
  Server,
  Eye,
  EyeOff,
  Pencil,
  Copy,
  Trash2,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Clock,
  RotateCcw,
  Save,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Settings,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import ModalShell from '../common/ModalShell';
import { DEFAULT_EMAIL_NOTIFICATION_SETTINGS } from '../../redux/slices/settingsSlice';

const PROVIDER_OPTIONS = [
  { label: 'AWS SES', value: 'AWS SES' },
  { label: 'SendGrid', value: 'SendGrid' },
  { label: 'Custom SMTP', value: 'Custom SMTP' },
];

const REGION_OPTIONS = [
  { label: 'Asia Pacific (Mumbai) – ap-south-1', value: 'Asia Pacific (Mumbai) – ap-south-1' },
  { label: 'US East (N. Virginia) – us-east-1', value: 'US East (N. Virginia) – us-east-1' },
  { label: 'Europe (Ireland) – eu-west-1', value: 'Europe (Ireland) – eu-west-1' },
];

const SECURITY_OPTIONS = [
  { label: 'STARTTLS', value: 'STARTTLS' },
  { label: 'SSL / TLS', value: 'SSL / TLS' },
  { label: 'None', value: 'None' },
];

const RETRY_ATTEMPT_OPTIONS = [
  { label: '3 Attempts', value: '3 Attempts' },
  { label: '5 Attempts', value: '5 Attempts' },
  { label: '1 Attempt', value: '1 Attempt' },
];

const RETRY_INTERVAL_OPTIONS = [
  { label: '5 Minutes', value: '5 Minutes' },
  { label: '15 Minutes', value: '15 Minutes' },
  { label: '30 Minutes', value: '30 Minutes' },
];

const BOUNCE_OPTIONS = [
  { label: 'Mark as Invalid', value: 'Mark as Invalid' },
  { label: 'Retry Later', value: 'Retry Later' },
  { label: 'Suppress Address', value: 'Suppress Address' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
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

function ToggleSwitch(props) {
  return <SettingsToggleSwitch compact {...props} />;
}

export default function EmailNotificationSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_EMAIL_NOTIFICATION_SETTINGS, ...settings });
  const [showSmtpUser, setShowSmtpUser] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [testEmail, setTestEmail] = useState('test@eduvora.co.in');
  const [testTemplate, setTestTemplate] = useState('User Registration (Welcome)');
  const [testSentBanner, setTestSentBanner] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [dnsModalOpen, setDnsModalOpen] = useState(false);
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const [templateModal, setTemplateModal] = useState({ open: false, mode: 'add', item: null });

  useEffect(() => {
    setForm({ ...DEFAULT_EMAIL_NOTIFICATION_SETTINGS, ...settings });
  }, [settings]);

  const templates = form.templates || DEFAULT_EMAIL_NOTIFICATION_SETTINGS.templates;
  const emailStats = form.emailStats || DEFAULT_EMAIL_NOTIFICATION_SETTINGS.emailStats;

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.eventName.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q)
    );
  }, [templates, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTemplates.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedTemplates = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTemplates.slice(start, start + pageSize);
  }, [filteredTemplates, safePage, pageSize]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSendTestEmail = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail.trim())) {
      onToast?.('info', 'Enter a valid recipient email address.');
      return;
    }
    setTestSentBanner(true);
    onToast?.('success', `Test "${testTemplate}" email sent to ${testEmail}.`);
  };

  const handleDeleteTemplate = (tpl) => {
    setForm((prev) => ({
      ...prev,
      templates: (prev.templates || []).filter((t) => t.id !== tpl.id),
    }));
    onToast?.('success', `Removed template "${tpl.eventName}".`);
  };

  const handleDuplicateTemplate = (tpl) => {
    const nextId = Math.max(0, ...templates.map((t) => t.id)) + 1;
    const copy = {
      ...tpl,
      id: nextId,
      eventName: `${tpl.eventName} (Copy)`,
      lastUpdated: 'Just now',
    };
    setForm((prev) => ({
      ...prev,
      templates: [...(prev.templates || []), copy],
    }));
    onToast?.('success', `Duplicated template "${tpl.eventName}".`);
  };

  const handleSaveTemplateModal = (e) => {
    e.preventDefault();
    const item = templateModal.item;
    if (!item?.eventName?.trim() || !item?.subject?.trim()) {
      onToast?.('info', 'Event Name and Subject are required.');
      return;
    }
    if (templateModal.mode === 'add') {
      const nextId = Math.max(0, ...templates.map((t) => t.id)) + 1;
      setForm((prev) => ({
        ...prev,
        templates: [
          ...(prev.templates || []),
          { ...item, id: nextId, status: 'Active', lastUpdated: 'Just now' },
        ],
      }));
      onToast?.('success', `Added template "${item.eventName}".`);
    } else if (templateModal.mode === 'edit') {
      setForm((prev) => ({
        ...prev,
        templates: (prev.templates || []).map((t) =>
          t.id === item.id ? { ...item, lastUpdated: 'Just now' } : t
        ),
      }));
      onToast?.('success', `Updated template "${item.eventName}".`);
    }
    setTemplateModal({ open: false, mode: 'add', item: null });
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    onSave?.(form);
    onToast?.('success', 'Email & notification settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_EMAIL_NOTIFICATION_SETTINGS, ...settings });
    onToast?.('info', 'Reverted unsaved email & notification changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_EMAIL_NOTIFICATION_SETTINGS });
    onToast?.('info', 'Default email settings loaded. Click Save Changes to apply.');
  };

  const inputCls =
    'w-full h-[34px] px-3 rounded-xl border border-slate-200/90 bg-white text-[12px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 transition-all';

  const templateSelectOptions = templates.map((t) => ({
    label: t.eventName,
    value: t.eventName,
  }));

  const startRow = filteredTemplates.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredTemplates.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Email &amp; Notification Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Configure email service, templates and notification preferences for EduVora.
          </p>
        </div>
      </div>

      {/* Row 1: Email Service + Domain & Auth + Test Email */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Mail}
          title="Email Service Configuration"
          subtitle="Configure transactional email service for the platform."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
        >
          <div className="space-y-2">
            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Email Provider <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex-1 min-w-0">
                  <CustomSelect
                    options={PROVIDER_OPTIONS}
                    value={form.emailProvider}
                    onChange={(val) => handleChange('emailProvider', val)}
                    textClassName="text-[12px] font-semibold text-slate-800"
                    buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
                  />
                </div>
                <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold shrink-0">
                  Connected
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Region <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={REGION_OPTIONS}
                value={form.region}
                onChange={(val) => handleChange('region', val)}
                textClassName="text-[11.5px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                SMTP Host <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.smtpHost}
                onChange={(e) => handleChange('smtpHost', e.target.value)}
                className={`${inputCls} bg-slate-50/70 text-[11.5px]`}
              />
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Port <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                value={form.port}
                onChange={(e) => handleChange('port', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Security <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={SECURITY_OPTIONS}
                value={form.security}
                onChange={(val) => handleChange('security', val)}
                textClassName="text-[12px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                SMTP Username <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showSmtpUser ? 'text' : 'password'}
                  value={form.smtpUsername}
                  onChange={(e) => handleChange('smtpUsername', e.target.value)}
                  className={`${inputCls} pr-8`}
                />
                <button
                  type="button"
                  onClick={() => setShowSmtpUser((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                >
                  {showSmtpUser ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                SMTP Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showSmtpPass ? 'text' : 'password'}
                  value={form.smtpPassword}
                  placeholder="••••••••••••••••••••"
                  onChange={(e) => handleChange('smtpPassword', e.target.value)}
                  className={`${inputCls} pr-8`}
                />
                <button
                  type="button"
                  onClick={() => setShowSmtpPass((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                >
                  {showSmtpPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Sender Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={form.senderEmail}
                onChange={(e) => handleChange('senderEmail', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-2">
              <label className="text-[11.5px] font-bold text-slate-800">
                Sender Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.senderName}
                onChange={(e) => handleChange('senderName', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={ShieldCheck}
          title="Domain & Authentication"
          subtitle="Manage email domain authentication and deliverability."
          flareColor="bg-violet-400/10"
          className="lg:col-span-3"
        >
          <div className="space-y-3 text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-700">Domain</span>
              <span className="font-semibold text-slate-900">{form.domain}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Verified
              </span>
            </div>

            {['SPF', 'DKIM', 'DMARC'].map((rec) => (
              <div key={rec} className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-700">{rec}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Verified
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-700">MAIL FROM</span>
              <span className="text-[11px] font-semibold text-slate-700 truncate">
                {form.mailFromDomain}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDnsModalOpen(true)}
              className="w-full h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold cursor-pointer transition-colors mt-2"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>View DNS Records</span>
            </button>
          </div>
        </SectionCard>

        <SectionCard
          icon={Send}
          title="Test Email"
          subtitle="Send a test email to verify the configuration."
          flareColor="bg-purple-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                Recipient Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                Template <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={templateSelectOptions}
                value={testTemplate}
                onChange={setTestTemplate}
                textClassName="text-[12px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={handleSendTestEmail}
              className="w-full h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Test Email</span>
            </button>

            {testSentBanner && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11.5px]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-extrabold">Test email sent successfully!</p>
                  <p className="text-[11px] text-emerald-700">
                    Check the recipient&apos;s inbox (and spam folder).
                  </p>
                </div>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Email Templates Table + Notification Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={FileText}
          title="Email Templates"
          subtitle="Manage email templates for system events."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-8"
          headerRight={
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <div className="relative w-full sm:w-[195px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by event or subject..."
                  className="w-full h-[32px] pl-8 pr-2.5 rounded-xl border border-slate-200 bg-white text-[11.5px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                className="h-[32px] inline-flex items-center gap-1 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
              >
                <Filter className="w-3 h-3" />
                <span>Filter</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setTemplateModal({
                    open: true,
                    mode: 'add',
                    item: { eventName: '', subject: '', body: '' },
                  })
                }
                className="h-[32px] inline-flex items-center gap-1 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Template</span>
              </button>
            </div>
          }
        >
          {/* Desktop Templates Table */}
          <div className="hidden md:block overflow-x-auto -mx-4 sm:-mx-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                  <th className="py-2.5 pl-5 pr-2 whitespace-nowrap">Event ID</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Event Name</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Email Subject</th>
                  <th className="py-2.5 px-2 text-center whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Last Updated</th>
                  <th className="py-2.5 pl-2 pr-5 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                {paginatedTemplates.map((tpl) => (
                  <tr
                    key={tpl.id}
                    className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                  >
                    <td className="py-2.5 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                      {tpl.id}
                    </td>
                    <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                      {tpl.eventName}
                    </td>
                    <td className="py-2.5 px-2 font-medium text-slate-600 max-w-[200px] truncate">
                      {tpl.subject}
                    </td>
                    <td className="py-2.5 px-2 text-center whitespace-nowrap">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        {tpl.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap">
                      {tpl.lastUpdated}
                    </td>
                    <td className="py-2.5 pl-2 pr-5 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setTemplateModal({ open: true, mode: 'view', item: tpl })}
                          className="w-6.5 h-6.5 rounded-lg hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTemplateModal({ open: true, mode: 'edit', item: { ...tpl } })
                          }
                          className="w-6.5 h-6.5 rounded-lg hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateTemplate(tpl)}
                          className="w-6.5 h-6.5 rounded-lg hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center cursor-pointer"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTemplate(tpl)}
                          className="w-6.5 h-6.5 rounded-lg hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Template Cards */}
          <div className="md:hidden space-y-2.5">
            {paginatedTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-3 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-black text-slate-900 truncate">
                      {tpl.eventName}
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">{tpl.subject}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    {tpl.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10.5px] text-slate-400">
                  <span>{tpl.lastUpdated}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTemplateModal({ open: true, mode: 'view', item: tpl })}
                      className="text-indigo-600 font-bold"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTemplateModal({ open: true, mode: 'edit', item: { ...tpl } })
                      }
                      className="text-indigo-600 font-bold"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 mt-2 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {filteredTemplates.length} templates
            </p>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-6.5 h-6.5 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`w-6.5 h-6.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      n === safePage
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="w-6.5 h-6.5 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <CustomSelect
                options={PAGE_SIZE_OPTIONS}
                value={pageSize}
                onChange={(v) => {
                  setPageSize(Number(v));
                  setPage(1);
                }}
                placement="up"
                buttonClassName="h-[28px] flex items-center justify-between gap-1 px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[54px]"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Bell}
          title="Notification Settings"
          subtitle="Manage platform notification preferences."
          flareColor="bg-violet-400/10"
          className="lg:col-span-4"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase pb-1.5 border-b border-slate-100">
            <span>Notification Type</span>
            <span>Email</span>
          </div>
          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              label="User & Account Notifications"
              tooltip="Welcome, verification, and security emails."
              checked={Boolean(form.userAccountNotifs)}
              onChange={(v) => handleChange('userAccountNotifs', v)}
            />
            <ToggleSwitch
              label="Referral & Network Notifications"
              tooltip="Alerts when new referrals join your downline."
              checked={Boolean(form.referralNetworkNotifs)}
              onChange={(v) => handleChange('referralNetworkNotifs', v)}
            />
            <ToggleSwitch
              label="KYC Notifications"
              tooltip="Submission, approval, and rejection emails."
              checked={Boolean(form.kycNotifs)}
              onChange={(v) => handleChange('kycNotifs', v)}
            />
            <ToggleSwitch
              label="Package & Order Notifications"
              tooltip="Purchase confirmations and invoice alerts."
              checked={Boolean(form.packageOrderNotifs)}
              onChange={(v) => handleChange('packageOrderNotifs', v)}
            />
            <ToggleSwitch
              label="Payment & Transaction Notifications"
              tooltip="Payment receipts, failures, and refund alerts."
              checked={Boolean(form.paymentTxNotifs)}
              onChange={(v) => handleChange('paymentTxNotifs', v)}
            />
            <ToggleSwitch
              label="Commission & Wallet Notifications"
              tooltip="Commission credits and payout approval emails."
              checked={Boolean(form.commissionWalletNotifs)}
              onChange={(v) => handleChange('commissionWalletNotifs', v)}
            />
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Email Alerts & Rules + Email Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Sliders}
          title="Email Alerts & Rules"
          subtitle="Configure email delivery and alert rules."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
        >
          <div className="space-y-2.5">
            <div className="grid grid-cols-[150px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Email Retry Attempts <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={RETRY_ATTEMPT_OPTIONS}
                value={form.retryAttempts}
                onChange={(val) => handleChange('retryAttempts', val)}
                textClassName="text-[12px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-[150px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Retry Interval <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={RETRY_INTERVAL_OPTIONS}
                value={form.retryInterval}
                onChange={(val) => handleChange('retryInterval', val)}
                textClassName="text-[12px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-[150px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Bounce Handling <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={BOUNCE_OPTIONS}
                value={form.bounceHandling}
                onChange={(val) => handleChange('bounceHandling', val)}
                textClassName="text-[12px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <ToggleSwitch
              label="Unsubscribe Link"
              tooltip="Append an unsubscribe footer on non-OTP promotional emails."
              checked={Boolean(form.unsubscribeLink)}
              onChange={(v) => handleChange('unsubscribeLink', v)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Server}
          title="Email Logs"
          subtitle="View recent email delivery logs."
          flareColor="bg-violet-400/10"
          className="lg:col-span-7"
          headerRight={
            <button
              type="button"
              onClick={() => setLogsModalOpen(true)}
              className="h-[32px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-[11.5px] font-bold cursor-pointer transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
              <span>View All Logs</span>
            </button>
          }
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Sent',
                value: emailStats.sent,
                Icon: Mail,
                cardCls: 'bg-emerald-50/70 border-emerald-200/80',
                iconCls: 'text-emerald-600 bg-white',
              },
              {
                label: 'Delivered',
                value: emailStats.delivered,
                Icon: CheckCircle2,
                cardCls: 'bg-sky-50/70 border-sky-200/80',
                iconCls: 'text-sky-600 bg-white',
              },
              {
                label: 'Bounced',
                value: emailStats.bounced,
                Icon: AlertTriangle,
                cardCls: 'bg-amber-50/70 border-amber-200/80',
                iconCls: 'text-amber-500 bg-white',
              },
              {
                label: 'Failed',
                value: emailStats.failed,
                Icon: XCircle,
                cardCls: 'bg-rose-50/70 border-rose-200/80',
                iconCls: 'text-rose-500 bg-white',
              },
            ].map((s) => {
              const StatIcon = s.Icon;
              return (
                <div
                  key={s.label}
                  className={`p-3 rounded-2xl border ${s.cardCls} hover:-translate-y-0.5 hover:shadow-sm transition-all flex items-center gap-2.5`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-2xs ${s.iconCls}`}
                  >
                    <StatIcon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-black text-slate-900 leading-tight tabular-nums">
                      {Number(s.value).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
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

      {/* DNS Records Modal */}
      <ModalShell
        isOpen={dnsModalOpen}
        onClose={() => setDnsModalOpen(false)}
        title="DNS Authentication Records"
        subtitle={`Records for ${form.domain}`}
        icon={ShieldCheck}
        size="medium"
      >
        <div className="space-y-2.5 text-[12px]">
          {[
            { type: 'TXT (SPF)', name: form.domain, value: 'v=spf1 include:amazonses.com ~all' },
            { type: 'CNAME (DKIM)', name: `ses._domainkey.${form.domain}`, value: 'ses.dkim.amazonses.com' },
            { type: 'TXT (DMARC)', name: `_dmarc.${form.domain}`, value: 'v=DMARC1; p=quarantine;' },
          ].map((r) => (
            <div key={r.type} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
              <p className="font-black text-indigo-950">{r.type}</p>
              <p className="text-[11px] text-slate-500">Host: {r.name}</p>
              <p className="font-mono text-[11px] text-slate-800 bg-slate-50 px-2.5 py-1.5 rounded-lg break-all">
                {r.value}
              </p>
            </div>
          ))}
        </div>
      </ModalShell>

      {/* Email Logs Modal */}
      <ModalShell
        isOpen={logsModalOpen}
        onClose={() => setLogsModalOpen(false)}
        title="Recent Email Delivery Logs"
        subtitle="Latest outbound system emails"
        icon={Server}
        size="medium"
      >
        <div className="space-y-2 text-[12px]">
          {[
            { to: 'amit.sharma@gmail.com', template: 'User Registration (Welcome)', status: 'Delivered', time: '12 Dec 2026, 10:24 AM' },
            { to: 'priya.das@gmail.com', template: 'Email OTP', status: 'Delivered', time: '12 Dec 2026, 10:12 AM' },
            { to: 'old.mail@invalid.in', template: 'KYC Submission', status: 'Bounced', time: '11 Dec 2026, 06:40 PM' },
          ].map((log, i) => (
            <div
              key={i}
              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-slate-900">{log.to}</p>
                <p className="text-[11px] text-slate-500">{log.template}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                    log.status === 'Delivered'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {log.status}
                </span>
                <span className="text-[11px] text-slate-400">{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </ModalShell>

      {/* Template Add/Edit/View Modal */}
      <ModalShell
        isOpen={templateModal.open}
        onClose={() => setTemplateModal({ open: false, mode: 'add', item: null })}
        title={
          templateModal.mode === 'add'
            ? 'Add Email Template'
            : templateModal.mode === 'edit'
            ? 'Edit Email Template'
            : 'Template Preview'
        }
        icon={FileText}
        size="standard"
      >
        {templateModal.item && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                Event Name *
              </label>
              <input
                type="text"
                readOnly={templateModal.mode === 'view'}
                value={templateModal.item.eventName}
                onChange={(e) =>
                  setTemplateModal((p) => ({
                    ...p,
                    item: { ...p.item, eventName: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                Email Subject *
              </label>
              <input
                type="text"
                readOnly={templateModal.mode === 'view'}
                value={templateModal.item.subject}
                onChange={(e) =>
                  setTemplateModal((p) => ({
                    ...p,
                    item: { ...p.item, subject: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">
                Message Body
              </label>
              <textarea
                rows={4}
                readOnly={templateModal.mode === 'view'}
                value={templateModal.item.body || ''}
                onChange={(e) =>
                  setTemplateModal((p) => ({
                    ...p,
                    item: { ...p.item, body: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTemplateModal({ open: false, mode: 'add', item: null })}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              {templateModal.mode !== 'view' && (
                <button
                  type="button"
                  onClick={handleSaveTemplateModal}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
                >
                  Save Template
                </button>
              )}
            </div>
          </div>
        )}
      </ModalShell>
    </form>
  );
}
