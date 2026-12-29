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

const buildFilterParams = (filters = {}) => ({
  startDate: toIsoDateParam(filters.dateRange?.startDate),
  endDate: toIsoDateParam(filters.dateRange?.endDate),
  packageId: filters.packageId && filters.packageId !== 'all' ? filters.packageId : undefined,
  level: filters.level && filters.level !== 'all' ? String(filters.level).replace(/^L/i, '') : undefined,
  status: filters.status && filters.status !== 'all' ? filters.status : undefined,
  type: filters.type && filters.type !== 'all' ? filters.type : undefined,
  search: filters.search?.trim() || undefined,
  page: filters.page || 1,
  limit: filters.limit || 10,
});

// Overview Tab
export const fetchCommissionOverview = createAsyncThunk(
  'commission/fetchOverview',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/overview', {
        params: buildFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch commission overview');
    }
  }
);

// Rules & Configuration Tab
export const fetchCommissionRules = createAsyncThunk(
  'commission/fetchRules',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/rules');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch commission rules');
    }
  }
);

export const saveCommissionRule = createAsyncThunk(
  'commission/saveRule',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/commissions/rules', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save commission rule');
    }
  }
);

export const deleteCommissionRule = createAsyncThunk(
  'commission/deleteRule',
  async (packageIds, { rejectWithValue }) => {
    try {
      const response = await api.delete('/admin/commissions/rules', {
        data: { packageIds },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete commission rule');
    }
  }
);

// Transactions Tab
export const fetchCommissionTransactions = createAsyncThunk(
  'commission/fetchTransactions',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/transactions', {
        params: buildFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch commission transactions');
    }
  }
);

// Verification Tab
export const fetchCommissionVerification = createAsyncThunk(
  'commission/fetchVerification',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/verification', {
        params: buildFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch verification queue');
    }
  }
);

export const updateCommissionVerificationStatus = createAsyncThunk(
  'commission/updateVerificationStatus',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/commissions/verification/status', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update verification status');
    }
  }
);

// Adjustments Tab
export const fetchCommissionAdjustments = createAsyncThunk(
  'commission/fetchAdjustments',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/adjustments', {
        params: buildFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch adjustments');
    }
  }
);

export const createCommissionAdjustment = createAsyncThunk(
  'commission/createAdjustment',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/commissions/adjustments', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create adjustment');
    }
  }
);

// History & Audit Tab
export const fetchCommissionHistory = createAsyncThunk(
  'commission/fetchHistory',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/commissions/history', {
        params: buildFilterParams(filters),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch commission history');
    }
  }
);

const initialState = {
  packages: [],
  overview: {
    kpis: { totalCommission: 0, paidCommission: 0, pendingCommission: 0, adjustedCommission: 0 },
    trendData: [],
    levelSummary: { l1Total: 0, l2Total: 0, l1Pct: '0.0', l2Pct: '0.0' },
    packageBreakdown: [],
    recentTransactions: [],
    loading: false,
  },
  rules: {
    items: [],
    loading: false,
    saving: false,
  },
  transactions: {
    stats: { totalCommission: 0, paidCommission: 0, pendingCommission: 0, adjustedCommission: 0 },
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  verification: {
    stats: { totalRecords: 0, pendingCount: 0, verifiedCount: 0, flaggedCount: 0 },
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    updating: false,
  },
  adjustments: {
    stats: { totalAdjustments: 0, approvedCount: 0, pendingCount: 0, rejectedCount: 0 },
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    creating: false,
  },
  history: {
    stats: { totalCommission: 0, paidCommission: 0, pendingCommission: 0, reversedFailedCommission: 0 },
    items: [],
    auditLogs: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  error: null,
};

const commissionSlice = createSlice({
  name: 'commission',
  initialState,
  reducers: {
    clearCommissionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Overview
      .addCase(fetchCommissionOverview.pending, (state) => {
        state.overview.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionOverview.fulfilled, (state, action) => {
        state.overview.loading = false;
        if (action.payload?.success) {
          state.overview.kpis = action.payload.kpis || state.overview.kpis;
          state.overview.trendData = action.payload.trendData || [];
          state.overview.levelSummary = action.payload.levelSummary || state.overview.levelSummary;
          state.overview.packageBreakdown = action.payload.packageBreakdown || [];
          state.overview.recentTransactions = action.payload.recentTransactions || [];
          if (Array.isArray(action.payload.packages) && action.payload.packages.length > 0) {
            state.packages = action.payload.packages;
          }
        }
      })
      .addCase(fetchCommissionOverview.rejected, (state, action) => {
        state.overview.loading = false;
        state.error = action.payload;
      })

      // Rules
      .addCase(fetchCommissionRules.pending, (state) => {
        state.rules.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionRules.fulfilled, (state, action) => {
        state.rules.loading = false;
        if (action.payload?.success) {
          state.rules.items = action.payload.rules || [];
          if (Array.isArray(action.payload.packages)) {
            state.packages = action.payload.packages;
          }
        }
      })
      .addCase(fetchCommissionRules.rejected, (state, action) => {
        state.rules.loading = false;
        state.error = action.payload;
      })
      .addCase(saveCommissionRule.pending, (state) => {
        state.rules.saving = true;
      })
      .addCase(saveCommissionRule.fulfilled, (state, action) => {
        state.rules.saving = false;
        if (action.payload?.success && Array.isArray(action.payload.rules)) {
          state.rules.items = action.payload.rules;
        }
      })
      .addCase(saveCommissionRule.rejected, (state, action) => {
        state.rules.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteCommissionRule.fulfilled, (state, action) => {
        if (action.payload?.success && Array.isArray(action.payload.rules)) {
          state.rules.items = action.payload.rules;
        }
      })
      .addCase(deleteCommissionRule.rejected, (state, action) => {
        state.error = action.payload || 'Failed to delete commission rule';
      })

      // Transactions
      .addCase(fetchCommissionTransactions.pending, (state) => {
        state.transactions.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionTransactions.fulfilled, (state, action) => {
        state.transactions.loading = false;
        if (action.payload?.success) {
          state.transactions.stats = action.payload.stats || state.transactions.stats;
          state.transactions.items = action.payload.transactions || [];
          state.transactions.pagination = action.payload.pagination || state.transactions.pagination;
        }
      })
      .addCase(fetchCommissionTransactions.rejected, (state, action) => {
        state.transactions.loading = false;
        state.error = action.payload;
      })

      // Verification
      .addCase(fetchCommissionVerification.pending, (state) => {
        state.verification.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionVerification.fulfilled, (state, action) => {
        state.verification.loading = false;
        if (action.payload?.success) {
          state.verification.stats = action.payload.stats || state.verification.stats;
          state.verification.items = action.payload.records || [];
          state.verification.pagination = action.payload.pagination || state.verification.pagination;
        }
      })
      .addCase(fetchCommissionVerification.rejected, (state, action) => {
        state.verification.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCommissionVerificationStatus.pending, (state) => {
        state.verification.updating = true;
      })
      .addCase(updateCommissionVerificationStatus.fulfilled, (state) => {
        state.verification.updating = false;
      })
      .addCase(updateCommissionVerificationStatus.rejected, (state, action) => {
        state.verification.updating = false;
        state.error = action.payload;
      })

      // Adjustments
      .addCase(fetchCommissionAdjustments.pending, (state) => {
        state.adjustments.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionAdjustments.fulfilled, (state, action) => {
        state.adjustments.loading = false;
        if (action.payload?.success) {
          state.adjustments.stats = action.payload.stats || state.adjustments.stats;
          state.adjustments.items = action.payload.adjustments || [];
          state.adjustments.pagination = action.payload.pagination || state.adjustments.pagination;
        }
      })
      .addCase(fetchCommissionAdjustments.rejected, (state, action) => {
        state.adjustments.loading = false;
        state.error = action.payload;
      })
      .addCase(createCommissionAdjustment.pending, (state) => {
        state.adjustments.creating = true;
      })
      .addCase(createCommissionAdjustment.fulfilled, (state) => {
        state.adjustments.creating = false;
      })
      .addCase(createCommissionAdjustment.rejected, (state, action) => {
        state.adjustments.creating = false;
        state.error = action.payload;
      })

      // History
      .addCase(fetchCommissionHistory.pending, (state) => {
        state.history.loading = true;
        state.error = null;
      })
      .addCase(fetchCommissionHistory.fulfilled, (state, action) => {
        state.history.loading = false;
        if (action.payload?.success) {
          state.history.stats = action.payload.stats || state.history.stats;
          state.history.items = action.payload.history || [];
          state.history.auditLogs = action.payload.auditLogs || [];
          state.history.pagination = action.payload.pagination || state.history.pagination;
        }
      })
      .addCase(fetchCommissionHistory.rejected, (state, action) => {
        state.history.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCommissionError } = commissionSlice.actions;
export default commissionSlice.reducer;
