import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  MessageSquareText,
  SlidersHorizontal,
  Bell,
  Keyboard,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Server,
  ChevronDown,
  Copy,
  Check,
  Plus,
  Pencil,
  Trash2,
  Save,
  RotateCcw,
  Volume2,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  SUPPORT_API_URL,
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  DEFAULT_AGENT_SETTINGS,
} from '../config/env';
import { useI18n } from '../i18n/I18nContext';
import {
  isDesktopNotificationSupported,
  requestDesktopPermission,
  triggerSupportAlert,
} from '../utils/alerts';
import {
  buildProHtmlSignature,
  isHtmlString,
  sanitizeSignatureHtml,
} from '../utils/signatureTemplate';

const ICON_MAP = {
  User,
  MessageSquareText,
  SlidersHorizontal,
  Bell,
  Keyboard,
};

const FALLBACK_TONE = {
  dot: '#94a3b8',
  bg: '#f1f5f9',
  border: '#e2e8f0',
  text: '#334155',
};

const NOTIF_CHANNELS = ['desktop', 'email', 'sound'];

function buildSafeSettings(incoming) {
  const base = DEFAULT_AGENT_SETTINGS || {};
  const src = incoming || {};

  return {
    agentId: src.agentId || '',
    displayAgentId: src.displayAgentId || '',
    displayName: src.displayName || '',
    roleTitle: src.roleTitle || '',
    email: src.email || '',
    availability: src.availability || base.availability || 'online',
    oooEnabled: Boolean(src.oooEnabled ?? base.oooEnabled ?? false),
    oooMessage: src.oooMessage ?? base.oooMessage ?? '',
    signature: src.signature ?? base.signature ?? '',
    enterToSend: Boolean(src.enterToSend ?? base.enterToSend ?? false),
    autoAssignOnReply: Boolean(src.autoAssignOnReply ?? base.autoAssignOnReply ?? true),
    includeSignatureByDefault: Boolean(
      src.includeSignatureByDefault ?? base.includeSignatureByDefault ?? true
    ),
    defaultTab: src.defaultTab || base.defaultTab || 'tickets',
    ticketSort: src.ticketSort || base.ticketSort || 'newest',
    autoRefreshSec: String(src.autoRefreshSec ?? base.autoRefreshSec ?? '60'),
    compactQueue: Boolean(src.compactQueue ?? base.compactQueue ?? false),
    language: src.language || base.language || 'en',
    notifications: {
      newTicket: {
        desktop: true,
        email: true,
        sound: true,
        ...(base.notifications?.newTicket || {}),
        ...(src.notifications?.newTicket || {}),
      },
      customerReply: {
        desktop: true,
        email: false,
        sound: true,
        ...(base.notifications?.customerReply || {}),
        ...(src.notifications?.customerReply || {}),
      },
      slaWarning: {
        desktop: true,
        email: true,
        sound: true,
        ...(base.notifications?.slaWarning || {}),
        ...(src.notifications?.slaWarning || {}),
      },
      mentions: {
        desktop: true,
        email: false,
        sound: false,
        ...(base.notifications?.mentions || {}),
        ...(src.notifications?.mentions || {}),
      },
    },
    macros: Array.isArray(src.macros)
      ? src.macros
      : Array.isArray(base.macros)
      ? base.macros
      : [],
  };
}

function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#5D1CF5]/30 disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-[#5D1CF5]' : 'bg-slate-200'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function SettingsPage({
  backendConnected = false,
  onRefreshAll,
  settings,
  meta = {},
  isLoading = false,
  isSaving = false,
  error = '',
  onSaveSettings,
}) {
  const { t, tRaw } = useI18n();
  const endpoints = tRaw('settings.endpoints') || [];

  const toneStyles = meta.toneStyles || {};
  const defaultTone = toneStyles.slate || FALLBACK_TONE;

  const availabilityOptions = useMemo(
    () =>
      (meta.availabilityOptions || []).map((opt) => ({
        ...opt,
        colors: toneStyles[opt.tone] || defaultTone,
      })),
    [meta.availabilityOptions, toneStyles, defaultTone]
  );

  const navSections = useMemo(
    () =>
      (meta.navSections || []).map((sec) => ({
        ...sec,
        icon: ICON_MAP[sec.icon] || SlidersHorizontal,
      })),
    [meta.navSections]
  );

  const shortcuts = meta.shortcuts || [];
  const notifRows = meta.notifRows || [];

  const baseline = useMemo(() => buildSafeSettings(settings), [settings]);

  const [activeSection, setActiveSection] = useState('profile');
  const [form, setForm] = useState(baseline);
  const [toast, setToast] = useState('');
  const [isTestingConn, setIsTestingConn] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() =>
    isDesktopNotificationSupported() ? Notification.permission : 'unsupported'
  );

  const [copiedMacroId, setCopiedMacroId] = useState(null);
  const [editingMacroId, setEditingMacroId] = useState(null);
  const [showMacroForm, setShowMacroForm] = useState(false);
  const [macroDraft, setMacroDraft] = useState({ shortcut: '', title: '', body: '' });

  useEffect(() => {
    setForm(baseline);
  }, [baseline]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(baseline),
    [form, baseline]
  );

  const currentStatus =
    availabilityOptions.find((opt) => opt.id === form.availability) ||
    availabilityOptions[0] || {
      label: form.availability || t('settings.defaultStatus'),
      colors: toneStyles.emerald || defaultTone,
    };

  const handleSave = async () => {
    if (!onSaveSettings) return;
    try {
      await onSaveSettings(form);
      setToast(t('settings.toasts.saved'));
    } catch {
      // Error displays in banner
    }
  };

  const handleReset = () => {
    setForm(baseline);
    setToast(t('settings.toasts.discarded'));
  };

  const handleRestoreEnvDefaults = () => {
    const envBase = buildSafeSettings({});
    setForm((prev) => ({
      ...envBase,
      agentId: prev.agentId,
      displayAgentId: prev.displayAgentId,
      displayName: prev.displayName,
      roleTitle: prev.roleTitle,
      email: prev.email,
    }));
    setToast(t('settings.toasts.defaultsLoaded'));
  };

  const handleTestConnection = async () => {
    setIsTestingConn(true);
    try {
      await onRefreshAll?.();
      setToast(
        backendConnected
          ? t('settings.toasts.connVerified')
          : t('settings.toasts.connAttempted')
      );
    } finally {
      setTimeout(() => setIsTestingConn(false), 450);
    }
  };

  const handleLoadHtmlSignature = () => {
    setForm((prev) => ({
      ...prev,
      signature: buildProHtmlSignature({
        displayName: prev.displayName || 'EduVora Support Team',
        roleTitle: prev.roleTitle || 'Customer Support Specialist',
        email: prev.email || SUPPORT_EMAIL || '',
        hours: SUPPORT_HOURS || 'Mon – Sat, 9:30 AM – 7:00 PM IST',
      }),
    }));
  };

  const handleEnableDesktopAlerts = async () => {
    const permission = await requestDesktopPermission();
    setNotifPermission(permission);
  };

  const handleTestAlert = async () => {
    const permission = await requestDesktopPermission();
    setNotifPermission(permission);

    triggerSupportAlert({
      eventKey: 'newTicket',
      title: t('settings.notifications.live.testTitle'),
      body: t('settings.notifications.live.testBody'),
      tag: 'eduvora-test-alert',
      settings: form,
      force: true,
    });

    if (permission === 'granted') {
      setToast(t('settings.toasts.testAlert'));
    } else if (permission === 'denied') {
      setToast(t('settings.toasts.testAlertBlocked'));
    } else {
      setToast(t('settings.toasts.testAlertSoundOnly'));
    }
  };

  const toggleNotif = (eventKey, channel) => {
    const nextVal = !form.notifications[eventKey]?.[channel];
    if (channel === 'desktop' && nextVal) {
      requestDesktopPermission().then((perm) => setNotifPermission(perm));
    }

    setForm((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [eventKey]: {
          ...prev.notifications[eventKey],
          [channel]: nextVal,
        },
      },
    }));
  };

  const openNewMacro = () => {
    setEditingMacroId(null);
    setMacroDraft({ shortcut: '/', title: '', body: '' });
    setShowMacroForm(true);
  };

  const openEditMacro = (macro) => {
    setEditingMacroId(macro.id);
    setMacroDraft({
      shortcut: macro.shortcut,
      title: macro.title,
      body: macro.body,
    });
    setShowMacroForm(true);
  };

  const handleSaveMacro = () => {
    const title = macroDraft.title.trim();
    const body = macroDraft.body.trim();
    if (!title || !body) return;

    const rawShortcut =
      macroDraft.shortcut.trim() || `/${title.toLowerCase().replace(/\s+/g, '-')}`;
    const shortcut = rawShortcut.startsWith('/') ? rawShortcut : `/${rawShortcut}`;

    if (editingMacroId) {
      setForm((prev) => ({
        ...prev,
        macros: prev.macros.map((m) =>
          m.id === editingMacroId ? { ...m, shortcut, title, body } : m
        ),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        macros: [...prev.macros, { id: `m_${Date.now()}`, shortcut, title, body }],
      }));
    }

    setShowMacroForm(false);
    setEditingMacroId(null);
    setMacroDraft({ shortcut: '', title: '', body: '' });
  };

  const handleDeleteMacro = (id) => {
    setForm((prev) => ({
      ...prev,
      macros: prev.macros.filter((m) => m.id !== id),
    }));
  };

  const handleCopyMacro = (macro) => {
    navigator.clipboard?.writeText(macro.body);
    setCopiedMacroId(macro.id);
    setTimeout(() => setCopiedMacroId(null), 1800);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-[#ECEAF6] p-12 shadow-xs flex items-center justify-center gap-2.5 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
        <span>{t('settings.loading')}</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#ECEAF6] p-5 sm:p-6 shadow-xs space-y-5">
      {/* Top Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900">{t('settings.title')}</h1>
            <span
              style={{
                backgroundColor: currentStatus.colors.bg,
                borderColor: currentStatus.colors.border,
                color: currentStatus.colors.text,
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
            >
              <span
                style={{ backgroundColor: currentStatus.colors.dot }}
                className="w-1.5 h-1.5 rounded-full"
              />
              {currentStatus.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{t('settings.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              backendConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {backendConnected ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            {backendConnected ? t('settings.connected') : t('settings.notReachable')}
          </span>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isTestingConn}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTestingConn ? 'animate-spin' : ''}`} />
            {t('settings.testConnection')}
          </button>
        </div>
      </div>

      {/* Horizontal Pill Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-100">
        {navSections.map((sec) => {
          const Icon = sec.icon;
          const active = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 mb-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? 'bg-[#5D1CF5] text-white'
                  : 'bg-[#F3EEFF] text-[#5D1CF5] hover:bg-purple-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="p-0.5 text-emerald-600 hover:text-emerald-800"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TAB 1: PROFILE & AVAILABILITY */}
      {activeSection === 'profile' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t('settings.profile.identityTitle')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('settings.profile.identitySubtitle')}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('settings.profile.displayName')}
                </label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  placeholder={t('settings.profile.displayNamePlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('settings.profile.roleTitle')}
                </label>
                <input
                  type="text"
                  value={form.roleTitle}
                  onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                  placeholder={t('settings.profile.roleTitlePlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('settings.profile.agentId')}
                </label>
                <input
                  type="text"
                  readOnly
                  value={form.displayAgentId || form.agentId || t('common.dash')}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] bg-[#F8F7FC] text-slate-500 text-sm cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('settings.profile.agentEmail')}
                </label>
                <input
                  type="text"
                  readOnly
                  value={form.email || SUPPORT_EMAIL || t('common.dash')}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] bg-[#F8F7FC] text-slate-500 text-sm cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t('settings.profile.availabilityTitle')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('settings.profile.availabilitySubtitle')}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {availabilityOptions.map((opt) => {
                const selected = form.availability === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, availability: opt.id })}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                      selected
                        ? 'border-[#5D1CF5] ring-1 ring-[#5D1CF5] bg-[#FCFBFF]'
                        : 'border-[#ECEAF6] hover:border-purple-200'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: opt.colors.dot }}
                      className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">{opt.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {t('settings.profile.oooTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t('settings.profile.oooSubtitle')}
                  </p>
                </div>
                <Toggle
                  checked={form.oooEnabled}
                  onChange={(val) => setForm({ ...form, oooEnabled: val })}
                  label={t('settings.profile.oooAria')}
                />
              </div>
              {form.oooEnabled && (
                <textarea
                  rows={3}
                  value={form.oooMessage}
                  onChange={(e) => setForm({ ...form, oooMessage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ECEAF6] text-xs focus:outline-none focus:border-[#5D1CF5] resize-none"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REPLIES & MACROS */}
      {activeSection === 'replies' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t('settings.replies.signatureTitle')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('settings.replies.signatureSubtitle')}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('settings.replies.signatureLabel')}
                  </label>
                  <button
                    type="button"
                    onClick={handleLoadHtmlSignature}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5D1CF5] hover:underline"
                  >
                    <Sparkles className="w-3 h-3" />
                    Load Pro HTML Template
                  </button>
                </div>
                <textarea
                  rows={7}
                  value={form.signature}
                  onChange={(e) => setForm({ ...form, signature: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ECEAF6] text-xs font-mono focus:outline-none focus:border-[#5D1CF5] resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('settings.replies.previewLabel')}
                </label>
                <div className="min-h-[168px] max-h-[240px] overflow-y-auto p-4 rounded-xl bg-white border border-[#ECEAF6] text-xs text-slate-700">
                  {!form.signature ? (
                    <span className="text-slate-400">{t('settings.replies.noSignature')}</span>
                  ) : isHtmlString(form.signature) ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSignatureHtml(form.signature),
                      }}
                    />
                  ) : (
                    <div className="whitespace-pre-line leading-relaxed">{form.signature}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {t('settings.replies.attachSignatureTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t('settings.replies.attachSignatureDesc')}
                  </p>
                </div>
                <Toggle
                  checked={form.includeSignatureByDefault}
                  onChange={(v) => setForm({ ...form, includeSignatureByDefault: v })}
                  label={t('settings.replies.attachSignatureTitle')}
                />
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {t('settings.replies.enterToSendTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t('settings.replies.enterToSendDesc')}
                  </p>
                </div>
                <Toggle
                  checked={form.enterToSend}
                  onChange={(v) => setForm({ ...form, enterToSend: v })}
                  label={t('settings.replies.enterToSendTitle')}
                />
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {t('settings.replies.autoAssignTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t('settings.replies.autoAssignDesc')}
                  </p>
                </div>
                <Toggle
                  checked={form.autoAssignOnReply}
                  onChange={(v) => setForm({ ...form, autoAssignOnReply: v })}
                  label={t('settings.replies.autoAssignTitle')}
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {t('settings.replies.macrosTitle')}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t('settings.replies.macrosSubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={openNewMacro}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> {t('settings.replies.addMacro')}
              </button>
            </div>

            {showMacroForm && (
              <div className="p-4 rounded-xl border border-purple-200 bg-[#FCFBFF] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={macroDraft.shortcut}
                    onChange={(e) => setMacroDraft({ ...macroDraft, shortcut: e.target.value })}
                    placeholder={t('settings.replies.shortcutPlaceholder')}
                    className="px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs focus:outline-none focus:border-[#5D1CF5]"
                  />
                  <input
                    type="text"
                    value={macroDraft.title}
                    onChange={(e) => setMacroDraft({ ...macroDraft, title: e.target.value })}
                    placeholder={t('settings.replies.titlePlaceholder')}
                    className="px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs focus:outline-none focus:border-[#5D1CF5]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={macroDraft.body}
                  onChange={(e) => setMacroDraft({ ...macroDraft, body: e.target.value })}
                  placeholder={t('settings.replies.bodyPlaceholder')}
                  className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs focus:outline-none focus:border-[#5D1CF5] resize-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMacroForm(false);
                      setEditingMacroId(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-[#ECEAF6] bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    {t('settings.replies.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveMacro}
                    className="px-3.5 py-1.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-xs font-semibold"
                  >
                    {editingMacroId
                      ? t('settings.replies.updateMacro')
                      : t('settings.replies.saveMacro')}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {form.macros.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  {t('settings.replies.emptyMacros')}
                </p>
              ) : (
                form.macros.map((macro) => (
                  <div
                    key={macro.id}
                    className="p-3.5 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="px-2 py-0.5 rounded-md bg-[#F3EEFF] text-[#5D1CF5] text-[11px] font-bold">
                          {macro.shortcut}
                        </code>
                        <span className="text-xs font-bold text-slate-900">{macro.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{macro.body}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => handleCopyMacro(macro)}
                        title={t('settings.replies.copyMacroTitle')}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-[#F3EEFF] hover:text-[#5D1CF5]"
                      >
                        {copiedMacroId === macro.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditMacro(macro)}
                        title={t('settings.replies.editMacroTitle')}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-[#F3EEFF] hover:text-[#5D1CF5]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMacro(macro.id)}
                        title={t('settings.replies.deleteMacroTitle')}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WORKSPACE & QUEUE */}
      {activeSection === 'workspace' && (
        <div className="space-y-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">{t('settings.workspace.title')}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t('settings.workspace.subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('settings.workspace.defaultStartPage')}
              </label>
              <select
                value={form.defaultTab}
                onChange={(e) => setForm({ ...form, defaultTab: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-sm focus:outline-none focus:border-[#5D1CF5]"
              >
                <option value="dashboard">{t('settings.workspace.pages.dashboard')}</option>
                <option value="tickets">{t('settings.workspace.pages.tickets')}</option>
                <option value="kb">{t('settings.workspace.pages.kb')}</option>
                <option value="customers">{t('settings.workspace.pages.customers')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('settings.workspace.defaultTicketSort')}
              </label>
              <select
                value={form.ticketSort}
                onChange={(e) => setForm({ ...form, ticketSort: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-sm focus:outline-none focus:border-[#5D1CF5]"
              >
                <option value="newest">{t('settings.workspace.sortOptions.newest')}</option>
                <option value="oldest">{t('settings.workspace.sortOptions.oldest')}</option>
                <option value="priority">{t('settings.workspace.sortOptions.priority')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('settings.workspace.autoRefresh')}
              </label>
              <select
                value={form.autoRefreshSec}
                onChange={(e) => setForm({ ...form, autoRefreshSec: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-sm focus:outline-none focus:border-[#5D1CF5]"
              >
                <option value="0">{t('settings.workspace.refreshOptions.manual')}</option>
                <option value="30">{t('settings.workspace.refreshOptions.30')}</option>
                <option value="60">{t('settings.workspace.refreshOptions.60')}</option>
                <option value="300">{t('settings.workspace.refreshOptions.300')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('settings.workspace.language')}
              </label>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-sm focus:outline-none focus:border-[#5D1CF5]"
              >
                <option value="en">{t('settings.workspace.languages.en')}</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {t('settings.workspace.compactTitle')}
              </p>
              <p className="text-[11px] text-slate-500">
                {t('settings.workspace.compactDesc')}
              </p>
            </div>
            <Toggle
              checked={form.compactQueue}
              onChange={(v) => setForm({ ...form, compactQueue: v })}
              label={t('settings.workspace.compactTitle')}
            />
          </div>
        </div>
      )}

      {/* TAB 4: NOTIFICATIONS */}
      {activeSection === 'notifications' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t('settings.notifications.title')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('settings.notifications.subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {notifPermission === 'default' && (
                <button
                  type="button"
                  onClick={handleEnableDesktopAlerts}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#ECEAF6] bg-white hover:bg-[#F8F7FC] text-slate-700 text-xs font-semibold"
                >
                  <Bell className="w-3.5 h-3.5 text-[#5D1CF5]" />
                  {t('settings.notifications.enableDesktop')}
                </button>
              )}
              <button
                type="button"
                onClick={handleTestAlert}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold"
              >
                <Volume2 className="w-3.5 h-3.5" /> {t('settings.notifications.testAlert')}
              </button>
            </div>
          </div>

          {notifPermission === 'denied' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{t('settings.notifications.permissionBlocked')}</span>
            </div>
          )}

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  <th className="py-2.5 pr-4">{t('settings.notifications.eventHeader')}</th>
                  {NOTIF_CHANNELS.map((ch) => (
                    <th key={ch} className="py-2.5 px-3 text-center">
                      {t(`settings.notifications.channels.${ch}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {notifRows.map((row) => (
                  <tr key={row.key}>
                    <td className="py-3.5 pr-4">
                      <p className="text-xs font-semibold text-slate-900">{row.label}</p>
                      <p className="text-[11px] text-slate-500">{row.desc}</p>
                    </td>
                    {NOTIF_CHANNELS.map((ch) => (
                      <td key={ch} className="py-3.5 px-3 text-center">
                        <div className="inline-flex justify-center">
                          <Toggle
                            checked={!!form.notifications[row.key]?.[ch]}
                            onChange={() => toggleNotif(row.key, ch)}
                            label={`${row.label} ${t(`settings.notifications.channels.${ch}`)}`}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:hidden space-y-3">
            {notifRows.map((row) => (
              <div
                key={row.key}
                className="p-3.5 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF] space-y-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">{row.label}</p>
                  <p className="text-[11px] text-slate-500">{row.desc}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  {NOTIF_CHANNELS.map((ch) => (
                    <div key={ch} className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-600">
                        {t(`settings.notifications.channels.${ch}`)}
                      </span>
                      <Toggle
                        checked={!!form.notifications[row.key]?.[ch]}
                        onChange={() => toggleNotif(row.key, ch)}
                        label={`${row.label} ${t(`settings.notifications.channels.${ch}`)}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SHORTCUTS & SYNC */}
      {activeSection === 'sync' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t('settings.sync.shortcutsTitle')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('settings.sync.shortcutsSubtitle')}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {shortcuts.map((sc) => (
                <div
                  key={sc.desc}
                  className="p-3 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF] flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-slate-700">{sc.desc}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {sc.keys.map((k) => (
                      <kbd
                        key={k}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shadow-2xs"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF]">
                <span className="text-slate-400 block">{t('settings.supportEmailLabel')}</span>
                <span className="font-semibold text-slate-900 mt-0.5 block break-all">
                  {SUPPORT_EMAIL || t('common.dash')}
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF]">
                <span className="text-slate-400 block">{t('settings.supportHoursLabel')}</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {SUPPORT_HOURS || t('common.dash')}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#ECEAF6] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDiagnostics((s) => !s)}
                className="w-full px-4 py-3 bg-[#FCFBFF] flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 hover:bg-[#F8F7FC]"
              >
                <span className="inline-flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#5D1CF5]" />
                  {t('settings.endpointsTitle')}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    showDiagnostics ? 'rotate-180 text-[#5D1CF5]' : ''
                  }`}
                />
              </button>

              {showDiagnostics && (
                <div className="border-t border-[#ECEAF6] divide-y divide-slate-100 bg-white">
                  <div className="px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-slate-50/60">
                    <span className="text-slate-500">{t('settings.baseUrlLabel')}</span>
                    <code className="text-[#5D1CF5] font-semibold break-all">
                      {SUPPORT_API_URL}
                    </code>
                  </div>
                  {endpoints.map((ep) => (
                    <div
                      key={`${ep.method}-${ep.path}`}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md font-bold bg-[#F3EEFF] text-[#5D1CF5] text-[10px] shrink-0">
                          {ep.method}
                        </span>
                        <code className="font-semibold text-slate-800 truncate">{ep.path}</code>
                      </div>
                      <span className="text-slate-500">{ep.desc}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Card Footer Actions */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleRestoreEnvDefaults}
          disabled={isSaving}
          className="text-xs font-semibold text-slate-500 hover:text-[#5D1CF5] text-left disabled:opacity-50"
        >
          {t('settings.actions.restoreDefaults')}
        </button>

        <div className="flex items-center justify-end gap-2">
          {isDirty && (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-slate-700 hover:bg-slate-50 text-xs font-semibold disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {t('settings.actions.reset')}
            </button>
          )}
          <button
            type="button"
            disabled={!isDirty || isSaving || !onSaveSettings}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? t('settings.actions.saving') : t('settings.actions.saveChanges')}
          </button>
        </div>
      </div>
    </div>
  );
}