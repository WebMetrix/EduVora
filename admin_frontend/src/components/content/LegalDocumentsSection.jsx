// import React, { useState, useMemo } from 'react';
// import { createPortal } from 'react-dom';
// import { Link } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { CheckCircle2, Info, X } from 'lucide-react';
// import {
//   addLegalDocument,
//   updateLegalDocument,
//   duplicateLegalDocument,
//   deleteLegalDocument,
// } from '../../redux/slices/contentSlice';
// import LegalStatsCards from './LegalStatsCards';
// import LegalDocumentsTableCard from './LegalDocumentsTableCard';
// import LegalDocumentDetailsModal from './LegalDocumentDetailsModal';
// import LegalDocumentFormModal from './LegalDocumentFormModal';
// import DeleteContentModal from './DeleteContentModal';

// const DEFAULT_FILTERS = {
//   search: '',
//   documentType: 'all',
//   status: 'all',
// };

// export default function LegalDocumentsSection() {
//   const dispatch = useDispatch();
//   const allDocuments = useSelector((state) => state.content?.legalDocuments || []);

//   const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
//   const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
//   const [pageSize, setPageSize] = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [selectedDoc, setSelectedDoc] = useState(null);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [formState, setFormState] = useState({
//     isOpen: false,
//     mode: 'create',
//     doc: null,
//   });
//   const [toast, setToast] = useState(null);

//   const showToast = (type, message) => {
//     setToast({ type, message });
//     setTimeout(() => setToast(null), 3500);
//   };

//   const stats = useMemo(() => {
//     let published = 0;
//     let draft = 0;
//     let archived = 0;
//     allDocuments.forEach((doc) => {
//       if (doc.status === 'Published') published += 1;
//       else if (doc.status === 'Draft') draft += 1;
//       else if (doc.status === 'Archived') archived += 1;
//     });
//     return {
//       total: allDocuments.length,
//       published,
//       draft,
//       archived,
//     };
//   }, [allDocuments]);

//   const filteredDocuments = useMemo(() => {
//     const q = (appliedFilters.search || '').trim().toLowerCase();
//     return allDocuments.filter((doc) => {
//       if (q) {
//         const hay = `${doc.title} ${doc.documentType} ${doc.version}`.toLowerCase();
//         if (!hay.includes(q)) return false;
//       }
//       if (
//         appliedFilters.documentType !== 'all' &&
//         doc.documentType !== appliedFilters.documentType
//       ) {
//         return false;
//       }
//       if (appliedFilters.status !== 'all' && doc.status !== appliedFilters.status) {
//         return false;
//       }
//       return true;
//     });
//   }, [allDocuments, appliedFilters]);

//   const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / pageSize));
//   const safePage = Math.min(currentPage, totalPages);
//   const paginatedDocuments = filteredDocuments.slice(
//     (safePage - 1) * pageSize,
//     safePage * pageSize
//   );

//   const handleFilterChange = (field, val, applyImmediately = false) => {
//     const next = { ...draftFilters, [field]: val };
//     setDraftFilters(next);
//     if (applyImmediately) {
//       setAppliedFilters(next);
//       setCurrentPage(1);
//     }
//   };

//   const handleSearchSubmit = (e) => {
//     e.preventDefault();
//     setAppliedFilters(draftFilters);
//     setCurrentPage(1);
//   };

//   const handleReset = () => {
//     setDraftFilters(DEFAULT_FILTERS);
//     setAppliedFilters(DEFAULT_FILTERS);
//     setCurrentPage(1);
//   };

//   const handleOpenCreate = () => {
//     setFormState({
//       isOpen: true,
//       mode: 'create',
//       doc: null,
//     });
//   };

//   const handleOpenEdit = (doc) => {
//     setFormState({
//       isOpen: true,
//       mode: 'edit',
//       doc,
//     });
//   };

//   const handleSaveDocument = (payload) => {
//     if (formState.mode === 'edit' && payload.id) {
//       dispatch(updateLegalDocument(payload));
//       showToast('success', `"${payload.title}" updated successfully.`);
//     } else {
//       dispatch(addLegalDocument(payload));
//       setCurrentPage(1);
//       showToast('success', `"${payload.title}" added to Legal Documents.`);
//     }
//   };

//   const handleDuplicate = (doc) => {
//     dispatch(duplicateLegalDocument(doc.id));
//     setCurrentPage(1);
//     showToast('success', `Created a Draft copy of "${doc.title}".`);
//   };

//   const handleConfirmDelete = (target) => {
//     dispatch(deleteLegalDocument(target.id));
//     showToast('info', `"${target.title}" deleted.`);
//   };

//   return (
//     <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
//       {/* Portal Toast */}
//       {toast &&
//         typeof document !== 'undefined' &&
//         createPortal(
//           <div
//             className={`fixed top-4 sm:top-5 left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border ${
//               toast.type === 'success'
//                 ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
//                 : 'bg-indigo-50 border-indigo-200 text-indigo-800'
//             }`}
//           >
//             <div className="flex items-center gap-2 text-[12px] font-bold">
//               {toast.type === 'success' ? (
//                 <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
//               ) : (
//                 <Info className="w-4 h-4 text-indigo-600 shrink-0" />
//               )}
//               <span>{toast.message}</span>
//             </div>
//             <button
//               type="button"
//               onClick={() => setToast(null)}
//               className="p-0.5 rounded-md hover:bg-black/5 cursor-pointer"
//             >
//               <X className="w-3.5 h-3.5" />
//             </button>
//           </div>,
//           document.body
//         )}

//       {/* Header + Breadcrumbs */}
//       <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
//         <div>
//           <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
//             Legal Documents
//           </h1>
//           <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
//             Manage website legal documents such as Terms &amp; Conditions, User Agreement, Disclaimer and more.
//           </p>
//         </div>

//         <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0 sm:pt-1">
//           <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
//             Dashboard
//           </Link>
//           <span className="text-slate-300">/</span>
//           <Link
//             to="/content/overview"
//             className="hover:text-indigo-600 transition-colors cursor-pointer"
//           >
//             Content &amp; Legal
//           </Link>
//           <span className="text-slate-300">/</span>
//           <span className="text-indigo-600 font-bold">Legal Documents</span>
//         </nav>
//       </div>

//       {/* Row 1: 4 Summary Stat Cards */}
//       <LegalStatsCards stats={stats} />

//       {/* Row 2: Legal Documents Toolbar + Table + Mobile Cards + Pagination */}
//       <LegalDocumentsTableCard
//         documents={paginatedDocuments}
//         totalRecords={filteredDocuments.length}
//         draftFilters={draftFilters}
//         onFilterChange={handleFilterChange}
//         onSearchSubmit={handleSearchSubmit}
//         onReset={handleReset}
//         onOpenCreate={handleOpenCreate}
//         onView={setSelectedDoc}
//         onEdit={handleOpenEdit}
//         onDuplicate={handleDuplicate}
//         onDelete={(doc) =>
//           setDeleteTarget({
//             id: doc.id,
//             title: doc.title,
//             category: `${doc.documentType} Legal Document`,
//             status: doc.status,
//           })
//         }
//         pageSize={pageSize}
//         onPageSizeChange={(size) => {
//           setPageSize(size);
//           setCurrentPage(1);
//         }}
//         currentPage={safePage}
//         totalPages={totalPages}
//         onPageChange={setCurrentPage}
//       />

//       {/* View Legal Document Modal */}
//       <LegalDocumentDetailsModal
//         document={selectedDoc}
//         onClose={() => setSelectedDoc(null)}
//         onEdit={(doc) => {
//           setSelectedDoc(null);
//           handleOpenEdit(doc);
//         }}
//         onDuplicate={handleDuplicate}
//       />

//       {/* Add / Edit Legal Document Modal */}
//       <LegalDocumentFormModal
//         isOpen={formState.isOpen}
//         mode={formState.mode}
//         initialDocument={formState.doc}
//         onClose={() => setFormState((prev) => ({ ...prev, isOpen: false }))}
//         onSave={handleSaveDocument}
//       />

//       {/* Delete Confirmation Modal */}
//       <DeleteContentModal
//         item={deleteTarget}
//         onClose={() => setDeleteTarget(null)}
//         onConfirm={handleConfirmDelete}
//       />
//     </div>
//   );
// }

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  addLegalDocument,
  updateLegalDocument,
  duplicateLegalDocument,
  deleteLegalDocument,
} from '../../redux/slices/contentSlice';
import { normalizeSlug } from '../../utils/slug';
import { legalApi } from '../../services/legalApi';
import LegalStatsCards from './LegalStatsCards';
import LegalDocumentsTableCard from './LegalDocumentsTableCard';
import LegalDocumentDetailsModal from './LegalDocumentDetailsModal';
import LegalDocumentFormModal from './LegalDocumentFormModal';
import DeleteContentModal from './DeleteContentModal';

const DEFAULT_FILTERS = {
  search: '',
  documentType: 'all',
  status: 'all',
};

const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || '';

export default function LegalDocumentsSection() {
  const dispatch = useDispatch();
  const reduxDocuments = useSelector((state) => state.content?.legalDocuments || []);

  const [dbDocuments, setDbDocuments] = useState(null);
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create',
    doc: null,
  });
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const allDocuments = dbDocuments ?? reduxDocuments;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    legalApi
      .listAdminDocuments({ isActive: 1 })
      .then(({ documents = [] }) => {
        if (!active) return;
        setDbDocuments(documents);
      })
      .catch((err) => {
        console.error('Failed to load legal documents from API:', err);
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

  const stats = useMemo(() => {
    let published = 0;
    let draft = 0;
    let archived = 0;
    allDocuments.forEach((doc) => {
      if (doc.status === 'Published') published += 1;
      else if (doc.status === 'Draft') draft += 1;
      else if (doc.status === 'Archived') archived += 1;
    });
    return {
      total: allDocuments.length,
      published,
      draft,
      archived,
    };
  }, [allDocuments]);

  const filteredDocuments = useMemo(() => {
    const q = (appliedFilters.search || '').trim().toLowerCase();
    return allDocuments.filter((doc) => {
      if (q) {
        const hay = `${doc.title || ''} ${doc.documentType || ''} ${doc.version || ''} ${doc.slug || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        appliedFilters.documentType !== 'all' &&
        doc.documentType !== appliedFilters.documentType
      ) {
        return false;
      }
      if (appliedFilters.status !== 'all' && doc.status !== appliedFilters.status) {
        return false;
      }
      return true;
    });
  }, [allDocuments, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDocuments = filteredDocuments.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleFilterChange = (field, val, applyImmediately = false) => {
    const next = { ...draftFilters, [field]: val };
    setDraftFilters(next);
    if (applyImmediately) {
      setAppliedFilters(next);
      setCurrentPage(1);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  const handleOpenCreate = () => {
    setFormState({ isOpen: true, mode: 'create', doc: null });
  };

  const handleOpenEdit = (doc) => {
    setFormState({ isOpen: true, mode: 'edit', doc });
  };

  const handleSaveDocument = async (payload) => {
    const slug = normalizeSlug(payload.slug || payload.title);
    const normalizedPayload = {
      ...payload,
      slug,
      urlPath: `/${slug}`,
      isActive: true,
    };

    try {
      if (formState.mode === 'edit' && normalizedPayload.id) {
        const { document: saved } = await legalApi.updateDocument(
          normalizedPayload.id,
          normalizedPayload
        );
        const nextDoc = saved || normalizedPayload;
        dispatch(updateLegalDocument(nextDoc));
        setDbDocuments((prev) =>
          prev
            ? prev.map((d) => (d.id === nextDoc.id ? nextDoc : d))
            : [nextDoc]
        );
        showToast('success', `"${nextDoc.title}" updated successfully.`);
      } else {
        const { document: saved } = await legalApi.createDocument(normalizedPayload);
        const nextDoc = saved || normalizedPayload;
        dispatch(addLegalDocument(nextDoc));
        setDbDocuments((prev) => (prev ? [nextDoc, ...prev] : [nextDoc]));
        setCurrentPage(1);
        showToast('success', `"${nextDoc.title}" added to Legal Documents.`);
      }
    } catch (err) {
      showToast('info', err.message || 'Failed to save legal document.');
    }
  };

  const handleDuplicate = (doc) => {
    dispatch(duplicateLegalDocument(doc.id));
    setCurrentPage(1);
    showToast('success', `Created a Draft copy of "${doc.title}".`);
  };

  const handleConfirmDelete = async (target) => {
    if (!target?.id) return;
    try {
      await legalApi.setDocumentActive(target.id, false);
      dispatch(deleteLegalDocument(target.id));
      setDbDocuments((prev) => (prev ? prev.filter((d) => d.id !== target.id) : prev));
      setDeleteTarget(null);
      showToast('info', `"${target.title}" deactivated.`);
    } catch (err) {
      showToast('info', err.message || 'Failed to deactivate legal document.');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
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

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Legal Documents
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage website legal documents such as Terms &amp; Conditions, User Agreement, Disclaimer and more.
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
          <span className="text-indigo-600 font-bold">Legal Documents</span>
        </nav>
      </div>

      <LegalStatsCards stats={stats} />

      <LegalDocumentsTableCard
        documents={paginatedDocuments}
        totalRecords={filteredDocuments.length}
        publicBaseUrl={PUBLIC_SITE_URL}
        draftFilters={draftFilters}
        onFilterChange={handleFilterChange}
        onSearchSubmit={handleSearchSubmit}
        onReset={handleReset}
        onOpenCreate={handleOpenCreate}
        onView={setSelectedDoc}
        onEdit={handleOpenEdit}
        onDuplicate={handleDuplicate}
        onDelete={(doc) =>
          setDeleteTarget({
            id: doc.id,
            title: doc.title,
            category: `${doc.documentType} Legal Document`,
            status: doc.status,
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

      <LegalDocumentDetailsModal
        document={selectedDoc}
        publicBaseUrl={PUBLIC_SITE_URL}
        onClose={() => setSelectedDoc(null)}
        onEdit={(doc) => {
          setSelectedDoc(null);
          handleOpenEdit(doc);
        }}
        onDuplicate={handleDuplicate}
      />

      <LegalDocumentFormModal
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialDocument={formState.doc}
        existingDocuments={allDocuments}
        onClose={() => setFormState((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveDocument}
      />

      <DeleteContentModal
        item={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}