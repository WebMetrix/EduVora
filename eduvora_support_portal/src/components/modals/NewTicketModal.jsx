import React, { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { PRIORITY_KEYS } from '../../config/env';
import { useI18n } from '../../i18n/I18nContext';

export default function NewTicketModal({ categories, onClose, onCreate }) {
  const { t } = useI18n();
  const allLabel = t('common.all');
  const selectableCategories = categories.filter((c) => c !== allLabel && c !== 'All');
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    category: selectableCategories[0] || '',
    priority: 'Medium',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim() || !form.email.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await onCreate(form);
      onClose();
    } catch (err) {
      setError(err.message || t('errors.createTicket'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECEAF6] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{t('newTicketModal.title')}</h3>
            <p className="text-xs text-slate-500">{t('newTicketModal.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('newTicketModal.customerName')}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t('newTicketModal.customerNamePlaceholder')}
                className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('newTicketModal.customerEmail')}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={t('newTicketModal.customerEmailPlaceholder')}
                className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('newTicketModal.subject')}
            </label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder={t('newTicketModal.subjectPlaceholder')}
              className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('newTicketModal.category')}
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] text-sm bg-white focus:outline-none focus:border-[#5D1CF5]"
              >
                {(selectableCategories.length ? selectableCategories : [t('common.general')]).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('newTicketModal.priority')}
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] text-sm bg-white focus:outline-none focus:border-[#5D1CF5]"
              >
                {PRIORITY_KEYS.map((p) => (
                  <option key={p} value={p}>
                    {t(`priorities.${p}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('newTicketModal.description')}
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder={t('newTicketModal.descriptionPlaceholder')}
              className="w-full px-3.5 py-2 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#5D1CF5] to-[#4B14CC] text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? t('newTicketModal.creating') : t('newTicketModal.submitButton')}
          </button>
        </form>
      </div>
    </div>
  );
}
