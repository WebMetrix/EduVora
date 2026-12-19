import React, { useState, useEffect } from 'react';
import { BookOpen, Save, PlusCircle, AlertCircle, Link2, Layers } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';

const CATEGORY_OPTIONS = [
  { label: 'Website Content', value: 'Website Content' },
  { label: 'Legal Document', value: 'Legal Document' },
  { label: 'FAQ', value: 'FAQ' },
  { label: 'Announcement', value: 'Announcement' },
];

const STATUS_OPTIONS = [
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Pending Approval', value: 'Pending Approval' },
  { label: 'Archived', value: 'Archived' },
];

const CATEGORY_ICON_TYPE = {
  'Website Content': 'globe',
  'Legal Document': 'document',
  FAQ: 'faq',
  Announcement: 'announcement',
};

const CATEGORY_PILLS = {
  'Website Content': 'bg-violet-50 text-violet-700 border-violet-200/70',
  'Legal Document': 'bg-sky-50 text-sky-700 border-sky-200/70',
  FAQ: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Announcement: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
};

const STATUS_PILLS = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

export default function ContentFormModal({
  isOpen,
  mode = 'create',
  initialCategory = 'Website Content',
  initialItem = null,
  onClose,
  onSave,
  zIndexClass = 'z-[10025]',
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState('Published');
  const [version, setVersion] = useState('v1.0');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && initialItem) {
      setTitle(initialItem.title || '');
      setCategory(initialItem.category || 'Website Content');
      setStatus(initialItem.status || 'Published');
      setVersion(initialItem.version || 'v1.0');
      setSlug(initialItem.slug || '');
      setSummary(initialItem.summary || '');
      setBody(initialItem.body || '');
    } else {
      setTitle('');
      setCategory(initialCategory || 'Website Content');
      setStatus('Published');
      setVersion('v1.0');
      setSlug('');
      setSummary('');
      setBody('');
    }
  }, [isOpen, mode, initialCategory, initialItem]);

  const resolvedSlug =
    slug.trim() ||
    (title.trim()
      ? `/${title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`
      : '/content-item');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title or question.');
      return;
    }
    if (!summary.trim() && !body.trim()) {
      setError('Please provide a short summary or content body.');
      return;
    }

    onSave?.({
      ...(mode === 'edit' && initialItem ? { id: initialItem.id } : {}),
      title: title.trim(),
      category,
      iconType: CATEGORY_ICON_TYPE[category] || 'document',
      status,
      version: version.trim() || 'v1.0',
      slug: resolvedSlug,
      summary: summary.trim(),
      body: body.trim() || summary.trim(),
    });
    onClose?.();
  };

  const isEdit = mode === 'edit';
  const heading = isEdit ? `Edit ${category}` : `Add ${category}`;
  const catCls = CATEGORY_PILLS[category] || CATEGORY_PILLS['Website Content'];
  const statusCls = STATUS_PILLS[status] || STATUS_PILLS.Published;
  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={heading}
      subtitle={
        isEdit
          ? `Updating ${initialItem?.id || 'record'}`
          : 'Create and publish website content, legal documents, FAQs, or announcements.'
      }
      icon={BookOpen}
      size="large"
      zIndexClass={zIndexClass}
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
          >
            {isEdit ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            <span>{isEdit ? 'Save Changes' : 'Save Item'}</span>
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
                {category === 'FAQ' ? 'Question / Title' : 'Title'} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder={
                  category === 'FAQ'
                    ? 'e.g. How do I withdraw earnings?'
                    : 'e.g. Privacy Policy or Platform Terms'
                }
                className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={CATEGORY_OPTIONS}
                  value={category}
                  onChange={setCategory}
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
                  placeholder="e.g. v1.0"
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
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. /privacy-policy"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-mono text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Short Summary
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Brief overview of this item..."
                className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {category === 'FAQ' ? 'Answer / Content Body' : 'Document Content'}
              </label>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter detailed content or policy text..."
                className="w-full p-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 resize-none transition-all custom-scrollbar"
              />
            </div>
          </div>

          {/* Right Summary Column */}
          <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/50 backdrop-blur-xl border border-indigo-100/80 p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between gap-3">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col gap-3 flex-1">
              <h3 className="text-[14px] font-black text-slate-900 tracking-tight">
                Content Summary
              </h3>

              <div className="flex items-start gap-3 pb-3 border-b border-slate-200/70">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-black text-slate-900 leading-snug line-clamp-2">
                    {title.trim() || 'Untitled Item'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${catCls}`}>
                      {category}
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
                  Live Preview
                </span>
                <p className="text-[11.5px] text-slate-600 font-medium leading-relaxed line-clamp-5 whitespace-pre-line">
                  {body.trim() || summary.trim() || 'Your content body will preview here...'}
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
