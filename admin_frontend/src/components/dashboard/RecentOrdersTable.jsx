import React, { useState } from 'react';
import { ShoppingCart, Calendar, Package } from 'lucide-react';
import OrderDetailsModal from './OrderDetailsModal';

const renderCompactDate = (dateStr) => {
  const parts = String(dateStr || '').trim().split(/\s+/);
  if (parts.length < 3) return dateStr;
  return (
    <span className="leading-tight">
      <span className="block 2xl:inline">{parts[0]} {parts[1]} </span>
      <span className="block 2xl:inline">{parts.slice(2).join(' ')}</span>
    </span>
  );
};

export default function RecentOrdersTable({ orders = [], loading = false, onViewAll }) {
  const [selectedOrder, setSelectedOrder] = useState(null);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 lg:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
      {/* Decorative hover gradient flare */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:bg-indigo-400/20 transition-colors duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-2.5 sm:mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <h3 className="text-[14.5px] sm:text-[15px] font-extrabold text-slate-900 tracking-tight">
            Recent Orders
          </h3>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11.5px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer focus:outline-none"
          >
            View All
          </button>
        )}
      </div>

      {/* Desktop View Table */}
      <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar flex-1">
        <table className="w-full text-left text-[11px] 2xl:text-[12px]">
          <thead>
            <tr className="border-b border-slate-200/60 text-slate-400 font-bold">
              <th className="py-2 px-1 2xl:px-1.5 font-semibold text-center whitespace-nowrap">#</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold whitespace-nowrap">Order ID</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold whitespace-nowrap">User Name</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold whitespace-nowrap">Package</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold whitespace-nowrap">Amount</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold whitespace-nowrap">Date</th>
              <th className="py-2 px-1 2xl:px-1.5 font-semibold text-center whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100/30">
            {loading && orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">
                  Loading recent orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">
                  No orders found in the selected range.
                </td>
              </tr>
            ) : (
              orders.map((order, idx) => (
                <tr
                  key={order.numericOrderId || order.orderId || idx}
                  onClick={() => setSelectedOrder(order)}
                  className="group border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                >
                  <td className="py-2 px-1 2xl:px-1.5 text-slate-400 font-medium text-center rounded-l-xl whitespace-nowrap">
                    {order.id || idx + 1}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors tracking-tight leading-tight max-w-[96px] 2xl:max-w-none break-all 2xl:break-normal 2xl:whitespace-nowrap">
                    {order.orderId}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 font-bold text-slate-900 group-hover:text-indigo-950 transition-colors leading-tight">
                    {order.userName}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 text-slate-600 font-semibold whitespace-nowrap">
                    {order.package}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 font-black text-slate-900 whitespace-nowrap">
                    {order.amount}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 text-slate-500 font-medium">
                    {renderCompactDate(order.date)}
                  </td>
                  <td className="py-2 px-1 2xl:px-1.5 text-center rounded-r-xl whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border inline-flex items-center whitespace-nowrap shadow-2xs transition-transform duration-300 group-hover:scale-105 ${
                        order.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                          : order.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                            : 'bg-rose-50 text-rose-700 border-rose-200/60'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="relative z-10 flex flex-col gap-2.5 md:hidden">
        {loading && orders.length === 0 ? (
          <div className="py-6 text-center text-[12px] text-slate-400 font-semibold">
            Loading recent orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="py-6 text-center text-[12px] text-slate-400 font-semibold">
            No orders found in the selected range.
          </div>
        ) : (
          orders.map((order, idx) => (
            <div
              key={order.numericOrderId || order.orderId || idx}
              onClick={() => setSelectedOrder(order)}
              className="group p-3 sm:p-4 flex flex-col gap-2.5 bg-white/60 border border-indigo-100/50 rounded-2xl hover:bg-white hover:shadow-lg hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer relative z-10"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-extrabold text-indigo-900/80 group-hover:text-indigo-600 transition-colors leading-tight">
                    {order.orderId}
                  </span>
                  <span className="text-[12.5px] font-bold text-slate-900 group-hover:text-indigo-950 transition-colors truncate">
                    {order.userName}
                  </span>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-transform duration-300 group-hover:scale-105 ${
                    order.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                      : order.status === 'Pending'
                        ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                        : 'bg-rose-50 text-rose-700 border-rose-200/60'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100 text-[11px] items-center">
                <div className="flex items-center gap-1 text-slate-600 truncate">
                  <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-700 truncate">{order.package}</span>
                </div>
                <div className="text-center font-black text-slate-900">{order.amount}</div>
                <div className="flex items-center gap-1 text-slate-500 justify-end text-[10.5px]">
                  <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{order.date}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Order Details Modal */}
      <OrderDetailsModal
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
