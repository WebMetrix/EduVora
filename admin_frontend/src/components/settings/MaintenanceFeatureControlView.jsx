import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Settings,
  Megaphone,
  Layers,
  CalendarRange,
  SlidersHorizontal,
  History,
  Database,
  Plus,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  Clock,
  FileText,
  Save,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import ModalShell from '../common/ModalShell';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import { DEFAULT_MAINTENANCE_SETTINGS } from '../../redux/slices/settingsSlice';

const ANNOUNCEMENT_TYPES = [
  { label: 'Maintenance', value: 'Maintenance' },
  { label: 'Information', value: 'Information' },
  { label: 'Warning', value: 'Warning' },
];

const ANNOUNCEMENT_STATUSES = [
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const SCHEDULE_STATUSES = [
  { label: 'Scheduled', value: 'Scheduled' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Completed', value: 'Completed' },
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

function MaintenanceIllustration() {
  return (
    <div className="w-24 h-24 rounded-full bg-indigo-50/80 border border-indigo-100/80 flex items-center justify-center shrink-0 shadow-inner">
      <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
        <rect x="12" y="16" width="56" height="44" rx="6" fill="#fff" stroke="#6366F1" strokeWidth="2.5" />
        <path d="M12 26H68" stroke="#6366F1" strokeWidth="2" />
        <circle cx="19" cy="21" r="1.8" fill="#6366F1" />
        <circle cx="25" cy="21" r="1.8" fill="#6366F1" />
        <circle cx="31" cy="21" r="1.8" fill="#6366F1" />
        <path
          d="M32 36L48 52M48 36L32 52"
          stroke="#7C3AED"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="36" r="3" fill="#DDD6FE" stroke="#6366F1" strokeWidth="1.5" />
        <circle cx="48" cy="52" r="3" fill="#DDD6FE" stroke="#6366F1" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function ScheduleIllustration() {
  return (
    <div className="w-24 h-24 rounded-full bg-indigo-50/80 border border-indigo-100/80 flex items-center justify-center shrink-0 shadow-inner">
      <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
        <rect x="12" y="18" width="50" height="44" rx="7" fill="#fff" stroke="#6366F1" strokeWidth="2.5" />
        <path d="M12 29H62" stroke="#6366F1" strokeWidth="2" />
        <path d="M24 13V21M50 13V21" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="20" y="35" width="7" height="6" rx="1.5" fill="#EDE9FE" />
        <rect x="31" y="35" width="7" height="6" rx="1.5" fill="#EDE9FE" />
        <rect x="42" y="35" width="7" height="6" rx="1.5" fill="#EDE9FE" />
        <rect x="20" y="45" width="7" height="6" rx="1.5" fill="#EDE9FE" />
        <rect x="31" y="45" width="7" height="6" rx="1.5" fill="#EDE9FE" />
        <circle cx="56" cy="54" r="11" fill="#fff" stroke="#7C3AED" strokeWidth="2.5" />
        <path d="M56 49V54.5L60 57" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function MaintenanceFeatureControlView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_MAINTENANCE_SETTINGS, ...settings });
  const [error, setError] = useState('');
  const [cacheSpinning, setCacheSpinning] = useState(false);
  const [refreshSpinning, setRefreshSpinning] = useState(false);
  const [announcementModal, setAnnouncementModal] = useState({ open: false, mode: 'add', item: null });
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState(DEFAULT_MAINTENANCE_SETTINGS.scheduledMaintenance);

  useEffect(() => {
    setForm({ ...DEFAULT_MAINTENANCE_SETTINGS, ...settings });
    setError('');
  }, [settings]);

  const announcements = form.announcements || [];
  const features = form.features || [];
  const recentChanges = form.recentChanges || [];
  const scheduled = form.scheduledMaintenance || DEFAULT_MAINTENANCE_SETTINGS.scheduledMaintenance;

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === 'maintenanceMessage' && error) setError('');
  };

  const handleToggleFeature = (id, enabled) => {
    setForm((prev) => ({
      ...prev,
      features: (prev.features || []).map((f) => (f.id === id ? { ...f, enabled } : f)),
    }));
  };

  const openAddAnnouncement = () => {
    setAnnouncementModal({
      open: true,
      mode: 'add',
      item: {
        title: '',
        type: 'Information',
        status: 'Active',
        from: '15 Dec 2026',
        to: '22 Dec 2026',
        message: '',
      },
    });
  };

  const handleSaveAnnouncement = () => {
    const item = announcementModal.item;
    if (!item?.title?.trim()) {
      onToast?.('info', 'Please enter an announcement title.');
      return;
    }
    if (announcementModal.mode === 'add') {
      const nextId = announcements.reduce((m, a) => Math.max(m, a.id), 0) + 1;
      setForm((prev) => ({
        ...prev,
        announcements: [{ ...item, id: nextId }, ...(prev.announcements || [])],
      }));
      onToast?.('success', `Added announcement "${item.title}".`);
    } else {
      setForm((prev) => ({
        ...prev,
        announcements: (prev.announcements || []).map((a) => (a.id === item.id ? item : a)),
      }));
      onToast?.('success', `Updated announcement "${item.title}".`);
    }
    setAnnouncementModal({ open: false, mode: 'add', item: null });
  };

  const handleDeleteAnnouncement = (ann) => {
    setForm((prev) => ({
      ...prev,
      announcements: (prev.announcements || []).filter((a) => a.id !== ann.id),
    }));
    onToast?.('info', `Removed announcement "${ann.title}".`);
  };

  const handleSaveSchedule = () => {
    if (!scheduleDraft.title?.trim()) {
      onToast?.('info', 'Enter a scheduled maintenance title.');
      return;
    }
    setForm((prev) => ({ ...prev, scheduledMaintenance: scheduleDraft }));
    setScheduleModalOpen(false);
    onToast?.('success', `Updated scheduled maintenance: ${scheduleDraft.title}`);
  };

  const handleClearCache = () => {
    setCacheSpinning(true);
    setTimeout(() => {
      setCacheSpinning(false);
      onToast?.('success', 'Application cache cleared across configuration & catalog nodes.');
    }, 650);
  };

  const handleRefreshConfig = () => {
    setRefreshSpinning(true);
    setTimeout(() => {
      setRefreshSpinning(false);
      onToast?.('success', 'System configuration refreshed cleanly.');
    }, 650);
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!form.maintenanceMessage?.trim()) {
      setError('Maintenance message is required.');
      onToast?.('info', 'Please enter a maintenance message.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Maintenance & feature control settings saved.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_MAINTENANCE_SETTINGS, ...settings });
    setError('');
    onToast?.('info', 'Reverted unsaved maintenance & feature control changes.');
  };

  const typeBadge = (type) => {
    if (type === 'Maintenance') return 'bg-violet-50 text-violet-700 border-violet-200';
    if (type === 'Warning') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-sky-50 text-sky-700 border-sky-200';
  };

  const inputCls =
    'w-full h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 transition-all';

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Wrench className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Maintenance &amp; Feature Control
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage platform maintenance, feature availability and system-level controls for EduVora.
          </p>
        </div>
      </div>

      {/* Row 1: Maintenance Mode + System Announcement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Settings}
          title="Maintenance Mode"
          subtitle="Enable maintenance mode to temporarily restrict platform access."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 w-full space-y-2.5">
              <div className="max-w-[270px]">
                <SettingsToggleSwitch
                  label="Maintenance Mode"
                  checked={Boolean(form.maintenanceMode)}
                  onChange={(v) => handleChange('maintenanceMode', v)}
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-800 mb-1.5">
                  Maintenance Message <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.maintenanceMessage}
                  onChange={(e) => handleChange('maintenanceMessage', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200/90 bg-white text-[12px] font-medium text-slate-700 leading-relaxed focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 resize-none"
                />
                {error && <p className="text-[11px] font-semibold text-rose-500 mt-1">{error}</p>}
              </div>
            </div>

            <div className="hidden sm:flex justify-center">
              <MaintenanceIllustration />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Megaphone}
          title="System Announcement"
          subtitle="Display important announcements to all users."
          flareColor="bg-violet-400/10"
          className="lg:col-span-7"
          headerRight={
            <button
              type="button"
              onClick={openAddAnnouncement}
              className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Announcement</span>
            </button>
          }
        >
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">From</th>
                  <th className="py-2.5 px-3">To</th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {announcements.map((ann, idx) => (
                  <tr key={ann.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{ann.title}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${typeBadge(ann.type)}`}>
                        {ann.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                          ann.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {ann.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 font-medium whitespace-nowrap">{ann.from}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-medium whitespace-nowrap">{ann.to}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAnnouncementModal({ open: true, mode: 'view', item: ann })}
                          className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                          title="View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setAnnouncementModal({ open: true, mode: 'edit', item: { ...ann } })}
                          className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAnnouncement(ann)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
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

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-3 rounded-2xl border border-slate-200/80 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-black text-slate-900 truncate">{ann.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {ann.from} – {ann.to}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${typeBadge(ann.type)}`}>
                    {ann.type}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      ann.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {ann.status}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setAnnouncementModal({ open: true, mode: 'edit', item: { ...ann } })}
                      className="text-indigo-600"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(ann)}
                      className="text-rose-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Feature Control + Scheduled Maintenance & System Config Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Layers}
          title="Feature Control"
          subtitle="Enable or disable platform features and modules."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-6"
        >
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                  <th className="py-2.5 px-3 w-9">#</th>
                  <th className="py-2.5 px-3">Feature / Module</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {features.map((feat, idx) => (
                  <tr key={feat.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-2 px-3 font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2 px-3 font-bold text-slate-800 whitespace-nowrap">{feat.name}</td>
                    <td className="py-2 px-3 text-slate-500 font-medium text-[11.5px]">{feat.description}</td>
                    <td className="py-1.5 px-3">
                      <div className="flex justify-end">
                        <SettingsToggleSwitch
                          compact
                          checked={Boolean(feat.enabled)}
                          onChange={(val) => handleToggleFeature(feat.id, val)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Feature List */}
          <div className="sm:hidden divide-y divide-slate-100">
            {features.map((feat) => (
              <div key={feat.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-slate-800">{feat.name}</p>
                  <p className="text-[11px] text-slate-500">{feat.description}</p>
                </div>
                <SettingsToggleSwitch
                  compact
                  checked={Boolean(feat.enabled)}
                  onChange={(val) => handleToggleFeature(feat.id, val)}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5">
          <SectionCard
            icon={CalendarRange}
            title="Scheduled Maintenance"
            subtitle="Plan a future maintenance window."
            flareColor="bg-violet-400/10"
            headerRight={
              <button
                type="button"
                onClick={() => {
                  setScheduleDraft({ ...scheduled });
                  setScheduleModalOpen(true);
                }}
                className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Maintenance</span>
              </button>
            }
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2 text-[12px] flex-1">
                <div className="grid grid-cols-[125px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Maintenance Title</span>
                  <span className="text-slate-400">:</span>
                  <span className="font-semibold text-slate-700">{scheduled.title}</span>
                </div>
                <div className="grid grid-cols-[125px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Start Date &amp; Time</span>
                  <span className="text-slate-400">:</span>
                  <span className="font-semibold text-slate-700">{scheduled.startDateTime}</span>
                </div>
                <div className="grid grid-cols-[125px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">End Date &amp; Time</span>
                  <span className="text-slate-400">:</span>
                  <span className="font-semibold text-slate-700">{scheduled.endDateTime}</span>
                </div>
                <div className="grid grid-cols-[125px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Status</span>
                  <span className="text-slate-400">:</span>
                  <span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-violet-50 text-violet-700 border border-violet-200">
                      {scheduled.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex justify-center">
                <ScheduleIllustration />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={SlidersHorizontal}
            title="System Configuration Controls"
            subtitle="Manage additional platform-level controls and limits."
            flareColor="bg-sky-400/10"
            className="flex-1"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <div className="divide-y divide-slate-100">
                <SettingsToggleSwitch
                  compact
                  label="Auto Package Activation"
                  tooltip="Activate user package automatically on confirmed webhook."
                  checked={Boolean(form.autoPackageActivation)}
                  onChange={(v) => handleChange('autoPackageActivation', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Auto Commission Calculation"
                  tooltip="Credit L1/L2 commission automatically on purchase."
                  checked={Boolean(form.autoCommissionCalculation)}
                  onChange={(v) => handleChange('autoCommissionCalculation', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Auto Rank Update"
                  tooltip="Evaluate and upgrade ranks automatically."
                  checked={Boolean(form.autoRankUpdate)}
                  onChange={(v) => handleChange('autoRankUpdate', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Allow Withdrawal Requests"
                  tooltip="Allow members to raise wallet payout requests."
                  checked={Boolean(form.allowWithdrawalRequests)}
                  onChange={(v) => handleChange('allowWithdrawalRequests', v)}
                />
              </div>

              <div className="divide-y divide-slate-100">
                <SettingsToggleSwitch
                  compact
                  label="Enable Lead Capture (Future)"
                  tooltip="Future module flag for lead funnel capture."
                  checked={Boolean(form.enableLeadCapture)}
                  onChange={(v) => handleChange('enableLeadCapture', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Enable Subscription (Future)"
                  tooltip="Future recurring subscription billing toggle."
                  checked={Boolean(form.enableSubscription)}
                  onChange={(v) => handleChange('enableSubscription', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Enable Support Module (Future)"
                  tooltip="Future in-app helpdesk ticket system."
                  checked={Boolean(form.enableSupportModule)}
                  onChange={(v) => handleChange('enableSupportModule', v)}
                />
                <SettingsToggleSwitch
                  compact
                  label="Enable API Access (Future)"
                  tooltip="Future external partner API token access."
                  checked={Boolean(form.enableApiAccess)}
                  onChange={(v) => handleChange('enableApiAccess', v)}
                />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Row 3: Recent Maintenance & Feature Changes + Application Cache & Refresh */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={History}
          title="Recent Maintenance & Feature Changes"
          subtitle="View the latest updates to maintenance settings and feature controls."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-8"
          headerRight={
            <button
              type="button"
              onClick={() => onViewHistory?.()}
              className="h-[34px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-indigo-950 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              View All History
            </button>
          }
        >
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                  <th className="py-2.5 px-3 w-9">#</th>
                  <th className="py-2.5 px-3">Change Details</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Updated By</th>
                  <th className="py-2.5 px-3">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {recentChanges.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{item.details}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border whitespace-nowrap ${
                          item.category === 'Feature Control'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : 'bg-violet-50 text-violet-700 border-violet-200'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700">{item.updatedBy}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-600 whitespace-nowrap">{item.dateTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:hidden space-y-2">
            {recentChanges.map((item) => (
              <div key={item.id} className="p-3 rounded-xl border border-slate-200/80 bg-white space-y-1">
                <p className="text-[12px] font-bold text-slate-800">{item.details}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{item.category}</span>
                  <span>{item.dateTime}</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={Database}
          title="Application Cache & Refresh"
          subtitle="Clear cache and refresh system data when required."
          flareColor="bg-violet-400/10"
          className="lg:col-span-4"
        >
          <div className="flex flex-col justify-center gap-3 h-full">
            <button
              type="button"
              onClick={handleClearCache}
              className="w-full h-[40px] inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12.5px] font-bold shadow-2xs cursor-pointer transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${cacheSpinning ? 'animate-spin' : ''}`} />
              <span>Clear Application Cache</span>
            </button>
            <button
              type="button"
              onClick={handleRefreshConfig}
              className="w-full h-[40px] inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12.5px] font-bold shadow-2xs cursor-pointer transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${refreshSpinning ? 'animate-spin' : ''}`} />
              <span>Refresh Configuration</span>
            </button>
          </div>
        </SectionCard>
      </div>

      {/* Footer Bar */}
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
            onClick={() => onViewHistory?.()}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Configuration History</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-end">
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

      {/* Add/Edit/View Announcement Modal */}
      <ModalShell
        isOpen={announcementModal.open}
        onClose={() => setAnnouncementModal({ open: false, mode: 'add', item: null })}
        title={
          announcementModal.mode === 'add'
            ? 'Add System Announcement'
            : announcementModal.mode === 'edit'
            ? 'Edit System Announcement'
            : 'Announcement Details'
        }
        icon={Megaphone}
        size="standard"
      >
        {announcementModal.item && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Title *</label>
              <input
                type="text"
                readOnly={announcementModal.mode === 'view'}
                value={announcementModal.item.title}
                onChange={(e) =>
                  setAnnouncementModal((p) => ({ ...p, item: { ...p.item, title: e.target.value } }))
                }
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Type</label>
                <CustomSelect
                  options={ANNOUNCEMENT_TYPES}
                  value={announcementModal.item.type}
                  onChange={(v) =>
                    announcementModal.mode !== 'view' &&
                    setAnnouncementModal((p) => ({ ...p, item: { ...p.item, type: v } }))
                  }
                  buttonClassName="w-full h-[36px] flex items-center justify-between px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Status</label>
                <CustomSelect
                  options={ANNOUNCEMENT_STATUSES}
                  value={announcementModal.item.status}
                  onChange={(v) =>
                    announcementModal.mode !== 'view' &&
                    setAnnouncementModal((p) => ({ ...p, item: { ...p.item, status: v } }))
                  }
                  buttonClassName="w-full h-[36px] flex items-center justify-between px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold cursor-pointer"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">From Date</label>
                <input
                  type="text"
                  readOnly={announcementModal.mode === 'view'}
                  value={announcementModal.item.from}
                  onChange={(e) =>
                    setAnnouncementModal((p) => ({ ...p, item: { ...p.item, from: e.target.value } }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-slate-800 mb-1">To Date</label>
                <input
                  type="text"
                  readOnly={announcementModal.mode === 'view'}
                  value={announcementModal.item.to}
                  onChange={(e) =>
                    setAnnouncementModal((p) => ({ ...p, item: { ...p.item, to: e.target.value } }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Message</label>
              <textarea
                rows={3}
                readOnly={announcementModal.mode === 'view'}
                value={announcementModal.item.message || ''}
                onChange={(e) =>
                  setAnnouncementModal((p) => ({ ...p, item: { ...p.item, message: e.target.value } }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-indigo-400 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAnnouncementModal({ open: false, mode: 'add', item: null })}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              {announcementModal.mode !== 'view' && (
                <button
                  type="button"
                  onClick={handleSaveAnnouncement}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
                >
                  Save Announcement
                </button>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Schedule Maintenance Modal */}
      <ModalShell
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Schedule Maintenance Window"
        icon={CalendarRange}
        size="standard"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Maintenance Title *</label>
            <input
              type="text"
              value={scheduleDraft.title}
              onChange={(e) => setScheduleDraft((p) => ({ ...p, title: e.target.value }))}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Start Date &amp; Time</label>
              <input
                type="text"
                value={scheduleDraft.startDateTime}
                onChange={(e) => setScheduleDraft((p) => ({ ...p, startDateTime: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-slate-800 mb-1">End Date &amp; Time</label>
              <input
                type="text"
                value={scheduleDraft.endDateTime}
                onChange={(e) => setScheduleDraft((p) => ({ ...p, endDateTime: e.target.value }))}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-slate-800 mb-1">Status</label>
            <CustomSelect
              options={SCHEDULE_STATUSES}
              value={scheduleDraft.status}
              onChange={(v) => setScheduleDraft((p) => ({ ...p, status: v }))}
              buttonClassName="w-full h-[36px] flex items-center justify-between px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold cursor-pointer"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveSchedule}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Save Schedule
            </button>
          </div>
        </div>
      </ModalShell>
    </form>
  );
}
