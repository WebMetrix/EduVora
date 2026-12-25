import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Settings, CheckCircle2, Info, X, ArrowLeft } from 'lucide-react';
import {
  saveGeneralSettings,
  saveBrandingSettings,
  saveAuthSettings,
  saveNetworkSettings,
  saveFinancialSettings,
  savePaymentSettings,
  saveNotificationSettings,
  saveSecuritySettings,
  saveMasterDataSettings,
  saveMaintenanceSettings,
} from '../../redux/slices/settingsSlice';
import GeneralSettingsView from '../../components/settings/GeneralSettingsView';
import CompanyBrandingSettingsView from '../../components/settings/CompanyBrandingSettingsView';
import RegistrationAuthSettingsView from '../../components/settings/RegistrationAuthSettingsView';
import ReferralNetworkSettingsView from '../../components/settings/ReferralNetworkSettingsView';
import FinancialSettingsView from '../../components/settings/FinancialSettingsView';
import PaymentGatewaySettingsView from '../../components/settings/PaymentGatewaySettingsView';
import EmailNotificationSettingsView from '../../components/settings/EmailNotificationSettingsView';
import SecurityAccessSettingsView from '../../components/settings/SecurityAccessSettingsView';
import MasterDataManagementView from '../../components/settings/MasterDataManagementView';
import MaintenanceFeatureControlView from '../../components/settings/MaintenanceFeatureControlView';
import SystemConfigHistoryView from '../../components/settings/SystemConfigHistoryView';

const SUB_PAGE_META = {
  branding: {
    title: 'Company & Branding Settings',
    subtitle: 'Configure brand identity, logos, legal entity details, and invoice branding.',
  },
  auth: {
    title: 'Registration & Authentication Settings',
    subtitle: 'Manage sign-up requirements, OTP rules, session timeouts, and password policies.',
  },
  network: {
    title: 'Referral & Network Settings',
    subtitle: 'Configure referral depth, sponsor rules, spillover behavior, and tree preferences.',
  },
  financial: {
    title: 'Financial Settings',
    subtitle: 'Manage tax rates, TDS thresholds, withdrawal minimums, and settlement cycles.',
  },
  payments: {
    title: 'Payment Gateway Settings',
    subtitle: 'Configure active payment gateways, API credentials, and webhook endpoints.',
  },
  notifications: {
    title: 'Email & Notification Settings',
    subtitle: 'Configure SMTP settings, transactional templates, and alert channels.',
  },
  security: {
    title: 'Security & Access Settings',
    subtitle: 'Manage 2FA enforcement, IP restrictions, role permissions, and audit policies.',
  },
  'master-data': {
    title: 'Master Data Management',
    subtitle: 'Manage lookup tables, countries, currencies, banks, and system categories.',
  },
  maintenance: {
    title: 'Maintenance & Feature Control',
    subtitle: 'Control maintenance windows, module feature flags, and scheduled downtime.',
  },
  history: {
    title: 'System Configuration History',
    subtitle: 'Audit all configuration changes across system settings with timestamps and actors.',
  },
};

export default function SettingsOverview({ defaultTab = 'general' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    general,
    branding,
    auth,
    network,
    financial,
    payments,
    notifications,
    security,
    masterData,
    maintenance,
    history,
  } = useSelector((state) => state.settings);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/branding')) return 'branding';
    if (pathname.includes('/auth')) return 'auth';
    if (pathname.includes('/network')) return 'network';
    if (pathname.includes('/financial')) return 'financial';
    if (pathname.includes('/payments')) return 'payments';
    if (pathname.includes('/notifications')) return 'notifications';
    if (pathname.includes('/security')) return 'security';
    if (pathname.includes('/master-data')) return 'master-data';
    if (pathname.includes('/maintenance')) return 'maintenance';
    if (pathname.includes('/history')) return 'history';
    if (pathname.includes('/general')) return 'general';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  const toastPortal =
    toast &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border max-w-md ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-indigo-50 border-indigo-200 text-indigo-800'
        }`}
      >
        <div className="flex items-center gap-2 text-[12px] font-bold">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="p-0.5 rounded-md hover:bg-black/5 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>,
      document.body
    );

  if (activeTab === 'general') {
    return (
      <>
        {toastPortal}
        <GeneralSettingsView
          settings={general}
          onSave={(payload) => dispatch(saveGeneralSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'branding') {
    return (
      <>
        {toastPortal}
        <CompanyBrandingSettingsView
          settings={branding}
          onSave={(payload) => dispatch(saveBrandingSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'auth') {
    return (
      <>
        {toastPortal}
        <RegistrationAuthSettingsView
          settings={auth}
          onSave={(payload) => dispatch(saveAuthSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'network') {
    return (
      <>
        {toastPortal}
        <ReferralNetworkSettingsView
          settings={network}
          onSave={(payload) => dispatch(saveNetworkSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'financial') {
    return (
      <>
        {toastPortal}
        <FinancialSettingsView
          settings={financial}
          onSave={(payload) => dispatch(saveFinancialSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'payments') {
    return (
      <>
        {toastPortal}
        <PaymentGatewaySettingsView
          settings={payments}
          onSave={(payload) => dispatch(savePaymentSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'notifications') {
    return (
      <>
        {toastPortal}
        <EmailNotificationSettingsView
          settings={notifications}
          onSave={(payload) => dispatch(saveNotificationSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'security') {
    return (
      <>
        {toastPortal}
        <SecurityAccessSettingsView
          settings={security}
          onSave={(payload) => dispatch(saveSecuritySettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'master-data') {
    return (
      <>
        {toastPortal}
        <MasterDataManagementView
          settings={masterData}
          onSave={(payload) => dispatch(saveMasterDataSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'maintenance') {
    return (
      <>
        {toastPortal}
        <MaintenanceFeatureControlView
          settings={maintenance}
          onSave={(payload) => dispatch(saveMaintenanceSettings(payload))}
          onViewHistory={() => navigate('/settings/history')}
          onToast={showToast}
        />
      </>
    );
  }

  if (activeTab === 'history') {
    return (
      <>
        {toastPortal}
        <SystemConfigHistoryView history={history} onToast={showToast} />
      </>
    );
  }

  const meta = SUB_PAGE_META[activeTab] || SUB_PAGE_META.branding;

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {toastPortal}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              {meta.title}
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/settings/general')}
          className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to General Settings</span>
        </button>
      </div>

      {activeTab === 'history' ? (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="relative z-10 hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase">
                  <th className="py-3 pl-5 pr-3">ID</th>
                  <th className="py-3 px-3">Section</th>
                  <th className="py-3 px-3">Summary</th>
                  <th className="py-3 px-3">Changed By</th>
                  <th className="py-3 pl-3 pr-5">Changed On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                {history.map((h) => (
                  <tr
                    key={h.id}
                    className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                  >
                    <td className="py-3 pl-5 pr-3 font-extrabold text-indigo-700">{h.id}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                      {h.section}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{h.summary}</td>
                    <td className="py-3 px-3 font-semibold text-slate-700">{h.changedBy}</td>
                    <td className="py-3 pl-3 pr-5 text-slate-600">{h.changedOn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
            {history.map((h) => (
              <div
                key={h.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-black text-indigo-950">{h.section}</span>
                  <span className="text-[11px] font-bold text-indigo-700">{h.id}</span>
                </div>
                <p className="text-[11.5px] text-slate-600">{h.summary}</p>
                <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-1 border-t border-slate-100">
                  <span>{h.changedBy}</span>
                  <span>{h.changedOn}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 text-center shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
            <Settings className="w-7 h-7" />
          </div>
          <h2 className="text-[17px] font-black text-indigo-950">{meta.title}</h2>
          <p className="text-[12.5px] text-slate-500 max-w-md mx-auto mt-1.5">
            This configuration module is wired in System Settings and ready for detailed controls.
          </p>
        </div>
      )}
    </div>
  );
}
