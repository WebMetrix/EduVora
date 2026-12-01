import React, { useState, useMemo } from 'react';
import { Search, Ticket, Mail } from 'lucide-react';
import { buildAvatarUrl } from '../utils/formatters';
import { useI18n } from '../i18n/I18nContext';

export default function CustomersPage({ tickets, onFilterByCustomer }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const customers = useMemo(() => {
    const map = new Map();
    tickets.forEach((tk) => {
      const key = tk.customerEmail || tk.customerName;
      if (!key) return;
      const existing = map.get(key) || {
        name: tk.customerName,
        email: tk.customerEmail,
        totalTickets: 0,
        openTickets: 0,
        lastUpdated: tk.updatedAt,
      };
      existing.totalTickets += 1;
      if (tk.status !== 'Resolved' && tk.status !== 'Closed') {
        existing.openTickets += 1;
      }
      map.set(key, existing);
    });

    return Array.from(map.values()).filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q);
    });
  }, [tickets, query]);

  return (
    <div className="bg-white rounded-2xl border border-[#ECEAF6] p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{t('customers.title')}</h1>
          <p className="text-xs text-slate-500">{t('customers.subtitle')}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('customers.searchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#ECEAF6] bg-[#F8F7FC] text-xs focus:outline-none focus:border-[#5D1CF5] focus:bg-white"
          />
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">{t('customers.empty')}</div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4">{t('customers.table.member')}</th>
                  <th className="py-3 pr-4">{t('customers.table.openTotal')}</th>
                  <th className="py-3 pr-4">{t('customers.table.lastActivity')}</th>
                  <th className="py-3 text-right">{t('customers.table.action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {customers.map((c) => (
                  <tr key={c.email || c.name} className="hover:bg-[#F8F7FC]">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={buildAvatarUrl(c.name, '5D1CF5')}
                          alt={c.name}
                          className="w-9 h-9 rounded-full object-cover border border-purple-200"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                            {c.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {c.email || t('common.noEmail')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold text-slate-700">
                      {t('customers.openTotalFormat', {
                        open: c.openTickets,
                        total: c.totalTickets,
                      })}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">{c.lastUpdated}</td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onFilterByCustomer(c.email)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold"
                      >
                        <Ticket className="w-3.5 h-3.5" /> {t('customers.viewTickets')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {customers.map((c) => (
              <div
                key={c.email || c.name}
                className="p-4 rounded-xl border border-[#ECEAF6] bg-[#FCFBFF] space-y-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={buildAvatarUrl(c.name, '5D1CF5')}
                    alt={c.name}
                    className="w-9 h-9 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 shrink-0" /> {c.email || t('common.noEmail')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-600 font-medium">
                    {t('customers.openTotalFormat', {
                      open: c.openTickets,
                      total: c.totalTickets,
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => onFilterByCustomer(c.email)}
                    className="px-3 py-1.5 rounded-lg bg-[#5D1CF5] text-white text-xs font-semibold"
                  >
                    {t('customers.viewTickets')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
