import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Wallet,
  Users,
  ShieldCheck,
  ChevronDown,
  Plus,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FolderCog,
  ExternalLink,
  Pencil,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { USER_HELP_URL } from '../config/env';

const TOPIC_ICONS = {
  BookOpen,
  Wallet,
  Users,
  ShieldCheck,
};

export default function KnowledgeBasePage({
  categories,
  quickTopics,
  faqs,
  isLoading,
  isSaving,
  error,
  saveMessage,
  onAddFaq,
  onDeleteFaq,
  onSaveCategoriesAndTopics,
  onUpdateFaq,
  openAddTrigger = 0,
}) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [openFaqId, setOpenFaqId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTopicsModal, setShowTopicsModal] = useState(false);
  const [draftCategories, setDraftCategories] = useState([]);
  const [draftTopics, setDraftTopics] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newTopic, setNewTopic] = useState({
    title: '',
    desc: '',
    category: '',
    icon: 'BookOpen',
  });
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqToDelete, setFaqToDelete] = useState(null);
  const [editingTopicIndex, setEditingTopicIndex] = useState(null);
  const [topicToDelete, setTopicToDelete] = useState(null);
  const [newFaq, setNewFaq] = useState({
    category: '',
    question: '',
    answer: '',
  });

  const normalizedCategories = useMemo(() => {
    return (categories || []).map((c) =>
      typeof c === 'string'
        ? { name: c, isActive: 1 }
        : { name: c.name, isActive: c.isActive === 0 || c.isActive === false ? 0 : 1 }
    );
  }, [categories]);

  const activeCategoryNames = useMemo(() => {
    return normalizedCategories
      .filter((c) => c.isActive === 1)
      .map((c) => c.name);
  }, [normalizedCategories]);

  const selectableCategories = useMemo(
    () => activeCategoryNames.filter((c) => c !== 'All' && c !== t('common.all')),
    [activeCategoryNames, t]
  );

  const getFirstActiveDraftCategory = (list = draftCategories) =>
    list.find((c) => c.isActive !== 0 && c.isActive !== false)?.name || '';

  const filteredFaqs = useMemo(() => {
    return (faqs || []).filter((f) => {
      if (f.isActive === 0 || f.isActive === false) return false;
      const catMatch = activeCategory === 'All' || f.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const qMatch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [faqs, activeCategory, searchQuery]);

  const openAddFaqModal = () => {
    setEditingFaqId(null);
    setNewFaq({
      category: selectableCategories[0] || t('common.general'),
      question: '',
      answer: '',
    });
    setShowAddModal(true);
  };

  const openEditFaqModal = (faq) => {
    setEditingFaqId(faq.id);
    setNewFaq({
      category: faq.category || selectableCategories[0] || t('common.general'),
      question: faq.question || '',
      answer: faq.answer || '',
    });
    setShowAddModal(true);
  };

  useEffect(() => {
    if (openAddTrigger > 0) {
      openAddFaqModal();
    }
  }, [openAddTrigger]);

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;

    const payload = {
      category: newFaq.category || selectableCategories[0] || t('common.general'),
      question: newFaq.question.trim(),
      answer: newFaq.answer.trim(),
    };

    if (editingFaqId !== null) {
      await onUpdateFaq(editingFaqId, payload);
    } else {
      await onAddFaq(payload);
    }

    setEditingFaqId(null);
    setNewFaq({ category: selectableCategories[0] || '', question: '', answer: '' });
    setShowAddModal(false);
  };

  const handleConfirmDelete = async () => {
    if (!faqToDelete) return;
    await onDeleteFaq(faqToDelete.id);
    setFaqToDelete(null);
  };

  const openTopicsModal = () => {
    const editableCats = normalizedCategories.filter(
      (c) => c.name !== 'All' && c.name !== t('common.all')
    );
    const firstActiveCat = getFirstActiveDraftCategory(editableCats);

    setDraftCategories(editableCats);
    setDraftTopics(
      (quickTopics || []).map((topic) => ({
        ...topic,
        isActive: topic.isActive === 0 || topic.isActive === false ? 0 : 1,
      }))
    );
    setNewCategoryName('');
    setEditingTopicIndex(null);
    setNewTopic({
      title: '',
      desc: '',
      category: firstActiveCat,
      icon: 'BookOpen',
    });
    setShowTopicsModal(true);
  };

  const handleAddDraftCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed || trimmed.toLowerCase() === 'all') return;

    setDraftCategories((prev) => {
      const existingIdx = prev.findIndex(
        (c) => c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existingIdx !== -1) {
        return prev.map((c, i) =>
          i === existingIdx ? { ...c, name: trimmed, isActive: 1 } : c
        );
      }
      return [...prev, { name: trimmed, isActive: 1 }];
    });

    if (!newTopic.category) {
      setNewTopic((prev) => ({ ...prev, category: trimmed }));
    }
    setNewCategoryName('');
  };

  const handleSoftDeleteDraftCategory = (catName) => {
    setDraftCategories((prev) =>
      prev.map((c) => (c.name === catName ? { ...c, isActive: 0 } : c))
    );
  };

  const handleEditDraftTopic = (idx) => {
    const topic = draftTopics[idx];
    if (!topic) return;
    setEditingTopicIndex(idx);
    setNewTopic({
      title: topic.title || '',
      desc: topic.desc || '',
      category: topic.category || getFirstActiveDraftCategory(),
      icon: topic.icon || 'BookOpen',
    });
  };

  const handleCancelEditTopic = () => {
    setEditingTopicIndex(null);
    setNewTopic({
      title: '',
      desc: '',
      category: getFirstActiveDraftCategory(),
      icon: 'BookOpen',
    });
  };

  const handleAddOrUpdateDraftTopic = () => {
    const title = newTopic.title.trim();
    const category = newTopic.category || getFirstActiveDraftCategory();
    if (!title || !category) return;

    const payload = {
      title,
      desc: newTopic.desc.trim(),
      category,
      icon: newTopic.icon || 'BookOpen',
      isActive: 1,
    };

    if (editingTopicIndex !== null) {
      setDraftTopics((prev) =>
        prev.map((item, i) => (i === editingTopicIndex ? { ...item, ...payload } : item))
      );
      setEditingTopicIndex(null);
    } else {
      setDraftTopics((prev) => [...prev, payload]);
    }

    setNewTopic({
      title: '',
      desc: '',
      category: getFirstActiveDraftCategory(),
      icon: 'BookOpen',
    });
  };

  const handleSoftDeleteDraftTopic = (idx) => {
    setDraftTopics((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, isActive: 0 } : item))
    );
    if (editingTopicIndex === idx) {
      handleCancelEditTopic();
    }
  };

  const handleConfirmDeleteTopic = () => {
    if (!topicToDelete) return;
    handleSoftDeleteDraftTopic(topicToDelete.index);
    setTopicToDelete(null);
  };

  const handleSaveTopicsModal = async (e) => {
    e.preventDefault();
    const payloadCategories = [{ name: 'All', isActive: 1 }, ...draftCategories];
    await onSaveCategoriesAndTopics(payloadCategories, draftTopics);

    const stillActive = draftCategories.some(
      (c) => c.name === activeCategory && c.isActive === 1
    );
    if (activeCategory !== 'All' && !stillActive) {
      setActiveCategory('All');
    }

    setEditingTopicIndex(null);
    setShowTopicsModal(false);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-r from-[#5D1CF5] via-[#5317DF] to-[#4312B8] p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-white/15 text-purple-50 mb-2">
              {t('kb.badge')}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {t('kb.title')}
            </h1>
            <p className="text-xs sm:text-sm text-purple-100/90 mt-1">
              {t('kb.subtitlePrefix')} {t('kb.subtitleEndpoint')}
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openTopicsModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold border border-white/20 whitespace-nowrap transition-colors"
            >
              <FolderCog className="w-3.5 h-3.5" />
              {t('kb.manageTopics')}
            </button>
            <a
              href={USER_HELP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold border border-white/20 whitespace-nowrap transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {t('kb.viewLiveHelp')}
            </a>
            <button
              type="button"
              onClick={openAddFaqModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#5D1CF5] hover:bg-purple-50 text-xs font-semibold shadow-sm whitespace-nowrap transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('kb.addFaq')}
            </button>
          </div>
        </div>

        {/* Full-width integrated search */}
        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('kb.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-white/40"
          />
        </div>
      </section>

      {error && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saveMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {quickTopics.some((topic) => topic.isActive !== 0 && topic.isActive !== false) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickTopics
            .filter((topic) => topic.isActive !== 0 && topic.isActive !== false)
            .map((topic, idx) => {
              const Icon = TOPIC_ICONS[topic.icon] || BookOpen;
              const isSelected = activeCategory === topic.category;
              return (
                <button
                  key={`${topic.title}-${idx}`}
                  type="button"
                  onClick={() => setActiveCategory(isSelected ? 'All' : topic.category)}
                  className={`flex flex-col items-start justify-start text-left p-4 rounded-2xl border bg-white transition-all h-full ${
                    isSelected
                      ? 'border-[#5D1CF5] ring-1 ring-[#5D1CF5] bg-[#FCFBFF]'
                      : 'border-[#ECEAF6] hover:border-purple-200 hover:shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] text-[#5D1CF5] flex items-center justify-center mb-3 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{topic.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{topic.desc}</p>
                </button>
              );
            })}
        </div>
      )}

      <section className="bg-white rounded-2xl border border-[#ECEAF6] p-5 shadow-xs">
        <div className="flex flex-wrap gap-2 mb-4">
          {activeCategoryNames.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-[#5D1CF5] text-white'
                  : 'bg-[#F3EEFF] text-[#5D1CF5] hover:bg-purple-100'
              }`}
            >
              {cat === 'All' ? t('common.all') : cat}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {isLoading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
              <span>{t('kb.loadingFaqs')}</span>
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">{t('kb.emptyFaqs')}</div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#5D1CF5] mb-0.5">
                        {faq.category}
                      </span>
                      <p className="text-sm font-semibold text-slate-900">{faq.question}</p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => openEditFaqModal(faq)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors disabled:opacity-50"
                        title={t('kb.editTitle')}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => setFaqToDelete(faq)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                        title={t('kb.deleteTitle')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isOpen ? 'rotate-180 text-[#5D1CF5]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Add / Edit FAQ Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#ECEAF6] flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingFaqId !== null ? t('kb.editModalTitle') : t('kb.modalTitle')}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingFaqId(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('kb.categoryLabel')}
                </label>
                <select
                  value={newFaq.category}
                  onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#ECEAF6] text-sm bg-white focus:outline-none focus:border-[#5D1CF5]"
                >
                  {(selectableCategories.length
                    ? selectableCategories
                    : [t('common.general')]
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  {newFaq.category &&
                    !selectableCategories.includes(newFaq.category) && (
                      <option value={newFaq.category}>{newFaq.category}</option>
                    )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('kb.questionLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  placeholder={t('kb.questionPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('kb.answerLabel')}
                </label>
                <textarea
                  rows={4}
                  required
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  placeholder={t('kb.answerPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ECEAF6] text-sm focus:outline-none focus:border-[#5D1CF5] resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-sm font-semibold disabled:opacity-60"
              >
                {isSaving
                  ? editingFaqId !== null
                    ? t('kb.updatingFaq')
                    : t('kb.savingFaq')
                  : editingFaqId !== null
                  ? t('kb.updateFaq')
                  : t('kb.saveFaq')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Manage Categories & Quick Topics Modal */}
      {showTopicsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-[#ECEAF6] flex items-center justify-between shrink-0">
              <h3 className="text-base font-bold text-slate-900">
                {t('kb.topicsModal.title')}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowTopicsModal(false);
                  setEditingTopicIndex(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTopicsModal} className="flex flex-col min-h-0 flex-1">
              <div className="p-5 space-y-5 overflow-y-auto flex-1">
                {/* Categories Manager */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {t('kb.topicsModal.categoriesHeading')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {draftCategories
                      .filter((cat) => cat.isActive !== 0 && cat.isActive !== false)
                      .map((cat) => {
                        const catName = typeof cat === 'string' ? cat : cat.name;
                        return (
                          <span
                            key={catName}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EEFF] text-[#5D1CF5] text-xs font-medium"
                          >
                            {catName}
                            <button
                              type="button"
                              onClick={() => handleSoftDeleteDraftCategory(catName)}
                              aria-label={t('kb.topicsModal.removeAria')}
                              className="hover:text-red-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        );
                      })}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDraftCategory();
                        }
                      }}
                      placeholder={t('kb.topicsModal.categoryPlaceholder')}
                      className="flex-1 px-3 py-2 rounded-xl border border-[#ECEAF6] text-xs focus:outline-none focus:border-[#5D1CF5]"
                    />
                    <button
                      type="button"
                      onClick={handleAddDraftCategory}
                      className="px-3.5 py-2 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold shrink-0"
                    >
                      {t('kb.topicsModal.addCategory')}
                    </button>
                  </div>
                </div>

                {/* Quick Topic Cards Manager */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {t('kb.topicsModal.quickTopicsHeading')}
                  </h4>
                  <div className="space-y-2">
                    {draftTopics.map((topic, idx) => {
                      if (topic.isActive === 0 || topic.isActive === false) return null;
                      const isEditing = editingTopicIndex === idx;
                      return (
                        <div
                          key={`${topic.title}-${idx}`}
                          className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                            isEditing
                              ? 'border-[#5D1CF5] bg-[#F3EEFF]/40'
                              : 'border-[#ECEAF6] bg-[#FCFBFF]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {topic.title}{' '}
                              <span className="text-[#5D1CF5] font-medium">
                                ({topic.category})
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{topic.desc}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditDraftTopic(idx)}
                              aria-label={t('kb.topicsModal.editTopicAria')}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-[#F3EEFF] hover:text-[#5D1CF5]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setTopicToDelete({ index: idx, topic })}
                              aria-label={t('kb.topicsModal.removeAria')}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add / Edit Card Form */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      value={newTopic.title}
                      onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                      placeholder={t('kb.topicsModal.topicTitlePlaceholder')}
                      className="px-3 py-2 rounded-xl border border-[#ECEAF6] text-xs focus:outline-none focus:border-[#5D1CF5]"
                    />
                    <input
                      type="text"
                      value={newTopic.desc}
                      onChange={(e) => setNewTopic({ ...newTopic, desc: e.target.value })}
                      placeholder={t('kb.topicsModal.topicDescPlaceholder')}
                      className="px-3 py-2 rounded-xl border border-[#ECEAF6] text-xs focus:outline-none focus:border-[#5D1CF5]"
                    />
                    <select
                      value={newTopic.category}
                      onChange={(e) => setNewTopic({ ...newTopic, category: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#ECEAF6] text-xs bg-white focus:outline-none focus:border-[#5D1CF5]"
                    >
                      {draftCategories
                        .filter((c) => c.isActive !== 0 && c.isActive !== false)
                        .map((c) => {
                          const catName = typeof c === 'string' ? c : c.name;
                          return (
                            <option key={catName} value={catName}>
                              {catName}
                            </option>
                          );
                        })}
                    </select>
                    <div className="flex gap-2">
                      <select
                        value={newTopic.icon}
                        onChange={(e) => setNewTopic({ ...newTopic, icon: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#ECEAF6] text-xs bg-white focus:outline-none focus:border-[#5D1CF5]"
                      >
                        {Object.keys(TOPIC_ICONS).map((iconName) => (
                          <option key={iconName} value={iconName}>
                            {iconName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddOrUpdateDraftTopic}
                        className="px-3 py-2 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold shrink-0"
                      >
                        {editingTopicIndex !== null
                          ? t('kb.topicsModal.updateTopic')
                          : t('kb.topicsModal.addTopic')}
                      </button>
                      {editingTopicIndex !== null && (
                        <button
                          type="button"
                          onClick={handleCancelEditTopic}
                          className="px-2.5 py-2 rounded-xl border border-[#ECEAF6] text-slate-600 hover:bg-slate-50 text-xs font-semibold shrink-0"
                        >
                          {t('kb.topicsModal.cancelEdit')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-5 py-3.5 border-t border-[#ECEAF6] bg-white shrink-0">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {isSaving ? t('kb.topicsModal.saving') : t('kb.topicsModal.saveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete FAQ Confirmation Modal */}
      {faqToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-[#ECEAF6] overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {t('kb.deleteModal.title')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {t('kb.deleteModal.message')}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F7FC] border border-[#ECEAF6]">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#5D1CF5]">
                  {faqToDelete.category}
                </span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5 line-clamp-2">
                  {faqToDelete.question}
                </p>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-[#FCFBFF] border-t border-[#ECEAF6] flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setFaqToDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {t('kb.deleteModal.cancel')}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isSaving ? t('kb.deleteModal.deleting') : t('kb.deleteModal.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Quick Topic Confirmation Modal */}
      {topicToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-[#ECEAF6] overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {t('kb.topicsModal.deleteConfirm.title')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {t('kb.topicsModal.deleteConfirm.message')}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F7FC] border border-[#ECEAF6]">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#5D1CF5]">
                  {topicToDelete.topic.category}
                </span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">
                  {topicToDelete.topic.title}
                </p>
                {topicToDelete.topic.desc && (
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {topicToDelete.topic.desc}
                  </p>
                )}
              </div>
            </div>

            <div className="px-6 py-3.5 bg-[#FCFBFF] border-t border-[#ECEAF6] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTopicToDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t('kb.topicsModal.deleteConfirm.cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTopic}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                {t('kb.topicsModal.deleteConfirm.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}