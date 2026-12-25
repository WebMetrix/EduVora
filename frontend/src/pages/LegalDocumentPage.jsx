import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function normalizeSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function LegalDocumentPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const normalized = normalizeSlug(slug);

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
      document.title = `${doc.title} | EduVora`;
    }
  }, [doc?.title]);

  if (status === 'loading') {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 sm:px-6 text-slate-500 text-sm">
        Loading document…
      </div>
    );
  }

  if (status === 'not_found' || !doc) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Document Not Found</h1>
        <p className="text-slate-600 mt-2 text-sm">
          No published document matches <code>/{normalized}</code>.
        </p>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
      <header className="border-b border-slate-200 pb-6 mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-2">
          <span>{doc.documentType || 'Legal'}</span>
          {doc.version && (
            <>
              <span>•</span>
              <span>{doc.version}</span>
            </>
          )}
        </div>
        <h1 className="text-3xl font-black text-slate-900">{doc.title}</h1>
      </header>
      <div className="prose prose-slate max-w-none whitespace-pre-line text-slate-700 leading-relaxed">
        {doc.body || doc.content || ''}
      </div>
    </article>
  );
}