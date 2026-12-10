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

const extractDateParams = (dateRange) => ({
  startDate: toIsoBoundary(dateRange?.startDate ?? dateRange?.fromDate),
  endDate: toIsoBoundary(dateRange?.endDate ?? dateRange?.toDate),
});

export const fetchReferralOverview = createAsyncThunk(
  'network/fetchReferralOverview',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/overview', {
        params: {
          ...extractDateParams(params.dateRange),
          trendLevel: params.trendLevel || 'all',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load referral overview');
    }
  }
);

export const fetchGenealogyTree = createAsyncThunk(
  'network/fetchGenealogyTree',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/tree', {
        params: {
          memberId: params.memberId || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load genealogy tree');
    }
  }
);

export const fetchMemberReferralDetails = createAsyncThunk(
  'network/fetchMemberReferralDetails',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/details', {
        params: {
          memberId: params.memberId || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load member referral details');
    }
  }
);

export const fetchReferralAnalytics = createAsyncThunk(
  'network/fetchReferralAnalytics',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/analytics', {
        params: {
          ...extractDateParams(params.dateRange),
          sponsor: params.sponsor && params.sponsor !== 'all' ? params.sponsor : undefined,
          level: params.level && params.level !== 'all' ? params.level : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          search: params.search || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load referral analytics');
    }
  }
);

export const fetchReferralExceptions = createAsyncThunk(
  'network/fetchReferralExceptions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/exceptions', {
        params: {
          ...extractDateParams(params.dateRange),
          issueType: params.issueType && params.issueType !== 'all' ? params.issueType : undefined,
          severity: params.severity && params.severity !== 'all' ? params.severity : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          assignedAdmin: params.assignedAdmin && params.assignedAdmin !== 'all' ? params.assignedAdmin : undefined,
          search: params.search || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load referral exceptions');
    }
  }
);

export const fetchReferralAuditHistory = createAsyncThunk(
  'network/fetchReferralAuditHistory',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/network/audit-history', {
        params: {
          ...extractDateParams(params.dateRange),
          eventType: params.eventType && params.eventType !== 'all' ? params.eventType : undefined,
          source: params.source && params.source !== 'all' ? params.source : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          memberQuery: params.memberQuery || undefined,
          sponsorQuery: params.sponsorQuery || undefined,
          search: params.search || undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load referral audit history');
    }
  }
);

export const resolveReferralException = createAsyncThunk(
  'network/resolveReferralException',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/network/exceptions/resolve', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update referral exception');
    }
  }
);

const initialState = {
  overview: {
    kpis: {
      totalUsers: 0,
      totalReferrals: 0,
      directReferrals: 0,
      indirectReferrals: 0,
      activeUsers: 0,
      inactiveUsers: 0,
      pendingKycUsers: 0,
      kycVerifiedUsers: 0,
      kycRejectedUsers: 0,
      usersGrowthPct: 0,
      referralsGrowthPct: 0,
      directSharePct: 0,
      indirectSharePct: 0,
    },
    health: {
      validSponsorUsers: 0,
      withoutSponsorUsers: 0,
      duplicateIssues: 0,
      suspiciousPatterns: 0,
      invalidReferralData: 0,
      totalUsers: 0,
    },
    trend: [],
    levels: [],
  },
  tree: {
    stats: {
      totalUsers: 0,
      totalReferrals: 0,
      directReferrals: 0,
      indirectReferrals: 0,
      resolvedRootUserId: null,
    },
    uplineChain: [],
    rootNode: null,
    flatNodes: [],
    directory: [],
  },
  details: {
    member: null,
    directReferrals: [],
    indirectReferrals: [],
    activities: [],
    commissions: [],
    auditLogs: [],
    directory: [],
  },
  analytics: {
    kpis: {
      totalUsers: 0,
      totalReferrals: 0,
      directReferrals: 0,
      indirectReferrals: 0,
      activeSponsors: 0,
      activeUsers: 0,
      kycVerifiedUsers: 0,
      packageHolders: 0,
      totalCommissionAmount: '0',
      totalReferralRevenue: '0',
      avgReferralsPerSponsor: 0,
      activationRatePct: 0,
      funnel: { registered: 0, ordered: 0, activated: 0 },
    },
    trend: [],
    topSponsors: [],
    exceptionSummary: [],
  },
  exceptions: {
    stats: {
      openCount: 0,
      highPriorityCount: 0,
      underInvestigationCount: 0,
      resolvedCount: 0,
      dismissedCount: 0,
      totalExceptions: 0,
    },
    rows: [],
  },
  auditHistory: {
    stats: {
      totalEvents: 0,
      sponsorChangesCount: 0,
      exceptionRelatedCount: 0,
      adminActionsCount: 0,
    },
    events: [],
  },
  loadingOverview: false,
  loadingTree: false,
  loadingDetails: false,
  loadingAnalytics: false,
  loadingExceptions: false,
  loadingAudit: false,
  mutating: false,
  error: null,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    clearNetworkError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReferralOverview.pending, (state) => {
        state.loadingOverview = true;
        state.error = null;
      })
      .addCase(fetchReferralOverview.fulfilled, (state, action) => {
        state.loadingOverview = false;
        if (action.payload?.overview) state.overview = action.payload.overview;
      })
      .addCase(fetchReferralOverview.rejected, (state, action) => {
        state.loadingOverview = false;
        state.error = action.payload;
      })

      .addCase(fetchGenealogyTree.pending, (state) => {
        state.loadingTree = true;
        state.error = null;
      })
      .addCase(fetchGenealogyTree.fulfilled, (state, action) => {
        state.loadingTree = false;
        if (action.payload?.tree) state.tree = action.payload.tree;
      })
      .addCase(fetchGenealogyTree.rejected, (state, action) => {
        state.loadingTree = false;
        state.error = action.payload;
      })

      .addCase(fetchMemberReferralDetails.pending, (state) => {
        state.loadingDetails = true;
        state.error = null;
      })
      .addCase(fetchMemberReferralDetails.fulfilled, (state, action) => {
        state.loadingDetails = false;
        if (action.payload?.details) state.details = action.payload.details;
      })
      .addCase(fetchMemberReferralDetails.rejected, (state, action) => {
        state.loadingDetails = false;
        state.error = action.payload;
      })

      .addCase(fetchReferralAnalytics.pending, (state) => {
        state.loadingAnalytics = true;
        state.error = null;
      })
      .addCase(fetchReferralAnalytics.fulfilled, (state, action) => {
        state.loadingAnalytics = false;
        if (action.payload?.analytics) state.analytics = action.payload.analytics;
      })
      .addCase(fetchReferralAnalytics.rejected, (state, action) => {
        state.loadingAnalytics = false;
        state.error = action.payload;
      })

      .addCase(fetchReferralExceptions.pending, (state) => {
        state.loadingExceptions = true;
        state.error = null;
      })
      .addCase(fetchReferralExceptions.fulfilled, (state, action) => {
        state.loadingExceptions = false;
        if (action.payload?.exceptions) state.exceptions = action.payload.exceptions;
      })
      .addCase(fetchReferralExceptions.rejected, (state, action) => {
        state.loadingExceptions = false;
        state.error = action.payload;
      })

      .addCase(fetchReferralAuditHistory.pending, (state) => {
        state.loadingAudit = true;
        state.error = null;
      })
      .addCase(fetchReferralAuditHistory.fulfilled, (state, action) => {
        state.loadingAudit = false;
        if (action.payload?.auditHistory) state.auditHistory = action.payload.auditHistory;
      })
      .addCase(fetchReferralAuditHistory.rejected, (state, action) => {
        state.loadingAudit = false;
        state.error = action.payload;
      })

      .addCase(resolveReferralException.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(resolveReferralException.fulfilled, (state) => {
        state.mutating = false;
      })
      .addCase(resolveReferralException.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      });
  },
});

export const { clearNetworkError } = networkSlice.actions;
export default networkSlice.reducer;
