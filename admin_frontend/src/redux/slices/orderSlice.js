import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const toIsoBoundary = (val) => {
  if (!val) return undefined;
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return undefined;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const extractBlobErrorMessage = async (error, fallbackMessage) => {
  let message = error.response?.data?.message;
  if (!message && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      message = JSON.parse(text)?.message;
    } catch {
      // ignore non-JSON blob payload
    }
  }
  return message || fallbackMessage;
};

const buildFilterQueryParams = (params = {}) => ({
  tabMode: params.tabMode || 'orders',
  search: params.search || undefined,
  packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
  status: params.status && params.status !== 'all' ? params.status : undefined,
  paymentMethod: params.paymentMethod && params.paymentMethod !== 'all' ? params.paymentMethod : undefined,
  startDate: toIsoBoundary(params.dateRange?.startDate ?? params.dateRange?.fromDate),
  endDate: toIsoBoundary(params.dateRange?.endDate ?? params.dateRange?.toDate),
});

// Scoped Orders List, Global KPIs, Tab Counts, Packages & Methods
export const fetchOrdersList = createAsyncThunk(
  'order/fetchOrdersList',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/orders', {
        params: {
          ...buildFilterQueryParams(params),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

// Single Order Details + Invoice File Check + Timeline Trail
export const fetchOrderDetails = createAsyncThunk(
  'order/fetchOrderDetails',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/orders/${encodeURIComponent(orderId)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order details');
    }
  }
);

// Update Status (Single / Bulk)
export const updateOrderStatusBulk = createAsyncThunk(
  'order/updateOrderStatusBulk',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/orders/status', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
    }
  }
);

// Generate Invoices for Selected Completed Orders
export const generateOrdersInvoices = createAsyncThunk(
  'order/generateOrdersInvoices',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/orders/generate-invoices', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate invoices');
    }
  }
);

// Export Filtered or Selected Orders CSV
export const exportOrdersCsv = createAsyncThunk(
  'order/exportOrdersCsv',
  async (params = {}, { rejectWithValue }) => {
    try {
      const orderIdsParam =
        Array.isArray(params.orderIds) && params.orderIds.length > 0
          ? params.orderIds.join(',')
          : undefined;
      const response = await api.get('/admin/orders/export', {
        params: {
          ...buildFilterQueryParams(params),
          orderIds: orderIdsParam,
        },
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', params.filename || `${params.tabMode || 'orders'}_export.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { success: true };
    } catch (error) {
      return rejectWithValue(await extractBlobErrorMessage(error, 'Failed to export orders CSV'));
    }
  }
);

// Download real Invoice PDF strictly from stored DB / Repository path
export const downloadOrderInvoicePdf = createAsyncThunk(
  'order/downloadInvoice',
  async ({ numericOrderId, orderId, invoiceNo }, { rejectWithValue }) => {
    try {
      const target = numericOrderId || orderId;
      const response = await api.get(`/admin/orders/${encodeURIComponent(target)}/invoice`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${invoiceNo || orderId || `invoice-${target}`}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { target };
    } catch (error) {
      return rejectWithValue(
        await extractBlobErrorMessage(error, 'Invoice PDF does not exist at the configured path.')
      );
    }
  }
);

// Resend Invoice Email
export const resendOrderInvoiceEmail = createAsyncThunk(
  'order/resendInvoice',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/orders/${encodeURIComponent(orderId)}/resend-invoice`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to resend invoice email');
    }
  }
);

const initialState = {
  orders: [],
  packages: [],
  methods: [],
  stats: {
    total: 0,
    completed: 0,
    pending: 0,
    failed: 0,
    refunded: 0,
  },
  tabCounts: {
    orders: 0,
    invoices: 0,
    refunds: 0,
    history: 0,
    exceptions: 0,
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  selectedOrder: null,
  loading: false,
  detailsLoading: false,
  actionLoading: false,
  downloadingInvoice: false,
  resendingInvoice: false,
  exporting: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
    clearOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrdersList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrdersList.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.orders = p.orders || [];
        state.stats = p.stats || state.stats;
        state.tabCounts = p.tabCounts || state.tabCounts;
        state.packages = p.packages || [];
        state.methods = p.methods || [];
        state.pagination = p.pagination || state.pagination;
      })
      .addCase(fetchOrdersList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOrderDetails.pending, (state) => {
        state.detailsLoading = true;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedOrder = action.payload?.order || null;
      })
      .addCase(fetchOrderDetails.rejected, (state) => {
        state.detailsLoading = false;
      })
      .addCase(updateOrderStatusBulk.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(updateOrderStatusBulk.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(updateOrderStatusBulk.rejected, (state) => {
        state.actionLoading = false;
      })
      .addCase(generateOrdersInvoices.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(generateOrdersInvoices.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(generateOrdersInvoices.rejected, (state) => {
        state.actionLoading = false;
      })
      .addCase(exportOrdersCsv.pending, (state) => {
        state.exporting = true;
      })
      .addCase(exportOrdersCsv.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportOrdersCsv.rejected, (state) => {
        state.exporting = false;
      })
      .addCase(downloadOrderInvoicePdf.pending, (state) => {
        state.downloadingInvoice = true;
      })
      .addCase(downloadOrderInvoicePdf.fulfilled, (state) => {
        state.downloadingInvoice = false;
      })
      .addCase(downloadOrderInvoicePdf.rejected, (state) => {
        state.downloadingInvoice = false;
      })
      .addCase(resendOrderInvoiceEmail.pending, (state) => {
        state.resendingInvoice = true;
      })
      .addCase(resendOrderInvoiceEmail.fulfilled, (state) => {
        state.resendingInvoice = false;
      })
      .addCase(resendOrderInvoiceEmail.rejected, (state) => {
        state.resendingInvoice = false;
      });
  },
});

export const { clearSelectedOrder, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
