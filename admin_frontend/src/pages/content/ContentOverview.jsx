import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  addContentItem,
  updateContentItem,
  duplicateContentItem,
  createContentVersion,
  deleteContentItem,
} from '../../redux/slices/contentSlice';
import ContentStatsCards from '../../components/content/ContentStatsCards';
import ContentStatusCard from '../../components/content/ContentStatusCard';
import ContentQuickActionsCard from '../../components/content/ContentQuickActionsCard';
import RecentContentUpdatesCard from '../../components/content/RecentContentUpdatesCard';
import ContentSummaryTable from '../../components/content/ContentSummaryTable';
import ContentDetailsModal from '../../components/content/ContentDetailsModal';
import ContentUpdateDetailsModal from '../../components/content/ContentUpdateDetailsModal';
import ContentFormModal from '../../components/content/ContentFormModal';
import DeleteContentModal from '../../components/content/DeleteContentModal';
import RecentContentUpdatesModal from '../../components/content/RecentContentUpdatesModal';
import FaqManagementSection from '../../components/content/FaqManagementSection';
import LegalDocumentsSection from '../../components/content/LegalDocumentsSection';
// import ContentSectionPlaceholder from './ContentSectionPlaceholder';

const SUB_PAGE_META = {
  // website: {
  //   title: 'Website Content',
  //   subtitle: 'Create, edit, and publish public website pages such as Privacy Policy, About EduVora, and Refund Policy.',
  // },
  legal: {
    title: 'Legal Documents',
    subtitle: 'Manage versioned Terms & Conditions, compliance policies, and partner agreements.',
  },
  faq: {
    title: 'FAQ Management',
    subtitle: 'Organize and publish frequently asked questions across user and support portals.',
  },
};

export default function ContentOverview({ defaultTab = 'overview' }) {
  const location = useLocation();
  const dispatch = useDispatch();
  const { overview, items } = useSelector((state) => state.content);

  const resolveTabFromPath = (pathname) => {
    // if (pathname.includes('/website')) return 'website';
    if (pathname.includes('/legal')) return 'legal';
    if (pathname.includes('/faq')) return 'faq';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedUpdate, setSelectedUpdate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isRecentUpdatesOpen, setIsRecentUpdatesOpen] = useState(false);
  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    category: 'Website Content',
    item: null,
  });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const filteredItems = useMemo(() => {
    return (items || []).filter((item) => {
      if (typeFilter !== 'all' && item.category !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, typeFilter, statusFilter]);

  if (activeTab === 'legal') {
    return <LegalDocumentsSection />;
  }

  if (activeTab === 'faq') {
    return <FaqManagementSection />;
  }

  // if (activeTab !== 'overview') {
  //   const meta = SUB_PAGE_META[activeTab] || SUB_PAGE_META.website;
  //   return <ContentSectionPlaceholder title={meta.title} subtitle={meta.subtitle} />;
  // }

  const handleQuickCreate = (category) => {
    setFormState({
      isOpen: true,
      mode: 'create',
      category,
      item: null,
    });
  };

  const handleOpenEdit = (item) => {
    setFormState({
      isOpen: true,
      mode: 'edit',
      category: item.category,
      item,
    });
  };

  const handleSaveForm = (payload) => {
    if (formState.mode === 'edit' && payload.id) {
      dispatch(updateContentItem(payload));
      showToast('success', `"${payload.title}" updated successfully.`);
    } else {
      dispatch(addContentItem(payload));
      showToast('success', `"${payload.title}" added to ${payload.category}.`);
    }
  };

  const handleDuplicate = (item) => {
    dispatch(duplicateContentItem(item.id));
    showToast('success', `Created a Draft copy of "${item.title}".`);
  };

  const handleConfirmDelete = (item) => {
    dispatch(deleteContentItem(item.id));
    showToast('info', `"${item.title}" has been deleted.`);
  };

  const handleCreateNewVersion = (item) => {
    dispatch(createContentVersion(item.id));
    setSelectedUpdate(null);
    setSelectedItem(null);
    showToast('success', `New Draft version created from "${item.title}".`);
  };

  const handleSelectUpdate = (upd) => {
    setSelectedUpdate(upd);
  };

  const linkedUpdateItem = useMemo(() => {
    if (!selectedUpdate) return null;
    return items.find((i) => i.id === selectedUpdate.itemId) || null;
  }, [items, selectedUpdate]);

  const handleViewAllUpdates = () => {
    setIsRecentUpdatesOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Portal Toast */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed top-4 sm:top-5 left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border ${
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
        )}

      {/* Header + Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Content &amp; Legal – Overview
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage website content, legal documents and FAQ for EduVora.
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0 sm:pt-1">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/content/overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Content &amp; Legal
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Overview</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary KPI Stat Cards */}
      <ContentStatsCards kpis={overview.kpis} />

      {/* Row 2: Left (Content Status Donut + Quick Actions) & Right (Recent Updates) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5">
          <ContentStatusCard distribution={overview.statusDistribution} />
          <ContentQuickActionsCard onQuickCreate={handleQuickCreate} />
        </div>

        <div className="lg:col-span-6 flex">
          <RecentContentUpdatesCard
            updates={overview.recentUpdates}
            onViewAll={handleViewAllUpdates}
            onSelectUpdate={handleSelectUpdate}
          />
        </div>
      </div>

      {/* Row 3: Content & Legal Summary Table */}
      <ContentSummaryTable
        items={filteredItems}
        typeFilter={typeFilter}
        statusFilter={statusFilter}
        onTypeFilterChange={setTypeFilter}
        onStatusFilterChange={setStatusFilter}
        onView={setSelectedItem}
        onEdit={handleOpenEdit}
        onDuplicate={handleDuplicate}
        onDelete={setDeleteTarget}
      />

      {/* Recent Updates View All Modal */}
      <RecentContentUpdatesModal
        isOpen={isRecentUpdatesOpen}
        onClose={() => setIsRecentUpdatesOpen(false)}
        updates={overview.recentUpdates}
        onSelectUpdate={handleSelectUpdate}
        disableEsc={Boolean(selectedItem || selectedUpdate || formState.isOpen)}
      />

      {/* Update Details Modal (Recent Updates -> View Button / Card Row Click) */}
      <ContentUpdateDetailsModal
        update={selectedUpdate}
        linkedItem={linkedUpdateItem}
        onClose={() => setSelectedUpdate(null)}
        onEditContent={(item) => {
          setIsRecentUpdatesOpen(false);
          handleOpenEdit(item);
        }}
        onCreateNewVersion={handleCreateNewVersion}
      />

      {/* Detail Preview Popup (Content & Legal Summary Table) */}
      <ContentDetailsModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onEdit={handleOpenEdit}
        onCreateNewVersion={handleCreateNewVersion}
      />

      {/* Create / Edit Content Modal */}
      <ContentFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialCategory={formState.category}
        initialItem={formState.item}
        onClose={() => setFormState((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveForm}
      />

      {/* Delete Confirmation Modal */}
      <DeleteContentModal
        item={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
