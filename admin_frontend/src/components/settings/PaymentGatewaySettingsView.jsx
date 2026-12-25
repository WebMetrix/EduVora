import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  MoreVertical,
  Eye,
  EyeOff,
  Copy,
  Check,
  Settings,
  Network,
  FlaskConical,
  Coins,
  Info,
  Play,
  RefreshCw,
  Clock,
  FileText,
  RotateCcw,
  Save,
  CheckCircle2,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import SettingsToggleSwitch from './SettingsToggleSwitch';
import ModalShell from '../common/ModalShell';
import { DEFAULT_PAYMENT_SETTINGS } from '../../redux/slices/settingsSlice';

const ENV_OPTIONS = [
  { label: 'Production', value: 'Production' },
  { label: 'Sandbox', value: 'Sandbox' },
];

const PAYMENT_MODE_OPTIONS = [
  { label: 'Online (Gateway)', value: 'Online (Gateway)' },
  { label: 'Hybrid (Gateway + Wallet)', value: 'Hybrid (Gateway + Wallet)' },
];

const CAPTURE_OPTIONS = [
  { label: 'Auto (Webhook)', value: 'Auto (Webhook)' },
  { label: 'Manual Capture', value: 'Manual Capture' },
];

const WEBHOOK_LOGS_SAMPLE = [
  {
    id: 'WH-9012',
    event: 'Payment Success',
    orderId: 'ORD-014582',
    status: '200 OK',
    time: '12 Dec 2026, 09:46 AM',
  },
  {
    id: 'WH-9011',
    event: 'Payment Pending',
    orderId: 'ORD-014577',
    status: '200 OK',
    time: '12 Dec 2026, 09:12 AM',
  },
  {
    id: 'WH-9010',
    event: 'Refund Processed',
    orderId: 'ORD-014552',
    status: '200 OK',
    time: '11 Dec 2026, 04:30 PM',
  },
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
  return <SettingsToggleSwitch {...props} />;
}

export default function PaymentGatewaySettingsView({
  settings = {},
  onSave,
  onViewHistory,
  onToast,
}) {
  const [form, setForm] = useState({ ...DEFAULT_PAYMENT_SETTINGS, ...settings });
  const [secretsVisible, setSecretsVisible] = useState({
    appId: false,
    secretKey: false,
    webhookSecret: false,
  });
  const [copiedKey, setCopiedKey] = useState(null);
  const [testAmount, setTestAmount] = useState('100.00');
  const [testOutcome, setTestOutcome] = useState('success');
  const [testResult, setTestResult] = useState(null);
  const [webhookModalOpen, setWebhookModalOpen] = useState(false);
  const [addGatewayOpen, setAddGatewayOpen] = useState(false);
  const [newGatewayName, setNewGatewayName] = useState('Razorpay');

  useEffect(() => {
    setForm({ ...DEFAULT_PAYMENT_SETTINGS, ...settings });
  }, [settings]);

  const gateways = form.gateways || DEFAULT_PAYMENT_SETTINGS.gateways;
  const activeGateway =
    gateways.find((g) => g.id === form.activeGatewayId) || gateways[0];

  const updateGatewayField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      gateways: (prev.gateways || []).map((g) =>
        g.id === activeGateway.id ? { ...g, [field]: value } : g
      ),
    }));
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedKey(key);
      onToast?.('success', 'Copied URL to clipboard.');
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      onToast?.('info', value);
    }
  };

  const handleAddGateway = (e) => {
    e.preventDefault();
    const cleanName = newGatewayName.trim();
    if (!cleanName) return;
    const id = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (gateways.some((g) => g.id === id)) {
      handleChange('activeGatewayId', id);
      setAddGatewayOpen(false);
      return;
    }
    const added = {
      id,
      name: cleanName,
      badge: cleanName.slice(0, 2).toUpperCase(),
      isPrimary: false,
      active: true,
      environment: 'Sandbox',
      appId: `${cleanName.toUpperCase()}_KEY_1001`,
      secretKey: `${id}_secret_sample_9912`,
      apiVersion: 'v2026-01-01',
      webhookSecret: `whsec_${id}_sample`,
      webhookUrl: `https://api.eduvora.co.in/api/payment/${id}/webhook`,
      returnSuccessUrl: 'https://eduvora.co.in/payment/success',
      returnFailureUrl: 'https://eduvora.co.in/payment/failure',
    };
    setForm((prev) => ({
      ...prev,
      activeGatewayId: id,
      gateways: [...(prev.gateways || []), added],
    }));
    setAddGatewayOpen(false);
    onToast?.('success', `Added ${cleanName} gateway configuration.`);
  };

  const handleRunTestPayment = () => {
    const amt = Number(testAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      onToast?.('info', 'Enter a valid test amount greater than 0.');
      return;
    }
    const ok = testOutcome === 'success';
    setTestResult({
      ok,
      text: ok
        ? `Simulated ₹${amt.toFixed(2)} payment succeeded via ${activeGateway.name} (${activeGateway.environment}).`
        : `Simulated ₹${amt.toFixed(2)} payment failure handled via ${activeGateway.name}.`,
    });
    onToast?.(ok ? 'success' : 'info', ok ? 'Test payment succeeded.' : 'Test failure simulated.');
  };

  const handleSave = (e) => {
    e?.preventDefault?.();
    onSave?.(form);
    onToast?.('success', 'Payment gateway settings saved successfully.');
  };

  const handleCancel = () => {
    setForm({ ...DEFAULT_PAYMENT_SETTINGS, ...settings });
    onToast?.('info', 'Reverted unsaved payment gateway changes.');
  };

  const handleRestoreDefaults = () => {
    setForm({ ...DEFAULT_PAYMENT_SETTINGS });
    onToast?.('info', 'Default payment gateway values loaded. Click Save Changes to apply.');
  };

  const inputCls =
    'w-full h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-semibold text-slate-800 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all';

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Payment Gateway Settings
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Configure and manage payment gateways for package purchases, subscriptions and other
            payments.
          </p>
        </div>
      </div>

      {/* Row 1: Configured Gateways + Gateway Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Wallet}
          title="Configured Gateways"
          subtitle="Manage available payment gateways."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-4"
          headerRight={
            <button
              type="button"
              onClick={() => setAddGatewayOpen(true)}
              className="h-[32px] inline-flex items-center gap-1 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Gateway</span>
            </button>
          }
        >
          <div className="space-y-2.5">
            {gateways.map((gw) => {
              const selected = gw.id === activeGateway.id;
              return (
                <div
                  key={gw.id}
                  onClick={() => handleChange('activeGatewayId', gw.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                    selected
                      ? 'border-indigo-400 bg-indigo-50/40 shadow-xs'
                      : 'border-slate-200/90 bg-white hover:border-indigo-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 font-black text-[12px] flex items-center justify-center shrink-0">
                      {gw.badge}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] font-black text-slate-900">{gw.name}</span>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            gw.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {gw.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-500">
                        {gw.isPrimary ? 'Primary Gateway' : gw.environment}
                      </p>
                    </div>
                  </div>

                  <MoreVertical className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          icon={Wallet}
          title={`Gateway Configuration – ${activeGateway.name}`}
          subtitle={`Configure credentials and operational settings for ${activeGateway.name}.`}
          flareColor="bg-violet-400/10"
          className="lg:col-span-8"
          headerRight={
            <div className="flex items-center gap-2">
              <span
                className={`hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  activeGateway.active
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {activeGateway.active ? 'Active' : 'Inactive'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={activeGateway.active}
                onClick={() => updateGatewayField('active', !activeGateway.active)}
                className={`inline-flex items-center h-[26px] w-[48px] rounded-full p-0.5 transition-colors cursor-pointer ${
                  activeGateway.active ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    activeGateway.active ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Gateway Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={activeGateway.name}
                  onChange={(e) => updateGatewayField('name', e.target.value)}
                  className={`${inputCls} bg-slate-50/75`}
                />
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Environment <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={ENV_OPTIONS}
                  value={activeGateway.environment}
                  onChange={(val) => updateGatewayField('environment', val)}
                  textClassName="text-[12.5px] font-semibold text-slate-800"
                  buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">
                  App ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={secretsVisible.appId ? 'text' : 'password'}
                    value={activeGateway.appId}
                    onChange={(e) => updateGatewayField('appId', e.target.value)}
                    className={`${inputCls} pr-8`}
                  />
                  <button
                    type="button"
                    onClick={() => setSecretsVisible((p) => ({ ...p, appId: !p.appId }))}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                  >
                    {secretsVisible.appId ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Secret Key <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={secretsVisible.secretKey ? 'text' : 'password'}
                    value={activeGateway.secretKey}
                    placeholder="••••••••••••••••••••"
                    onChange={(e) => updateGatewayField('secretKey', e.target.value)}
                    className={`${inputCls} pr-8`}
                  />
                  <button
                    type="button"
                    onClick={() => setSecretsVisible((p) => ({ ...p, secretKey: !p.secretKey }))}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                  >
                    {secretsVisible.secretKey ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-[125px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">API Version</label>
                <input
                  type="text"
                  value={activeGateway.apiVersion}
                  onChange={(e) => updateGatewayField('apiVersion', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-[125px_1fr] items-center gap-2">
                <label className="text-[12px] font-bold text-slate-800">
                  Webhook Secret <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={secretsVisible.webhookSecret ? 'text' : 'password'}
                    value={activeGateway.webhookSecret}
                    placeholder="••••••••••••••••••••"
                    onChange={(e) => updateGatewayField('webhookSecret', e.target.value)}
                    className={`${inputCls} pr-8`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSecretsVisible((p) => ({ ...p, webhookSecret: !p.webhookSecret }))
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                  >
                    {secretsVisible.webhookSecret ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {[
                { key: 'webhookUrl', label: 'Webhook URL *' },
                { key: 'returnSuccessUrl', label: 'Return URL (Success) *' },
                { key: 'returnFailureUrl', label: 'Return URL (Failure) *' },
              ].map((u) => (
                <div key={u.key} className="grid grid-cols-[125px_1fr] items-center gap-2">
                  <label className="text-[11.5px] font-bold text-slate-800">{u.label}</label>
                  <div className="relative">
                    <input
                      type="url"
                      value={activeGateway[u.key]}
                      onChange={(e) => updateGatewayField(u.key, e.target.value)}
                      className={`${inputCls} pr-8 text-[11px]`}
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(u.key, activeGateway[u.key])}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-indigo-600 cursor-pointer"
                      title="Copy URL"
                    >
                      {copiedKey === u.key ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 2: Payment Options + Webhook Configuration + Payment Test */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <SectionCard
          icon={Settings}
          title="Payment Options"
          subtitle="Configure how payments work on the platform."
          flareColor="bg-indigo-400/10"
          className="lg:col-span-4"
        >
          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              label="Enable Online Payments"
              checked={Boolean(form.enableOnlinePayments)}
              onChange={(v) => handleChange('enableOnlinePayments', v)}
            />
            <ToggleSwitch
              label="Allow Pending Payments"
              tooltip="Keep orders in pending state while awaiting gateway settlement."
              checked={Boolean(form.allowPendingPayments)}
              onChange={(v) => handleChange('allowPendingPayments', v)}
            />
            <ToggleSwitch
              label="Allow Re-attempt (Same Link)"
              tooltip="Allow retrying payment using the same order reference."
              checked={Boolean(form.allowReattemptSameLink)}
              onChange={(v) => handleChange('allowReattemptSameLink', v)}
            />
            <ToggleSwitch
              label="Auto Activate Package (on Success)"
              checked={Boolean(form.autoActivatePackage)}
              onChange={(v) => handleChange('autoActivatePackage', v)}
            />
            <ToggleSwitch
              label="Auto Create Order (on Initiation)"
              checked={Boolean(form.autoCreateOrder)}
              onChange={(v) => handleChange('autoCreateOrder', v)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Network}
          title="Webhook Configuration"
          subtitle="Manage and monitor payment webhooks."
          flareColor="bg-violet-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Webhook Status</span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>

            <div>
              <span className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <span>Events Subscribed</span>
                <Info className="w-3.5 h-3.5 text-indigo-500/80" />
              </span>
              <div className="flex flex-wrap gap-1.5">
                {['Payment Success', 'Payment Failed', 'Payment Pending', 'Refund'].map((ev) => (
                  <span
                    key={ev}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold border border-indigo-100"
                  >
                    {ev}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Last Webhook Received</span>
              <span className="font-semibold text-slate-800">12 Dec 2026, 09:46 AM</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Last Response</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> 200 OK
              </span>
            </div>

            <button
              type="button"
              onClick={() => setWebhookModalOpen(true)}
              className="w-full h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold cursor-pointer transition-colors mt-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>View Webhook Logs</span>
            </button>
          </div>
        </SectionCard>

        <SectionCard
          icon={FlaskConical}
          title="Payment Test"
          subtitle="Verify gateway configuration using a test payment."
          flareColor="bg-purple-400/10"
          className="lg:col-span-4"
        >
          <div className="space-y-3">
            <div className="grid grid-cols-[125px_1fr] items-center gap-2">
              <label className="text-[12px] font-bold text-slate-800">
                Test Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                value={testAmount}
                onChange={(e) => setTestAmount(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex items-center gap-4 pt-1">
              {[
                { id: 'success', label: 'Success Payment' },
                { id: 'failure', label: 'Failure Payment' },
              ].map((opt) => (
                <label key={opt.id} className="inline-flex items-center gap-2 cursor-pointer text-[12px] font-bold text-slate-700">
                  <input
                    type="radio"
                    name="paymentTestOutcome"
                    checked={testOutcome === opt.id}
                    onChange={() => setTestOutcome(opt.id)}
                    className="accent-indigo-600 w-4 h-4 cursor-pointer"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={handleRunTestPayment}
              className="w-full h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Test Payment</span>
            </button>

            {testResult && (
              <div
                className={`p-2.5 rounded-xl border text-[11.5px] font-bold ${
                  testResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {testResult.text}
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Transaction Configuration */}
      <SectionCard
        icon={Coins}
        title="Transaction Configuration"
        subtitle="Additional payment and transaction related settings."
        flareColor="bg-indigo-400/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
              <label className="text-[12px] font-bold text-slate-800">
                Default Payment Mode <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={PAYMENT_MODE_OPTIONS}
                value={form.defaultPaymentMode}
                onChange={(val) => handleChange('defaultPaymentMode', val)}
                textClassName="text-[12.5px] font-semibold text-slate-800"
                buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
              <label className="text-[12px] font-bold text-slate-800">
                Payment Validity (Pending) <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden">
                <input
                  type="number"
                  min="1"
                  value={form.paymentValidityHours}
                  onChange={(e) => handleChange('paymentValidityHours', e.target.value)}
                  className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
                />
                <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[11.5px] font-semibold text-slate-600 inline-flex items-center">
                  Hours
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
              <label className="text-[12px] font-bold text-slate-800">
                Payment Retry Limit <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center h-[36px] rounded-xl border border-slate-200/90 bg-white overflow-hidden">
                <input
                  type="number"
                  min="1"
                  value={form.paymentRetryLimit}
                  onChange={(e) => handleChange('paymentRetryLimit', e.target.value)}
                  className="flex-1 min-w-0 h-full px-3 text-[13px] font-bold text-slate-800 focus:outline-none tabular-nums"
                />
                <span className="h-full px-3 bg-slate-50 border-l border-slate-200/80 text-[11.5px] font-semibold text-slate-600 inline-flex items-center">
                  Attempts
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[185px_1fr] items-start sm:items-center gap-1.5 sm:gap-3">
              <label className="text-[12px] font-bold text-slate-800">
                Capture Payment <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={CAPTURE_OPTIONS}
                value={form.capturePayment}
                onChange={(val) => handleChange('capturePayment', val)}
                textClassName="text-[12.5px] font-semibold text-slate-800"
                buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-indigo-50/75 border border-indigo-100 p-4 space-y-2 text-[12px] text-indigo-950/85">
            <p className="font-black text-indigo-950 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Notes:</span>
            </p>
            <ul className="list-disc pl-5 space-y-1 font-medium">
              <li>{activeGateway.name} supports UPI, Cards (Credit/Debit), Net Banking and Wallets.</li>
              <li>Use Production credentials for live payments.</li>
              <li>Webhook URL must be publicly accessible over HTTPS.</li>
              <li>Package activation will happen only after a successful payment confirmation (webhook).</li>
            </ul>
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

      {/* Add Gateway Modal */}
      <ModalShell
        isOpen={addGatewayOpen}
        onClose={() => setAddGatewayOpen(false)}
        title="Add Payment Gateway"
        subtitle="Register another gateway provider."
        icon={Plus}
        size="compact"
      >
        <div className="space-y-3">
          <label className="block text-[12px] font-bold text-slate-800">Gateway Name</label>
          <input
            type="text"
            value={newGatewayName}
            onChange={(e) => setNewGatewayName(e.target.value)}
            placeholder="e.g., Razorpay, Cashfree, Stripe"
            className={inputCls}
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddGatewayOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddGateway}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Add Gateway
            </button>
          </div>
        </div>
      </ModalShell>

      {/* Webhook Logs Modal */}
      <ModalShell
        isOpen={webhookModalOpen}
        onClose={() => setWebhookModalOpen(false)}
        title="Recent Webhook Logs"
        subtitle={`Delivery history for ${activeGateway.name}`}
        icon={Network}
        size="medium"
      >
        <div className="space-y-2.5">
          {WEBHOOK_LOGS_SAMPLE.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px]"
            >
              <div>
                <p className="font-black text-slate-900">
                  {log.id} • {log.event}
                </p>
                <p className="text-[11px] text-slate-500">Order: {log.orderId}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {log.status}
                </span>
                <span className="text-[11px] text-slate-500">{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </ModalShell>
    </form>
  );
}
