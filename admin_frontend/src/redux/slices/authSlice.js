import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';
import {
  getAdminUserFromSession,
  clearAdminSession,
} from '../../utils/adminSession';

export const logoutAdmin = createAsyncThunk(
  'auth/logoutAdmin',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/logout', {
        sessionId: sessionStorage.getItem('sessionid'),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    } finally {
      clearAdminSession();
    }
  }
);

const sessionUser = getAdminUserFromSession();

const initialState = {
  adminUser: sessionUser
    ? {
        name: sessionUser.name,
        role: sessionUser.role,
        email: sessionUser.email,
        userId: sessionUser.userId,
        avatarPath: sessionUser.avatarPath,
      }
    : null,
  isAuthenticated: Boolean(sessionUser),
  token: sessionUser?.token || null,
  loginDetail: sessionUser?.loginDetail || null,
  cachedProfile: sessionUser?.cachedProfile || null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAdminUser: (state, action) => {
      state.adminUser = action.payload;
    },
    syncSessionFromStorage: (state) => {
      const refreshed = getAdminUserFromSession();
      state.adminUser = refreshed
        ? {
            name: refreshed.name,
            role: refreshed.role,
            email: refreshed.email,
            userId: refreshed.userId,
            avatarPath: refreshed.avatarPath,
          }
        : null;
      state.isAuthenticated = Boolean(refreshed);
      state.token = refreshed?.token || null;
      state.loginDetail = refreshed?.loginDetail || null;
      state.cachedProfile = refreshed?.cachedProfile || null;
    },
    logout: (state) => {
      clearAdminSession();
      state.adminUser = null;
      state.isAuthenticated = false;
      state.token = null;
      state.loginDetail = null;
      state.cachedProfile = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.adminUser = null;
        state.isAuthenticated = false;
        state.token = null;
        state.loginDetail = null;
        state.cachedProfile = null;
      })
      .addCase(logoutAdmin.rejected, (state) => {
        state.adminUser = null;
        state.isAuthenticated = false;
        state.token = null;
        state.loginDetail = null;
        state.cachedProfile = null;
      });
  },
});

export const { setAdminUser, syncSessionFromStorage, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
