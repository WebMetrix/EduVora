import React, { useState } from 'react';
import { Calendar, Download, Filter, ChevronLeft, ChevronRight, MoreHorizontal, ArrowDownToLine, ArrowUpFromLine, Clock, Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import { exportToExcel } from '../../utils/excelExport';
import CustomSelect from '../common/CustomSelect';

const cleanDescription = (raw = '') => {
  const str = String(raw || '').trim();
  const wadj = str.match(/^\[WADJ\|[^\]]*\]\s*(.*)$/);
  if (wadj) return wadj[1] || 'Wallet Adjustment';
  const adj = str.match(/^\[ADJ\|[^\]]*\]\s*(.*)$/);
  if (adj) return adj[1] || 'Commission Adjustment';
  return str;
};

export default function WalletTransactions({ t, loading, transactions }) {
  const [page, setPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const itemsPerPage = 7;

  const allTransactions = transactions || [];

  const getFilteredData = () => {
    let filtered = [...allTransactions];

    // Type Filter
    if (typeFilter) {
      if (typeFilter === 'Received') {
        filtered = filtered.filter(row => {
          const lowerType = row.Type?.toLowerCase() || '';
          return lowerType.includes('commission') || lowerType.includes('received') || lowerType.includes('credit');
        });
      } else if (typeFilter === 'Withdrawal') {
        filtered = filtered.filter(row => {
          const lowerType = row.Type?.toLowerCase() || '';
          return lowerType.includes('withdraw') || lowerType.includes('debit') || lowerType.includes('payout');
        });
      }
    }

    // Date Filter
    if (dateFilter) {
      const now = new Date();
      filtered = filtered.filter(row => {
        const rowDate = new Date(row.Date);
        if (dateFilter === 'today') {
          return rowDate.toDateString() === now.toDateString();
        }
        if (dateFilter === 'week') {
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return rowDate >= oneWeekAgo;
        }
        if (dateFilter === 'month') {
          const oneMonthAgo = new Date();
          oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
          return rowDate >= oneMonthAgo;
        }
        return true;
      });
    }

    return filtered;
  };

  const filteredTransactions = getFilteredData();

  const handleExport = async () => {
    try {
      const columns = [
        { header: t('earnings.wallet.transactions.exportColumns.transactionId'), key: 'TransactionId', width: 15 },
        { header: t('earnings.wallet.transactions.exportColumns.date'), key: 'Date', width: 25, format: (item) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date(item.Date)) },
        { header: t('earnings.wallet.transactions.exportColumns.type'), key: 'Type', width: 20 },
        { header: t('earnings.wallet.transactions.exportColumns.description'), key: 'Description', width: 40, format: (item) => cleanDescription(item.Description) },
        { header: t('earnings.wallet.transactions.exportColumns.amount'), key: 'Amount', width: 15, format: (item) => `Rs. ${item.Amount}` },
        { header: t('earnings.wallet.transactions.exportColumns.status'), key: 'Status', width: 15 }
      ];

      await exportToExcel({
        data: filteredTransactions,
        columns: columns,
        fileName: t('earnings.wallet.transactions.exportFile')
      });
      toast.success(t('payouts.export.successToast'));
    } catch (err) {
      toast.error(err?.message || t('payouts.export.errorToast'));
    }
  };

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage) || 1;
  const currentData = filteredTransactions.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Reset page when filters change
  React.useEffect(() => {
    setPage(1);
  }, [dateFilter, typeFilter]);

  const getTypeRender = (type) => {
    const lowerType = type?.toLowerCase() || '';
    if (lowerType.includes('commission') || lowerType.includes('received') || lowerType.includes('credit')) {
      return (
        <div className="flex items-center gap-2 text-[13px] font-bold text-slate-700">
          <div className="w-6 h-6 rounded-full bg-emerald-100/50 flex items-center justify-center">
            <ArrowDownToLine className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          {t('earnings.wallet.transactions.received')}
        </div>
      );
    } else if (lowerType.includes('withdraw') || lowerType.includes('debit') || lowerType.includes('payout')) {
      return (
        <div className="flex items-center gap-2 text-[13px] font-bold text-slate-700">
          <div className="w-6 h-6 rounded-full bg-red-100/50 flex items-center justify-center">
            <ArrowUpFromLine className="w-3.5 h-3.5 text-red-500" />
          </div>
          {t('earnings.wallet.transactions.withdrawal')}
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2 text-[13px] font-bold text-slate-700">
          <div className="w-6 h-6 rounded-full bg-slate-100/50 flex items-center justify-center">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
          </div>
          {type || t('earnings.wallet.transactions.pending')}
        </div>
      );
    }
  };

  const getAmountStyle = (type) => {
    const lowerType = type?.toLowerCase() || '';
    if (lowerType.includes('commission') || lowerType.includes('received') || lowerType.includes('credit')) {
      return 'text-emerald-600';
    } else if (lowerType.includes('withdraw') || lowerType.includes('debit') || lowerType.includes('payout')) {
      return 'text-red-500';
    }
    return 'text-slate-700';
  };

  const getAmountPrefix = (type) => {
    const lowerType = type?.toLowerCase() || '';
    if (lowerType.includes('commission') || lowerType.includes('received') || lowerType.includes('credit')) {
      return '+';
    } else if (lowerType.includes('withdraw') || lowerType.includes('debit') || lowerType.includes('payout')) {
      return '-';
    }
    return '';
  };

  const getStatusStyle = (status) => {
    return status === 'Completed' || status === 'Credited'
      ? 'bg-emerald-100/60 text-emerald-700 border-emerald-200/50'
      : 'bg-orange-100/60 text-orange-700 border-orange-200/50';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  return (
    <div id="recent-transactions" className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col h-full 2xl:col-span-2 group/card transition-shadow duration-300 hover:shadow-md hover:border-indigo-200">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover/card:bg-indigo-400/20 transition-colors duration-700" />

      <div className="p-5 pb-0 mb-5">
        <h2 className="text-[18px] font-extrabold text-[#1a1446] mb-5 relative z-10">{t('earnings.wallet.transactions.title')}</h2>

        {/* Filters */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-20">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
            {/* Time Filters (Pill Style) */}
            <div className="flex items-center p-1.5 bg-white/60 backdrop-blur-md border border-slate-200 rounded-xl w-full lg:w-auto overflow-x-auto shrink-0 shadow-sm [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
              <button
                onClick={() => setDateFilter('')}
                className={`px-4 py-1.5 rounded-lg text-[13px] font-bold whitespace-nowrap transition-all duration-300 ${dateFilter === '' ? 'bg-[#4f3bf3] text-white shadow-md' : 'text-slate-500 hover:text-[#4f3bf3] hover:bg-white'}`}
              >
                {t('earnings.history.filters.allTime')}
              </button>
              {['today', 'week', 'month'].map(f => (
                <button
                  key={f}
                  onClick={() => setDateFilter(f)}
                  className={`px-4 py-1.5 rounded-lg text-[13px] font-bold whitespace-nowrap transition-all duration-300 ${dateFilter === f ? 'bg-[#4f3bf3] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5' : 'text-slate-500 hover:text-[#4f3bf3] hover:bg-white hover:shadow-sm hover:-translate-y-0.5'}`}
                >
                  {f === 'today' ? t('earnings.history.filters.today') : f === 'week' ? t('earnings.history.filters.thisWeek') : t('earnings.history.filters.thisMonth')}
                </button>
              ))}
            </div>

            {/* Type Dropdown */}
            <div className="w-full sm:w-auto">
              <CustomSelect
                options={[
                  { label: t('earnings.history.filters.allTypes'), value: '' },
                  { label: t('earnings.wallet.transactions.received'), value: 'Received' },
                  { label: t('earnings.wallet.transactions.withdrawal'), value: 'Withdrawal' },
                ]}
                value={typeFilter}
                onChange={(val) => { setTypeFilter(val); setPage(1); }}
                disabled={loading}
                buttonClassName="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm w-full sm:w-auto min-w-[140px]"
                textClassName="text-[13px] font-bold text-slate-700"
                iconClassName="w-4 h-4 text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 w-full xl:w-auto">
            <button
              onClick={handleExport}
              disabled={loading || filteredTransactions.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-[13px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 hover:shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              {t('earnings.history.filters.export')}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto w-full relative z-10 min-h-[300px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/90 backdrop-blur-md shadow-sm">
            <tr>
              <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap">{t('earnings.wallet.transactions.table.dateTime')}</th>
              <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap">{t('earnings.wallet.transactions.table.type')}</th>
              <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap">{t('earnings.wallet.transactions.table.description')}</th>
              <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap">{t('earnings.wallet.transactions.table.amount')}</th>
              <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap">{t('earnings.wallet.transactions.table.status')}</th>
              {/* <th className="px-3 2xl:px-4 py-4 text-[13px] font-extrabold text-slate-600 uppercase tracking-wider whitespace-nowrap text-center">{t('earnings.transactions.action')}</th> */}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="border-b border-indigo-100/30">
                  <td colSpan="5" className="px-3 py-4">
                    <div className="h-6 bg-slate-100 rounded animate-pulse w-full" />
                  </td>
                </tr>
              ))
            ) : currentData.length > 0 ? (
              currentData.map((row, idx) => (
                <tr key={row.TransactionId || idx} className="group border-b last:border-b-0 border-indigo-100/30 hover:bg-slate-50/50 hover:shadow-sm hover:-translate-y-0.5 relative transition-all duration-300 cursor-pointer">
                  <td className="px-3 2xl:px-4 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-extrabold text-[#1a1446] group-hover:text-[#4f3bf3] transition-colors">{new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(row.Date))}</span>
                      <span className="text-[12px] font-semibold text-slate-500">{new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date(row.Date))}</span>
                    </div>
                  </td>
                  <td className="px-3 2xl:px-4 py-4 whitespace-nowrap">
                    {getTypeRender(row.Type)}
                  </td>
                  <td className="px-3 2xl:px-4 py-4">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-[#1a1446] leading-tight">{cleanDescription(row.Description)}</span>
                      {row.Remark && <span className="text-[12px] font-semibold text-slate-500 mt-0.5">{row.Remark}</span>}
                    </div>
                  </td>
                  <td className="px-3 2xl:px-4 py-4 whitespace-nowrap">
                    <span className={`text-[14px] font-extrabold ${getAmountStyle(row.Type)}`}>
                      {getAmountPrefix(row.Type)} {formatCurrency(row.Amount)}
                    </span>
                  </td>
                  <td className="px-3 2xl:px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold border shadow-sm ${getStatusStyle(row.Status)}`}>
                      {row.Status}
                    </span>
                  </td>
                  {/* Action column hidden for now 
                  <td className="px-3 2xl:px-4 py-4 align-middle whitespace-nowrap">
                    <div className="flex justify-center">
                      <button className="flex items-center justify-center p-1.5 border border-slate-200 rounded-lg text-slate-400 hover:text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50 transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-3 py-10 text-center text-[13px] font-semibold text-slate-400">
                  {t('earnings.transactions.noTransactions')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="block lg:hidden w-full space-y-4 relative z-10 p-4 lg:p-6 pt-0 mt-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-40 bg-slate-100 rounded-2xl animate-pulse" />
          ))
        ) : currentData.length > 0 ? (
          currentData.map((row, idx) => (
            <div key={row.TransactionId || idx} className="group p-4 flex flex-col gap-3 bg-slate-50/50 border border-indigo-100/30 rounded-2xl hover:bg-white hover:shadow-md hover:border-indigo-200 transition-all duration-300 cursor-pointer">
              <div className="flex justify-between items-start mb-1">
                <div className="flex flex-col">
                  <span className={`text-[15px] font-extrabold ${getAmountStyle(row.Type)}`}>{getAmountPrefix(row.Type)} {formatCurrency(row.Amount)}</span>
                  <span className="text-[13px] font-bold text-[#1a1446] mt-1">{cleanDescription(row.Description)}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shadow-sm ${getStatusStyle(row.Status)}`}>
                  {row.Status}
                </span>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-slate-200/60">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-semibold text-slate-500">{t('earnings.wallet.transactions.table.type')}</span>
                  {getTypeRender(row.Type)}
                </div>
                {row.Remark && (
                  <div className="flex justify-between items-center">
                    <span className="text-[12px] font-semibold text-slate-500">{t('earnings.transactions.details')}</span>
                    <span className="text-[12px] font-semibold text-slate-600">{row.Remark}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-semibold text-slate-500">{t('earnings.wallet.transactions.table.dateTime')}</span>
                  <span className="text-[12px] font-extrabold text-[#1a1446]">{new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(row.Date))}, {new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date(row.Date))}</span>
                </div>
                {/* View Details hidden for now
                <div className="flex justify-center mt-2">
                  <button className="flex items-center justify-center gap-1.5 w-full py-2 bg-slate-50 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all">
                    <Eye className="w-3.5 h-3.5" />
                    {t('earnings.transactions.viewDetailsAction')}
                  </button>
                </div>
                */}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-[13px] font-semibold text-slate-400">
            {t('earnings.transactions.noTransactions')}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredTransactions.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 lg:p-6 border-t border-slate-100 relative z-10 bg-slate-50/50 mt-auto">
          <p className="text-[13px] font-medium text-slate-500">
            {t('earnings.wallet.transactions.showing', {
              start: (page - 1) * itemsPerPage + 1,
              end: Math.min(page * itemsPerPage, filteredTransactions.length),
              total: filteredTransactions.length
            })}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-50"
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button className="w-8 h-8 rounded-lg flex items-center justify-center border-2 border-indigo-600 bg-indigo-50 text-indigo-600 font-bold text-[13px] shadow-sm">
              {page}
            </button>

            <button
              className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-50"
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
