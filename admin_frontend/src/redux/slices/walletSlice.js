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

const cleanParam = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return undefined;
  return val;
};

// 1. Overview
export const fetchWalletOverview = createAsyncThunk(
  'wallet/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/wallet/overview');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wallet overview');
    }
  }
);

// 2. User Wallet Management List
export const fetchUserWallets = createAsyncThunk(
  'wallet/fetchUserWallets',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/wallet/users', {
        params: {
          search: filters.search?.trim() || undefined,
          status: cleanParam(filters.status),
          packageId: cleanParam(filters.packageId),
          startDate: toIsoDateParam(filters.dateRange?.startDate),
          endDate: toIsoDateParam(filters.dateRange?.endDate),
          sortDir: filters.sortDir || undefined,
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user wallets');
    }
  }
);

// 3. Single User Wallet Details & Tabbed Ledger
export const fetchUserWalletDetails = createAsyncThunk(
  'wallet/fetchUserWalletDetails',
  async ({ identifier, tab = 'transactions', type = 'all', dateRange = null, sortKey = 'dateTime', sortDir = 'desc', page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/wallet/users/${encodeURIComponent(identifier)}`, {
        params: {
          tab,
          type: cleanParam(type),
          startDate: toIsoDateParam(dateRange?.startDate),
          endDate: toIsoDateParam(dateRange?.endDate),
          sortKey: sortKey || 'dateTime',
          sortDir: sortDir || 'desc',
          page,
          limit,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user wallet details');
    }
  }
);

// 4. Wallet Transactions Global Ledger
export const fetchWalletTransactions = createAsyncThunk(
  'wallet/fetchTransactions',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/wallet/transactions', {
        params: {
          search: filters.search?.trim() || undefined,
          transactionType: cleanParam(filters.transactionType),
          status: cleanParam(filters.status),
          packageId: cleanParam(filters.packageId),
          source: cleanParam(filters.source),
          startDate: toIsoDateParam(filters.dateRange?.startDate),
          endDate: toIsoDateParam(filters.dateRange?.endDate),
          sortKey: filters.sortKey || undefined,
          sortDir: filters.sortDir || undefined,
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wallet transactions');
    }
  }
);

// 5. Wallet Adjustments List
export const fetchWalletAdjustments = createAsyncThunk(
  'wallet/fetchAdjustments',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/wallet/adjustments', {
        params: {
          search: filters.search?.trim() || undefined,
          adjustmentType: cleanParam(filters.adjustmentType),
          status: cleanParam(filters.status),
          walletSource: cleanParam(filters.walletSource),
          adjustedBy: cleanParam(filters.adjustedBy),
          startDate: toIsoDateParam(filters.dateRange?.startDate),
          endDate: toIsoDateParam(filters.dateRange?.endDate),
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wallet adjustments');
    }
  }
);

// 6. Create Wallet Adjustment
export const createWalletAdjustment = createAsyncThunk(
  'wallet/createAdjustment',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/wallet/adjustments', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create wallet adjustment');
    }
  }
);

// 7. Complete Pending Wallet Adjustment
export const completeWalletAdjustment = createAsyncThunk(
  'wallet/completeAdjustment',
  async (adjustmentId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/wallet/adjustments/${encodeURIComponent(adjustmentId)}/complete`);
      return { ...response.data, adjustmentId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete wallet adjustment');
    }
  }
);

// 8. Wallet Audit History
export const fetchWalletAuditHistory = createAsyncThunk(
  'wallet/fetchAuditHistory',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/wallet/audit-history', {
        params: {
          search: filters.search?.trim() || undefined,
          actionType: cleanParam(filters.actionType),
          walletSource: cleanParam(filters.walletSource),
          performedBy: cleanParam(filters.performedBy),
          minAmount: filters.minAmount !== '' && filters.minAmount !== undefined ? filters.minAmount : undefined,
          maxAmount: filters.maxAmount !== '' && filters.maxAmount !== undefined ? filters.maxAmount : undefined,
          startDate: toIsoDateParam(filters.dateRange?.startDate),
          endDate: toIsoDateParam(filters.dateRange?.endDate),
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wallet audit history');
    }
  }
);

const initialState = {
  packages: [],
  overview: {
    kpis: {
      totalBalance: 0,
      totalBalanceChangePct: 0,
      availableBalance: 0,
      availableBalanceChangePct: 0,
      onHoldBalance: 0,
      onHoldBalanceChangePct: 0,
      totalTransactions: 0,
      transactionsChangePct: 0,
    },
    trendData: [],
    distribution: {
      totalLakhs: '₹ 0.00',
      availableAmount: 0,
      availableLakhs: '₹ 0.00',
      availablePct: 0,
      onHoldAmount: 0,
      onHoldLakhs: '₹ 0.00',
      onHoldPct: 0,
    },
    recentTransactions: [],
    insights: [],
    loading: false,
  },
  userWallets: {
    summary: {
      totalUsers: 0,
      totalWalletBalance: 0,
      totalAvailableBalance: 0,
      totalOnHoldBalance: 0,
    },
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  selectedUserWallet: {
    wallet: null,
    rows: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  transactionsLedger: {
    summary: {
      totalTransactions: 0,
      totalCredits: 0,
      totalDebits: 0,
      netWalletChange: 0,
    },
    sources: [],
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  adjustmentsLedger: {
    summary: {
      totalAdjustments: 0,
      totalCreditAdjustments: 0,
      totalDebitAdjustments: 0,
      netAdjustment: 0,
    },
    members: [],
    admins: ['Admin User'],
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    creating: false,
    completing: false,
  },
  auditHistoryLedger: {
    summary: {
      totalAuditLogs: 0,
      creditLogs: 0,
      debitLogs: 0,
      uniqueUsers: 0,
    },
    sources: [],
    actors: ['System', 'Admin User'],
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
  },
  error: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearWalletError: (state) => {
      state.error = null;
    },
    clearSelectedUserWallet: (state) => {
      state.selectedUserWallet = {
        wallet: null,
        rows: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
        loading: false,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Overview
      .addCase(fetchWalletOverview.pending, (state) => {
        state.overview.loading = true;
        state.error = null;
      })
      .addCase(fetchWalletOverview.fulfilled, (state, action) => {
        state.overview.loading = false;
        if (action.payload?.success) {
          state.overview.kpis = action.payload.kpis || state.overview.kpis;
          state.overview.trendData = action.payload.trendData || [];
          state.overview.distribution = action.payload.distribution || state.overview.distribution;
          state.overview.recentTransactions = action.payload.recentTransactions || [];
          state.overview.insights = action.payload.insights || [];
        }
      })
      .addCase(fetchWalletOverview.rejected, (state, action) => {
        state.overview.loading = false;
        state.error = action.payload;
      })

      // User Wallets List
      .addCase(fetchUserWallets.pending, (state) => {
        state.userWallets.loading = true;
        state.error = null;
      })
      .addCase(fetchUserWallets.fulfilled, (state, action) => {
        state.userWallets.loading = false;
        if (action.payload?.success) {
          state.userWallets.summary = action.payload.summary || state.userWallets.summary;
          state.userWallets.items = action.payload.wallets || [];
          state.userWallets.pagination = action.payload.pagination || state.userWallets.pagination;
          if (Array.isArray(action.payload.packages)) {
            state.packages = action.payload.packages;
          }
        }
      })
      .addCase(fetchUserWallets.rejected, (state, action) => {
        state.userWallets.loading = false;
        state.error = action.payload;
      })

      // Single User Wallet Details
      .addCase(fetchUserWalletDetails.pending, (state) => {
        state.selectedUserWallet.loading = true;
      })
      .addCase(fetchUserWalletDetails.fulfilled, (state, action) => {
        state.selectedUserWallet.loading = false;
        if (action.payload?.success) {
          state.selectedUserWallet.wallet = action.payload.wallet || null;
          state.selectedUserWallet.rows = action.payload.rows || [];
          state.selectedUserWallet.pagination =
            action.payload.pagination || state.selectedUserWallet.pagination;
        }
      })
      .addCase(fetchUserWalletDetails.rejected, (state, action) => {
        state.selectedUserWallet.loading = false;
        state.error = action.payload;
      })

      // Transactions Ledger
      .addCase(fetchWalletTransactions.pending, (state) => {
        state.transactionsLedger.loading = true;
        state.error = null;
      })
      .addCase(fetchWalletTransactions.fulfilled, (state, action) => {
        state.transactionsLedger.loading = false;
        if (action.payload?.success) {
          state.transactionsLedger.summary =
            action.payload.summary || state.transactionsLedger.summary;
          state.transactionsLedger.items = action.payload.transactions || [];
          state.transactionsLedger.sources = action.payload.sources || [];
          state.transactionsLedger.pagination =
            action.payload.pagination || state.transactionsLedger.pagination;
          if (Array.isArray(action.payload.packages)) {
            state.packages = action.payload.packages;
          }
        }
      })
      .addCase(fetchWalletTransactions.rejected, (state, action) => {
        state.transactionsLedger.loading = false;
        state.error = action.payload;
      })

      // Adjustments Ledger
      .addCase(fetchWalletAdjustments.pending, (state) => {
        state.adjustmentsLedger.loading = true;
        state.error = null;
      })
      .addCase(fetchWalletAdjustments.fulfilled, (state, action) => {
        state.adjustmentsLedger.loading = false;
        if (action.payload?.success) {
          state.adjustmentsLedger.summary =
            action.payload.summary || state.adjustmentsLedger.summary;
          state.adjustmentsLedger.items = action.payload.adjustments || [];
          state.adjustmentsLedger.members = action.payload.members || [];
          state.adjustmentsLedger.admins = action.payload.admins || ['Admin User'];
          state.adjustmentsLedger.pagination =
            action.payload.pagination || state.adjustmentsLedger.pagination;
        }
      })
      .addCase(fetchWalletAdjustments.rejected, (state, action) => {
        state.adjustmentsLedger.loading = false;
        state.error = action.payload;
      })

      // Create Adjustment
      .addCase(createWalletAdjustment.pending, (state) => {
        state.adjustmentsLedger.creating = true;
      })
      .addCase(createWalletAdjustment.fulfilled, (state) => {
        state.adjustmentsLedger.creating = false;
      })
      .addCase(createWalletAdjustment.rejected, (state, action) => {
        state.adjustmentsLedger.creating = false;
        state.error = action.payload;
      })

      // Complete Pending Adjustment
      .addCase(completeWalletAdjustment.pending, (state) => {
        state.adjustmentsLedger.completing = true;
      })
      .addCase(completeWalletAdjustment.fulfilled, (state, action) => {
        state.adjustmentsLedger.completing = false;
        const targetId = action.payload?.adjustmentId;
        const found = state.adjustmentsLedger.items.find((a) => a.adjustmentId === targetId);
        if (found) found.status = 'Completed';
      })
      .addCase(completeWalletAdjustment.rejected, (state, action) => {
        state.adjustmentsLedger.completing = false;
        state.error = action.payload;
      })

      // Audit History Ledger
      .addCase(fetchWalletAuditHistory.pending, (state) => {
        state.auditHistoryLedger.loading = true;
        state.error = null;
      })
      .addCase(fetchWalletAuditHistory.fulfilled, (state, action) => {
        state.auditHistoryLedger.loading = false;
        if (action.payload?.success) {
          state.auditHistoryLedger.summary =
            action.payload.summary || state.auditHistoryLedger.summary;
          state.auditHistoryLedger.items = action.payload.logs || [];
          state.auditHistoryLedger.sources = action.payload.sources || [];
          state.auditHistoryLedger.actors = action.payload.actors || ['System', 'Admin User'];
          state.auditHistoryLedger.pagination =
            action.payload.pagination || state.auditHistoryLedger.pagination;
        }
      })
      .addCase(fetchWalletAuditHistory.rejected, (state, action) => {
        state.auditHistoryLedger.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearWalletError, clearSelectedUserWallet } = walletSlice.actions;

export default walletSlice.reducer;
