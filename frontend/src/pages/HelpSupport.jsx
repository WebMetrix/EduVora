import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Search,
  BookOpen,
  Wallet,
  Users,
  ShieldCheck,
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Mail,
  Clock,
  Upload,
  X,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Plus,
  Loader2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

// Env-driven configuration
const API_BASE_URL = (import.meta.env.VITE_API_URL).replace(/\/$/, '');
const SUPPORT_API_PREFIX = import.meta.env.VITE_SUPPORT_API_PREFIX;
const SUPPORT_API_URL = `${API_BASE_URL}${SUPPORT_API_PREFIX}`;
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;
const SUPPORT_HOURS = import.meta.env.VITE_SUPPORT_HOURS;
const FALLBACK_EMAIL = import.meta.env.VITE_SUPPORT_FALLBACK_EMAIL;
const FALLBACK_NAME = import.meta.env.VITE_SUPPORT_FALLBACK_NAME;
const MIN_WITHDRAWAL_AMOUNT = import.meta.env.VITE_MIN_WITHDRAWAL_AMOUNT;

const TOPIC_ICONS = {BookOpen, Wallet, Users, ShieldCheck, };

const STATUS_STYLES = {
  Open: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200',
  Escalated: 'bg-red-50 text-red-700 border-red-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

/**
 * Reads logged-in user email & name from sessionStorage.
 * Falls back to env test credentials when not logged in.
 */
function getSessionUser() {
  try {
    const directEmail =
      sessionStorage.getItem('email') ||
      sessionStorage.getItem('userEmail') ||
      sessionStorage.getItem('Email');

    const directName =
      sessionStorage.getItem('name') ||
      sessionStorage.getItem('fullName') ||
      sessionStorage.getItem('userName') ||
      sessionStorage.getItem('FullName');

    if (directEmail) {
      const cleanEmail = directEmail.replace(/^"|"$/g, '').trim();
      const cleanName = directName
        ? directName.replace(/^"|"$/g, '').trim()
        : cleanEmail.split('@')[0];
      if (cleanEmail) return { email: cleanEmail, name: cleanName };
    }

    const objectKeys = ['user', 'userData', 'userInfo', 'authUser', 'profile', 'loggedInUser'];
    for (const key of objectKeys) {
      const raw = sessionStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        const email =
          parsed?.email ||
          parsed?.Email ||
          parsed?.userEmail ||
          parsed?.user?.email ||
          parsed?.data?.email;
        const name =
          parsed?.fullName ||
          parsed?.FullName ||
          parsed?.name ||
          parsed?.Name ||
          parsed?.user?.fullName ||
          parsed?.user?.name;
        if (email) {
          return {
            email: String(email).trim(),
            name: name ? String(name).trim() : String(email).split('@')[0],
          };
        }
      } catch {
        // Ignore non-JSON session values
      }
    }
  } catch (err) {
    console.warn('Could not read user from sessionStorage:', err);
  }

  return { email: FALLBACK_EMAIL, name: FALLBACK_NAME };
}

function formatDateTime(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function stripHtml(html) {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').trim();
}

function cleanZohoMessage(rawText) {
  if (!rawText) return '';
  return rawText
    // Remove quoted Zoho reply thread ("---- on Sat, ... wrote ----")
    .split(/\s*-{2,}\s*on\s+.+?\s+wrote\s*-{2,}/i)[0]
    // Remove Zoho Happiness Rating block
    .split(/\s*How would you rate our customer service\?/i)[0]
    // Remove standard email quote headers ("On ... wrote:")
    .split(/\nOn\s+.+?wrote:\s*/i)[0]
    .trim();
}

function isBounceMessage(item, text) {
  const from = (item.fromEmailAddress || item.author?.email || '').toLowerCase();
  if (from.includes('mailer-daemon') || from.includes('postmaster')) return true;
  return /this message was created automatically by mail delivery software|undelivered mail returned to sender|delivery status notification/i.test(
    text
  );
}

function mapZohoTicket(t) {
  return {
    id: t.id,
    displayId: t.ticketNumber ? `#${t.ticketNumber}` : t.id,
    subject: t.subject || 'Untitled Ticket',
    category: t.category || 'General',
    status: t.status || 'Open',
    priority: t.priority || 'Medium',
    description: stripHtml(t.description || ''),
    updatedAt: formatDateTime(t.modifiedTime || t.createdTime),
    messages: [],
  };
}

export default function HelpSupport() {
  const [currentUser] = useState(() => getSessionUser());

  // FAQ state
  const [categories, setCategories] = useState([]);
  const [quickTopics, setQuickTopics] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(true);
  const [faqsError, setFaqsError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [openFaqId, setOpenFaqId] = useState(null);
  const [faqFeedback, setFaqFeedback] = useState({});

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const [ticketsError, setTicketsError] = useState('');

  // Selected Ticket & Conversations modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  // Create Ticket form state
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    priority: '',
    description: '',
    attachment: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  // Misc UI state
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [tawkReady, setTawkReady] = useState(false);

  const faqSectionRef = useRef(null);
  const ticketFormRef = useRef(null);

  // Fetch FAQs, categories & quickTopics from Express -> config/faqs.json
  useEffect(() => {
    let isMounted = true;

    const fetchFaqs = async () => {
      setIsLoadingFaqs(true);
      setFaqsError('');
      try {
        const res = await fetch(`${SUPPORT_API_URL}/faqs`, { credentials: 'include' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load FAQs');
        if (!isMounted) return;

        const loadedCategories = Array.isArray(data.categories) ? data.categories : [];
        setCategories(loadedCategories);
        setQuickTopics(Array.isArray(data.quickTopics) ? data.quickTopics : []);

        const firstCategory = loadedCategories.find((c) => c !== 'All') || '';
        setFormData((prev) => ({ ...prev, category: prev.category || firstCategory }));

        const hydratedFaqs = (data.faqs || []).map((item) => ({
          ...item,
          answer: (item.answer || '').replace(
            /\{\{MIN_WITHDRAWAL_AMOUNT\}\}/g,
            MIN_WITHDRAWAL_AMOUNT
          ),
        }));

        setFaqs(hydratedFaqs);
        if (hydratedFaqs.length > 0) setOpenFaqId(hydratedFaqs[0].id);
      } catch (err) {
        console.error('Fetch FAQs error:', err);
        if (isMounted) setFaqsError(err.message || 'Unable to load FAQs right now.');
      } finally {
        if (isMounted) setIsLoadingFaqs(false);
      }
    };

    fetchFaqs();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch tickets from Express -> Zoho Desk
  const fetchTickets = useCallback(async () => {
    setIsLoadingTickets(true);
    setTicketsError('');
    try {
      const res = await fetch(
        `${SUPPORT_API_URL}/tickets?email=${encodeURIComponent(currentUser.email)}`,
        { credentials: 'include' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load tickets');

      const mapped = (data.tickets || []).map(mapZohoTicket);
      setTickets(mapped);
    } catch (err) {
      console.error('Fetch tickets error:', err);
      setTicketsError(err.message || 'Unable to load support tickets right now.');
    } finally {
      setIsLoadingTickets(false);
    }
  }, [currentUser.email]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Load Tawk.to widget script
  useEffect(() => {
    const propertyId = import.meta.env.VITE_TAWK_PROPERTY_ID;
    const widgetId = import.meta.env.VITE_TAWK_WIDGET_ID;

    if (!propertyId || !widgetId) {
      logger.warn('Tawk.to env vars (VITE_TAWK_PROPERTY_ID / VITE_TAWK_WIDGET_ID) are missing.');
      return;
    }

    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    window.Tawk_API.onLoad = () => {
      setTawkReady(true);
      window.Tawk_API.setAttributes?.(
        { name: currentUser.name, email: currentUser.email },
        () => {}
      );
    };

    if (document.getElementById('tawk-to-script')) {
      if (typeof window.Tawk_API?.maximize === 'function') {
        setTawkReady(true);
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'tawk-to-script';
    script.async = true;
    script.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');
    document.body.appendChild(script);
  }, [currentUser.email, currentUser.name]);

  const handleOpenLiveChat = () => {
    if (window.Tawk_API && typeof window.Tawk_API.maximize === 'function') {
      window.Tawk_API.showWidget?.();
      window.Tawk_API.maximize();
    } else {
      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_API.onLoad = () => {
        setTawkReady(true);
        window.Tawk_API.showWidget?.();
        window.Tawk_API.maximize();
      };
    }
  };

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory = activeCategory === 'All' || faq.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [faqs, searchQuery, activeCategory]);

  const handleTopicClick = (category) => {
    setActiveCategory(category);
    faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Create a new ticket in Zoho Desk via Express
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.description.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch(`${SUPPORT_API_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          subject: formData.subject.trim(),
          category: formData.category,
          priority: formData.priority,
          description: formData.description.trim(),
          email: currentUser.email,
          name: currentUser.name,
        }),
      });

      const created = await res.json();
      if (!res.ok) throw new Error(created.error || 'Failed to submit ticket');

      const mappedTicket = mapZohoTicket(created);
      setTickets((prev) => [mappedTicket, ...prev]);

      setFormData({
        subject: '',
        // category: 'Wallet & Payouts',
        category: categories.find((c) => c !== 'All') || '',
        priority: 'Medium',
        description: '',
        attachment: null,
      });
      setFormSuccess(`Ticket ${mappedTicket.displayId} submitted successfully.`);
      setTimeout(() => setFormSuccess(''), 5000);
    } catch (err) {
      console.error('Create ticket error:', err);
      setFormError(err.message || 'Could not submit ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open ticket modal & fetch conversation threads/comments
  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setIsLoadingMessages(true);

    try {
      const res = await fetch(`${SUPPORT_API_URL}/tickets/${ticket.id}/conversations`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load conversations');

      const zohoMessages = (data.messages || [])
        .filter((item) => {
          const raw = stripHtml(item.content || item.summary || '');
          return !isBounceMessage(item, raw);
        })
        .map((item) => {
          const rawText = stripHtml(item.content || item.summary || '');
          const text = cleanZohoMessage(rawText);
          const isSupport =
            item.direction === 'out' ||
            (item.type === 'comment' && item.commenter?.type === 'AGENT');

          return {
            sender: isSupport ? 'support' : 'user',
            text,
            time: formatDateTime(item.createdTime || item.commentedTime),
          };
        })
        .filter((m) => m.text)
        .reverse();

      const fallbackMessages =
        zohoMessages.length > 0
          ? zohoMessages
          : ticket.description
          ? [{ sender: 'user', text: ticket.description, time: ticket.updatedAt }]
          : [];

      setSelectedTicket((prev) => (prev?.id === ticket.id ? { ...prev, messages: fallbackMessages } : prev));
    } catch (err) {
      console.error('Load conversations error:', err);
      if (ticket.description) {
        setSelectedTicket((prev) =>
          prev?.id === ticket.id
            ? { ...prev, messages: [{ sender: 'user', text: ticket.description, time: ticket.updatedAt }] }
            : prev
        );
      }
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Post a reply/comment to Zoho Desk via Express
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket || isSendingReply) return;

    const content = replyText.trim();
    setIsSendingReply(true);

    try {
      const res = await fetch(`${SUPPORT_API_URL}/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reply');

      const newMsg = { sender: 'user', text: content, time: 'Just now' };

      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id ? { ...t, updatedAt: 'Just now' } : t
        )
      );
      setSelectedTicket((prev) => ({
        ...prev,
        updatedAt: 'Just now',
        messages: [...(prev.messages || []), newMsg],
      }));
      setReplyText('');
    } catch (err) {
      console.error('Send reply error:', err);
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(SUPPORT_EMAIL);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 py-4 space-y-5">
      {/* Hero & Search Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#5D1CF5] to-[#4312B8] p-6 sm:p-8 text-white shadow-sm">
        <div className="max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white mb-3">
            Help & Support Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            How can we help you today?
          </h1>
          <p className="mt-2 text-sm sm:text-base text-purple-100">
            Search our knowledge base, track your support tickets, or connect directly with our team.
          </p>

          <div className="mt-5 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for payouts, KYC, referrals, courses..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* Quick Topic Cards */}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickTopics.map((topic) => {
          const Icon = TOPIC_ICONS[topic.icon] || BookOpen;
          const isSelected = activeCategory === topic.category;
          return (
            <button
              key={topic.title}
              type="button"
              onClick={() => handleTopicClick(topic.category)}
              className={`text-left p-5 rounded-2xl border bg-white transition-all hover:shadow-md ${
                isSelected
                  ? 'border-[#5D1CF5] ring-1 ring-[#5D1CF5]'
                  : 'border-slate-200/80 hover:border-purple-200'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] text-[#5D1CF5] flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">{topic.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{topic.desc}</p>
            </button>
          );
        })}
      </section>

      {/* Unified 2-Column Layout: Fluid Left + Fixed 360px Right */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        {/* LEFT COLUMN: FAQs + My Support Tickets */}
        <div className="min-w-0 space-y-5">
          {/* FAQs */}
          <section
            ref={faqSectionRef}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Frequently Asked Questions</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quick answers to common platform questions
                </p>
              </div>
              <button
                type="button"
                onClick={() => ticketFormRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D1CF5] hover:underline self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Raise a Ticket
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 mb-5">
              {categories.map((cat) => (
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
                  {cat}
                </button>
              ))}
            </div>

              {faqsError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{faqsError}</span>
              </div>
            )}

            {/* Accordion List */}
            <div className="divide-y divide-slate-100">
              {isLoadingFaqs ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
                  <span>Loading FAQs...</span>
                </div>
              ) : filteredFaqs.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No matching FAQs found. Try another keyword or submit a support ticket.
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  const feedback = faqFeedback[faq.id];
                  return (
                    <div key={faq.id} className="py-3.5">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full flex items-center justify-between gap-4 text-left"
                      >
                        <span className="font-medium text-sm text-slate-900">{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-[#5D1CF5]' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="mt-3 text-sm text-slate-600 leading-relaxed space-y-3">
                          <p>{faq.answer}</p>
                          <div className="flex items-center gap-3 pt-1">
                            <span className="text-xs text-slate-400">Was this helpful?</span>
                            <button
                              type="button"
                              onClick={() => setFaqFeedback((p) => ({ ...p, [faq.id]: 'up' }))}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                                feedback === 'up'
                                  ? 'bg-[#F3EEFF] border-[#5D1CF5] text-[#5D1CF5]'
                                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" /> Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setFaqFeedback((p) => ({ ...p, [faq.id]: 'down' }))}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                                feedback === 'down'
                                  ? 'bg-red-50 border-red-300 text-red-600'
                                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" /> No
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* My Support Tickets */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">My Support Tickets</h2>
                <p className="text-xs text-slate-500">
                  Showing tickets for <span className="font-medium text-slate-700">{currentUser.email}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchTickets}
                  disabled={isLoadingTickets}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#5D1CF5] transition-colors disabled:opacity-50"
                  title="Refresh tickets"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingTickets ? 'animate-spin' : ''}`} />
                </button>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F3EEFF] text-[#5D1CF5]">
                  {tickets.length} Total
                </span>
              </div>
            </div>

            {ticketsError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{ticketsError}</span>
              </div>
            )}

            {isLoadingTickets ? (
              <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
                <span>Loading your tickets...</span>
              </div>
            ) : tickets.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No support tickets found yet. Raise a ticket on the right if you need assistance.
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                        <th className="py-3 pr-4">Ticket ID</th>
                        <th className="py-3 pr-4">Subject</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {tickets.map((ticket) => (
                        <tr
                          key={ticket.id}
                          onClick={() => handleSelectTicket(ticket)}
                          className="hover:bg-[#F3EEFF]/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3.5 pr-4 font-semibold text-[#5D1CF5] whitespace-nowrap">
                            {ticket.displayId}
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-slate-900 line-clamp-1">{ticket.subject}</p>
                            <p className="text-xs text-slate-500">{ticket.category}</p>
                          </td>
                          <td className="py-3.5 pr-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                STATUS_STYLES[ticket.status] || STATUS_STYLES.Open
                              }`}
                            >
                              {ticket.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                            {ticket.updatedAt}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List */}
                <div className="sm:hidden space-y-3">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      onClick={() => handleSelectTicket(ticket)}
                      className="p-4 rounded-xl border border-slate-200/80 hover:border-[#5D1CF5] cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#5D1CF5]">{ticket.displayId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            STATUS_STYLES[ticket.status] || STATUS_STYLES.Open
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">{ticket.subject}</p>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{ticket.category}</span>
                        <span>{ticket.updatedAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Direct Support + Raise a Support Ticket */}
        <aside className="space-y-5">
          {/* Direct Support Channels */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Direct Support</h2>

            {/* Live Chat (Tawk.to) */}
            <div className="p-4 rounded-xl bg-[#F3EEFF]/70 border border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#5D1CF5] text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-semibold text-slate-900">Live Chat</h3>
                    {tawkReady && (
                      <span
                        className="w-2 h-2 rounded-full bg-emerald-500"
                        title="Live chat online"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Typical reply under 5 mins</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleOpenLiveChat}
                className="mt-3 w-full py-2 rounded-lg bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-xs font-medium transition-colors"
              >
                Start Live Chat
              </button>
            </div>

            {/* Email Support */}
            <div className="p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Email Support</p>
                  <p className="text-[13px] font-medium text-slate-900 truncate">
                    {SUPPORT_EMAIL}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#5D1CF5] transition-colors shrink-0"
                title="Copy email"
              >
                {copiedEmail ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Support Hours */}
            <div className="p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Support Hours (IST)</p>
                <p className="text-[13px] font-medium text-slate-900 whitespace-nowrap">
                  {SUPPORT_HOURS}
                </p>
              </div>
            </div>
          </div>

          {/* Raise a New Ticket Form */}
          <section
            ref={ticketFormRef}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs"
          >
            <h2 className="text-lg font-semibold text-slate-900">Raise a Support Ticket</h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Couldn&apos;t find your answer? Send us the details.
            </p>

            {formSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Brief summary of your issue"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#5D1CF5]/30 focus:border-[#5D1CF5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#5D1CF5]/30 focus:border-[#5D1CF5]"
                  >
                    {/* {CATEGORIES.filter((c) => c !== 'All').map((c) => ( */}
                    {categories.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#5D1CF5]/30 focus:border-[#5D1CF5]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Include order ID, transaction reference, or steps to reproduce..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#5D1CF5]/30 focus:border-[#5D1CF5] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Attachment (Optional)
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 hover:border-[#5D1CF5] hover:bg-[#F3EEFF]/30 cursor-pointer transition-colors text-xs text-slate-600">
                  <Upload className="w-4 h-4 text-[#5D1CF5] shrink-0" />
                  <span className="truncate">
                    {formData.attachment
                      ? formData.attachment.name
                      : 'Upload screenshot or PDF (max 5MB)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) =>
                      setFormData({ ...formData, attachment: e.target.files?.[0] || null })
                    }
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] disabled:opacity-60 text-white text-sm font-medium transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>
          </section>
        </aside>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#5D1CF5]">
                    {selectedTicket.displayId}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.Open
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 mt-1">
                  {selectedTicket.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 flex-1 bg-slate-50/50">
              {isLoadingMessages ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
                  <span>Loading conversation...</span>
                </div>
              ) : selectedTicket.messages.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">
                  No messages yet. Add a reply below.
                </p>
              ) : (
              selectedTicket.messages.map((msg, idx) => {
                  const isUser = msg.sender === 'user';
                  const avatarBase = (import.meta.env.VITE_FALLBACK_PROF_PICTURE).trim();

                  const userAvatar = `${avatarBase}${encodeURIComponent(currentUser.name)}&background=5D1CF5&color=fff&bold=true`;

                  const supportAvatar = '/Eduvora.png';

                  return (
                    <div
                      key={idx}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`flex items-end gap-2.5 max-w-[85%] ${
                          isUser ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        <img
                          src={isUser ? userAvatar : supportAvatar}
                          alt={isUser ? currentUser.name : 'EduVora Support'}
                          className={`w-8 h-8 rounded-full shrink-0 border border-slate-200 bg-white shadow-2xs ${
                            isUser ? 'object-cover' : 'object-contain p-0.5'
                          }`}
                        />

                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap break-words ${
                            isUser
                              ? 'bg-[#5D1CF5] text-white rounded-br-sm'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>

                      <span
                        className={`text-[11px] text-slate-400 mt-1 ${
                          isUser ? 'pr-11' : 'pl-11'
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-slate-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                disabled={isSendingReply}
                placeholder="Write a reply..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5D1CF5]"
              />
              <button
                type="submit"
                disabled={isSendingReply || !replyText.trim()}
                className="p-2.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] disabled:opacity-50 text-white transition-colors"
              >
                {isSendingReply ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}