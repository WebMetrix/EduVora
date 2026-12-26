import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import { useTranslation } from '../hooks/useTranslation';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function normalizeSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function looksLikeHtml(value = '') {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function sanitizeHtml(rawHtml = '') {
  if (!rawHtml) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return rawHtml;
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(rawHtml, 'text/html');

  parsed
    .querySelectorAll('script, iframe, object, embed, link, meta, style')
    .forEach((el) => el.remove());

  parsed.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = (attr.value || '').trim().toLowerCase();
      if (
        name.startsWith('on') ||
        ((name === 'href' || name === 'src') && val.startsWith('javascript:'))
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return parsed.body.innerHTML;
}

export default function LegalDocumentPage({ fixedSlug }) {
  const { t } = useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const normalized = normalizeSlug(fixedSlug || params.slug || '');

  const [doc, setDoc] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'not_found'

  useEffect(() => {
    if (!normalized) {
      setStatus('not_found');
      return;
    }

    let active = true;
    const controller = new AbortController();
    setStatus('loading');

    fetch(`${API_BASE}/api/legal/${encodeURIComponent(normalized)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;

        if (data?.redirectTo) {
          navigate(data.redirectTo, { replace: true });
          return;
        }

        if (data?.document) {
          setDoc(data.document);
          setStatus('ready');
        } else {
          setDoc(null);
          setStatus('not_found');
        }
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setDoc(null);
        setStatus('not_found');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [normalized, navigate]);

  useEffect(() => {
    if (doc?.title) {
      const suffix = t('legalPage.titleSuffix');
      document.title = suffix ? `${doc.title} | ${suffix}` : doc.title;
    }
  }, [doc?.title, t]);

  const rawContent = doc?.body ?? doc?.content ?? '';
  const isHtml = useMemo(() => looksLikeHtml(rawContent), [rawContent]);
  const safeHtml = useMemo(() => (isHtml ? sanitizeHtml(rawContent) : ''), [isHtml, rawContent]);
  const notFoundDescription = t('legalPage.notFoundDescription').replace('{{slug}}', normalized);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto py-10 sm:py-14 px-4 sm:px-6">
        {status === 'loading' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-slate-500 text-sm">
            {t('legalPage.loading')}
          </div>
        )}

        {(status === 'not_found' || (status === 'ready' && !doc)) && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            <h1 className="text-2xl font-bold text-slate-900">{t('legalPage.notFoundTitle')}</h1>
            <p className="text-slate-600 mt-2 text-sm">{notFoundDescription}</p>
          </div>
        )}

        {status === 'ready' && doc && (
          <article className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-10">
            <header className="border-b border-slate-200 pb-6 mb-8">
              <h1 className="text-3xl font-black text-slate-900">{doc.title}</h1>
            </header>

            {isHtml ? (
              <div
                className="max-w-none text-slate-700 leading-relaxed space-y-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-2.5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_a]:text-indigo-600 [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:p-2.5 [&_th]:text-left [&_td]:border [&_td]:border-slate-200 [&_td]:p-2.5"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            ) : (
              <div className="max-w-none whitespace-pre-line text-slate-700 leading-relaxed">
                {rawContent}
              </div>
            )}
          </article>
        )}
      </div>
    </PublicLayout>
  );
}