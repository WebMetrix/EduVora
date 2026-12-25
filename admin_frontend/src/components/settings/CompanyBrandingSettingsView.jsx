import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  Image as ImageIcon,
  Palette,
  FileText,
  Monitor,
  Phone,
  Share2,
  Copyright,
  Upload,
  Trash2,
  Pencil,
  ExternalLink,
  Clock,
  RotateCcw,
  Save,
  Home,
  BookOpen,
  Network,
  Wallet,
  User,
} from 'lucide-react';
import logoImg from '../../assets/images/Eduvora.png';
import { DEFAULT_BRANDING_SETTINGS } from '../../redux/slices/settingsSlice';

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

      <div className="relative z-10 p-4 sm:p-5 flex-1">{children}</div>
    </div>
  );
}

const inputCls =
  'w-full h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all';

export default function CompanyBrandingSettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_BRANDING_SETTINGS, ...settings });
  const [errors, setErrors] = useState({});

  const logoInputRef = useRef(null);
  const faviconInputRef = useRef(null);
  const emailLogoInputRef = useRef(null);

  useEffect(() => {
    setForm({ ...DEFAULT_BRANDING_SETTINGS, ...settings });
    setErrors({});
  }, [settings]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleFileUpload = (key, file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onToast?.('info', 'File exceeds 2 MB limit. Please select a smaller image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      handleChange(key, String(reader.result || ''));
      onToast?.('success', 'Branding image updated in preview.');
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.companyName?.trim()) next.companyName = 'Company Name is required.';
    if (!form.legalCompanyName?.trim()) next.legalCompanyName = 'Legal Company Name is required.';
    if (!form.registeredAddress?.trim()) next.registeredAddress = 'Registered Address is required.';
    if (!form.invoicePrefix?.trim()) next.invoicePrefix = 'Invoice Prefix is required.';
    if (!form.invoiceFooter?.trim()) next.invoiceFooter = 'Invoice Footer is required.';
    if (!form.supportEmail?.trim()) next.supportEmail = 'Support Email is required.';
    if (!form.copyrightText?.trim()) next.copyrightText = 'Copyright Text is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!validate()) {
      onToast?.('info', 'Please fill all required fields marked with *.');
      return;
    }
    onSave?.(form);
    onToast?.('success', 'Company & branding settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_BRANDING_SETTINGS, ...settings });
    setErrors({});
    onToast?.('info', 'Reverted unsaved branding changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_BRANDING_SETTINGS });
    setErrors({});
    onToast?.('info', 'Default branding values loaded. Click Save Changes to apply.');
  };

  const colourRows = [
    { key: 'primaryColour', label: 'Primary Colour' },
    { key: 'secondaryColour', label: 'Secondary Colour' },
    { key: 'accentColour', label: 'Accent Colour' },
    { key: 'backgroundColour', label: 'Background Colour' },
  ];

  const socialRows = [
    {
      key: 'linkedinUrl',
      badge: 'in',
      badgeCls: 'bg-[#0A66C2] text-white',
      placeholder: 'https://www.linkedin.com/company/...',
    },
    {
      key: 'instagramUrl',
      badge: 'IG',
      badgeCls: 'bg-linear-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white',
      placeholder: 'https://www.instagram.com/...',
    },
    {
      key: 'facebookUrl',
      badge: 'f',
      badgeCls: 'bg-[#1877F2] text-white',
      placeholder: 'https://www.facebook.com/...',
    },
    {
      key: 'youtubeUrl',
      badge: '▶',
      badgeCls: 'bg-[#FF0000] text-white',
      placeholder: 'https://www.youtube.com/@...',
    },
  ];

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Company &amp; Branding Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage company information, branding, logos and related details for EduVora.
          </p>
        </div>
      </div>

      {/* Row 1: Brand Assets + Company Information */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={ImageIcon}
          title="Brand Assets"
          subtitle="Upload and manage your company branding assets."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-5"
        >
          <div className="space-y-3.5">
            <div className="flex flex-col sm:flex-row items-center gap-3.5">
              <div className="relative w-36 h-32 rounded-2xl border border-indigo-100 bg-slate-50/70 flex flex-col items-center justify-center p-3 shrink-0">
                <img
                  src={form.companyLogoUrl || logoImg}
                  alt="Company Logo"
                  className="w-14 h-14 object-contain"
                />
                <span className="text-[13px] font-black text-indigo-950 mt-1">
                  {form.companyName || 'EduVora'}
                </span>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 inline-flex items-center justify-center shadow-2xs cursor-pointer"
                  title="Edit Logo"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-1.5 text-center sm:text-left min-w-0">
                <p className="text-[12.5px] font-bold text-slate-800">
                  Company Logo <span className="text-rose-500">*</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  PNG, JPG or SVG (Max 2 MB)
                  <br />
                  Recommended: 512 × 512 px
                </p>
                <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Change Logo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange('companyLogoUrl', '');
                      onToast?.('info', 'Reset Company Logo to default asset.');
                    }}
                    className="w-[34px] h-[34px] rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 inline-flex items-center justify-center cursor-pointer transition-colors"
                    title="Reset Logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleFileUpload('companyLogoUrl', e.target.files?.[0])}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="relative rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 flex items-center justify-center gap-2">
                {form.faviconUrl ? (
                  <img src={form.faviconUrl} alt="Favicon" className="w-7 h-7 object-contain" />
                ) : (
                  <div
                    className="w-7 h-7 rounded-lg text-white font-black text-[11px] flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: form.primaryColour || '#6200EE' }}
                  >
                    EV
                  </div>
                )}
                <span className="text-[12px] font-bold text-slate-700">Favicon</span>
                <button
                  type="button"
                  onClick={() => faviconInputRef.current?.click()}
                  className="w-5.5 h-5.5 rounded-full bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 inline-flex items-center justify-center ml-auto cursor-pointer"
                  title="Upload Favicon"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <input
                  ref={faviconInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleFileUpload('faviconUrl', e.target.files?.[0])}
                />
              </div>

              <div className="relative rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 flex items-center justify-center gap-2">
                <img
                  src={form.emailLogoUrl || logoImg}
                  alt="Email Logo"
                  className="w-6 h-6 object-contain"
                />
                <span className="text-[12px] font-bold text-slate-700 truncate">Email Logo</span>
                <button
                  type="button"
                  onClick={() => emailLogoInputRef.current?.click()}
                  className="w-5.5 h-5.5 rounded-full bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 inline-flex items-center justify-center ml-auto cursor-pointer"
                  title="Upload Email Logo"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <input
                  ref={emailLogoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleFileUpload('emailLogoUrl', e.target.files?.[0])}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Building2}
          title="Company Information"
          subtitle="Core company and legal details."
          flareColor="bg-violet-400/10"
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  className={inputCls}
                />
                {errors.companyName && (
                  <p className="text-[11px] font-semibold text-rose-500 mt-1">
                    {errors.companyName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Legal Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.legalCompanyName}
                  onChange={(e) => handleChange('legalCompanyName', e.target.value)}
                  className={inputCls}
                />
                {errors.legalCompanyName && (
                  <p className="text-[11px] font-semibold text-rose-500 mt-1">
                    {errors.legalCompanyName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Company Registration No.
                </label>
                <input
                  type="text"
                  value={form.registrationNo}
                  onChange={(e) => handleChange('registrationNo', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  value={form.gstin}
                  onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">PAN</label>
                <input
                  type="text"
                  value={form.pan}
                  onChange={(e) => handleChange('pan', e.target.value.toUpperCase())}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                  Registered Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={5}
                  maxLength={250}
                  value={form.registeredAddress}
                  onChange={(e) => handleChange('registeredAddress', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all resize-none"
                />
                <div className="flex items-center justify-between mt-1">
                  {errors.registeredAddress ? (
                    <span className="text-[11px] font-semibold text-rose-500">
                      {errors.registeredAddress}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
                    {(form.registeredAddress || '').length}/250
                  </span>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Brand Colours + Invoice Settings + Live Brand Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Palette}
          title="Brand Colours"
          subtitle="Define your brand colour palette for the application."
          flareColor="bg-purple-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            {colourRows.map((c) => (
              <div
                key={c.key}
                className="grid grid-cols-[125px_1fr] items-center gap-2.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <label className="relative w-6 h-6 rounded-lg border border-slate-200 shrink-0 cursor-pointer overflow-hidden shadow-2xs">
                    <span
                      className="block w-full h-full"
                      style={{ backgroundColor: form[c.key] }}
                    />
                    <input
                      type="color"
                      value={/^#[0-9A-Fa-f]{6}$/.test(form[c.key]) ? form[c.key] : '#6200EE'}
                      onChange={(e) => handleChange(c.key, e.target.value.toUpperCase())}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </label>
                  <span className="text-[12px] font-bold text-slate-800 truncate">
                    {c.label} <span className="text-rose-500">*</span>
                  </span>
                </div>

                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={form[c.key]}
                    onChange={(e) => handleChange(c.key, e.target.value.toUpperCase())}
                    className={`${inputCls} pr-8 font-mono`}
                  />
                  <label className="absolute right-2.5 text-indigo-600 cursor-pointer">
                    <Palette className="w-3.5 h-3.5" />
                    <input
                      type="color"
                      value={/^#[0-9A-Fa-f]{6}$/.test(form[c.key]) ? form[c.key] : '#6200EE'}
                      onChange={(e) => handleChange(c.key, e.target.value.toUpperCase())}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={FileText}
          title="Invoice & Document Settings"
          subtitle="Configure invoice and document related information."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            <div className="grid grid-cols-[125px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Invoice Prefix <span className="text-rose-500">*</span>
              </label>
              <div>
                <input
                  type="text"
                  value={form.invoicePrefix}
                  onChange={(e) => handleChange('invoicePrefix', e.target.value.toUpperCase())}
                  className={inputCls}
                />
                {errors.invoicePrefix && (
                  <p className="text-[10.5px] font-semibold text-rose-500 mt-0.5">
                    {errors.invoicePrefix}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[125px_1fr] items-start gap-2">
              <label className="text-[12px] font-bold text-slate-800 pt-2">
                Invoice Footer <span className="text-rose-500">*</span>
              </label>
              <div>
                <textarea
                  rows={3}
                  maxLength={250}
                  value={form.invoiceFooter}
                  onChange={(e) => handleChange('invoiceFooter', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200/90 bg-white text-[12px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 resize-none"
                />
                <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-0.5">
                  <span className="text-rose-500">{errors.invoiceFooter}</span>
                  <span>{(form.invoiceFooter || '').length}/250</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-[125px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Authorized Signatory
              </label>
              <input
                type="text"
                value={form.authorizedSignatory}
                onChange={(e) => handleChange('authorizedSignatory', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-[125px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">Designation</label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => handleChange('designation', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Monitor}
          title="Brand Preview"
          subtitle="Live preview of your branding across the platform."
          flareColor="bg-violet-400/10"
          className="lg:col-span-4"
        >
          <div className="rounded-2xl overflow-hidden border border-indigo-100 shadow-sm bg-white">
            <div
              className="px-4 py-6 text-center text-white relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${form.primaryColour || '#6200EE'} 0%, #7C3AED 70%, ${form.backgroundColour || '#101C35'} 135%)`,
              }}
            >
              <div className="relative z-10 flex items-center justify-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center p-1.5">
                  <img
                    src={form.companyLogoUrl || logoImg}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-left">
                  <p className="text-[18px] font-black tracking-tight leading-none">
                    {form.companyName || 'EduVora'}
                  </p>
                  <p className="text-[10.5px] font-semibold text-white/85 mt-1">
                    Learn. Grow. Earn.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1 px-2 py-2.5 bg-white text-center">
              {[
                { label: 'Dashboard', Icon: Home, active: true },
                { label: 'Courses', Icon: BookOpen },
                { label: 'Network', Icon: Network },
                { label: 'Wallet', Icon: Wallet },
                { label: 'Profile', Icon: User },
              ].map((nav) => {
                const NavIcon = nav.Icon;
                return (
                  <div
                    key={nav.label}
                    className={`flex flex-col items-center gap-1 py-1 rounded-lg text-[10px] font-bold ${
                      nav.active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
                    }`}
                  >
                    <NavIcon className="w-3.5 h-3.5" />
                    <span className="truncate max-w-full">{nav.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Contact + Social + Copyright */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Phone}
          title="Contact Information"
          subtitle="Customer support and communication details."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-800 mb-1">
                Support Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => handleChange('supportEmail', e.target.value)}
                className={inputCls}
              />
              {errors.supportEmail && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">
                  {errors.supportEmail}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-800 mb-1">
                Contact Number
              </label>
              <input
                type="text"
                value={form.contactNumber}
                onChange={(e) => handleChange('contactNumber', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Share2}
          title="Social Media Links"
          subtitle="Your official social media profiles (optional)."
          flareColor="bg-violet-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {socialRows.map((s) => (
              <div key={s.key} className="flex items-center gap-2">
                <span
                  className={`w-7 h-7 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${s.badgeCls}`}
                >
                  {s.badge}
                </span>
                <div className="relative flex-1 min-w-0">
                  <input
                    type="url"
                    value={form[s.key]}
                    onChange={(e) => handleChange(s.key, e.target.value)}
                    placeholder={s.placeholder}
                    className={`${inputCls} pr-8 text-[11.5px]`}
                  />
                  {form[s.key] && (
                    <a
                      href={form[s.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                      title="Open Link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={Copyright}
          title="Copyright & Other Details"
          subtitle="Additional company and legal information."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-800 mb-1">
                Copyright Text <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.copyrightText}
                onChange={(e) => handleChange('copyrightText', e.target.value)}
                className={inputCls}
              />
              {errors.copyrightText && (
                <p className="text-[11px] font-semibold text-rose-500 mt-1">
                  {errors.copyrightText}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-800 mb-1">Website</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => handleChange('website', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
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
