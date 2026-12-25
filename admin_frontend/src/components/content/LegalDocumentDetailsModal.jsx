// import React, { useState, useEffect } from 'react';
// import {
//   FileText,
//   Clock,
//   List,
//   Pencil,
//   Copy,
//   Zap,
//   ShieldCheck,
// } from 'lucide-react';
// import ModalShell from '../common/ModalShell';

// const STATUS_BADGES = {
//   Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
//   Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
//   Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
//   Superseded: 'bg-slate-100 text-slate-600 border-slate-200/80',
// };

// const MODAL_TABS = [
//   { id: 'content', label: 'Content', icon: FileText },
//   { id: 'history', label: 'Version History', icon: Clock },
//   { id: 'audit', label: 'Audit Log', icon: List },
// ];

// export default function LegalDocumentDetailsModal({
//   document: doc,
//   onClose,
//   onEdit,
//   onDuplicate,
//   zIndexClass = 'z-[10015]',
// }) {
//   const [activeTab, setActiveTab] = useState('content');

//   useEffect(() => {
//     setActiveTab('content');
//   }, [doc?.id]);

//   if (!doc) return null;

//   const status = doc.status || 'Published';
//   const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
//   const version = doc.version || 'v1.0';
//   const publishedOn = doc.publishedOn || doc.lastUpdated || '-';
//   const lastUpdated = doc.lastUpdated || '-';
//   const updatedBy = doc.author || 'Admin User';
//   const slug =
//     doc.slug ||
//     `/${(doc.title || 'legal-document')
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, '-')
//       .replace(/^-|-$/g, '')}`;
//   const shortDesc = doc.summary || `${doc.title} (${doc.documentType}) for EduVora.`;

//   const versionHistory =
//     Array.isArray(doc.versionHistory) && doc.versionHistory.length > 0
//       ? doc.versionHistory
//       : [
//           {
//             version,
//             status,
//             publishedOn,
//             updatedBy,
//             notes: shortDesc,
//           },
//           {
//             version: 'v1.0',
//             status: 'Superseded',
//             publishedOn: doc.createdOn || lastUpdated,
//             updatedBy,
//             notes: 'Initial release.',
//           },
//         ];

//   const auditLogs =
//     Array.isArray(doc.auditLogs) && doc.auditLogs.length > 0
//       ? doc.auditLogs
//       : [
//           {
//             id: `LAU-${doc.id}-1`,
//             action: `${status} ${version}`,
//             actor: updatedBy,
//             timestamp: lastUpdated,
//             remarks: shortDesc,
//           },
//           {
//             id: `LAU-${doc.id}-2`,
//             action: 'Created document',
//             actor: updatedBy,
//             timestamp: doc.createdOn || lastUpdated,
//             remarks: `Initial ${doc.documentType} draft created.`,
//           },
//         ];

//   const blocks = String(doc.body || shortDesc)
//     .split('\n\n')
//     .map((b) => b.trim())
//     .filter(Boolean);

//   return (
//     <ModalShell
//       isOpen={Boolean(doc)}
//       onClose={onClose}
//       title="View Legal Document"
//       subtitle={`${doc.id} • ${doc.documentType}`}
//       icon={FileText}
//       size="wide"
//       zIndexClass={zIndexClass}
//       footer={
//         <div className="flex justify-end">
//           <button
//             type="button"
//             onClick={onClose}
//             className="w-full sm:w-auto px-7 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[12.5px] font-bold shadow-2xs transition-colors cursor-pointer"
//           >
//             Close
//           </button>
//         </div>
//       }
//     >
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:h-full items-stretch">
//         {/* Left Column: Title Card + 3 Tabs + Scrollable Document Content/History/Audit */}
//         <div className="lg:col-span-7 flex flex-col gap-3 min-h-0">
//           {/* Document Summary Top Card */}
//           <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-start gap-3 shrink-0">
//             <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
//               <FileText className="w-5 h-5 stroke-[2]" />
//             </div>
//             <div className="min-w-0 flex-1">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 leading-tight">
//                   {doc.title}
//                 </h3>
//                 <span
//                   className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border whitespace-nowrap ${statusCls}`}
//                 >
//                   {status}
//                 </span>
//               </div>
//               <p className="text-[11.5px] sm:text-[12px] font-medium text-slate-500 mt-1">
//                 {shortDesc}
//               </p>
//             </div>
//           </div>

//           {/* 3 Sub-Tabs Strip */}
//           <div className="overflow-x-auto no-scrollbar shrink-0">
//             <div className="flex items-center gap-2 min-w-max">
//               {MODAL_TABS.map((tab) => {
//                 const TabIcon = tab.icon;
//                 const isActive = activeTab === tab.id;
//                 return (
//                   <button
//                     key={tab.id}
//                     type="button"
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
//                       isActive
//                         ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25'
//                         : 'bg-white border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-2xs'
//                     }`}
//                   >
//                     <TabIcon className="w-3.5 h-3.5 shrink-0" />
//                     <span>{tab.label}</span>
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Scrollable Tab Body Container */}
//           <div className="flex-1 min-h-[220px] max-h-[320px] lg:min-h-0 lg:max-h-none overflow-y-auto custom-scrollbar bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
//             {activeTab === 'content' && (
//               <div className="space-y-4 text-[12.5px] text-slate-700 leading-relaxed">
//                 {blocks.map((block, idx) => {
//                   const lines = block
//                     .split('\n')
//                     .map((l) => l.trim())
//                     .filter(Boolean);
//                   const hasNumberHeading = lines.length > 0 && /^\d+\./.test(lines[0]);
//                   const heading = hasNumberHeading ? lines[0] : null;
//                   const bodyLines = hasNumberHeading ? lines.slice(1) : lines;
//                   const proseLines = bodyLines.filter((l) => !l.startsWith('- ') && !l.startsWith('• '));
//                   const bulletLines = bodyLines.filter((l) => l.startsWith('- ') || l.startsWith('• '));

//                   return (
//                     <div
//                       key={idx}
//                       className={`space-y-1.5 ${idx < blocks.length - 1 ? 'pb-3 border-b border-slate-100' : ''}`}
//                     >
//                       {heading && (
//                         <h4 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900">
//                           {heading}
//                         </h4>
//                       )}
//                       {proseLines.length > 0 && (
//                         <p className="text-slate-600 font-medium leading-relaxed">
//                           {proseLines.join(' ')}
//                         </p>
//                       )}
//                       {bulletLines.length > 0 && (
//                         <ul className="space-y-1.5 pt-1 pl-1">
//                           {bulletLines.map((b, bIdx) => (
//                             <li key={bIdx} className="flex items-start gap-2.5 text-slate-600 font-medium">
//                               <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0 mt-2" />
//                               <span>{b.replace(/^[-•]\s*/, '')}</span>
//                             </li>
//                           ))}
//                         </ul>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             )}

//             {activeTab === 'history' && (
//               <div className="space-y-3">
//                 <h4 className="text-[13.5px] font-black text-slate-900">
//                   All Document Versions ({versionHistory.length})
//                 </h4>
//                 <div className="space-y-2.5">
//                   {versionHistory.map((ver, idx) => {
//                     const verStatus = ver.status || 'Published';
//                     const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
//                     return (
//                       <div
//                         key={idx}
//                         className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 flex flex-col gap-1.5 hover:border-indigo-200 transition-colors"
//                       >
//                         <div className="flex items-center justify-between gap-2">
//                           <div className="flex items-center gap-2">
//                             <span className="text-[13px] font-black text-slate-900">
//                               {ver.version}
//                             </span>
//                             <span
//                               className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${verCls}`}
//                             >
//                               {verStatus}
//                             </span>
//                           </div>
//                           <span className="text-[11px] font-semibold text-slate-500">
//                             {ver.publishedOn || ver.timestamp}
//                           </span>
//                         </div>
//                         {ver.notes && (
//                           <p className="text-[12px] font-medium text-slate-600">
//                             {ver.notes}
//                           </p>
//                         )}
//                         <p className="text-[11px] font-semibold text-slate-400">
//                           Updated by {ver.updatedBy || ver.actor || updatedBy}
//                         </p>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             )}

//             {activeTab === 'audit' && (
//               <div className="space-y-3">
//                 <h4 className="text-[13.5px] font-black text-slate-900">
//                   Document Audit Log ({auditLogs.length})
//                 </h4>
//                 <div className="space-y-2.5">
//                   {auditLogs.map((entry) => (
//                     <div
//                       key={entry.id}
//                       className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1 hover:border-indigo-200 transition-colors"
//                     >
//                       <div className="flex items-center justify-between gap-2 flex-wrap">
//                         <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-slate-900">
//                           <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
//                           {entry.action}
//                         </span>
//                         <span className="text-[11px] font-semibold text-slate-500">
//                           {entry.timestamp}
//                         </span>
//                       </div>
//                       <p className="text-[12px] font-medium text-slate-600">{entry.remarks}</p>
//                       <p className="text-[11px] font-semibold text-slate-400">
//                         Performed by {entry.actor}
//                       </p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Right Column: Document Information + Quick Actions + Compact Version History */}
//         <div className="lg:col-span-5 flex flex-col gap-3 min-h-0">
//           {/* Document Information */}
//           <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors">
//             <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700 pb-2 border-b border-slate-100">
//               Document Information
//             </h4>

//             <div className="pt-2.5 space-y-1.5 text-[11.5px]">
//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Document Type</span>
//                 <span className="col-span-7 font-bold text-slate-900">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {doc.documentType}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Version</span>
//                 <span className="col-span-7 font-bold text-slate-900">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {version}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Slug (URL)</span>
//                 <span className="col-span-7 font-mono font-semibold text-indigo-700 break-all">
//                   <span className="text-slate-400 mr-1.5 font-sans hidden sm:inline">:</span>
//                   {slug}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-center">
//                 <span className="col-span-5 font-semibold text-slate-500">Status</span>
//                 <div className="col-span-7 flex items-center">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline font-bold">:</span>
//                   <span
//                     className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusCls}`}
//                   >
//                     {status}
//                   </span>
//                 </div>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Published On</span>
//                 <span className="col-span-7 font-semibold text-slate-800">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {publishedOn}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Last Updated</span>
//                 <span className="col-span-7 font-semibold text-slate-800">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {lastUpdated}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Updated By</span>
//                 <span className="col-span-7 font-semibold text-slate-800">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {updatedBy}
//                 </span>
//               </div>

//               <div className="grid grid-cols-12 gap-2 items-start">
//                 <span className="col-span-5 font-semibold text-slate-500">Short Description</span>
//                 <span className="col-span-7 font-medium text-slate-600 leading-snug">
//                   <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
//                   {shortDesc}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Quick Actions */}
//           <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors">
//             <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
//               <Zap className="w-3.5 h-3.5 text-indigo-600 stroke-[2.2]" />
//               <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700">
//                 Quick Actions
//               </h4>
//             </div>

//             <div className="grid grid-cols-2 gap-2.5 pt-2.5">
//               <button
//                 type="button"
//                 onClick={() => {
//                   onClose?.();
//                   onEdit?.(doc);
//                 }}
//                 className="h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
//               >
//                 <Pencil className="w-3.5 h-3.5" />
//                 <span>Edit Document</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => {
//                   onDuplicate?.(doc);
//                   onClose?.();
//                 }}
//                 className="h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
//               >
//                 <Copy className="w-3.5 h-3.5" />
//                 <span>Duplicate</span>
//               </button>
//             </div>
//           </div>

//           {/* Compact Version History Card */}
//           <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors flex-1 flex flex-col min-h-0">
//             <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
//               <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700">
//                 Version History
//               </h4>
//               <button
//                 type="button"
//                 onClick={() => setActiveTab('history')}
//                 className="text-[11.5px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
//               >
//                 View All
//               </button>
//             </div>

//             <div className="pt-2 flex-1">
//               {/* Desktop Mini Table */}
//               <div className="hidden sm:block overflow-x-auto custom-scrollbar">
//                 <table className="w-full text-left text-[11px]">
//                   <thead>
//                     <tr className="text-slate-500 font-bold border-b border-slate-100">
//                       <th className="py-1.5 pr-2">Version</th>
//                       <th className="py-1.5 px-1.5">Status</th>
//                       <th className="py-1.5 px-1.5">Published On</th>
//                       <th className="py-1.5 pl-1.5">Updated By</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-slate-100/80">
//                     {versionHistory.slice(0, 3).map((ver, idx) => {
//                       const verStatus = ver.status || 'Published';
//                       const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
//                       return (
//                         <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
//                           <td className="py-2 pr-2 font-bold text-slate-900 whitespace-nowrap">
//                             {ver.version}
//                           </td>
//                           <td className="py-2 px-1.5 whitespace-nowrap">
//                             <span
//                               className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${verCls}`}
//                             >
//                               {verStatus}
//                             </span>
//                           </td>
//                           <td className="py-2 px-1.5 font-medium text-slate-600 whitespace-nowrap">
//                             {ver.publishedOn || ver.timestamp}
//                           </td>
//                           <td className="py-2 pl-1.5 font-semibold text-slate-700 whitespace-nowrap">
//                             {ver.updatedBy || ver.actor || updatedBy}
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Mobile Stacked Version List */}
//               <div className="sm:hidden space-y-2">
//                 {versionHistory.slice(0, 3).map((ver, idx) => {
//                   const verStatus = ver.status || 'Published';
//                   const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
//                   return (
//                     <div
//                       key={idx}
//                       className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
//                     >
//                       <div className="min-w-0">
//                         <div className="flex items-center gap-2">
//                           <span className="font-black text-slate-900">{ver.version}</span>
//                           <span
//                             className={`inline-flex px-2 py-0.5 rounded-md text-[9.5px] font-bold border ${verCls}`}
//                           >
//                             {verStatus}
//                           </span>
//                         </div>
//                         <p className="text-[10.5px] text-slate-500 font-medium mt-0.5">
//                           {ver.publishedOn || ver.timestamp} • {ver.updatedBy || ver.actor || updatedBy}
//                         </p>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </ModalShell>
//   );
// }

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Clock,
  List,
  Pencil,
  Copy,
  Check,
  ExternalLink,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';

const STATUS_BADGES = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Superseded: 'bg-slate-100 text-slate-600 border-slate-200/80',
};

const MODAL_TABS = [
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'history', label: 'Version History', icon: Clock },
  { id: 'audit', label: 'Audit Log', icon: List },
];

function normalizeSlugPath(rawValue, fallbackTitle = 'legal-document') {
  const cleaned = String(rawValue || fallbackTitle)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `/${cleaned || 'legal-document'}`;
}

export default function LegalDocumentDetailsModal({
  document: doc,
  publicBaseUrl = '',
  onClose,
  onEdit,
  onDuplicate,
  zIndexClass = 'z-[10015]',
}) {
  const [activeTab, setActiveTab] = useState('content');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    setActiveTab('content');
    setCopiedUrl(false);
  }, [doc?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!doc) return null;

  const status = doc.status || 'Published';
  const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
  const version = doc.version || 'v1.0';
  const publishedOn = doc.publishedOn || doc.lastUpdated || '-';
  const lastUpdated = doc.lastUpdated || '-';
  const updatedBy = doc.author || 'Admin User';
  const slugPath = normalizeSlugPath(doc.urlPath || doc.slug, doc.title);
  const trimmedBase = String(publicBaseUrl || '').trim().replace(/\/+$/, '');
  const fullPublicUrl = trimmedBase ? `${trimmedBase}${slugPath}` : slugPath;
  const shortDesc = doc.summary || `${doc.title} (${doc.documentType}) for EduVora.`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullPublicUrl);
      setCopiedUrl(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const versionHistory =
    Array.isArray(doc.versionHistory) && doc.versionHistory.length > 0
      ? doc.versionHistory
      : [
          {
            version,
            status,
            publishedOn,
            updatedBy,
            notes: shortDesc,
          },
          {
            version: 'v1.0',
            status: 'Superseded',
            publishedOn: doc.createdOn || lastUpdated,
            updatedBy,
            notes: 'Initial release.',
          },
        ];

  const auditLogs =
    Array.isArray(doc.auditLogs) && doc.auditLogs.length > 0
      ? doc.auditLogs
      : [
          {
            id: `LAU-${doc.id}-1`,
            action: `${status} ${version}`,
            actor: updatedBy,
            timestamp: lastUpdated,
            remarks: shortDesc,
          },
          {
            id: `LAU-${doc.id}-2`,
            action: 'Created document',
            actor: updatedBy,
            timestamp: doc.createdOn || lastUpdated,
            remarks: `Initial ${doc.documentType} draft created.`,
          },
        ];

  const blocks = String(doc.body || doc.content || shortDesc)
    .split('\n\n')
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <ModalShell
      isOpen={Boolean(doc)}
      onClose={onClose}
      title="View Legal Document"
      subtitle={`${doc.id} • ${doc.documentType}`}
      icon={FileText}
      size="wide"
      zIndexClass={zIndexClass}
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-7 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[12.5px] font-bold shadow-2xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:h-full items-stretch">
        {/* Left Column: Title Card + 3 Tabs + Scrollable Document Content/History/Audit */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-h-0">
          {/* Document Summary Top Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-start gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 leading-tight">
                  {doc.title}
                </h3>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border whitespace-nowrap ${statusCls}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-[11.5px] sm:text-[12px] font-medium text-slate-500 mt-1">
                {shortDesc}
              </p>
            </div>
          </div>

          {/* 3 Sub-Tabs Strip */}
          <div className="overflow-x-auto no-scrollbar shrink-0">
            <div className="flex items-center gap-2 min-w-max">
              {MODAL_TABS.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                        : 'bg-white border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-2xs'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Tab Body Container */}
          <div className="flex-1 min-h-[220px] max-h-[320px] lg:min-h-0 lg:max-h-none overflow-y-auto custom-scrollbar bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
            {activeTab === 'content' && (
              <div className="space-y-4 text-[12.5px] text-slate-700 leading-relaxed">
                {blocks.map((block, idx) => {
                  const lines = block
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean);
                  const hasNumberHeading = lines.length > 0 && /^\d+\./.test(lines[0]);
                  const heading = hasNumberHeading ? lines[0] : null;
                  const bodyLines = hasNumberHeading ? lines.slice(1) : lines;
                  const proseLines = bodyLines.filter((l) => !l.startsWith('- ') && !l.startsWith('• '));
                  const bulletLines = bodyLines.filter((l) => l.startsWith('- ') || l.startsWith('• '));

                  return (
                    <div
                      key={idx}
                      className={`space-y-1.5 ${idx < blocks.length - 1 ? 'pb-3 border-b border-slate-100' : ''}`}
                    >
                      {heading && (
                        <h4 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900">
                          {heading}
                        </h4>
                      )}
                      {proseLines.length > 0 && (
                        <p className="text-slate-600 font-medium leading-relaxed">
                          {proseLines.join(' ')}
                        </p>
                      )}
                      {bulletLines.length > 0 && (
                        <ul className="space-y-1.5 pt-1 pl-1">
                          {bulletLines.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2.5 text-slate-600 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0 mt-2" />
                              <span>{b.replace(/^[-•]\s*/, '')}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-3">
                <h4 className="text-[13.5px] font-black text-slate-900">
                  All Document Versions ({versionHistory.length})
                </h4>
                <div className="space-y-2.5">
                  {versionHistory.map((ver, idx) => {
                    const verStatus = ver.status || 'Published';
                    const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 flex flex-col gap-1.5 hover:border-indigo-200 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-black text-slate-900">
                              {ver.version}
                            </span>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${verCls}`}
                            >
                              {verStatus}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {ver.publishedOn || ver.timestamp}
                          </span>
                        </div>
                        {ver.notes && (
                          <p className="text-[12px] font-medium text-slate-600">
                            {ver.notes}
                          </p>
                        )}
                        <p className="text-[11px] font-semibold text-slate-400">
                          Updated by {ver.updatedBy || ver.actor || updatedBy}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="space-y-3">
                <h4 className="text-[13.5px] font-black text-slate-900">
                  Document Audit Log ({auditLogs.length})
                </h4>
                <div className="space-y-2.5">
                  {auditLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-1 hover:border-indigo-200 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-slate-900">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          {entry.action}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-[12px] font-medium text-slate-600">{entry.remarks}</p>
                      <p className="text-[11px] font-semibold text-slate-400">
                        Performed by {entry.actor}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Document Information + Quick Actions + Compact Version History */}
        <div className="lg:col-span-5 flex flex-col gap-3 min-h-0">
          {/* Document Information */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors">
            <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700 pb-2 border-b border-slate-100">
              Document Information
            </h4>

            <div className="pt-2.5 space-y-1.5 text-[11.5px]">
              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Document Type</span>
                <span className="col-span-7 font-bold text-slate-900">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {doc.documentType}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Version</span>
                <span className="col-span-7 font-bold text-slate-900">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {version}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Slug (URL)</span>
                <div className="col-span-7 flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400 font-sans hidden sm:inline">:</span>
                    <code className="font-mono font-semibold text-indigo-700 break-all">
                      {fullPublicUrl}
                    </code>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-[10.5px] font-bold transition-colors cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                    {trimmedBase && (
                      <a
                        href={fullPublicUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10.5px] font-bold transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open Live</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-2 items-center">
                <span className="col-span-5 font-semibold text-slate-500">Status</span>
                <div className="col-span-7 flex items-center">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline font-bold">:</span>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusCls}`}
                  >
                    {status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Published On</span>
                <span className="col-span-7 font-semibold text-slate-800">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {publishedOn}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Last Updated</span>
                <span className="col-span-7 font-semibold text-slate-800">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {lastUpdated}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Updated By</span>
                <span className="col-span-7 font-semibold text-slate-800">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {updatedBy}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2 items-start">
                <span className="col-span-5 font-semibold text-slate-500">Short Description</span>
                <span className="col-span-7 font-medium text-slate-600 leading-snug">
                  <span className="text-slate-400 mr-1.5 hidden sm:inline">:</span>
                  {shortDesc}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Zap className="w-3.5 h-3.5 text-indigo-600 stroke-[2.2]" />
              <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700">
                Quick Actions
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onEdit?.(doc);
                }}
                className="h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Document</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onDuplicate?.(doc);
                  onClose?.();
                }}
                className="h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>
            </div>
          </div>

          {/* Compact Version History Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs hover:border-indigo-200 transition-colors flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
              <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-700">
                Version History
              </h4>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="text-[11.5px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="pt-2 flex-1">
              {/* Desktop Mini Table */}
              <div className="hidden sm:block overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-slate-500 font-bold border-b border-slate-100">
                      <th className="py-1.5 pr-2">Version</th>
                      <th className="py-1.5 px-1.5">Status</th>
                      <th className="py-1.5 px-1.5">Published On</th>
                      <th className="py-1.5 pl-1.5">Updated By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/80">
                    {versionHistory.slice(0, 3).map((ver, idx) => {
                      const verStatus = ver.status || 'Published';
                      const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
                      return (
                        <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 pr-2 font-bold text-slate-900 whitespace-nowrap">
                            {ver.version}
                          </td>
                          <td className="py-2 px-1.5 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${verCls}`}
                            >
                              {verStatus}
                            </span>
                          </td>
                          <td className="py-2 px-1.5 font-medium text-slate-600 whitespace-nowrap">
                            {ver.publishedOn || ver.timestamp}
                          </td>
                          <td className="py-2 pl-1.5 font-semibold text-slate-700 whitespace-nowrap">
                            {ver.updatedBy || ver.actor || updatedBy}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Version List */}
              <div className="sm:hidden space-y-2">
                {versionHistory.slice(0, 3).map((ver, idx) => {
                  const verStatus = ver.status || 'Published';
                  const verCls = STATUS_BADGES[verStatus] || STATUS_BADGES.Superseded;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900">{ver.version}</span>
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md text-[9.5px] font-bold border ${verCls}`}
                          >
                            {verStatus}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-500 font-medium mt-0.5">
                          {ver.publishedOn || ver.timestamp} • {ver.updatedBy || ver.actor || updatedBy}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}