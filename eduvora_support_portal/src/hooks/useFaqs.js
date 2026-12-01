import { useState, useEffect, useCallback } from 'react';
import { getFaqs, saveFaqs, deleteFaqApi, addCategoryApi, editCategoryApi, deleteCategoryApi, } from '../services/supportApi';
import { useI18n } from '../i18n/I18nContext';

export function useFaqs() {
  const { t } = useI18n();
  const [categories, setCategories] = useState([]);
  const [quickTopics, setQuickTopics] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const refreshFaqs = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getFaqs();
      setCategories(data.categories);
      setQuickTopics(data.quickTopics);
      setFaqs(data.faqs);
    } catch (err) {
      setError(err.message || t('errors.loadFaqs'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    refreshFaqs();
  }, [refreshFaqs]);

  const persistFaqs = useCallback(
    async (nextFaqs) => {
      setFaqs(nextFaqs);
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        await saveFaqs({ categories, quickTopics, faqs: nextFaqs });
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
      } catch (err) {
        setError(t('kb.persistFallbackNote', { message: err.message }));
      } finally {
        setIsSaving(false);
      }
    },
    [categories, quickTopics, t]
  );

  const persistConfig = useCallback(
    async ({
      nextCategories = categories,
      nextQuickTopics = quickTopics,
      nextFaqs = faqs,
    }) => {
      setCategories(nextCategories);
      setQuickTopics(nextQuickTopics);
      setFaqs(nextFaqs);
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        await saveFaqs({
          categories: nextCategories,
          quickTopics: nextQuickTopics,
          faqs: nextFaqs,
        });
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
      } catch (err) {
        setError(t('kb.persistFallbackNote', { message: err.message }));
      } finally {
        setIsSaving(false);
      }
    },
    [categories, quickTopics, faqs, t]
  );

  const addFaq = useCallback(
    (item) => {
      const nextId = faqs.reduce((max, f) => Math.max(max, Number(f.id) || 0), 0) + 1;
      return persistFaqs([...faqs, { ...item, id: nextId }]);
    },
    [faqs, persistFaqs]
  );

  const deleteFaq = useCallback(
    async (id) => {
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        await deleteFaqApi(id);
        setFaqs((prev) =>
          prev.map((f) => (f.id === id ? { ...f, isActive: 0 } : f))
        );
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
      } catch (err) {
        setError(err.message || t('errors.loadFaqs'));
      } finally {
        setIsSaving(false);
      }
    },
    [t]
  );
  
  const saveCategoriesAndTopics = useCallback(
    (nextCategories, nextQuickTopics) =>
      persistConfig({ nextCategories, nextQuickTopics }),
    [persistConfig]
  );

  const updateFaq = useCallback(
    (id, updatedFields) =>
      persistConfig({
        nextFaqs: faqs.map((f) => (f.id === id ? { ...f, ...updatedFields } : f)),
      }),
    [faqs, persistConfig]
  );

  const addCategory = useCallback(
    async (name) => {
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        const res = await addCategoryApi(name);
        setCategories(res.categories);
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
        return res.categories;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [t]
  );

  const editCategory = useCallback(
    async (oldName, newName) => {
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        const res = await editCategoryApi(oldName, newName);
        setCategories(res.categories);
        if (Array.isArray(res.faqs)) setFaqs(res.faqs);
        if (Array.isArray(res.quickTopics)) setQuickTopics(res.quickTopics);
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
        return res;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [t]
  );

  const deleteCategory = useCallback(
    async (name) => {
      setIsSaving(true);
      setError('');
      setSaveMessage('');
      try {
        const res = await deleteCategoryApi(name);
        setCategories(res.categories);
        setSaveMessage(t('kb.savedMessage'));
        setTimeout(() => setSaveMessage(''), 3500);
        return res.categories;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [t]
  );

  return {
    categories,
    quickTopics,
    faqs,
    isLoading,
    isSaving,
    error,
    saveMessage,
    refreshFaqs,
    addFaq,
    deleteFaq,
    saveCategoriesAndTopics,
    updateFaq,
    addCategory,
    editCategory,
    deleteCategory,
  };
}
