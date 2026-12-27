import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import {
  addFaqItem,
  updateFaqItem,
  deleteFaqItem,
} from '../../redux/slices/contentSlice';
import { faqApi } from '../../services/faqApi';
import FaqStatsCards from './FaqStatsCards';
import FaqTableCard from './FaqTableCard';
import FaqDetailsModal from './FaqDetailsModal';
import FaqFormModal from './FaqFormModal';
import DeleteContentModal from './DeleteContentModal';

export default function FaqManagementSection() {
  const dispatch = useDispatch();

  const [dbFaqs, setDbFaqs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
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
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');
    faqApi
      .listAdminFaqs()
      .then(({ faqs = [], categories: apiCategories = [] }) => {
        if (!active) return;
        setDbFaqs(faqs);
        setCategories(apiCategories);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Failed to load FAQs from faqs.json API:', err);
        setLoadError(err?.message || 'Failed to load FAQs from server.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  const resolvedCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const cat of categories) {
      const clean = String(cat || '').trim();
      if (clean && clean.toLowerCase() !== 'all' && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }
    for (const faq of dbFaqs) {
      const clean = String(faq.category || '').trim();
      if (clean && clean.toLowerCase() !== 'all' && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }
    return list;
  }, [categories, dbFaqs]);

  const stats = useMemo(() => {
    let published = 0;
    let draft = 0;
    let archived = 0;
    const categoryCounts = {};
    resolvedCategories.forEach((c) => {
      categoryCounts[c] = 0;
    });

    dbFaqs.forEach((f) => {
      if (f.status === 'Published') published += 1;
      else if (f.status === 'Draft') draft += 1;
      else if (f.status === 'Archived') archived += 1;

      const cat = f.category || 'Others';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    return {
      total: dbFaqs.length,
      published,
      draft,
      archived,
      categoryCounts,
    };
  }, [dbFaqs, resolvedCategories]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dbFaqs.filter((faq) => {
      if (q) {
        const hay = `${faq.question || ''} ${faq.answer || ''} ${faq.category || ''}`.toLowerCase();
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
  }, [dbFaqs, searchQuery, categoryFilter, statusFilter]);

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

  const handleSaveFaq = async (payload) => {
    try {
      if (formState.mode === 'edit' && payload.id !== undefined && payload.id !== null) {
        const res = await faqApi.updateFaq(payload.id, payload);
        const nextFaq = res.faq || payload;
        dispatch(updateFaqItem(nextFaq));
        setDbFaqs((prev) => prev.map((f) => (String(f.id) === String(nextFaq.id) ? nextFaq : f)));
        if (Array.isArray(res.categories)) setCategories(res.categories);
        showToast('success', 'FAQ updated successfully.');
      } else {
        const res = await faqApi.createFaq(payload);
        const nextFaq = res.faq || payload;
        dispatch(addFaqItem(nextFaq));
        setDbFaqs((prev) => [...prev, nextFaq]);
        if (Array.isArray(res.categories)) setCategories(res.categories);
        setCurrentPage(1);
        showToast('success', `FAQ added to ${nextFaq.category}.`);
      }
    } catch (err) {
      showToast('info', err?.message || 'Failed to save FAQ.');
    }
  };

  const handleDuplicate = async (faq) => {
    if (!faq) return;
    try {
      const res = await faqApi.createFaq({
        question: `${faq.question} (Copy)`,
        answer: faq.answer,
        category: faq.category || resolvedCategories[0] || 'Others',
        status: 'Draft',
        sortOrder: faq.sortOrder ?? 0,
      });
      if (res.faq) {
        dispatch(addFaqItem(res.faq));
        setDbFaqs((prev) => [...prev, res.faq]);
      }
      if (Array.isArray(res.categories)) setCategories(res.categories);
      setCurrentPage(1);
      showToast('success', `Created a Draft copy of "${faq.question}".`);
    } catch (err) {
      showToast('info', err?.message || 'Failed to duplicate FAQ.');
    }
  };

  const handleConfirmDelete = async (target) => {
    if (!target?.id) return;
    try {
      await faqApi.setFaqActive(target.id, false);
      dispatch(deleteFaqItem(target.id));
      setDbFaqs((prev) => prev.filter((f) => String(f.id) !== String(target.id)));
      setSelectedIds((prev) => prev.filter((id) => String(id) !== String(target.id)));
      setDeleteTarget(null);
      showToast('info', `FAQ "${target.title}" removed.`);
    } catch (err) {
      showToast('info', err?.message || 'Failed to remove FAQ.');
    }
  };

  const categoryTabs = [
    { id: 'all', label: `All FAQs (${stats.total})` },
    ...resolvedCategories.map((cat) => ({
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

      {loadError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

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
      {isLoading ? (
        <div className="rounded-2xl sm:rounded-3xl bg-white/90 border border-indigo-100/60 p-8 text-center text-[13px] font-semibold text-slate-500 shadow-2xs">
          Loading FAQs...
        </div>
      ) : (
        <FaqTableCard
          faqs={paginatedFaqs}
          categories={resolvedCategories}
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
      )}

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
        categories={resolvedCategories}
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
