import React, { useState, useEffect, useMemo } from 'react';
import { HelpCircle, PlusCircle, Save, AlertCircle, Tag } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';

const DEFAULT_CATEGORIES = [
  'Courses',
  'Wallet & Payouts',
  'Network & Referrals',
  'Account & KYC',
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

export default function FaqFormModal({
  isOpen,
  mode = 'create',
  initialFaq = null,
  categories = [],
  defaultCategory = 'all',
  onClose,
  onSave,
}) {
  const categoryList = useMemo(() => {
    const base = categories.length > 0 ? [...categories] : [...DEFAULT_CATEGORIES];
    if (mode === 'edit' && initialFaq?.category && !base.includes(initialFaq.category)) {
      base.push(initialFaq.category);
    }
    return base;
  }, [categories, mode, initialFaq]);
  const categoryOptions = useMemo(
    () => categoryList.map((c) => ({ label: c, value: c })),
    [categoryList]
  );
  const fallbackCategory = categoryList[0] || 'Courses';

  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState(fallbackCategory);
  const [status, setStatus] = useState('Published');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (mode === 'edit' && initialFaq) {
      setQuestion(initialFaq.question || '');
      setCategory(initialFaq.category || fallbackCategory);
      setStatus(initialFaq.status || 'Published');
      setAnswer(initialFaq.answer || '');
    } else {
      setQuestion('');
      setCategory(
        defaultCategory && defaultCategory !== 'all' ? defaultCategory : fallbackCategory
      );
      setStatus('Published');
      setAnswer('');
    }
  }, [isOpen, mode, initialFaq, defaultCategory, fallbackCategory]);

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) {
      setError('Please enter the FAQ question.');
      return;
    }
    if (!answer.trim()) {
      setError('Please enter a clear answer for this FAQ.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      await onSave?.({
        ...(mode === 'edit' && initialFaq ? { id: initialFaq.id } : {}),
        question: question.trim(),
        category,
        status,
        answer: answer.trim(),
      });
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Failed to save FAQ.');
    } finally {
      setIsSaving(false);
    }
  };

  const isEdit = mode === 'edit';
  const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={isEdit ? 'Edit FAQ' : 'Add FAQ'}
      subtitle={
        isEdit
          ? `Updating ${initialFaq?.id || 'FAQ'}`
          : 'Create a frequently asked question and assign it to a help category.'
      }
      icon={HelpCircle}
      size="large"
      zIndexClass="z-[10025]"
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
            <span>{isEdit ? 'Save FAQ' : 'Create FAQ'}</span>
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
                Question (FAQ) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. How do I create an account on EduVora?"
                className="w-full h-10 px-3 rounded-xl border border-slate-200/90 bg-white font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={categoryOptions}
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

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Answer <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={6}
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Write a clear, helpful answer for EduVora users..."
                className="w-full p-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 resize-none transition-all custom-scrollbar"
              />
            </div>
          </div>

          {/* Right Live Summary Column */}
          <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/50 backdrop-blur-xl border border-indigo-100/80 p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between gap-3">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col gap-3 flex-1">
              <h3 className="text-[14px] font-black text-slate-900 tracking-tight">
                FAQ Preview
              </h3>

              <div className="flex items-start gap-3 pb-3 border-b border-slate-200/70">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-black text-slate-900 leading-snug line-clamp-2">
                    {question.trim() || 'Your FAQ question...'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                      <Tag className="w-2.5 h-2.5" />
                      {category}
                    </span>
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusCls}`}>
                      {status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 flex-1 min-h-[130px]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Answer Preview
                </span>
                <p className="text-[11.5px] text-slate-600 font-medium leading-relaxed line-clamp-6 whitespace-pre-line">
                  {answer.trim() || 'Your FAQ answer will preview here as users will see it in Help & Support.'}
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-xl bg-slate-50/90 border border-slate-200/70 px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-500">Length</span>
              <span className="font-black text-slate-800 tabular-nums">
                {wordCount} words • {answer.length} chars
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
