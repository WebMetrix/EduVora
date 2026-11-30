import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Headphones,
  GitBranch,
  Tag,
  ShieldCheck,
  Search,
  Check,
  Lock,
  Unlock,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const INITIAL_EBOOKS = [
  { id: 'EBK-101', title: 'AI for Everyone', category: 'Artificial Intelligence', pages: 142, packages: ['Starter', 'Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'EBK-102', title: 'Digital Productivity Blueprint', category: 'Productivity', pages: 118, packages: ['Starter', 'Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'EBK-103', title: 'AI for Business Leaders', category: 'Business', pages: 196, packages: ['Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'EBK-104', title: 'Personal Finance Mastery', category: 'Finance', pages: 164, packages: ['Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'EBK-105', title: 'Leadership Mastery Playbook', category: 'Leadership', pages: 210, packages: ['Pro', 'Premium'], status: 'Published' },
  { id: 'EBK-106', title: 'Entrepreneur Mindset', category: 'Entrepreneurship', pages: 248, packages: ['Premium'], status: 'Draft' },
];

const INITIAL_AUDIOBOOKS = [
  { id: 'AUD-201', title: 'AI for Everyone (Audio)', narrator: 'Aarav Sen', duration: '3h 40m', episodes: 12, packages: ['Starter', 'Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'AUD-202', title: 'Deep Work & Focus Systems', narrator: 'Meera Nair', duration: '2h 55m', episodes: 9, packages: ['Starter', 'Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'AUD-203', title: 'Strategic Negotiation', narrator: 'Rohan Kulkarni', duration: '4h 15m', episodes: 14, packages: ['Pro', 'Premium'], status: 'Published' },
  { id: 'AUD-204', title: 'Wealth & Cashflow Habits', narrator: 'Priya Iyer', duration: '3h 20m', episodes: 10, packages: ['Growth', 'Pro', 'Premium'], status: 'Published' },
  { id: 'AUD-205', title: 'Scaling Digital Brands', narrator: 'Vikram Mehta', duration: '5h 05m', episodes: 16, packages: ['Premium'], status: 'Review' },
];

const MAPPING_MATRIX = [
  { id: 'PKG001', name: 'Starter Package', ebooks: 3, audio: 3, highlights: ['AI for Everyone', 'Digital Productivity', 'Focus Audio Series'], updated: '28 Oct 2026' },
  { id: 'PKG002', name: 'Growth Package', ebooks: 5, audio: 5, highlights: ['AI for Business', 'Personal Finance', 'Cashflow Audio'], updated: '27 Oct 2026' },
  { id: 'PKG003', name: 'Pro Package', ebooks: 8, audio: 8, highlights: ['Leadership Mastery', 'Business Strategy', 'Negotiation Audio'], updated: '25 Oct 2026' },
  { id: 'PKG004', name: 'Premium Package', ebooks: 12, audio: 12, highlights: ['AI Mastery', 'Entrepreneur Mindset', 'All VIP Audio'], updated: '24 Oct 2026' },
];

const INITIAL_OFFERS = [
  { id: 'OFF-DIWALI', code: 'FESTIVE25', title: 'Festive Bundle Rebate', discount: '25% OFF', validTill: '15 Nov 2026', packages: 'All Active Packages', redemptions: 418, active: true },
  { id: 'OFF-STARTER', code: 'START500', title: 'Starter Launch Promo', discount: '₹500 Flat', validTill: '30 Nov 2026', packages: 'Starter Package', redemptions: 264, active: true },
  { id: 'OFF-UPGRADE', code: 'PROUP15', title: 'Pro Tier Upgrade Offer', discount: '15% OFF', validTill: '10 Dec 2026', packages: 'Pro & Premium', redemptions: 92, active: false },
];

const INITIAL_ACCESS_LOGS = [
  { id: 'ACC-901', user: 'Priya Sharma (USR100234)', pkg: 'Elite Package', ebooksUnlocked: '12 / 12', audioUnlocked: '12 / 12', expiry: 'Lifetime', grantedOn: '28 Oct 2026', enabled: true },
  { id: 'ACC-902', user: 'Rahul Verma (USR100233)', pkg: 'Pro Package', ebooksUnlocked: '8 / 8', audioUnlocked: '8 / 8', expiry: 'Lifetime', grantedOn: '27 Oct 2026', enabled: true },
  { id: 'ACC-903', user: 'Neha Singh (USR100232)', pkg: 'Growth Package', ebooksUnlocked: '5 / 5', audioUnlocked: '5 / 5', expiry: 'Lifetime', grantedOn: '27 Oct 2026', enabled: true },
  { id: 'ACC-904', user: 'Amit Das (USR100231)', pkg: 'Starter Package', ebooksUnlocked: '3 / 3', audioUnlocked: '3 / 3', expiry: 'Suspended', grantedOn: '25 Oct 2026', enabled: false },
];

export function EbookCatalogView({ onToast }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_EBOOKS.filter((item) => {
      if (status !== 'all' && item.status !== status) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    });
  }, [query, status]);

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900">
            EBook Library ({rows.length})
          </h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search EBook title or ID..."
              className="w-full h-9.5 pl-8 pr-3 rounded-xl border border-slate-200 text-[12px] focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div className="w-full sm:w-40">
            <CustomSelect
              value={status}
              onChange={setStatus}
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Published', value: 'Published' },
                { label: 'Draft', value: 'Draft' },
              ]}
              buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-2.5 px-4">ID</th>
              <th className="py-2.5 px-4">Title</th>
              <th className="py-2.5 px-4">Category</th>
              <th className="py-2.5 px-4">Pages</th>
              <th className="py-2.5 px-4">Mapped Packages</th>
              <th className="py-2.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {rows.map((book) => (
              <tr key={book.id} className="hover:bg-indigo-50/30 transition-colors">
                <td className="py-3 px-4 font-bold text-indigo-600">{book.id}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{book.title}</td>
                <td className="py-3 px-4 text-slate-600">{book.category}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{book.pages}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1.5">
                    {book.packages.map((p) => (
                      <span key={p} className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700">
                        {p}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => onToast?.('info', `${book.title} status: ${book.status}`)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                      book.status === 'Published'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-amber-50 text-amber-700 border-amber-200/70'
                    }`}
                  >
                    {book.status}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {rows.map((book) => (
          <div key={book.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold text-indigo-600">{book.id}</span>
                <h4 className="text-[13.5px] font-black text-slate-900">{book.title}</h4>
                <p className="text-[11.5px] text-slate-500">{book.category} · {book.pages} pages</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                {book.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {book.packages.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700">
                  {p}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AudioBookCatalogView() {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_AUDIOBOOKS;
    return INITIAL_AUDIOBOOKS.filter(
      (a) => a.title.toLowerCase().includes(q) || a.narrator.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Headphones className="w-4 h-4" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900">
            Audio Book Catalog ({rows.length})
          </h3>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or narrator..."
            className="w-full h-9.5 pl-8 pr-3 rounded-xl border border-slate-200 text-[12px] focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-2.5 px-4">ID</th>
              <th className="py-2.5 px-4">Audio Title</th>
              <th className="py-2.5 px-4">Narrator</th>
              <th className="py-2.5 px-4">Duration / Episodes</th>
              <th className="py-2.5 px-4">Included In</th>
              <th className="py-2.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {rows.map((audio) => (
              <tr key={audio.id} className="hover:bg-indigo-50/30 transition-colors">
                <td className="py-3 px-4 font-bold text-indigo-600">{audio.id}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{audio.title}</td>
                <td className="py-3 px-4 text-slate-700">{audio.narrator}</td>
                <td className="py-3 px-4 text-slate-600">{audio.duration} · {audio.episodes} tracks</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1.5">
                    {audio.packages.map((p) => (
                      <span key={p} className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700">
                        {p}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    {audio.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {rows.map((audio) => (
          <div key={audio.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-indigo-600">{audio.id}</span>
                <h4 className="text-[13.5px] font-black text-slate-900">{audio.title}</h4>
                <p className="text-[11.5px] text-slate-500">{audio.narrator} · {audio.duration}</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700">
                {audio.status}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {audio.packages.map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-50 text-sky-700">
                  {p}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PackageMappingView({ onToast }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {MAPPING_MATRIX.map((pkg) => (
        <div
          key={pkg.id}
          className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-300 transition-all flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-indigo-600">{pkg.id}</span>
                  <h4 className="text-[15px] font-black text-slate-900">{pkg.name}</h4>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-400">Updated {pkg.updated}</span>
            </div>

            <div className="flex items-center gap-3 mt-3 text-[12px] font-bold">
              <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700">
                {pkg.ebooks} EBooks Linked
              </span>
              <span className="px-3 py-1 rounded-xl bg-sky-50 text-sky-700">
                {pkg.audio} Audio Books Linked
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {pkg.highlights.map((h) => (
                <span key={h} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                  {h}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToast?.('success', `Bundle mapping verified for ${pkg.name}.`)}
            className="w-full py-2 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
          >
            Sync Product Mapping
          </button>
        </div>
      ))}
    </div>
  );
}

export function PricingOffersView({ onToast }) {
  const [offers, setOffers] = useState(INITIAL_OFFERS);

  const toggleOffer = (id) => {
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const next = !o.active;
        onToast?.(next ? 'success' : 'info', `Promo "${o.code}" ${next ? 'activated' : 'paused'}.`);
        return { ...o, active: next };
      })
    );
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Tag className="w-4 h-4" />
        </div>
        <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900">
          Pricing Tiers &amp; Active Offers ({offers.length})
        </h3>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-2.5 px-4">Promo Code</th>
              <th className="py-2.5 px-4">Offer Name</th>
              <th className="py-2.5 px-4">Discount</th>
              <th className="py-2.5 px-4">Applicable To</th>
              <th className="py-2.5 px-4">Valid Till</th>
              <th className="py-2.5 px-4">Redemptions</th>
              <th className="py-2.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {offers.map((o) => (
              <tr key={o.id} className="hover:bg-indigo-50/30 transition-colors">
                <td className="py-3 px-4 font-mono font-bold text-indigo-700">{o.code}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{o.title}</td>
                <td className="py-3 px-4 font-black text-emerald-700">{o.discount}</td>
                <td className="py-3 px-4 text-slate-700">{o.packages}</td>
                <td className="py-3 px-4 text-slate-600">{o.validTill}</td>
                <td className="py-3 px-4 font-bold text-slate-800">{o.redemptions}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleOffer(o.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                      o.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    <Check className="w-3 h-3" /> {o.active ? 'Active' : 'Paused'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {offers.map((o) => (
          <div key={o.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-[11.5px] font-bold text-indigo-700">{o.code}</span>
                <h4 className="text-[13.5px] font-black text-slate-900">{o.title}</h4>
                <p className="text-[11.5px] text-slate-500">{o.packages} · Until {o.validTill}</p>
              </div>
              <span className="font-black text-emerald-700 text-[13px]">{o.discount}</span>
            </div>
            <button
              type="button"
              onClick={() => toggleOffer(o.id)}
              className={`w-full py-1.5 rounded-xl text-[12px] font-bold border cursor-pointer ${
                o.active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {o.active ? 'Active — Tap to Pause' : 'Paused — Tap to Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContentAccessView({ onToast }) {
  const [records, setRecords] = useState(INITIAL_ACCESS_LOGS);

  const toggleAccess = (id) => {
    setRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next = !r.enabled;
        onToast?.(next ? 'success' : 'info', `Content access ${next ? 'restored' : 'paused'} for ${r.user}.`);
        return { ...r, enabled: next, expiry: next ? 'Lifetime' : 'Suspended' };
      })
    );
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-indigo-100/60 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900">
          Member Content Access Permissions ({records.length})
        </h3>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-2.5 px-4">Access ID</th>
              <th className="py-2.5 px-4">Member</th>
              <th className="py-2.5 px-4">Package</th>
              <th className="py-2.5 px-4">EBooks</th>
              <th className="py-2.5 px-4">Audio Books</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-center">Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-indigo-50/30 transition-colors">
                <td className="py-3 px-4 font-bold text-indigo-600">{r.id}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{r.user}</td>
                <td className="py-3 px-4 text-slate-700">{r.pkg}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{r.ebooksUnlocked}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{r.audioUnlocked}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      r.enabled
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-rose-50 text-rose-700 border-rose-200/70'
                    }`}
                  >
                    {r.enabled ? 'Unlocked' : 'Suspended'}
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => toggleAccess(r.id)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                  >
                    {r.enabled ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {r.enabled ? 'Revoke' : 'Restore'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {records.map((r) => (
          <div key={r.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-indigo-600">{r.id}</span>
                <h4 className="text-[13.5px] font-black text-slate-900">{r.user}</h4>
                <p className="text-[11.5px] text-slate-500">{r.pkg} · EBooks {r.ebooksUnlocked} · Audio {r.audioUnlocked}</p>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                  r.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                    : 'bg-rose-50 text-rose-700 border-rose-200/70'
                }`}
              >
                {r.enabled ? 'Unlocked' : 'Suspended'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleAccess(r.id)}
              className="w-full py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[12px] font-bold cursor-pointer"
            >
              {r.enabled ? 'Suspend Content Access' : 'Restore Content Access'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
