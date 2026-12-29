import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const toIsoDateParam = (val) => {
  if (!val) return undefined;
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return undefined;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const fetchAdminDashboardOverview = createAsyncThunk(
  'dashboard/fetchAdminDashboardOverview',
  async ({ dateRange, trendPeriod = 'monthly', revenuePeriod = 'monthly' } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/overview', {
        params: {
          startDate: toIsoDateParam(dateRange?.startDate),
          endDate: toIsoDateParam(dateRange?.endDate),
          trendPeriod,
          revenuePeriod,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load dashboard overview');
    }
  }
);

export const fetchAdminDashboardChart = createAsyncThunk(
  'dashboard/fetchAdminDashboardChart',
  async ({ kind, period, dateRange } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/charts', {
        params: {
          kind,
          period,
          startDate: toIsoDateParam(dateRange?.startDate),
          endDate: toIsoDateParam(dateRange?.endDate),
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load chart data');
    }
  }
);

export const fetchDashboardKycModal = createAsyncThunk(
  'dashboard/fetchDashboardKycModal',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/kyc', {
        params: {
          search: params.search || undefined,
          status: params.status && params.status !== 'All Status' ? params.status : undefined,
          typeId: params.typeId && params.typeId !== 'all' ? params.typeId : undefined,
          startDate: toIsoDateParam(params.dateRange?.startDate),
          endDate: toIsoDateParam(params.dateRange?.endDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load KYC records');
    }
  }
);

export const fetchDashboardPayoutsModal = createAsyncThunk(
  'dashboard/fetchDashboardPayoutsModal',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/payouts', {
        params: {
          search: params.search || undefined,
          status: params.status && params.status !== 'All Status' ? params.status : undefined,
          type: params.type && params.type !== 'All Types' ? params.type : undefined,
          startDate: toIsoDateParam(params.dateRange?.startDate),
          endDate: toIsoDateParam(params.dateRange?.endDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load payout requests');
    }
  }
);

export const fetchDashboardOrdersModal = createAsyncThunk(
  'dashboard/fetchDashboardOrdersModal',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/orders', {
        params: {
          search: params.search || undefined,
          status: params.status && params.status !== 'All Status' ? params.status : undefined,
          paymentStatus:
            params.paymentStatus && params.paymentStatus !== 'Payment Status'
              ? params.paymentStatus
              : undefined,
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          startDate: toIsoDateParam(params.dateRange?.startDate),
          endDate: toIsoDateParam(params.dateRange?.endDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load orders');
    }
  }
);

export const fetchDashboardUsersModal = createAsyncThunk(
  'dashboard/fetchDashboardUsersModal',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard/users', {
        params: {
          search: params.search || undefined,
          accountStatus:
            params.accountStatus && params.accountStatus !== 'All Status'
              ? params.accountStatus
              : undefined,
          kycStatus:
            params.kycStatus && params.kycStatus !== 'All Status' ? params.kycStatus : undefined,
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          startDate: toIsoDateParam(params.dateRange?.startDate),
          endDate: toIsoDateParam(params.dateRange?.endDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load users');
    }
  }
);

const initialState = {
  stats: {
    totalUsers: '0',
    totalUsersTrend: '0%',
    totalUsersPositive: true,
    totalUsersSub: '+0 this month',
    activeUsers: '0',
    activeUsersTrend: '0%',
    activeUsersPositive: true,
    activeUsersSub: '0.0% of total',
    totalOrders: '0',
    totalOrdersTrend: '0%',
    totalOrdersPositive: true,
    totalOrdersSub: '+0 this month',
    totalRevenue: '₹ 0',
    totalRevenueTrend: '0%',
    totalRevenuePositive: true,
    totalRevenueSub: '+₹ 0 this month',
  },
  registrationTrend: [],
  revenueOverview: [],
  donuts: {
    kyc: { total: '0', items: [] },
    payouts: { total: '0', items: [] },
    orders: { total: '0', items: [] },
  },
  recentUsers: [],
  recentOrders: [],
  lookups: {
    packages: [],
    identityTypes: [],
  },
  trendFilter: 'monthly',
  revenueFilter: 'monthly',
  loading: false,
  chartLoading: { registration: false, revenue: false },
  error: null,
  kycModal: {
    summary: { total: 0, approved: 0, underReview: 0, rejected: 0, pending: 0 },
    total: 0,
    records: [],
    loading: false,
  },
  payoutsModal: {
    summary: { total: 0, pending: 0, approved: 0, rejected: 0, totalAmount: 0 },
    total: 0,
    records: [],
    loading: false,
  },
  ordersModal: {
    summary: { total: 0, completed: 0, pending: 0, failed: 0, refunded: 0, totalAmount: 0 },
    total: 0,
    records: [],
    loading: false,
  },
  usersModal: {
    summary: { total: 0, active: 0, pendingKyc: 0, inactive: 0 },
    total: 0,
    records: [],
    loading: false,
  },
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setTrendFilter: (state, action) => {
      state.trendFilter = action.payload;
    },
    setRevenueFilter: (state, action) => {
      state.revenueFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboardOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminDashboardOverview.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        if (p.stats) state.stats = p.stats;
        if (Array.isArray(p.registrationTrend)) state.registrationTrend = p.registrationTrend;
        if (Array.isArray(p.revenueOverview)) state.revenueOverview = p.revenueOverview;
        if (p.donuts) state.donuts = p.donuts;
        if (Array.isArray(p.recentUsers)) state.recentUsers = p.recentUsers;
        if (Array.isArray(p.recentOrders)) state.recentOrders = p.recentOrders;
        if (p.lookups) state.lookups = p.lookups;
      })
      .addCase(fetchAdminDashboardOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminDashboardChart.pending, (state, action) => {
        const k = action.meta.arg?.kind === 'revenue' ? 'revenue' : 'registration';
        state.chartLoading[k] = true;
      })
      .addCase(fetchAdminDashboardChart.fulfilled, (state, action) => {
        const k = action.payload?.kind === 'revenue' ? 'revenue' : 'registration';
        state.chartLoading[k] = false;
        if (k === 'registration') {
          state.registrationTrend = action.payload?.series || [];
        } else {
          state.revenueOverview = action.payload?.series || [];
        }
      })
      .addCase(fetchAdminDashboardChart.rejected, (state, action) => {
        const k = action.meta.arg?.kind === 'revenue' ? 'revenue' : 'registration';
        state.chartLoading[k] = false;
        state.error = action.payload || 'Failed to load chart data';
      })
      .addCase(fetchDashboardKycModal.pending, (state) => {
        state.kycModal.loading = true;
      })
      .addCase(fetchDashboardKycModal.fulfilled, (state, action) => {
        state.kycModal.loading = false;
        state.kycModal.summary = action.payload?.summary || state.kycModal.summary;
        state.kycModal.total = action.payload?.total ?? 0;
        state.kycModal.records = action.payload?.records || [];
      })
      .addCase(fetchDashboardKycModal.rejected, (state, action) => {
        state.kycModal.loading = false;
        state.error = action.payload || 'Failed to load KYC records';
      })
      .addCase(fetchDashboardPayoutsModal.pending, (state) => {
        state.payoutsModal.loading = true;
      })
      .addCase(fetchDashboardPayoutsModal.fulfilled, (state, action) => {
        state.payoutsModal.loading = false;
        state.payoutsModal.summary = action.payload?.summary || state.payoutsModal.summary;
        state.payoutsModal.total = action.payload?.total ?? 0;
        state.payoutsModal.records = action.payload?.records || [];
      })
      .addCase(fetchDashboardPayoutsModal.rejected, (state, action) => {
        state.payoutsModal.loading = false;
        state.error = action.payload || 'Failed to load payout requests';
      })
      .addCase(fetchDashboardOrdersModal.pending, (state) => {
        state.ordersModal.loading = true;
      })
      .addCase(fetchDashboardOrdersModal.fulfilled, (state, action) => {
        state.ordersModal.loading = false;
        state.ordersModal.summary = action.payload?.summary || state.ordersModal.summary;
        state.ordersModal.total = action.payload?.total ?? 0;
        state.ordersModal.records = action.payload?.records || [];
      })
      .addCase(fetchDashboardOrdersModal.rejected, (state, action) => {
        state.ordersModal.loading = false;
        state.error = action.payload || 'Failed to load orders';
      })
      .addCase(fetchDashboardUsersModal.pending, (state) => {
        state.usersModal.loading = true;
      })
      .addCase(fetchDashboardUsersModal.fulfilled, (state, action) => {
        state.usersModal.loading = false;
        state.usersModal.summary = action.payload?.summary || state.usersModal.summary;
        state.usersModal.total = action.payload?.total ?? 0;
        state.usersModal.records = action.payload?.records || [];
      })
      .addCase(fetchDashboardUsersModal.rejected, (state, action) => {
        state.usersModal.loading = false;
        state.error = action.payload || 'Failed to load users';
      });
  },
});

export const { setTrendFilter, setRevenueFilter, clearDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
