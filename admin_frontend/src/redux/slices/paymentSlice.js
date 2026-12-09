import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const toIsoDateParam = (val) => {
  if (!val) return undefined;
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return undefined;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const buildPaymentFilterParams = (filters = {}) => ({
  startDate: toIsoDateParam(filters.dateRange?.startDate),
  endDate: toIsoDateParam(filters.dateRange?.endDate),
  packageId: filters.packageId && filters.packageId !== 'all' ? filters.packageId : undefined,
  paymentMethod: filters.paymentMethod && filters.paymentMethod !== 'all' ? filters.paymentMethod : undefined,
  refundMethod: filters.refundMethod && filters.refundMethod !== 'all' ? filters.refundMethod : undefined,
  status: filters.status && filters.status !== 'all' ? filters.status : undefined,
  tabMode: filters.tabMode || undefined,
  search: filters.search?.trim() || undefined,
  page: filters.page || 1,
  limit: filters.limit || 10,
});

// Overview Tab
export const fetchPaymentOverview = createAsyncThunk(
  'payment/fetchOverview',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/payments/overview', {
        params: buildPaymentFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment overview');
    }
  }
);

// Transactions / Verification / Reconciliation / Webhooks Tabs
export const fetchPaymentTransactions = createAsyncThunk(
  'payment/fetchTransactions',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/payments/transactions', {
        params: buildPaymentFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment transactions');
    }
  }
);

// Single Payment Details & Order Trail
export const fetchPaymentDetails = createAsyncThunk(
  'payment/fetchDetails',
  async (paymentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment details');
    }
  }
);

// Verify / Reconcile / Mark Status
export const updatePaymentStatus = createAsyncThunk(
  'payment/updateStatus',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/payments/status', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update payment status');
    }
  }
);

// Refund Management Tab
export const fetchPaymentRefunds = createAsyncThunk(
  'payment/fetchRefunds',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/payments/refunds', {
        params: buildPaymentFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment refunds');
    }
  }
);

export const initiatePaymentRefund = createAsyncThunk(
  'payment/initiateRefund',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/payments/refunds', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to initiate refund request');
    }
  }
);

// Update Refund Status
export const updateRefundStatus = createAsyncThunk(
  'payment/updateRefundStatus',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/payments/refunds/status', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update refund status');
    }
  }
);

// Download real Invoice PDF stored on server/repository
export const downloadPaymentInvoice = createAsyncThunk(
  'payment/downloadInvoice',
  async ({ paymentId, invoiceNo, orderId }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/payments/${paymentId}/invoice`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${invoiceNo || orderId || `invoice-${paymentId}`}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { paymentId };
    } catch (error) {
      let message = error.response?.data?.message;
      if (!message && error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          message = JSON.parse(text)?.message;
        } catch {
          // ignore non-JSON blob payload
        }
      }
      return rejectWithValue(message || 'Invoice PDF file not found on server.');
    }
  }
);

// Resend Invoice Email to Customer
export const resendPaymentInvoice = createAsyncThunk(
  'payment/resendInvoice',
  async (paymentId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/payments/${paymentId}/resend-invoice`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to resend invoice email');
    }
  }
);

const initialState = {
  packages: [],
  methods: [],
  downloadingInvoice: false,
  resendingInvoice: false,
  overview: {
    kpis: {
      totalTransactions: 0,
      totalPaymentAmount: 0,
      successfulCount: 0,
      successfulPct: '0.0%',
      pendingCount: 0,
      pendingPct: '0.0%',
      failedCount: 0,
      failedPct: '0.0%',
      refundedCount: 0,
      refundedAmount: 0,
      deltas: {},
    },
    trendData: [],
    methodBreakdown: [],
    packageBreakdown: [],
    recentPayments: [],
    loading: false,
  },
  transactions: {
    stats: {
      totalTransactions: 0,
      successfulCount: 0,
      successfulPct: '0.0%',
      pendingCount: 0,
      pendingPct: '0.0%',
      failedCount: 0,
      failedPct: '0.0%',
      refundedCount: 0,
      refundedPct: '0.0%',
    },
    items: [],
    eligiblePayments: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    updating: false,
  },
  selectedPayment: null,
  detailsLoading: false,
  refunds: {
    stats: {
      totalRefunds: 0,
      refundedCount: 0,
      refundedPct: '0.0%',
      inProgressCount: 0,
      inProgressPct: '0.0%',
      rejectedCount: 0,
      rejectedPct: '0.0%',
      requestedCount: 0,
      requestedPct: '0.0%',
    },
    items: [],
    eligiblePayments: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
  },
  error: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    clearSelectedPayment: (state) => {
      state.selectedPayment = null;
    },
    clearPaymentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Overview
      .addCase(fetchPaymentOverview.pending, (state) => {
        state.overview.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentOverview.fulfilled, (state, action) => {
        state.overview.loading = false;
        if (action.payload?.success) {
          state.overview.kpis = action.payload.kpis || state.overview.kpis;
          state.overview.trendData = action.payload.trendData || [];
          state.overview.methodBreakdown = action.payload.methodBreakdown || [];
          state.overview.packageBreakdown = action.payload.packageBreakdown || [];
          state.overview.recentPayments = action.payload.recentPayments || [];
          if (Array.isArray(action.payload.packages) && action.payload.packages.length > 0) {
            state.packages = action.payload.packages;
          }
          if (Array.isArray(action.payload.methods)) {
            state.methods = action.payload.methods;
          }
        }
      })
      .addCase(fetchPaymentOverview.rejected, (state, action) => {
        state.overview.loading = false;
        state.error = action.payload;
      })

      // Transactions / Verification / Reconciliation / Webhooks
      .addCase(fetchPaymentTransactions.pending, (state) => {
        state.transactions.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentTransactions.fulfilled, (state, action) => {
        state.transactions.loading = false;
        if (action.payload?.success) {
          state.transactions.stats = action.payload.stats || state.transactions.stats;
          state.transactions.items = action.payload.transactions || [];
          state.transactions.pagination = action.payload.pagination || state.transactions.pagination;
          if (Array.isArray(action.payload.packages) && action.payload.packages.length > 0) {
            state.packages = action.payload.packages;
          }
          if (Array.isArray(action.payload.methods) && action.payload.methods.length > 0) {
            state.methods = action.payload.methods;
          }
        }
      })
      .addCase(fetchPaymentTransactions.rejected, (state, action) => {
        state.transactions.loading = false;
        state.error = action.payload;
      })

      // Single Payment Details
      .addCase(fetchPaymentDetails.pending, (state) => {
        state.detailsLoading = true;
      })
      .addCase(fetchPaymentDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        if (action.payload?.success) {
          state.selectedPayment = action.payload.payment || null;
        }
      })
      .addCase(fetchPaymentDetails.rejected, (state, action) => {
        state.detailsLoading = false;
        state.error = action.payload;
      })

      // Verify / Reconcile / Status Update
      .addCase(updatePaymentStatus.pending, (state) => {
        state.transactions.updating = true;
      })
      .addCase(updatePaymentStatus.fulfilled, (state) => {
        state.transactions.updating = false;
      })
      .addCase(updatePaymentStatus.rejected, (state, action) => {
        state.transactions.updating = false;
        state.error = action.payload;
      })

      // Refunds List
      .addCase(fetchPaymentRefunds.pending, (state) => {
        state.refunds.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentRefunds.fulfilled, (state, action) => {
        state.refunds.loading = false;
        if (action.payload?.success) {
          state.refunds.stats = action.payload.stats || state.refunds.stats;
          state.refunds.items = action.payload.refunds || [];
          state.refunds.eligiblePayments = action.payload.eligiblePayments || [];
          state.refunds.pagination = action.payload.pagination || state.refunds.pagination;
          if (Array.isArray(action.payload.packages) && action.payload.packages.length > 0) {
            state.packages = action.payload.packages;
          }
          if (Array.isArray(action.payload.methods) && action.payload.methods.length > 0) {
            state.methods = action.payload.methods;
          }
        }
      })
      .addCase(fetchPaymentRefunds.rejected, (state, action) => {
        state.refunds.loading = false;
        state.error = action.payload;
      })

      // Initiate / Update Refund
      .addCase(initiatePaymentRefund.pending, (state) => {
        state.refunds.saving = true;
      })
      .addCase(initiatePaymentRefund.fulfilled, (state) => {
        state.refunds.saving = false;
      })
      .addCase(initiatePaymentRefund.rejected, (state, action) => {
        state.refunds.saving = false;
        state.error = action.payload;
      })
      .addCase(updateRefundStatus.pending, (state) => {
        state.refunds.saving = true;
      })
      .addCase(updateRefundStatus.fulfilled, (state) => {
        state.refunds.saving = false;
      })
      .addCase(updateRefundStatus.rejected, (state, action) => {
        state.refunds.saving = false;
        state.error = action.payload;
      })
      .addCase(downloadPaymentInvoice.pending, (state) => {
        state.downloadingInvoice = true;
      })
      .addCase(downloadPaymentInvoice.fulfilled, (state) => {
        state.downloadingInvoice = false;
      })
      .addCase(downloadPaymentInvoice.rejected, (state, action) => {
        state.downloadingInvoice = false;
        state.error = action.payload;
      })
      .addCase(resendPaymentInvoice.pending, (state) => {
        state.resendingInvoice = true;
      })
      .addCase(resendPaymentInvoice.fulfilled, (state) => {
        state.resendingInvoice = false;
      })
      .addCase(resendPaymentInvoice.rejected, (state, action) => {
        state.resendingInvoice = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedPayment, clearPaymentError } = paymentSlice.actions;
export default paymentSlice.reducer;
