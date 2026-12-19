import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  addFaqItem,
  updateFaqItem,
  duplicateFaqItem,
  deleteFaqItem,
} from '../../redux/slices/contentSlice';
import FaqStatsCards from './FaqStatsCards';
import FaqTableCard from './FaqTableCard';
import FaqDetailsModal from './FaqDetailsModal';
import FaqFormModal from './FaqFormModal';
import DeleteContentModal from './DeleteContentModal';

const CATEGORY_TABS = ['Account', 'Packages', 'Payments', 'Referrals', 'Wallet', 'Others'];

export default function FaqManagementSection() {
  const dispatch = useDispatch();
  const allFaqs = useSelector((state) => state.content?.faqs || []);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedFaq, setSelectedFaq] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    faq: null,
  });
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const stats = useMemo(() => {
    let published = 0;
    let draft = 0;
    let archived = 0;
    const categoryCounts = {};
    CATEGORY_TABS.forEach((c) => {
      categoryCounts[c] = 0;
    });

    allFaqs.forEach((f) => {
      if (f.status === 'Published') published += 1;
      else if (f.status === 'Draft') draft += 1;
      else if (f.status === 'Archived') archived += 1;

      if (categoryCounts[f.category] !== undefined) {
        categoryCounts[f.category] += 1;
      } else {
        categoryCounts.Others += 1;
      }
    });

    return {
      total: allFaqs.length,
      published,
      draft,
      archived,
      categoryCounts,
    };
  }, [allFaqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFaqs.filter((faq) => {
      if (q) {
        const hay = `${faq.question} ${faq.answer || ''} ${faq.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (categoryFilter !== 'all' && faq.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && faq.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [allFaqs, searchQuery, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedFaqs = filteredFaqs.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleReset = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setCurrentPage(1);
    setSelectedIds([]);
  };

  const handleToggleSelect = (faqId) => {
    setSelectedIds((prev) =>
      prev.includes(faqId) ? prev.filter((id) => id !== faqId) : [...prev, faqId]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = paginatedFaqs.map((f) => f.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleOpenCreate = () => {
    setFormState({
      isOpen: true,
      mode: 'create',
      faq: null,
    });
  };

  const handleOpenEdit = (faq) => {
    setFormState({
      isOpen: true,
      mode: 'edit',
      faq,
    });
  };

  const handleSaveFaq = (payload) => {
    if (formState.mode === 'edit' && payload.id) {
      dispatch(updateFaqItem(payload));
      showToast('success', 'FAQ updated successfully.');
    } else {
      dispatch(addFaqItem(payload));
      setCurrentPage(1);
      showToast('success', `FAQ added to ${payload.category}.`);
    }
  };

  const handleDuplicate = (faq) => {
    dispatch(duplicateFaqItem(faq.id));
    setCurrentPage(1);
    showToast('success', `Created a Draft copy of "${faq.question}".`);
  };

  const handleConfirmDelete = (target) => {
    dispatch(deleteFaqItem(target.id));
    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
    showToast('info', `FAQ "${target.title}" deleted.`);
  };

  const categoryTabs = [
    { id: 'all', label: `All FAQs (${stats.total})` },
    ...CATEGORY_TABS.map((cat) => ({
      id: cat,
      label: `${cat} (${stats.categoryCounts[cat] || 0})`,
    })),
  ];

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
            FAQ Management
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Create, manage and publish FAQs to help users quickly find answers.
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
          <span className="text-indigo-600 font-bold">FAQ Management</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary Stat Cards */}
      <FaqStatsCards stats={stats} />

      {/* Row 2: Category Pill Tabs */}
      <div className="overflow-x-auto no-scrollbar pb-0.5">
        <div className="flex items-center gap-2 min-w-max">
          {categoryTabs.map((tab) => {
            const isActive = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCategoryFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'bg-white border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-2xs'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: Search Toolbar + Table + Mobile Cards + Pagination */}
      <FaqTableCard
        faqs={paginatedFaqs}
        totalRecords={filteredFaqs.length}
        searchQuery={searchQuery}
        categoryFilter={categoryFilter}
        statusFilter={statusFilter}
        selectedIds={selectedIds}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setCurrentPage(1);
        }}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setCurrentPage(1);
        }}
        onReset={handleReset}
        onOpenCreate={handleOpenCreate}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onView={setSelectedFaq}
        onEdit={handleOpenEdit}
        onDuplicate={handleDuplicate}
        onDelete={(faq) =>
          setDeleteTarget({
            id: faq.id,
            title: faq.question,
            category: `${faq.category} FAQ`,
            status: faq.status,
          })
        }
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* View FAQ Modal */}
      <FaqDetailsModal
        faq={selectedFaq}
        onClose={() => setSelectedFaq(null)}
        onEdit={handleOpenEdit}
        onDuplicate={handleDuplicate}
      />

      {/* Add / Edit FAQ Modal */}
      <FaqFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialFaq={formState.faq}
        defaultCategory={categoryFilter}
        onClose={() => setFormState((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveFaq}
      />

      {/* Delete FAQ Confirmation Modal */}
      <DeleteContentModal
        item={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
