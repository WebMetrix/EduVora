import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Gauge,
  Settings,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  ClipboardList,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import AdjustmentsSection from '../../components/commissions/AdjustmentsSection';
import CommissionOverviewSection from '../../components/commissions/CommissionOverviewSection';
import CommissionHistorySection from '../../components/commissions/CommissionHistorySection';
import CommissionRulesSection from '../../components/commissions/CommissionRulesSection';
import CommissionTransactionsSection from '../../components/commissions/CommissionTransactionsSection';
import CommissionVerificationSection from '../../components/commissions/CommissionVerificationSection';

const TABS = [
  {
    id: 'overview',
    label: 'Overview',
    pageTitle: 'Commission Overview',
    path: '/commissions/overview',
    icon: Gauge,
    subtitle: 'Monitor commission performance, earnings and payout status across the platform.',
  },
  {
    id: 'rules',
    label: 'Rules & Configuration',
    pageTitle: 'Commission Rules & Configuration',
    path: '/commissions/rules',
    icon: Settings,
    subtitle: 'Configure the 2-level referral commission structure, percentages and related rules.',
  },
  {
    id: 'transactions',
    label: 'Transactions',
    pageTitle: 'Commission Transactions',
    path: '/commissions/transactions',
    icon: Layers,
    subtitle: 'View and track all commissions generated from eligible package purchases.',
  },
  {
    id: 'verification',
    label: 'Verification',
    pageTitle: 'Commission Verification',
    path: '/commissions/verification',
    icon: ShieldCheck,
    subtitle: 'Investigate and verify commission calculations for accuracy, eligibility, and rule compliance.',
  },
  {
    id: 'adjustments',
    label: 'Adjustments',
    pageTitle: 'Commission Adjustments',
    path: '/commissions/adjustments',
    icon: SlidersHorizontal,
    subtitle: 'Handle authorized commission corrections, manual credits/debits, and reversals.',
  },
  {
    id: 'history',
    label: 'History & Audit',
    pageTitle: 'Commission History & Audit',
    path: '/commissions/history',
    icon: ClipboardList,
    subtitle: 'View commission payout history and audit logs for full transparency and traceability.',
  },
];

export default function CommissionManagement({ defaultTab = 'overview' }) {
  const location = useLocation();
  const navigate = useNavigate();

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/rules')) return 'rules';
    if (pathname.includes('/transactions')) return 'transactions';
    if (pathname.includes('/verification')) return 'verification';
    if (pathname.includes('/adjustments')) return 'adjustments';
    if (pathname.includes('/history')) return 'history';
    if (pathname === '/commissions') return defaultTab;
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 sm:top-5 left-4 right-4 sm:left-auto sm:right-5 z-[10030] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border animate-slide-in-right ${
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
        </div>
      )}

      {/* Header + Breadcrumbs matching Dashboard & Payments pages */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {currentTabConfig.pageTitle}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            {currentTabConfig.subtitle}
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link to="/commissions" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Commission Management
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">{currentTabConfig.label}</span>
        </nav>
      </div>

      {/* 6 Navigation Tab Cards (py-1.5 -my-1 prevents hover:-translate-y-0.5 clipping) */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="grid grid-flow-col auto-cols-max xl:grid-flow-row xl:grid-cols-6 gap-2.5 min-w-max xl:min-w-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  navigate(tab.path);
                }}
                className={`flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-[11.5px] sm:text-[12px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap xl:whitespace-normal ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                    : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs shadow-2xs'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-tight text-left">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'adjustments' && <AdjustmentsSection onToast={showToast} />}
      {activeTab === 'overview' && (
        <CommissionOverviewSection
          onViewAll={() => {
            setActiveTab('transactions');
            navigate('/commissions/transactions');
          }}
        />
      )}
      {activeTab === 'rules' && <CommissionRulesSection onToast={showToast} />}
      {activeTab === 'transactions' && (
        <CommissionTransactionsSection
          onToast={showToast}
          onOpenVerification={() => {
            setActiveTab('verification');
            navigate('/commissions/verification');
          }}
        />
      )}
      {activeTab === 'verification' && (
        <CommissionVerificationSection onToast={showToast} />
      )}
      {activeTab === 'history' && <CommissionHistorySection onToast={showToast} />}
    </div>
  );
}
