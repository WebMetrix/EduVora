// import React, { useState, useEffect } from 'react';
// import { FileText, PlusCircle, Save, AlertCircle, Link2, Layers } from 'lucide-react';
// import ModalShell from '../common/ModalShell';
// import CustomSelect from '../common/CustomSelect';

// const DOC_TYPE_OPTIONS = [
//   { label: 'Terms', value: 'Terms' },
//   { label: 'Agreement', value: 'Agreement' },
//   { label: 'Disclaimer', value: 'Disclaimer' },
//   { label: 'Policy', value: 'Policy' },
// ];

// const STATUS_OPTIONS = [
//   { label: 'Published', value: 'Published' },
//   { label: 'Draft', value: 'Draft' },
//   { label: 'Archived', value: 'Archived' },
// ];

// const STATUS_BADGES = {
//   Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
//   Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
//   Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
// };

// const DOC_TYPE_PILLS = {
//   Terms: 'bg-violet-50 text-violet-700 border-violet-200/70',
//   Agreement: 'bg-sky-50 text-sky-700 border-sky-200/70',
//   Disclaimer: 'bg-amber-50 text-amber-700 border-amber-200/70',
//   Policy: 'bg-purple-50 text-purple-700 border-purple-200/70',
// };

// export default function LegalDocumentFormModal({
//   isOpen,
//   mode = 'create',
//   initialDocument = null,
//   onClose,
//   onSave,
// }) {
//   const [title, setTitle] = useState('');
//   const [documentType, setDocumentType] = useState('Terms');
//   const [status, setStatus] = useState('Published');
//   const [version, setVersion] = useState('v1.0');
//   const [slug, setSlug] = useState('');
//   const [body, setBody] = useState('');
//   const [error, setError] = useState('');

//   useEffect(() => {
//     if (!isOpen) return;
//     setError('');
//     if (mode === 'edit' && initialDocument) {
//       setTitle(initialDocument.title || '');
//       setDocumentType(initialDocument.documentType || 'Terms');
//       setStatus(initialDocument.status || 'Published');
//       setVersion(initialDocument.version || 'v1.0');
//       setSlug(initialDocument.slug || '');
//       setBody(initialDocument.body || initialDocument.summary || '');
//     } else {
//       setTitle('');
//       setDocumentType('Terms');
//       setStatus('Published');
//       setVersion('v1.0');
//       setSlug('');
//       setBody('');
//     }
//   }, [isOpen, mode, initialDocument]);

//   const resolvedSlug =
//     slug.trim() ||
//     (title.trim()
//       ? `/${title
//           .trim()
//           .toLowerCase()
//           .replace(/[^a-z0-9]+/g, '-')
//           .replace(/^-|-$/g, '')}`
//       : '/legal-document');

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!title.trim()) {
//       setError('Please enter a document name.');
//       return;
//     }
//     if (!body.trim()) {
//       setError('Please enter the legal document content.');
//       return;
//     }

//     onSave?.({
//       ...(mode === 'edit' && initialDocument ? { id: initialDocument.id } : {}),
//       title: title.trim(),
//       documentType,
//       status,
//       version: version.trim() || 'v1.0',
//       slug: resolvedSlug,
//       summary: body.trim().split('\n')[0],
//       body: body.trim(),
//     });
//     onClose?.();
//   };

//   const isEdit = mode === 'edit';
//   const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
//   const typeCls = DOC_TYPE_PILLS[documentType] || DOC_TYPE_PILLS.Terms;
//   const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

//   return (
//     <ModalShell
//       isOpen={isOpen}
//       onClose={onClose}
//       onSubmit={handleSubmit}
//       title={isEdit ? 'Edit Legal Document' : 'Add Legal Document'}
//       subtitle={
//         isEdit
//           ? `Updating ${initialDocument?.id || 'document'}`
//           : 'Create and version legal compliance policies for EduVora.'
//       }
//       icon={FileText}
//       size="large"
//       zIndexClass="z-[10025]"
//       footer={
//         <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
//           <button
//             type="button"
//             onClick={onClose}
//             className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold hover:bg-slate-50 transition-colors cursor-pointer"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
//           >
//             {isEdit ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
//             <span>{isEdit ? 'Save Document' : 'Create Document'}</span>
//           </button>
//         </div>
//       }
//     >
//       <div className="space-y-3 text-[12px]">
//         {error && (
//           <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700 font-semibold flex items-center gap-2">
//             <AlertCircle className="w-4 h-4 shrink-0" />
//             <span>{error}</span>
//           </div>
//         )}

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
//           {/* Left Form Column */}
//           <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 space-y-3.5 shadow-2xs">
//             <div>
//               <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                 Document Name <span className="text-rose-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={title}
//                 onChange={(e) => {
//                   setTitle(e.target.value);
//                   if (error) setError('');
//                 }}
//                 placeholder="e.g. Terms & Conditions"
//                 className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
//               />
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                   Document Type <span className="text-rose-500">*</span>
//                 </label>
//                 <CustomSelect
//                   options={DOC_TYPE_OPTIONS}
//                   value={documentType}
//                   onChange={setDocumentType}
//                   buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
//                   textClassName="text-[12px] font-bold text-slate-800"
//                   iconClassName="w-3.5 h-3.5 text-slate-400"
//                 />
//               </div>

//               <div>
//                 <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                   Status <span className="text-rose-500">*</span>
//                 </label>
//                 <CustomSelect
//                   options={STATUS_OPTIONS}
//                   value={status}
//                   onChange={setStatus}
//                   buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
//                   textClassName="text-[12px] font-bold text-slate-800"
//                   iconClassName="w-3.5 h-3.5 text-slate-400"
//                 />
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div>
//                 <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                   Version
//                 </label>
//                 <input
//                   type="text"
//                   value={version}
//                   onChange={(e) => setVersion(e.target.value)}
//                   placeholder="e.g. v2.1"
//                   className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
//                 />
//               </div>

//               <div>
//                 <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                   URL Slug
//                 </label>
//                 <input
//                   type="text"
//                   value={slug}
//                   onChange={(e) => setSlug(e.target.value)}
//                   placeholder="e.g. /terms-and-conditions"
//                   className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-mono text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-[11px] font-bold text-slate-700 mb-1">
//                 Document Content <span className="text-rose-500">*</span>
//               </label>
//               <textarea
//                 rows={6}
//                 value={body}
//                 onChange={(e) => {
//                   setBody(e.target.value);
//                   if (error) setError('');
//                 }}
//                 placeholder="Enter legal clauses and terms text..."
//                 className="w-full p-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 resize-none transition-all custom-scrollbar"
//               />
//             </div>
//           </div>

//           {/* Right Live Summary Column */}
//           <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/50 backdrop-blur-xl border border-indigo-100/80 p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between gap-3">
//             <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

//             <div className="relative z-10 flex flex-col gap-3 flex-1">
//               <h3 className="text-[14px] font-black text-slate-900 tracking-tight">
//                 Document Summary
//               </h3>

//               <div className="flex items-start gap-3 pb-3 border-b border-slate-200/70">
//                 <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
//                   <FileText className="w-5 h-5" />
//                 </div>
//                 <div className="min-w-0 flex-1">
//                   <p className="text-[13.5px] font-black text-slate-900 leading-snug line-clamp-2">
//                     {title.trim() || 'Untitled Document'}
//                   </p>
//                   <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
//                     <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${typeCls}`}>
//                       {documentType}
//                     </span>
//                     <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusCls}`}>
//                       {status}
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="rounded-xl bg-white/90 border border-indigo-100/80 p-3 space-y-2 shadow-2xs">
//                 <div className="flex items-center justify-between gap-2 text-[11px]">
//                   <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
//                     <Layers className="w-3.5 h-3.5 text-indigo-500" />
//                     Version
//                   </span>
//                   <span className="font-black text-slate-900">{version.trim() || 'v1.0'}</span>
//                 </div>
//                 <div className="pt-1.5 border-t border-slate-100">
//                   <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-500">
//                     <Link2 className="w-3 h-3 text-indigo-500" />
//                     Public URL Path
//                   </span>
//                   <p className="font-mono text-[11px] font-bold text-indigo-700 mt-0.5 break-all">
//                     {resolvedSlug}
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 flex-1 min-h-[100px]">
//                 <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
//                   Live Clause Preview
//                 </span>
//                 <p className="text-[11.5px] text-slate-600 font-medium leading-relaxed line-clamp-5 whitespace-pre-line">
//                   {body.trim() || 'Document clauses and legal terms will preview here as you type...'}
//                 </p>
//               </div>
//             </div>

//             <div className="relative z-10 rounded-xl bg-slate-50/90 border border-slate-200/70 px-3 py-2 flex items-center justify-between text-[11px]">
//               <span className="font-semibold text-slate-500">Length</span>
//               <span className="font-black text-slate-800 tabular-nums">
//                 {wordCount} words • {body.length} chars
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </ModalShell>
//   );
// }

import React, { useState, useEffect, useMemo } from 'react';
import { FileText, PlusCircle, Save, AlertCircle, Link2, Layers } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import { normalizeSlug, RESERVED_SLUGS, toSlugPath } from '../../utils/slug';

const DOC_TYPE_OPTIONS = [
  { label: 'Terms', value: 'Terms' },
  { label: 'Agreement', value: 'Agreement' },
  { label: 'Disclaimer', value: 'Disclaimer' },
  { label: 'Policy', value: 'Policy' },
];

const STATUS_OPTIONS = [
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Archived', value: 'Archived' },
];

const STATUS_BADGES = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

const DOC_TYPE_PILLS = {
  Terms: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Agreement: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Disclaimer: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Policy: 'bg-purple-50 text-purple-700 border-purple-200/70',
};

export default function LegalDocumentFormModal({
  isOpen,
  mode = 'create',
  initialDocument = null,
  existingDocuments = [],
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState('Terms');
  const [status, setStatus] = useState('Published');
  const [version, setVersion] = useState('v1.0');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setIsSaving(false);
    if (mode === 'edit' && initialDocument) {
      setTitle(initialDocument.title || '');
      setDocumentType(initialDocument.documentType || 'Terms');
      setStatus(initialDocument.status || 'Published');
      setVersion(initialDocument.version || 'v1.0');
      setSlug(
        normalizeSlug(
          initialDocument.slug || initialDocument.urlPath || initialDocument.title || ''
        )
      );
      setSlugTouched(true);
      setBody(initialDocument.body || initialDocument.content || initialDocument.summary || '');
    } else {
      setTitle('');
      setDocumentType('Terms');
      setStatus('Published');
      setVersion('v1.0');
      setSlug('');
      setSlugTouched(false);
      setBody('');
    }
  }, [isOpen, mode, initialDocument]);

  const normalizedSlug = useMemo(
    () => normalizeSlug(slug || title),
    [slug, title]
  );

  const resolvedSlug = normalizedSlug ? toSlugPath(normalizedSlug) : '/legal-document';

  const slugConflict = useMemo(() => {
    if (!normalizedSlug) return '';
    if (RESERVED_SLUGS.has(normalizedSlug)) {
      return `Slug "${normalizedSlug}" is reserved by application routes.`;
    }
    const duplicate = (existingDocuments || []).find(
      (doc) =>
        normalizeSlug(doc.slug || doc.urlPath || doc.title) === normalizedSlug &&
        doc.id !== initialDocument?.id
    );
    return duplicate ? `Slug already in use by "${duplicate.title}".` : '';
  }, [normalizedSlug, existingDocuments, initialDocument?.id]);

  const handleTitleChange = (value) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(normalizeSlug(value));
    }
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (isSaving) return;

    if (!title.trim()) {
      setError('Please enter a document name.');
      return;
    }
    if (!normalizedSlug) {
      setError('Please enter a valid URL slug.');
      return;
    }
    if (slugConflict) {
      setError(slugConflict);
      return;
    }
    if (!body.trim()) {
      setError('Please enter the legal document content.');
      return;
    }

    const trimmedBody = body.trim();
    setIsSaving(true);
    setError('');

    try {
      await onSave?.({
        ...(mode === 'edit' && initialDocument ? { id: initialDocument.id } : {}),
        title: title.trim(),
        documentType,
        status,
        version: version.trim() || 'v1.0',
        slug: normalizedSlug,
        urlPath: resolvedSlug,
        summary: trimmedBody.split('\n')[0],
        body: trimmedBody,
        content: trimmedBody,
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Failed to save document.');
    } finally {
      setIsSaving(false);
    }
  };

  const isEdit = mode === 'edit';
  const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
  const typeCls = DOC_TYPE_PILLS[documentType] || DOC_TYPE_PILLS.Terms;
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={isEdit ? 'Edit Legal Document' : 'Add Legal Document'}
      subtitle={
        isEdit
          ? `Updating ${initialDocument?.id || 'document'}`
          : 'Create and version legal compliance policies for EduVora.'
      }
      icon={FileText}
      size="large"
      zIndexClass="z-[10025]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={Boolean(slugConflict) || isSaving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
          >
            {isEdit ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            <span>{isSaving ? 'Saving...' : isEdit ? 'Save Document' : 'Create Document'}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-3 text-[12px]">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Form Column */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 space-y-3.5 shadow-2xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Document Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Terms & Conditions"
                className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Document Type <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={DOC_TYPE_OPTIONS}
                  value={documentType}
                  onChange={setDocumentType}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-800"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Status <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={STATUS_OPTIONS}
                  value={status}
                  onChange={setStatus}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-800"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Version
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="e.g. v2.1"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                    if (error) setError('');
                  }}
                  onBlur={() => setSlug((prev) => normalizeSlug(prev || title))}
                  placeholder="e.g. terms-and-conditions"
                  className={`w-full h-10 px-3 rounded-xl border bg-white font-mono text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${
                    slugConflict
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
                      : 'border-slate-200/90 focus:border-indigo-500 focus:ring-indigo-500/10'
                  }`}
                />
                {slugConflict && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{slugConflict}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Document Content <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={6}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter legal clauses and terms text..."
                className="w-full p-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 resize-none transition-all custom-scrollbar"
              />
            </div>
          </div>

          {/* Right Live Summary Column */}
          <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/50 backdrop-blur-xl border border-indigo-100/80 p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between gap-3">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col gap-3 flex-1">
              <h3 className="text-[14px] font-black text-slate-900 tracking-tight">
                Document Summary
              </h3>

              <div className="flex items-start gap-3 pb-3 border-b border-slate-200/70">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-black text-slate-900 leading-snug line-clamp-2">
                    {title.trim() || 'Untitled Document'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${typeCls}`}>
                      {documentType}
                    </span>
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusCls}`}>
                      {status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/90 border border-indigo-100/80 p-3 space-y-2 shadow-2xs">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    Version
                  </span>
                  <span className="font-black text-slate-900">{version.trim() || 'v1.0'}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-500">
                    <Link2 className="w-3 h-3 text-indigo-500" />
                    Public URL Path
                  </span>
                  <p className="font-mono text-[11px] font-bold text-indigo-700 mt-0.5 break-all">
                    {resolvedSlug}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 flex-1 min-h-[100px]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Live Clause Preview
                </span>
                <p className="text-[11.5px] text-slate-600 font-medium leading-relaxed line-clamp-5 whitespace-pre-line">
                  {body.trim() || 'Document clauses and legal terms will preview here as you type...'}
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-xl bg-slate-50/90 border border-slate-200/70 px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-500">Length</span>
              <span className="font-black text-slate-800 tabular-nums">
                {wordCount} words • {body.length} chars
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}