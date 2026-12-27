import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const cleanParam = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return undefined;
  return val;
};

// 1. Ranks & Achievements Overview
export const fetchRanksOverview = createAsyncThunk(
  'rank/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/ranks/overview');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ranks overview');
    }
  }
);

// 2. Rank Management List & Stats
export const fetchRanksList = createAsyncThunk(
  'rank/fetchRanksList',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/ranks', {
        params: {
          search: filters.search?.trim() || undefined,
          status: cleanParam(filters.status),
          category: cleanParam(filters.category),
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ranks');
    }
  }
);

export const createRank = createAsyncThunk(
  'rank/createRank',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/ranks', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create rank');
    }
  }
);

export const updateRank = createAsyncThunk(
  'rank/updateRank',
  async (payload, { rejectWithValue }) => {
    try {
      const id = payload.rankId || payload.id;
      const response = await api.put(`/admin/ranks/${encodeURIComponent(id)}`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update rank');
    }
  }
);

export const deleteRank = createAsyncThunk(
  'rank/deleteRank',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/ranks/${encodeURIComponent(id)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete rank');
    }
  }
);

// 3. Achievement Management List, Stats, Categories & Analytics
export const fetchAchievementsList = createAsyncThunk(
  'rank/fetchAchievementsList',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/ranks/achievements', {
        params: {
          search: filters.search?.trim() || undefined,
          status: cleanParam(filters.status),
          categoryId: cleanParam(filters.categoryId),
          page: filters.page || 1,
          limit: filters.limit || 6,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch achievements');
    }
  }
);

export const createAchievement = createAsyncThunk(
  'rank/createAchievement',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/ranks/achievements', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create achievement');
    }
  }
);

export const duplicateAchievement = createAsyncThunk(
  'rank/duplicateAchievement',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/ranks/achievements/${encodeURIComponent(id)}/duplicate`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to duplicate achievement');
    }
  }
);

export const updateAchievement = createAsyncThunk(
  'rank/updateAchievement',
  async (payload, { rejectWithValue }) => {
    try {
      const id = payload.achievementId || payload.id;
      const response = await api.put(`/admin/ranks/achievements/${encodeURIComponent(id)}`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update achievement');
    }
  }
);

export const deleteAchievement = createAsyncThunk(
  'rank/deleteAchievement',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/ranks/achievements/${encodeURIComponent(id)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete achievement');
    }
  }
);

// 4. Rank Rules
export const fetchRankRules = createAsyncThunk(
  'rank/fetchRankRules',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/ranks/rank-rules', {
        params: {
          search: filters.search?.trim() || undefined,
          status: cleanParam(filters.status),
          page: filters.page || 1,
          limit: filters.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rank rules');
    }
  }
);

export const saveRankRule = createAsyncThunk(
  'rank/saveRankRule',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/ranks/rank-rules', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save rank rule');
    }
  }
);

export const duplicateRankRule = createAsyncThunk(
  'rank/duplicateRankRule',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/ranks/rank-rules/${encodeURIComponent(id)}/duplicate`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to duplicate rank rule');
    }
  }
);

// 5. Achievement Rules
export const fetchAchievementRules = createAsyncThunk(
  'rank/fetchAchievementRules',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/ranks/achievement-rules', {
        params: {
          search: filters.search?.trim() || undefined,
          status: cleanParam(filters.status),
          type: cleanParam(filters.type),
          categoryId: cleanParam(filters.categoryId),
          page: filters.page || 1,
          limit: filters.limit || 8,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch achievement rules');
    }
  }
);

const initialState = {
  overview: {
    kpis: {
      totalMembers: 0,
      rankedMembers: 0,
      totalAchievements: 0,
      thisMonthProgression: 0,
    },
    rankDistribution: {
      totalMembers: 0,
      items: [],
    },
    rankProgressOverview: {
      membersNearNextRank: 0,
      transitions: [],
    },
    recentAchievements: [],
    recentProgression: [],
    loading: false,
  },
  ranks: [],
  ranksPagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  managementStats: {
    totalRanks: 0,
    membersWithRank: 0,
    thisMonthUpgrades: 0,
    thisMonthDowngrades: 0,
  },
  ranksLoading: false,
  ranksSaving: false,

  achievements: [],
  achievementsPagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
  achievementAnalytics: [],
  categories: [
    { categoryId: 1, categoryName: 'Sales' },
    { categoryId: 2, categoryName: 'Network' },
    { categoryId: 3, categoryName: 'Earnings' },
    { categoryId: 4, categoryName: 'Rank' },
  ],
  achievementStats: {
    totalAchievements: 0,
    activeAchievements: 0,
    membersEarned: 0,
    thisMonthEarned: 0,
  },
  achievementsLoading: false,
  achievementsSaving: false,

  rankRules: [],
  rankRulesStats: {
    totalRanks: 0,
    activeRules: 0,
    autoAssignmentEnabled: false,
    totalRewards: 0,
  },
  rankRulesPagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  rankRulesLoading: false,

  achievementRules: [],
  achievementRulesStats: {
    totalRules: 0,
    activeRules: 0,
    inactiveRules: 0,
    totalAchievements: 0,
  },
  achievementRulesPagination: { page: 1, limit: 8, total: 0, totalPages: 1 },
  achievementRulesLoading: false,

  error: null,
};

const rankSlice = createSlice({
  name: 'rank',
  initialState,
  reducers: {
    clearRankError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Overview
      .addCase(fetchRanksOverview.pending, (state) => {
        state.overview.loading = true;
        state.error = null;
      })
      .addCase(fetchRanksOverview.fulfilled, (state, action) => {
        state.overview.loading = false;
        if (action.payload?.success) {
          state.overview.kpis = action.payload.kpis || state.overview.kpis;
          state.overview.rankDistribution =
            action.payload.rankDistribution || state.overview.rankDistribution;
          state.overview.rankProgressOverview =
            action.payload.rankProgressOverview || state.overview.rankProgressOverview;
          state.overview.recentAchievements = action.payload.recentAchievements || [];
          state.overview.recentProgression = action.payload.recentProgression || [];
        }
      })
      .addCase(fetchRanksOverview.rejected, (state, action) => {
        state.overview.loading = false;
        state.error = action.payload;
      })

      // Ranks List
      .addCase(fetchRanksList.pending, (state) => {
        state.ranksLoading = true;
        state.error = null;
      })
      .addCase(fetchRanksList.fulfilled, (state, action) => {
        state.ranksLoading = false;
        if (action.payload?.success) {
          state.ranks = action.payload.ranks || [];
          state.managementStats = action.payload.stats || state.managementStats;
          state.ranksPagination = action.payload.pagination || state.ranksPagination;
        }
      })
      .addCase(fetchRanksList.rejected, (state, action) => {
        state.ranksLoading = false;
        state.error = action.payload;
      })
      .addCase(createRank.pending, (state) => {
        state.ranksSaving = true;
      })
      .addCase(createRank.fulfilled, (state) => {
        state.ranksSaving = false;
      })
      .addCase(createRank.rejected, (state, action) => {
        state.ranksSaving = false;
        state.error = action.payload;
      })
      .addCase(updateRank.pending, (state) => {
        state.ranksSaving = true;
      })
      .addCase(updateRank.fulfilled, (state) => {
        state.ranksSaving = false;
      })
      .addCase(updateRank.rejected, (state, action) => {
        state.ranksSaving = false;
        state.error = action.payload;
      })

      // Achievements List
      .addCase(fetchAchievementsList.pending, (state) => {
        state.achievementsLoading = true;
        state.error = null;
      })
      .addCase(fetchAchievementsList.fulfilled, (state, action) => {
        state.achievementsLoading = false;
        if (action.payload?.success) {
          state.achievements = action.payload.achievements || [];
          state.achievementStats = action.payload.stats || state.achievementStats;
          state.achievementAnalytics = action.payload.analytics || [];
          if (Array.isArray(action.payload.categories) && action.payload.categories.length > 0) {
            state.categories = action.payload.categories;
          }
          state.achievementsPagination =
            action.payload.pagination || state.achievementsPagination;
        }
      })
      .addCase(fetchAchievementsList.rejected, (state, action) => {
        state.achievementsLoading = false;
        state.error = action.payload;
      })
      .addCase(createAchievement.pending, (state) => {
        state.achievementsSaving = true;
      })
      .addCase(createAchievement.fulfilled, (state) => {
        state.achievementsSaving = false;
      })
      .addCase(createAchievement.rejected, (state, action) => {
        state.achievementsSaving = false;
        state.error = action.payload;
      })
      .addCase(updateAchievement.pending, (state) => {
        state.achievementsSaving = true;
      })
      .addCase(updateAchievement.fulfilled, (state) => {
        state.achievementsSaving = false;
      })
      .addCase(updateAchievement.rejected, (state, action) => {
        state.achievementsSaving = false;
        state.error = action.payload;
      })

      // Rank Rules
      .addCase(fetchRankRules.pending, (state) => {
        state.rankRulesLoading = true;
        state.error = null;
      })
      .addCase(fetchRankRules.fulfilled, (state, action) => {
        state.rankRulesLoading = false;
        if (action.payload?.success) {
          state.rankRules = action.payload.rules || [];
          state.rankRulesStats = action.payload.stats || state.rankRulesStats;
          state.rankRulesPagination =
            action.payload.pagination || state.rankRulesPagination;
        }
      })
      .addCase(fetchRankRules.rejected, (state, action) => {
        state.rankRulesLoading = false;
        state.error = action.payload;
      })

      // Achievement Rules
      .addCase(fetchAchievementRules.pending, (state) => {
        state.achievementRulesLoading = true;
        state.error = null;
      })
      .addCase(fetchAchievementRules.fulfilled, (state, action) => {
        state.achievementRulesLoading = false;
        if (action.payload?.success) {
          state.achievementRules = action.payload.rules || [];
          state.achievementRulesStats =
            action.payload.stats || state.achievementRulesStats;
          if (Array.isArray(action.payload.categories) && action.payload.categories.length > 0) {
            state.categories = action.payload.categories;
          }
          state.achievementRulesPagination =
            action.payload.pagination || state.achievementRulesPagination;
        }
      })
      .addCase(fetchAchievementRules.rejected, (state, action) => {
        state.achievementRulesLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearRankError } = rankSlice.actions;
export default rankSlice.reducer;
