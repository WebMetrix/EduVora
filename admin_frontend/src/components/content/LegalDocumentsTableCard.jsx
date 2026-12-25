// import React from 'react';
// import {
//   FileText,
//   Plus,
//   Search,
//   RotateCw,
//   Eye,
//   Pencil,
//   Copy,
//   Trash2,
//   ChevronLeft,
//   ChevronRight,
// } from 'lucide-react';
// import CustomSelect from '../common/CustomSelect';

// const TYPE_OPTIONS = [
//   { label: 'All Types', value: 'all' },
//   { label: 'Terms', value: 'Terms' },
//   { label: 'Agreement', value: 'Agreement' },
//   { label: 'Disclaimer', value: 'Disclaimer' },
//   { label: 'Policy', value: 'Policy' },
// ];

// const STATUS_OPTIONS = [
//   { label: 'All Status', value: 'all' },
//   { label: 'Published', value: 'Published' },
//   { label: 'Draft', value: 'Draft' },
//   { label: 'Archived', value: 'Archived' },
// ];

// const PAGE_SIZE_OPTIONS = [
//   { label: '10 / page', value: '10' },
//   { label: '20 / page', value: '20' },
//   { label: '50 / page', value: '50' },
// ];

// const DOC_TYPE_PILLS = {
//   Terms: 'bg-violet-50 text-violet-700 border-violet-200/70',
//   Agreement: 'bg-sky-50 text-sky-700 border-sky-200/70',
//   Disclaimer: 'bg-amber-50 text-amber-700 border-amber-200/70',
//   Policy: 'bg-purple-50 text-purple-700 border-purple-200/70',
// };

// const STATUS_PILLS = {
//   Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
//   Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
//   Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
// };

// export default function LegalDocumentsTableCard({
//   documents = [],
//   totalRecords = 0,
//   draftFilters = { search: '', documentType: 'all', status: 'all' },
//   onFilterChange,
//   onSearchSubmit,
//   onReset,
//   onOpenCreate,
//   onView,
//   onEdit,
//   onDuplicate,
//   onDelete,
//   pageSize = 10,
//   onPageSizeChange,
//   currentPage = 1,
//   totalPages = 1,
//   onPageChange,
// }) {
//   const visiblePages = (() => {
//     const pages = [];
//     const maxButtons = 5;
//     let start = Math.max(1, currentPage - 2);
//     const end = Math.min(totalPages, start + maxButtons - 1);
//     start = Math.max(1, end - maxButtons + 1);
//     for (let i = start; i <= end; i += 1) pages.push(i);
//     return pages;
//   })();

//   const renderTypePill = (docType) => {
//     const cls = DOC_TYPE_PILLS[docType] || DOC_TYPE_PILLS.Terms;
//     return (
//       <span
//         className={`inline-flex items-center justify-center min-w-[84px] px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
//       >
//         {docType}
//       </span>
//     );
//   };

//   const renderStatusPill = (status) => {
//     const cls = STATUS_PILLS[status] || STATUS_PILLS.Published;
//     return (
//       <span
//         className={`inline-flex items-center justify-center px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
//       >
//         {status}
//       </span>
//     );
//   };

//   const startIndex = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
//   const endIndex = Math.min(currentPage * pageSize, totalRecords);

//   return (
//     <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
//       <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

//       {/* Header Bar */}
//       <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
//         <div className="flex items-center gap-2.5">
//           <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
//             <FileText className="w-4 h-4 stroke-[2.2]" />
//           </div>
//           <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight">
//             Legal Documents
//           </h3>
//         </div>

//         <button
//           type="button"
//           onClick={onOpenCreate}
//           className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
//         >
//           <Plus className="w-4 h-4 stroke-[2.5]" />
//           <span>Add Legal Document</span>
//         </button>
//       </div>

//       {/* Filter Bar */}
//       <form
//         onSubmit={onSearchSubmit}
//         className="relative z-10 px-4 sm:px-5 py-3 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-white/50"
//       >
//         <div className="flex-1 min-w-0">
//           <div className="relative">
//             <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
//             <input
//               type="text"
//               value={draftFilters.search}
//               onChange={(e) => onFilterChange?.('search', e.target.value)}
//               placeholder="Search by document name..."
//               className="w-full h-10 bg-white/95 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 shadow-2xs"
//             />
//           </div>
//         </div>

//         <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
//           <div className="w-full sm:w-[148px]">
//             <CustomSelect
//               options={TYPE_OPTIONS}
//               value={draftFilters.documentType || 'all'}
//               onChange={(val) => onFilterChange?.('documentType', val, true)}
//               buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
//               textClassName="text-[12px] font-bold text-slate-800"
//               iconClassName="w-3.5 h-3.5 text-slate-400"
//             />
//           </div>

//           <div className="w-full sm:w-[138px]">
//             <CustomSelect
//               options={STATUS_OPTIONS}
//               value={draftFilters.status || 'all'}
//               onChange={(val) => onFilterChange?.('status', val, true)}
//               buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
//               textClassName="text-[12px] font-bold text-slate-800"
//               iconClassName="w-3.5 h-3.5 text-slate-400"
//             />
//           </div>

//           <button
//             type="button"
//             onClick={onReset}
//             className="h-10 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/60 active:scale-95 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
//           >
//             <RotateCw className="w-3.5 h-3.5" />
//             <span>Reset</span>
//           </button>

//           <button
//             type="submit"
//             className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
//           >
//             <Search className="w-3.5 h-3.5" />
//             <span>Search</span>
//           </button>
//         </div>
//       </form>

//       {/* Empty State */}
//       {documents.length === 0 ? (
//         <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
//           <FileText className="w-8 h-8 text-slate-300" />
//           <p className="text-[13px] font-bold text-slate-600">
//             No legal documents matched your filters
//           </p>
//         </div>
//       ) : (
//         <>
//           {/* Desktop Table View */}
//           <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
//             <table className="w-full text-left border-collapse min-w-[860px]">
//               <thead>
//                 <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
//                   <th className="py-3 pl-5 pr-2 w-12 text-center">#</th>
//                   <th className="py-3 px-3">Document Name</th>
//                   <th className="py-3 px-3 text-center">Document Type</th>
//                   <th className="py-3 px-3 text-center">Version</th>
//                   <th className="py-3 px-3">Last Updated</th>
//                   <th className="py-3 px-3 text-center">Status</th>
//                   <th className="py-3 pl-3 pr-5 text-center">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100/80 text-[12.5px]">
//                 {documents.map((doc, idx) => {
//                   const rowNum = (currentPage - 1) * pageSize + idx + 1;
//                   return (
//                     <tr
//                       key={doc.id}
//                       onClick={() => onView?.(doc)}
//                       className="group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
//                     >
//                       <td className="py-3 pl-5 pr-2 text-center font-bold text-slate-600 tabular-nums">
//                         {rowNum}
//                       </td>
//                       <td className="py-3 px-3 whitespace-nowrap">
//                         <div className="flex items-center gap-2.5">
//                           <div className="w-7.5 h-7.5 rounded-lg bg-indigo-50/80 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform">
//                             <FileText className="w-3.5 h-3.5 stroke-[2]" />
//                           </div>
//                           <span className="font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
//                             {doc.title}
//                           </span>
//                         </div>
//                       </td>
//                       <td className="py-3 px-3 text-center whitespace-nowrap">
//                         {renderTypePill(doc.documentType)}
//                       </td>
//                       <td className="py-3 px-3 text-center font-bold text-slate-800 whitespace-nowrap tabular-nums">
//                         {doc.version}
//                       </td>
//                       <td className="py-3 px-3 font-medium text-slate-600 whitespace-nowrap">
//                         {doc.lastUpdated}
//                       </td>
//                       <td className="py-3 px-3 text-center whitespace-nowrap">
//                         {renderStatusPill(doc.status)}
//                       </td>
//                       <td
//                         className="py-3 pl-3 pr-5 text-center whitespace-nowrap"
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <div className="inline-flex items-center justify-center gap-1.5">
//                           <button
//                             type="button"
//                             onClick={() => onView?.(doc)}
//                             title="View document"
//                             aria-label={`View ${doc.title}`}
//                             className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
//                           >
//                             <Eye className="w-4 h-4 stroke-[2]" />
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => onEdit?.(doc)}
//                             title="Edit document"
//                             aria-label={`Edit ${doc.title}`}
//                             className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
//                           >
//                             <Pencil className="w-4 h-4 stroke-[2]" />
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => onDuplicate?.(doc)}
//                             title="Duplicate document"
//                             aria-label={`Duplicate ${doc.title}`}
//                             className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
//                           >
//                             <Copy className="w-4 h-4 stroke-[2]" />
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => onDelete?.(doc)}
//                             title="Delete document"
//                             aria-label={`Delete ${doc.title}`}
//                             className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
//                           >
//                             <Trash2 className="w-4 h-4 stroke-[2]" />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>

//           {/* Mobile Stacked Card View (< md) */}
//           <div className="relative z-10 md:hidden p-3 space-y-2.5">
//             {documents.map((doc, idx) => {
//               const rowNum = (currentPage - 1) * pageSize + idx + 1;
//               return (
//                 <div
//                   key={doc.id}
//                   onClick={() => onView?.(doc)}
//                   className="p-3.5 rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
//                 >
//                   <div className="flex items-start justify-between gap-2.5">
//                     <div className="flex items-center gap-2.5 min-w-0">
//                       <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
//                         <FileText className="w-4 h-4" />
//                       </div>
//                       <div className="min-w-0">
//                         <span className="text-[10.5px] font-bold text-slate-400 block">
//                           #{rowNum} • {doc.version}
//                         </span>
//                         <h4 className="text-[13px] font-black text-slate-900 leading-snug line-clamp-2">
//                           {doc.title}
//                         </h4>
//                       </div>
//                     </div>

//                     {renderStatusPill(doc.status)}
//                   </div>

//                   <div
//                     className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 flex-wrap"
//                     onClick={(e) => e.stopPropagation()}
//                   >
//                     {renderTypePill(doc.documentType)}

//                     <div className="flex items-center gap-1">
//                       <button
//                         type="button"
//                         onClick={() => onView?.(doc)}
//                         className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
//                         title="View document"
//                       >
//                         <Eye className="w-3.5 h-3.5" />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => onEdit?.(doc)}
//                         className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
//                         title="Edit document"
//                       >
//                         <Pencil className="w-3.5 h-3.5" />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => onDuplicate?.(doc)}
//                         className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
//                         title="Duplicate document"
//                       >
//                         <Copy className="w-3.5 h-3.5" />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => onDelete?.(doc)}
//                         className="p-1.5 rounded-lg border border-rose-100 bg-rose-50/70 text-rose-500 cursor-pointer"
//                         title="Delete document"
//                       >
//                         <Trash2 className="w-3.5 h-3.5" />
//                       </button>
//                     </div>
//                   </div>

//                   <p className="text-[10.5px] text-slate-400 font-medium">
//                     Last Updated: {doc.lastUpdated}
//                   </p>
//                 </div>
//               );
//             })}
//           </div>
//         </>
//       )}

//       {/* Footer Pagination */}
//       <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
//         <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-semibold">
//           Showing {startIndex} to {endIndex} of {totalRecords.toLocaleString('en-IN')} items
//         </span>

//         <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto flex-wrap">
//           <div className="flex items-center gap-1">
//             <button
//               type="button"
//               disabled={currentPage <= 1}
//               onClick={() => onPageChange?.(currentPage - 1)}
//               className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
//             >
//               <ChevronLeft className="w-3.5 h-3.5" />
//             </button>

//             {visiblePages.map((pageNum) => (
//               <button
//                 key={pageNum}
//                 type="button"
//                 onClick={() => onPageChange?.(pageNum)}
//                 className={`w-7.5 h-7.5 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center transition-all cursor-pointer ${
//                   currentPage === pageNum
//                     ? 'bg-indigo-600 text-white shadow-2xs font-black'
//                     : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
//                 }`}
//               >
//                 {pageNum}
//               </button>
//             ))}

//             <button
//               type="button"
//               disabled={currentPage >= totalPages}
//               onClick={() => onPageChange?.(currentPage + 1)}
//               className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
//             >
//               <ChevronRight className="w-3.5 h-3.5" />
//             </button>
//           </div>

//           <CustomSelect
//             options={PAGE_SIZE_OPTIONS}
//             value={String(pageSize)}
//             onChange={(val) => onPageSizeChange?.(Number(val))}
//             buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
//             textClassName="text-[11.5px] font-bold text-slate-700"
//             iconClassName="w-3 h-3 text-slate-400"
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

import React from 'react';
import {
  FileText,
  Plus,
  Search,
  RotateCw,
  Eye,
  Pencil,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Link2,
  ExternalLink,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Terms', value: 'Terms' },
  { label: 'Agreement', value: 'Agreement' },
  { label: 'Disclaimer', value: 'Disclaimer' },
  { label: 'Policy', value: 'Policy' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Archived', value: 'Archived' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: '10' },
  { label: '20 / page', value: '20' },
  { label: '50 / page', value: '50' },
];

const DOC_TYPE_PILLS = {
  Terms: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Agreement: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Disclaimer: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Policy: 'bg-purple-50 text-purple-700 border-purple-200/70',
};

const STATUS_PILLS = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

function getSlugPath(doc) {
  const raw = doc?.urlPath || doc?.slug || doc?.title || 'legal-document';
  const cleaned = String(raw)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `/${cleaned || 'legal-document'}`;
}

export default function LegalDocumentsTableCard({
  documents = [],
  totalRecords = 0,
  publicBaseUrl = '',
  draftFilters = { search: '', documentType: 'all', status: 'all' },
  onFilterChange,
  onSearchSubmit,
  onReset,
  onOpenCreate,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) {
  const base = String(publicBaseUrl || '').trim().replace(/\/+$/, '');

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  const renderTypePill = (docType) => {
    const cls = DOC_TYPE_PILLS[docType] || DOC_TYPE_PILLS.Terms;
    return (
      <span
        className={`inline-flex items-center justify-center min-w-[84px] px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {docType}
      </span>
    );
  };

  const renderStatusPill = (status) => {
    const cls = STATUS_PILLS[status] || STATUS_PILLS.Published;
    return (
      <span
        className={`inline-flex items-center justify-center px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {status}
      </span>
    );
  };

  const renderSlugBadge = (doc) => {
    const path = getSlugPath(doc);
    const href = base ? `${base}${path}` : path;

    return (
      <div
        className="inline-flex items-center gap-1 mt-0.5 max-w-[260px]"
        onClick={(e) => e.stopPropagation()}
      >
        <Link2 className="w-3 h-3 text-indigo-400 shrink-0" />
        {base ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            title={href}
            className="font-mono text-[10.5px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline truncate inline-flex items-center gap-0.5"
          >
            <span className="truncate">{path}</span>
            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
          </a>
        ) : (
          <code
            title={path}
            className="font-mono text-[10.5px] font-semibold text-indigo-600 truncate"
          >
            {path}
          </code>
        )}
      </div>
    );
  };

  const startIndex = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <FileText className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight">
            Legal Documents
          </h3>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Legal Document</span>
        </button>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={onSearchSubmit}
        className="relative z-10 px-4 sm:px-5 py-3 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-white/50"
      >
        <div className="flex-1 min-w-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => onFilterChange?.('search', e.target.value)}
              placeholder="Search by document name or slug..."
              className="w-full h-10 bg-white/95 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 shadow-2xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <div className="w-full sm:w-[148px]">
            <CustomSelect
              options={TYPE_OPTIONS}
              value={draftFilters.documentType || 'all'}
              onChange={(val) => onFilterChange?.('documentType', val, true)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="w-full sm:w-[138px]">
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status || 'all'}
              onChange={(val) => onFilterChange?.('status', val, true)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={onReset}
            className="h-10 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/60 active:scale-95 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {/* Empty State */}
      {documents.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <FileText className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No legal documents matched your filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2 w-12 text-center">#</th>
                  <th className="py-3 px-3">Document Name &amp; Slug</th>
                  <th className="py-3 px-3 text-center">Document Type</th>
                  <th className="py-3 px-3 text-center">Version</th>
                  <th className="py-3 px-3">Last Updated</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 pl-3 pr-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12.5px]">
                {documents.map((doc, idx) => {
                  const rowNum = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => onView?.(doc)}
                      className="group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                    >
                      <td className="py-3 pl-5 pr-2 text-center font-bold text-slate-600 tabular-nums">
                        {rowNum}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7.5 h-7.5 rounded-lg bg-indigo-50/80 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform">
                            <FileText className="w-3.5 h-3.5 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                              {doc.title}
                            </div>
                            {renderSlugBadge(doc)}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderTypePill(doc.documentType)}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        {doc.version}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-600 whitespace-nowrap">
                        {doc.lastUpdated}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderStatusPill(doc.status)}
                      </td>
                      <td
                        className="py-3 pl-3 pr-5 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView?.(doc)}
                            title="View document"
                            aria-label={`View ${doc.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit?.(doc)}
                            title="Edit document"
                            aria-label={`Edit ${doc.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicate?.(doc)}
                            title="Duplicate document"
                            aria-label={`Duplicate ${doc.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Copy className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(doc)}
                            title="Delete document"
                            aria-label={`Delete ${doc.title}`}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 stroke-[2]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View (< md) */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {documents.map((doc, idx) => {
              const rowNum = (currentPage - 1) * pageSize + idx + 1;
              return (
                <div
                  key={doc.id}
                  onClick={() => onView?.(doc)}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-bold text-slate-400 block">
                          #{rowNum} • {doc.version}
                        </span>
                        <h4 className="text-[13px] font-black text-slate-900 leading-snug line-clamp-2">
                          {doc.title}
                        </h4>
                        {renderSlugBadge(doc)}
                      </div>
                    </div>

                    {renderStatusPill(doc.status)}
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 flex-wrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderTypePill(doc.documentType)}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView?.(doc)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="View document"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit?.(doc)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Edit document"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate?.(doc)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Duplicate document"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(doc)}
                        className="p-1.5 rounded-lg border border-rose-100 bg-rose-50/70 text-rose-500 cursor-pointer"
                        title="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-400 font-medium">
                    Last Updated: {doc.lastUpdated}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Pagination */}
      <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
        <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-semibold">
          Showing {startIndex} to {endIndex} of {totalRecords.toLocaleString('en-IN')} items
        </span>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto flex-wrap">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {visiblePages.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange?.(pageNum)}
                className={`w-7.5 h-7.5 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-indigo-600 text-white shadow-2xs font-black'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <CustomSelect
            options={PAGE_SIZE_OPTIONS}
            value={String(pageSize)}
            onChange={(val) => onPageSizeChange?.(Number(val))}
            buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
            textClassName="text-[11.5px] font-bold text-slate-700"
            iconClassName="w-3 h-3 text-slate-400"
          />
        </div>
      </div>
    </div>
  );
}