import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const cleanParam = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return undefined;
  return val;
};

export const fetchBusinessOverview = createAsyncThunk(
  'report/fetchBusinessOverview',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/overview', {
        params: { dateRange: params.dateRange || 'all_time' },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch business overview report');
    }
  }
);

export const fetchUserDistributionReport = createAsyncThunk(
  'report/fetchUserDistribution',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/user-distribution', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          rankId: cleanParam(params.rankId),
          statusName: cleanParam(params.statusName),
          search: params.search?.trim() || undefined,
          page: params.page || 1,
          pageSize: params.pageSize || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user distribution report');
    }
  }
);

export const fetchUserDetailsReport = createAsyncThunk(
  'report/fetchUserDetails',
  async (userUuid, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/reports/user-details/${encodeURIComponent(userUuid)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user details report');
    }
  }
);

export const fetchUserGrowthReport = createAsyncThunk(
  'report/fetchUserGrowth',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/users', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          rankId: cleanParam(params.rankId),
          statusName: cleanParam(params.statusName),
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user & growth report');
    }
  }
);

export const fetchSalesRevenueReport = createAsyncThunk(
  'report/fetchSalesRevenue',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/sales', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          statusId: cleanParam(params.statusId),
          transactionType: cleanParam(params.orderType),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sales & revenue report');
    }
  }
);

export const fetchNetworkReferralReport = createAsyncThunk(
  'report/fetchNetworkReferral',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/network', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          level: cleanParam(params.level),
          statusId: cleanParam(params.statusId),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch network & referral report');
    }
  }
);

export const fetchCommissionReport = createAsyncThunk(
  'report/fetchCommission',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/commissions', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          level: cleanParam(params.level),
          statusId: cleanParam(params.statusId),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch commission report');
    }
  }
);

export const fetchWalletPayoutReport = createAsyncThunk(
  'report/fetchWalletPayout',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/wallet', {
        params: {
          dateRange: params.dateRange || 'all_time',
          transactionType: cleanParam(params.transactionType),
          statusName: cleanParam(params.statusName),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wallet & payout report');
    }
  }
);

export const fetchPaymentRefundReport = createAsyncThunk(
  'report/fetchPaymentRefund',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/payments', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          paymentMethod: cleanParam(params.paymentMethod),
          statusId: cleanParam(params.paymentStatusId),
          statusName: cleanParam(params.refundStatus),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payment & refund report');
    }
  }
);

export const fetchKycComplianceReport = createAsyncThunk(
  'report/fetchKycCompliance',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/kyc', {
        params: {
          dateRange: params.dateRange || 'all_time',
          identityTypeId: cleanParam(params.identityTypeId),
          statusId: cleanParam(params.kycStatusId),
          statusName: cleanParam(params.complianceStatus),
          search: params.search?.trim() || undefined,
          granularity: params.granularity || 'monthly',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch KYC & compliance report');
    }
  }
);

export const fetchRankAchievementReport = createAsyncThunk(
  'report/fetchRankAchievement',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/ranks', {
        params: {
          dateRange: params.dateRange || 'all_time',
          rankId: cleanParam(params.rankId),
          achievementId: cleanParam(params.achievementId),
          statusName: cleanParam(params.statusName),
          search: params.search?.trim() || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rank & achievement report');
    }
  }
);

export const fetchProductEngagementReport = createAsyncThunk(
  'report/fetchProductEngagement',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/reports/products', {
        params: {
          dateRange: params.dateRange || 'all_time',
          packageId: cleanParam(params.packageId),
          search: params.search?.trim() || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product & engagement report');
    }
  }
);

const initialState = {
  overview: {
    kpis: {
      totalUsers: 0,
      usersGrowthPct: 0,
      totalOrders: 0,
      ordersGrowthPct: 0,
      totalRevenue: 0,
      revenueGrowthPct: 0,
      totalReferrals: 0,
      referralsGrowthPct: 0,
      compareLabel: 'all time total',
    },
    trendSeries: [],
    userDistribution: { totalUsers: 0, items: [] },
  },
  overviewLoading: false,
  overviewError: null,

  userDistributionModal: {
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    pendingUsers: 0,
    totalRecords: 0,
    items: [],
    statusTrend: [],
    usersList: [],
    filterOptions: { packages: [], ranks: [], statuses: [] },
  },
  userDistributionLoading: false,
  userDistributionError: null,

  userDetailsModal: null,
  userDetailsLoading: false,

  userGrowthReport: null,
  userGrowthLoading: false,
  userGrowthError: null,

  salesRevenueReport: null,
  salesRevenueLoading: false,
  salesRevenueError: null,

  networkReferralReport: null,
  networkReferralLoading: false,
  networkReferralError: null,

  commissionReport: null,
  commissionLoading: false,
  commissionError: null,

  walletPayoutReport: null,
  walletPayoutLoading: false,
  walletPayoutError: null,

  paymentRefundReport: null,
  paymentRefundLoading: false,
  paymentRefundError: null,

  kycComplianceReport: null,
  kycComplianceLoading: false,
  kycComplianceError: null,

  rankAchievementReport: null,
  rankAchievementLoading: false,
  rankAchievementError: null,

  productEngagementReport: null,
  productEngagementLoading: false,
  productEngagementError: null,

  // Left as-is per user instruction ("leave the custom reports, future, and report export history")
  recentExports: [],
  exportHistorySummary: { totalExports: 0, completed: 0, inProgress: 0, failed: 0 },
  exportHistory: [],
  exportHistoryPage: { summary: {}, records: [] },
};

const reportSlice = createSlice({
  name: 'report',
  initialState,
  reducers: {
    clearUserDetailsReport: (state) => {
      state.userDetailsModal = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBusinessOverview.pending, (state) => {
        state.overviewLoading = true;
        state.overviewError = null;
      })
      .addCase(fetchBusinessOverview.fulfilled, (state, action) => {
        state.overviewLoading = false;
        state.overview = {
          kpis: action.payload?.kpis || initialState.overview.kpis,
          trendSeries: action.payload?.trendSeries || [],
          userDistribution: action.payload?.userDistribution || { totalUsers: 0, items: [] },
        };
      })
      .addCase(fetchBusinessOverview.rejected, (state, action) => {
        state.overviewLoading = false;
        state.overviewError = action.payload;
      })

      .addCase(fetchUserDistributionReport.pending, (state) => {
        state.userDistributionLoading = true;
        state.userDistributionError = null;
      })
      .addCase(fetchUserDistributionReport.fulfilled, (state, action) => {
        state.userDistributionLoading = false;
        state.userDistributionModal = action.payload;
      })
      .addCase(fetchUserDistributionReport.rejected, (state, action) => {
        state.userDistributionLoading = false;
        state.userDistributionError = action.payload;
      })

      .addCase(fetchUserDetailsReport.pending, (state) => {
        state.userDetailsLoading = true;
      })
      .addCase(fetchUserDetailsReport.fulfilled, (state, action) => {
        state.userDetailsLoading = false;
        state.userDetailsModal = action.payload?.user || null;
      })
      .addCase(fetchUserDetailsReport.rejected, (state) => {
        state.userDetailsLoading = false;
      })

      .addCase(fetchUserGrowthReport.pending, (state) => {
        state.userGrowthLoading = true;
        state.userGrowthError = null;
      })
      .addCase(fetchUserGrowthReport.fulfilled, (state, action) => {
        state.userGrowthLoading = false;
        state.userGrowthReport = action.payload;
      })
      .addCase(fetchUserGrowthReport.rejected, (state, action) => {
        state.userGrowthLoading = false;
        state.userGrowthError = action.payload;
      })

      .addCase(fetchSalesRevenueReport.pending, (state) => {
        state.salesRevenueLoading = true;
        state.salesRevenueError = null;
      })
      .addCase(fetchSalesRevenueReport.fulfilled, (state, action) => {
        state.salesRevenueLoading = false;
        state.salesRevenueReport = action.payload;
      })
      .addCase(fetchSalesRevenueReport.rejected, (state, action) => {
        state.salesRevenueLoading = false;
        state.salesRevenueError = action.payload;
      })

      .addCase(fetchNetworkReferralReport.pending, (state) => {
        state.networkReferralLoading = true;
        state.networkReferralError = null;
      })
      .addCase(fetchNetworkReferralReport.fulfilled, (state, action) => {
        state.networkReferralLoading = false;
        state.networkReferralReport = action.payload;
      })
      .addCase(fetchNetworkReferralReport.rejected, (state, action) => {
        state.networkReferralLoading = false;
        state.networkReferralError = action.payload;
      })

      .addCase(fetchCommissionReport.pending, (state) => {
        state.commissionLoading = true;
        state.commissionError = null;
      })
      .addCase(fetchCommissionReport.fulfilled, (state, action) => {
        state.commissionLoading = false;
        state.commissionReport = action.payload;
      })
      .addCase(fetchCommissionReport.rejected, (state, action) => {
        state.commissionLoading = false;
        state.commissionError = action.payload;
      })

      .addCase(fetchWalletPayoutReport.pending, (state) => {
        state.walletPayoutLoading = true;
        state.walletPayoutError = null;
      })
      .addCase(fetchWalletPayoutReport.fulfilled, (state, action) => {
        state.walletPayoutLoading = false;
        state.walletPayoutReport = action.payload;
      })
      .addCase(fetchWalletPayoutReport.rejected, (state, action) => {
        state.walletPayoutLoading = false;
        state.walletPayoutError = action.payload;
      })

      .addCase(fetchPaymentRefundReport.pending, (state) => {
        state.paymentRefundLoading = true;
        state.paymentRefundError = null;
      })
      .addCase(fetchPaymentRefundReport.fulfilled, (state, action) => {
        state.paymentRefundLoading = false;
        state.paymentRefundReport = action.payload;
      })
      .addCase(fetchPaymentRefundReport.rejected, (state, action) => {
        state.paymentRefundLoading = false;
        state.paymentRefundError = action.payload;
      })

      .addCase(fetchKycComplianceReport.pending, (state) => {
        state.kycComplianceLoading = true;
        state.kycComplianceError = null;
      })
      .addCase(fetchKycComplianceReport.fulfilled, (state, action) => {
        state.kycComplianceLoading = false;
        state.kycComplianceReport = action.payload;
      })
      .addCase(fetchKycComplianceReport.rejected, (state, action) => {
        state.kycComplianceLoading = false;
        state.kycComplianceError = action.payload;
      })

      .addCase(fetchRankAchievementReport.pending, (state) => {
        state.rankAchievementLoading = true;
        state.rankAchievementError = null;
      })
      .addCase(fetchRankAchievementReport.fulfilled, (state, action) => {
        state.rankAchievementLoading = false;
        state.rankAchievementReport = action.payload;
      })
      .addCase(fetchRankAchievementReport.rejected, (state, action) => {
        state.rankAchievementLoading = false;
        state.rankAchievementError = action.payload;
      })

      .addCase(fetchProductEngagementReport.pending, (state) => {
        state.productEngagementLoading = true;
        state.productEngagementError = null;
      })
      .addCase(fetchProductEngagementReport.fulfilled, (state, action) => {
        state.productEngagementLoading = false;
        state.productEngagementReport = action.payload;
      })
      .addCase(fetchProductEngagementReport.rejected, (state, action) => {
        state.productEngagementLoading = false;
        state.productEngagementError = action.payload;
      });
  },
});

export const { clearUserDetailsReport } = reportSlice.actions;
export default reportSlice.reducer;
