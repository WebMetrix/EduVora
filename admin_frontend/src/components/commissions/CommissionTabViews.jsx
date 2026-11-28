import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import {
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  ShieldCheck,
  Search,
  RotateCcw,
  Download,
  Eye,
  Check,
  XCircle,
  X,
  FileText,
  Award,
  Sparkles,
  Edit3,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { isDateWithinRange } from '../../utils/dateFilterUtils';

const OVERVIEW_TREND = [
  { day: '01 Oct', l1: 42800, l2: 18400 },
  { day: '05 Oct', l1: 58200, l2: 24900 },
  { day: '10 Oct', l1: 51600, l2: 22100 },
  { day: '15 Oct', l1: 69400, l2: 29800 },
  { day: '20 Oct', l1: 63900, l2: 27400 },
  { day: '25 Oct', l1: 78500, l2: 33600 },
  { day: '30 Oct', l1: 84200, l2: 36100 },
];

const PACKAGE_EARNINGS = [
  { name: 'Elite', l1: 412000, l2: 176500 },
  { name: 'Pro', l1: 286400, l2: 122800 },
  { name: 'Growth', l1: 164200, l2: 70400 },
  { name: 'Starter', l1: 98400, l2: 42100 },
];

const INITIAL_RULES = [
  { id: 'RULE-ELITE', pkg: 'Elite Package', price: '₹9,999', l1Rate: 20, l2Rate: 7, holdDays: 7, minPayout: '₹500', active: true },
  { id: 'RULE-PRO', pkg: 'Pro Package', price: '₹4,899', l1Rate: 18, l2Rate: 6, holdDays: 7, minPayout: '₹500', active: true },
  { id: 'RULE-GROWTH', pkg: 'Growth Package', price: '₹2,799', l1Rate: 15, l2Rate: 5, holdDays: 5, minPayout: '₹250', active: true },
  { id: 'RULE-STARTER', pkg: 'Starter Package', price: '₹1,199', l1Rate: 12, l2Rate: 4, holdDays: 3, minPayout: '₹250', active: false },
];

const INITIAL_TRANSACTIONS = [
  { id: 'COM202610280546', orderId: 'ORD-202610280954', member: 'Priya Sharma', userId: 'USR100234', sourceUser: 'Aarav Patel', pkg: 'Elite Package', level: 'L1', amount: '₹1,999.80', rate: '20%', date: '28 Oct 2026', status: 'Verified' },
  { id: 'COM202610280545', orderId: 'ORD-202610271630', member: 'Rahul Verma', userId: 'USR100233', sourceUser: 'Meera Nair', pkg: 'Pro Package', level: 'L2', amount: '₹293.94', rate: '6%', date: '27 Oct 2026', status: 'Pending' },
  { id: 'COM202610280544', orderId: 'ORD-202610271410', member: 'Neha Singh', userId: 'USR100232', sourceUser: 'Rohan Das', pkg: 'Growth Package', level: 'L1', amount: '₹419.85', rate: '15%', date: '27 Oct 2026', status: 'Pending' },
  { id: 'COM202610280542', orderId: 'ORD-202610251905', member: 'Suman Roy', userId: 'USR100230', sourceUser: 'Kavya Iyer', pkg: 'Elite Package', level: 'L1', amount: '₹1,999.80', rate: '20%', date: '25 Oct 2026', status: 'Verified' },
  { id: 'COM202610280540', orderId: 'ORD-202610231115', member: 'Rohit Kumar', userId: 'USR100228', sourceUser: 'Devansh Joshi', pkg: 'Pro Package', level: 'L1', amount: '₹881.82', rate: '18%', date: '23 Oct 2026', status: 'Flagged' },
  { id: 'COM202610280538', orderId: 'ORD-202610211610', member: 'Arjun Nair', userId: 'USR100226', sourceUser: 'Ananya Roy', pkg: 'Elite Package', level: 'L2', amount: '₹699.93', rate: '7%', date: '21 Oct 2026', status: 'Pending' },
  { id: 'COM202610280536', orderId: 'ORD-202610190945', member: 'Karan Mehta', userId: 'USR100224', sourceUser: 'Siddharth Rao', pkg: 'Starter Package', level: 'L1', amount: '₹143.88', rate: '12%', date: '19 Oct 2026', status: 'Verified' },
];

const AUDIT_LOGS = [
  { id: 'AUD-20261028-91', timestamp: '28 Oct 2026, 11:42 AM', actor: 'Admin User', role: 'Super Admin', category: 'Adjustment', targetId: 'ADJ202610280134', summary: 'Approved missed L1 credit (+₹999.00) for USR100234', ip: '103.42.188.14' },
  { id: 'AUD-20261028-88', timestamp: '28 Oct 2026, 09:15 AM', actor: 'Finance Ops', role: 'Reviewer', category: 'Verification', targetId: 'COM202610280546', summary: 'Verified L1 payout after Razorpay settlement confirmation', ip: '103.42.188.29' },
  { id: 'AUD-20261027-74', timestamp: '27 Oct 2026, 05:20 PM', actor: 'Admin User', role: 'Super Admin', category: 'Rule Update', targetId: 'RULE-ELITE', summary: 'Confirmed holding period = 7 days for Elite L1/L2 tiers', ip: '103.42.188.14' },
  { id: 'AUD-20261026-63', timestamp: '26 Oct 2026, 03:10 PM', actor: 'Compliance Bot', role: 'System', category: 'Verification', targetId: 'COM202610280540', summary: 'Flagged commission for duplicate device fingerprint review', ip: '127.0.0.1' },
  { id: 'AUD-20261025-52', timestamp: '25 Oct 2026, 06:48 PM', actor: 'Admin User', role: 'Super Admin', category: 'Adjustment', targetId: 'ADJ202610280130', summary: 'Reversed ₹999.00 commission following order cancellation', ip: '103.42.188.14' },
];

const DEFAULT_DATE_RANGE = {
  preset: 'this_month',
  label: 'This Month',
  startDate: new Date(2026, 9, 1),
  endDate: new Date(2026, 9, 31),
};

const TXN_STATUS_STYLES = {
  Verified: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', Icon: Check },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', Icon: Clock },
  Flagged: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', Icon: XCircle },
};

function DashboardStyleKpi({ title, value, sub, icon: Icon, tintClass, iconBgClass }) {
  return (
    <div
      className={`group relative overflow-hidden bg-linear-to-br from-white/95 ${tintClass} backdrop-blur-xl rounded-[14px] sm:rounded-[16px] p-4 sm:p-5 border border-indigo-100/60 shadow-[0_6px_24px_-6px_rgba(79,70,229,0.08)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-8px_rgba(79,70,229,0.16)] transition-all duration-300`}
    >
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-indigo-500/5 group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
      <div className="flex items-center gap-3.5 relative z-10">
        <div
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 border shadow-2xs transition-transform duration-300 group-hover:scale-105 ${iconBgClass}`}
        >
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.1} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] sm:text-[12px] font-semibold text-slate-500 truncate">{title}</p>
          <p className="text-[20px] sm:text-[24px] font-black text-slate-900 tracking-tight leading-tight mt-0.5">
            {value}
          </p>
          {sub && <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

export function CommissionOverviewView({ onNavigateTab }) {
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <DashboardStyleKpi
          title="Total Commissions Paid"
          value="₹13,72,800"
          sub="+14.2% vs last month"
          icon={Wallet}
          tintClass="to-indigo-50/50"
          iconBgClass="bg-indigo-100/80 text-indigo-600 border-indigo-200/70"
        />
        <DashboardStyleKpi
          title="Level 1 Direct Payouts"
          value="₹9,61,000"
          sub="70.0% of total share"
          icon={TrendingUp}
          tintClass="to-emerald-50/45"
          iconBgClass="bg-emerald-100/80 text-emerald-600 border-emerald-200/70"
        />
        <DashboardStyleKpi
          title="Level 2 Network Payouts"
          value="₹4,11,800"
          sub="30.0% of total share"
          icon={Award}
          tintClass="to-sky-50/45"
          iconBgClass="bg-sky-100/80 text-sky-600 border-sky-200/70"
        />
        <DashboardStyleKpi
          title="Pending Verification"
          value="24 Entries"
          sub="₹42,680 awaiting review"
          icon={Clock}
          tintClass="to-amber-50/45"
          iconBgClass="bg-amber-100/80 text-amber-600 border-amber-200/70"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5">
        <div className="xl:col-span-7 bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900">
                Commission Distribution Trend
              </h3>
              <p className="text-[11.5px] sm:text-[12px] font-medium text-slate-500">
                Level 1 vs Level 2 earnings accrued across October 2026
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-indigo-700">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Level 1
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Level 2
              </span>
            </div>
          </div>
          <div className="h-[240px] sm:h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={OVERVIEW_TREND} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="commL1Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="commL2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e0e7ff',
                    boxShadow: '0 10px 25px -5px rgba(79,70,229,0.15)',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="l1" name="Level 1" stroke="#4f46e5" strokeWidth={2.5} fill="url(#commL1Grad)" />
                <Area type="monotone" dataKey="l2" name="Level 2" stroke="#10b981" strokeWidth={2.2} fill="url(#commL2Grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900">
                Payouts by Package Tier
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('rules')}
                className="text-[11.5px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Manage Rules →
              </button>
            </div>
            <div className="h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PACKAGE_EARNINGS} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e0e7ff', fontSize: '12px' }}
                  />
                  <Bar dataKey="l1" name="Level 1" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="l2" name="Level 2" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigateTab('verification')}
              className="px-3 py-2 rounded-xl bg-amber-50/90 hover:bg-amber-100/80 border border-amber-200/80 text-amber-800 text-[12px] font-bold transition-colors cursor-pointer text-center"
            >
              Review 24 Pending
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('adjustments')}
              className="px-3 py-2 rounded-xl bg-indigo-50/90 hover:bg-indigo-100/80 border border-indigo-200/80 text-indigo-700 text-[12px] font-bold transition-colors cursor-pointer text-center"
            >
              View 128 Adjustments
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommissionRulesView({ onToast }) {
  const [rules, setRules] = useState(INITIAL_RULES);
  const [editingRule, setEditingRule] = useState(null);

  const toggleRule = (id) => {
    setRules((prev) =>
      prev.map((rule) => {
        if (rule.id !== id) return rule;
        const nextState = !rule.active;
        onToast?.(
          nextState ? 'success' : 'info',
          `${rule.pkg} commission rule ${nextState ? 'activated' : 'paused'}.`
        );
        return { ...rule, active: nextState };
      })
    );
  };

  const saveRule = (e) => {
    e.preventDefault();
    if (!editingRule) return;
    setRules((prev) => prev.map((r) => (r.id === editingRule.id ? editingRule : r)));
    onToast?.('success', `Updated commission rates for ${editingRule.pkg}.`);
    setEditingRule(null);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <DashboardStyleKpi
          title="Configured Package Tiers"
          value={String(rules.length)}
          sub={`${rules.filter((r) => r.active).length} active tiers`}
          icon={Sparkles}
          tintClass="to-indigo-50/50"
          iconBgClass="bg-indigo-100/80 text-indigo-600 border-indigo-200/70"
        />
        <DashboardStyleKpi
          title="Max Level 1 / Level 2 Split"
          value="20% / 7%"
          sub="Applied on Elite Package"
          icon={TrendingUp}
          tintClass="to-emerald-50/45"
          iconBgClass="bg-emerald-100/80 text-emerald-600 border-emerald-200/70"
        />
        <DashboardStyleKpi
          title="Standard Settlement Hold"
          value="3 – 7 Days"
          sub="Auto-verified post cooling window"
          icon={ShieldCheck}
          tintClass="to-sky-50/45"
          iconBgClass="bg-sky-100/80 text-sky-600 border-sky-200/70"
        />
      </div>

      <div className="bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex items-center justify-between gap-2">
          <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900">
            Package Commission Matrix ({rules.length})
          </h3>
          <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full">
            2-Tier Referral Model
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                <th className="py-2.5 px-4">Rule ID</th>
                <th className="py-2.5 px-4">Package</th>
                <th className="py-2.5 px-4">Price</th>
                <th className="py-2.5 px-4">Level 1 (%)</th>
                <th className="py-2.5 px-4">Level 2 (%)</th>
                <th className="py-2.5 px-4">Hold Window</th>
                <th className="py-2.5 px-4">Min Payout</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-indigo-50/35 transition-colors">
                  <td className="py-2.5 px-4 font-bold text-indigo-700">{rule.id}</td>
                  <td className="py-2.5 px-4 font-bold text-slate-800">{rule.pkg}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{rule.price}</td>
                  <td className="py-2.5 px-4">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                      {rule.l1Rate}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200/70">
                      {rule.l2Rate}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 font-medium">{rule.holdDays} Days</td>
                  <td className="py-2.5 px-4 text-slate-700 font-medium">{rule.minPayout}</td>
                  <td className="py-2.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleRule(rule.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                        rule.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${rule.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {rule.active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setEditingRule({ ...rule })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {rules.map((rule) => (
            <div key={rule.id} className="p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-indigo-600">{rule.id}</span>
                  <h4 className="text-[13.5px] font-black text-slate-900">{rule.pkg} ({rule.price})</h4>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRule(rule.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    rule.active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {rule.active ? 'Active' : 'Paused'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11.5px] bg-slate-50/80 rounded-xl p-2.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">L1 Rate</p>
                  <p className="font-bold text-indigo-700">{rule.l1Rate}%</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">L2 Rate</p>
                  <p className="font-bold text-sky-700">{rule.l2Rate}%</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Hold</p>
                  <p className="font-bold text-slate-800">{rule.holdDays} Days</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingRule({ ...rule })}
                className="w-full py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[12px] font-bold cursor-pointer"
              >
                Edit Tier Rates
              </button>
            </div>
          ))}
        </div>
      </div>

      {editingRule &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <form
              onSubmit={saveRule}
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[16px] font-black text-slate-900">Edit {editingRule.pkg}</h4>
                  <p className="text-[12px] text-slate-500">Adjust L1/L2 percentage splits and holding window</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
                  Level 1 Rate (%)
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={editingRule.l1Rate}
                    onChange={(e) => setEditingRule({ ...editingRule, l1Rate: Number(e.target.value) })}
                    className="h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
                  Level 2 Rate (%)
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={editingRule.l2Rate}
                    onChange={(e) => setEditingRule({ ...editingRule, l2Rate: Number(e.target.value) })}
                    className="h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
                Hold Window (Days)
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={editingRule.holdDays}
                  onChange={(e) => setEditingRule({ ...editingRule, holdDays: Number(e.target.value) })}
                  className="h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}

export function CommissionLedgerView({ mode = 'transactions', onToast }) {
  const isVerification = mode === 'verification';
  const [rows, setRows] = useState(INITIAL_TRANSACTIONS);
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    level: 'all',
    status: isVerification ? 'Pending' : 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [selectedTxn, setSelectedTxn] = useState(null);

  const filtered = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return rows.filter((r) => {
      if (isVerification && r.status === 'Verified' && appliedFilters.status === 'Pending') return false;
      if (appliedFilters.level !== 'all' && r.level !== appliedFilters.level) return false;
      if (appliedFilters.status !== 'all' && r.status !== appliedFilters.status) return false;
      if (q) {
        const hit =
          r.id.toLowerCase().includes(q) ||
          r.orderId.toLowerCase().includes(q) ||
          r.member.toLowerCase().includes(q) ||
          r.userId.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (
        appliedFilters.dateRange?.preset !== 'this_month' &&
        !isDateWithinRange(r.date, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, appliedFilters, isVerification]);

  const updateRowStatus = (id, status) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setSelectedTxn(null);
    onToast?.(status === 'Verified' ? 'success' : 'info', `Commission ${id} marked as ${status}.`);
  };

  const exportCsv = () => {
    const header = ['Commission ID', 'Order ID', 'Member', 'User ID', 'Package', 'Level', 'Amount', 'Status', 'Date'];
    const lines = [
      header.join(','),
      ...filtered.map((r) => [r.id, r.orderId, r.member, r.userId, r.pkg, r.level, r.amount, r.status, r.date].map((v) => `"${v}"`).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isVerification ? 'commission-verification-queue.csv' : 'commission-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('success', `Exported ${filtered.length} records to CSV.`);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <DashboardStyleKpi
          title="Ledger Entries"
          value={String(rows.length)}
          sub="Across L1 & L2 tiers"
          icon={SlidersHorizontal}
          tintClass="to-indigo-50/50"
          iconBgClass="bg-indigo-100/80 text-indigo-600 border-indigo-200/70"
        />
        <DashboardStyleKpi
          title="Verified Payouts"
          value={String(rows.filter((r) => r.status === 'Verified').length)}
          sub="Cleared for wallet release"
          icon={CheckCircle2}
          tintClass="to-emerald-50/45"
          iconBgClass="bg-emerald-100/80 text-emerald-600 border-emerald-200/70"
        />
        <DashboardStyleKpi
          title="Pending Verification"
          value={String(rows.filter((r) => r.status === 'Pending').length)}
          sub="Awaiting cooling / review"
          icon={Clock}
          tintClass="to-amber-50/45"
          iconBgClass="bg-amber-100/80 text-amber-600 border-amber-200/70"
        />
        <DashboardStyleKpi
          title="Flagged Entries"
          value={String(rows.filter((r) => r.status === 'Flagged').length)}
          sub="Compliance hold"
          icon={XCircle}
          tintClass="to-rose-50/45"
          iconBgClass="bg-rose-100/80 text-rose-600 border-rose-200/70"
        />
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedFilters(draftFilters);
        }}
        className="bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] p-3.5 sm:p-4 border border-indigo-100/60 shadow-[0_6px_24px_-6px_rgba(79,70,229,0.08)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
      >
        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Date Range</label>
          <DateRangePicker
            value={draftFilters.dateRange}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, dateRange: val }))}
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Level</label>
          <CustomSelect
            value={draftFilters.level}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, level: val }))}
            options={[
              { value: 'all', label: 'All Levels' },
              { value: 'L1', label: 'Level 1 (Direct)' },
              { value: 'L2', label: 'Level 2 (Indirect)' },
            ]}
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Status</label>
          <CustomSelect
            value={draftFilters.status}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'Verified', label: 'Verified' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Flagged', label: 'Flagged' },
            ]}
          />
        </div>
        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Search</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Commission ID, Order ID, Member..."
              className="w-full h-9.5 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12.5px] focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>
        <div className="lg:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 h-9.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer transition-colors"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => {
              const reset = {
                dateRange: DEFAULT_DATE_RANGE,
                level: 'all',
                status: isVerification ? 'Pending' : 'all',
                search: '',
              };
              setDraftFilters(reset);
              setAppliedFilters(reset);
            }}
            className="h-9.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer inline-flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Table + Mobile Cards */}
      <div className="bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900">
            {isVerification ? `Verification Queue (${filtered.length})` : `Commission Transactions (${filtered.length})`}
          </h3>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                <th className="py-2.5 px-4">Commission ID</th>
                <th className="py-2.5 px-4">Member (User ID)</th>
                <th className="py-2.5 px-4">Order ID</th>
                <th className="py-2.5 px-4">Package</th>
                <th className="py-2.5 px-4">Level</th>
                <th className="py-2.5 px-4">Amount</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold">
                    No matching commission records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const s = TXN_STATUS_STYLES[row.status] || TXN_STATUS_STYLES.Pending;
                  const StatusIcon = s.Icon;
                  return (
                    <tr key={row.id} className="hover:bg-indigo-50/35 transition-colors">
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => setSelectedTxn(row)}
                          className="font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {row.id}
                        </button>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-slate-800">{row.member}</div>
                        <div className="text-[11px] text-slate-500">{row.userId}</div>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-700">{row.orderId}</td>
                      <td className="py-2.5 px-4 text-slate-700">{row.pkg}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            row.level === 'L1'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                              : 'bg-sky-50 text-sky-700 border-sky-200/70'
                          }`}
                        >
                          {row.level} ({row.rate})
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-black text-slate-900">{row.amount}</td>
                      <td className="py-2.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${s.pill}`}>
                          <StatusIcon className="w-3 h-3" /> {row.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedTxn(row)}
                            title="View commission details"
                            className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {isVerification && row.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() => updateRowStatus(row.id, 'Verified')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Verify
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {filtered.map((row) => {
            const s = TXN_STATUS_STYLES[row.status] || TXN_STATUS_STYLES.Pending;
            const StatusIcon = s.Icon;
            return (
              <div key={row.id} className="p-3.5 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedTxn(row)}
                      className="text-[12px] font-bold text-indigo-600"
                    >
                      {row.id}
                    </button>
                    <p className="text-[13.5px] font-black text-slate-900">{row.member} ({row.userId})</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${s.pill}`}>
                    <StatusIcon className="w-3 h-3" /> {row.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px] text-slate-600">
                  <span>{row.pkg} · {row.level} ({row.rate})</span>
                  <span className="font-black text-slate-900">{row.amount}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedTxn(row)}
                    className="flex-1 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[12px] font-bold cursor-pointer"
                  >
                    View Details
                  </button>
                  {isVerification && row.status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => updateRowStatus(row.id, 'Verified')}
                      className="flex-1 py-1.5 rounded-xl bg-emerald-600 text-white text-[12px] font-bold cursor-pointer"
                    >
                      Verify Payout
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedTxn &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[16px] font-black text-slate-900">Commission Entry Details</h4>
                  <p className="text-[12px] font-semibold text-indigo-600">{selectedTxn.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Beneficiary</p>
                  <p className="font-bold text-slate-900">{selectedTxn.member}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.userId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Referred Buyer</p>
                  <p className="font-bold text-slate-900">{selectedTxn.sourceUser}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.orderId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Tier & Package</p>
                  <p className="font-bold text-slate-900">{selectedTxn.level} ({selectedTxn.rate}) · {selectedTxn.pkg}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Commission Amount</p>
                  <p className="font-black text-emerald-700 text-[15px]">{selectedTxn.amount}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                {selectedTxn.status !== 'Verified' && (
                  <button
                    type="button"
                    onClick={() => updateRowStatus(selectedTxn.id, 'Verified')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold cursor-pointer"
                  >
                    Approve & Verify
                  </button>
                )}
                {selectedTxn.status !== 'Flagged' && (
                  <button
                    type="button"
                    onClick={() => updateRowStatus(selectedTxn.id, 'Flagged')}
                    className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12.5px] font-bold cursor-pointer"
                  >
                    Flag for Review
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export function CommissionHistoryView() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AUDIT_LOGS;
    return AUDIT_LOGS.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.targetId.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-[16px] sm:rounded-[18px] border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-600" />
          <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900">
            Commission Audit Logs ({filtered.length})
          </h3>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by Audit ID, target, actor..."
            className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12.5px] focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
              <th className="py-2.5 px-4">Audit ID</th>
              <th className="py-2.5 px-4">Timestamp</th>
              <th className="py-2.5 px-4">Actor</th>
              <th className="py-2.5 px-4">Category</th>
              <th className="py-2.5 px-4">Target Ref</th>
              <th className="py-2.5 px-4">Change Summary</th>
              <th className="py-2.5 px-4">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-indigo-50/35 transition-colors">
                <td className="py-2.5 px-4 font-bold text-indigo-600">{log.id}</td>
                <td className="py-2.5 px-4 text-slate-600">{log.timestamp}</td>
                <td className="py-2.5 px-4">
                  <span className="font-bold text-slate-800">{log.actor}</span>{' '}
                  <span className="text-[11px] text-slate-500">({log.role})</span>
                </td>
                <td className="py-2.5 px-4">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                    {log.category}
                  </span>
                </td>
                <td className="py-2.5 px-4 font-semibold text-slate-700">{log.targetId}</td>
                <td className="py-2.5 px-4 text-slate-700">{log.summary}</td>
                <td className="py-2.5 px-4 font-mono text-[11.5px] text-slate-500">{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {filtered.map((log) => (
          <div key={log.id} className="p-3.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-indigo-600">{log.id}</span>
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                {log.category}
              </span>
            </div>
            <p className="text-[12.5px] font-semibold text-slate-800">{log.summary}</p>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{log.actor} · {log.targetId}</span>
              <span>{log.timestamp}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
