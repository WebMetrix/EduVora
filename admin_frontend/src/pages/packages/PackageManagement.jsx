import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Boxes,
  BookOpen,
  Headphones,
  GitBranch,
  Tag,
  ShieldCheck,
  Plus,
  CheckCircle2,
  Info,
  AlertCircle,
  X,
} from 'lucide-react';
import PackageCatalogSection from '../../components/packages/PackageCatalogSection';
import EbookManagementSection from '../../components/packages/EbookManagementSection';
import AudioBookManagementSection from '../../components/packages/AudioBookManagementSection';
import PackageMappingSection from '../../components/packages/PackageMappingSection';
import PricingOffersSection from '../../components/packages/PricingOffersSection';
import ContentAccessSection from '../../components/packages/ContentAccessSection';

const TABS = [
  {
    id: 'packages',
    label: 'Package Management',
    pageTitle: 'Package Management',
    path: '/packages',
    icon: Boxes,
    subtitle: 'Create and manage purchasable packages that bundle EBooks and audio content.',
  },
  {
    id: 'ebooks',
    label: 'EBook Management',
    pageTitle: 'EBook Management',
    path: '/packages/ebooks',
    icon: BookOpen,
    subtitle: 'Create, upload and manage EBooks (digital books) available for packages.',
  },
  {
    id: 'audiobooks',
    label: 'Audio Book Management',
    pageTitle: 'Audio Book Management',
    path: '/packages/audiobooks',
    icon: Headphones,
    subtitle: 'Create, manage and control all audio book content in the platform.',
  },
  {
    id: 'mapping',
    label: 'Package Product Mapping',
    pageTitle: 'Package Product Mapping',
    path: '/packages/mapping',
    icon: GitBranch,
    subtitle: 'Map eBooks and audio books to packages and manage product access.',
  },
  {
    id: 'pricing',
    label: 'Pricing & Offers',
    pageTitle: 'Pricing & Offers',
    path: '/packages/pricing',
    icon: Tag,
    subtitle: 'Manage package pricing, discounts, and special offers.',
  },
  {
    id: 'access',
    label: 'Content Access Management',
    pageTitle: 'Content Access Management',
    path: '/packages/access',
    icon: ShieldCheck,
    subtitle: 'Manage and map eBooks and audio books access for each package.',
  },
];

export default function PackageManagement({ defaultTab = 'packages' }) {
  const location = useLocation();
  const navigate = useNavigate();

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/ebooks')) return 'ebooks';
    if (pathname.includes('/audiobooks')) return 'audiobooks';
    if (pathname.includes('/mapping')) return 'mapping';
    if (pathname.includes('/pricing')) return 'pricing';
    if (pathname.includes('/access')) return 'access';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
    setCreateModalOpen(false);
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

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Toast Notification (Portaled above Header & Modals) */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border animate-slide-in-right max-w-md ${toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : toast.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-indigo-50 border-indigo-200 text-indigo-800'
              }`}
          >
            <div className="flex items-center gap-2 text-[12px] font-bold">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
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
        )}

      {/* Header + Breadcrumbs + Primary CTA */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {currentTabConfig.pageTitle}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            {currentTabConfig.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-2.5 shrink-0">
          <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
            <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
              Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <Link to="/packages" className="hover:text-indigo-600 transition-colors cursor-pointer">
              Package &amp; Product Management
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-indigo-600 font-bold">{currentTabConfig.label}</span>
          </nav>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 cursor-pointer transition-all hover:-translate-y-0.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>
              {{
                packages: 'Create Package',
                ebooks: 'Create EBook',
                audiobooks: 'Create Audio Book',
                mapping: 'Create Mapping',
                pricing: 'Create Offer',
                access: 'Create Mapping',
              }[activeTab] || 'Create Package'}
            </span>
          </button>
        </div>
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
                className={`flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-[11.5px] sm:text-[12px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap xl:whitespace-normal ${isActive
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

      {activeTab === 'packages' && (
        <PackageCatalogSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
      {activeTab === 'ebooks' && (
        <EbookManagementSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
      {activeTab === 'audiobooks' && (
        <AudioBookManagementSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
      {activeTab === 'mapping' && (
        <PackageMappingSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
      {activeTab === 'pricing' && (
        <PricingOffersSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
      {activeTab === 'access' && (
        <ContentAccessSection
          onToast={showToast}
          createOpen={createModalOpen}
          onCloseCreate={() => setCreateModalOpen(false)}
        />
      )}
    </div>
  );
}
