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

// Action 1: View Users List & KPIs
export const fetchUsersList = createAsyncThunk(
  'user/fetchUsersList',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/users', {
        params: {
          search: params.search?.trim() || undefined,
          roleId: params.roleId && params.roleId !== 'all' ? params.roleId : undefined,
          statusCode: params.statusCode !== undefined && params.statusCode !== 'all' ? params.statusCode : undefined,
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          startDate: toIsoBoundary(params.dateRange?.startDate ?? params.dateRange?.fromDate),
          endDate: toIsoBoundary(params.dateRange?.endDate ?? params.dateRange?.toDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load users list');
    }
  }
);

// Action 8: Lookup Masters for Forms & Dropdowns
export const fetchUserLookups = createAsyncThunk(
  'user/fetchUserLookups',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/users/lookups');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load user lookup masters');
    }
  }
);

// Action 2: Full Single User Details
export const fetchUserDetails = createAsyncThunk(
  'user/fetchUserDetails',
  async (identifier, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/users/${encodeURIComponent(identifier)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load user details');
    }
  }
);

// Action 3: Create New User
export const createUserAccount = createAsyncThunk(
  'user/createUserAccount',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/users', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create user');
    }
  }
);

// Action 4: Update Existing User (JSON or multipart FormData)
export const updateUserAccount = createAsyncThunk(
  'user/updateUserAccount',
  async ({ identifier, data }, { rejectWithValue }) => {
    try {
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      const response = await api.put(
        `/admin/users/${encodeURIComponent(identifier)}`,
        data,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

// Action 4b: Instant Profile Picture Scan & Upload
export const updateUserPicture = createAsyncThunk(
  'user/updateUserPicture',
  async ({ identifier, file }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('profileImage', file);
      const response = await api.put(
        `/admin/users/${encodeURIComponent(identifier)}/picture`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile picture');
    }
  }
);

// Action 5: KYC Submissions List & KPIs
export const fetchKycSubmissions = createAsyncThunk(
  'user/fetchKycSubmissions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/users/kyc', {
        params: {
          search: params.search?.trim() || undefined,
          statusId: params.statusId && params.statusId !== 'all' ? params.statusId : undefined,
          proofTypeId: params.proofTypeId && params.proofTypeId !== 'all' ? params.proofTypeId : undefined,
          startDate: toIsoBoundary(params.dateRange?.startDate ?? params.dateRange?.fromDate),
          endDate: toIsoBoundary(params.dateRange?.endDate ?? params.dateRange?.toDate),
          page: params.page || 1,
          limit: params.limit || 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load KYC submissions');
    }
  }
);

// Action 6: Admin KYC Review Decision
export const updateKycDecision = createAsyncThunk(
  'user/updateKycDecision',
  async ({ uuid, kycStatusId, rejectionReasonId, remarks }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/users/kyc/${encodeURIComponent(uuid)}/status`, {
        kycStatusId,
        rejectionReasonId,
        remarks,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update KYC decision');
    }
  }
);

// Fetch Authenticated KYC Document Preview Blob (front | back | pan)
export const fetchKycDocumentPreview = createAsyncThunk(
  'user/fetchKycDocumentPreview',
  async ({ uuid, docType }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/admin/users/kyc/${encodeURIComponent(uuid)}/document/${encodeURIComponent(docType)}`,
        { responseType: 'blob' }
      );
      const contentType = response.headers?.['content-type'] || response.data?.type || 'image/jpeg';
      const objectUrl = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));
      return { docType, url: objectUrl, isPdf: contentType.includes('pdf') };
    } catch (error) {
      const message = await extractBlobErrorMessage(error, 'Document preview unavailable');
      return rejectWithValue(message);
    }
  }
);

// Action 7: Export Users (tabMode=1) or KYC Submissions (tabMode=2) CSV
export const exportUsersOrKycCsv = createAsyncThunk(
  'user/exportUsersOrKycCsv',
  async (params = {}, { rejectWithValue }) => {
    try {
      const uuidsParam =
        Array.isArray(params.uuids) && params.uuids.length > 0 ? params.uuids.join(',') : undefined;
      const response = await api.get('/admin/users/export', {
        params: {
          tabMode: params.tabMode || 1,
          uuids: uuidsParam,
          search: params.search?.trim() || undefined,
          roleId: params.roleId && params.roleId !== 'all' ? params.roleId : undefined,
          statusCode: params.statusCode !== undefined && params.statusCode !== 'all' ? params.statusCode : undefined,
          statusId: params.statusId && params.statusId !== 'all' ? params.statusId : undefined,
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          proofTypeId: params.proofTypeId && params.proofTypeId !== 'all' ? params.proofTypeId : undefined,
          startDate: toIsoBoundary(params.dateRange?.startDate ?? params.dateRange?.fromDate),
          endDate: toIsoBoundary(params.dateRange?.endDate ?? params.dateRange?.toDate),
        },
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute(
        'download',
        params.filename || (params.tabMode === 2 ? 'kyc_submissions_export.csv' : 'users_export.csv')
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      return { success: true };
    } catch (error) {
      const message = await extractBlobErrorMessage(error, 'Failed to export records');
      return rejectWithValue(message);
    }
  }
);

const initialState = {
  users: [],
  userStats: {
    total: 0,
    endUsers: 0,
    supportUsers: 0,
    adminUsers: 0,
    inactiveUsers: 0,
  },
  usersPagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  selectedUserDetails: null,
  kycSubmissions: [],
  kycStats: {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  },
  kycPagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  lookups: {
    roles: [],
    genders: [],
    packages: [],
    accountTypes: [],
    kycStatuses: [],
    identityTypes: [],
    rejectionReasons: [],
    directory: [],
  },
  loadingUsers: false,
  loadingDetails: false,
  submittingUser: false,
  uploadingAvatar: false,
  loadingKyc: false,
  updatingKyc: false,
  exporting: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
    clearSelectedUserDetails: (state) => {
      state.selectedUserDetails = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Users List
      .addCase(fetchUsersList.pending, (state) => {
        state.loadingUsers = true;
        state.error = null;
      })
      .addCase(fetchUsersList.fulfilled, (state, action) => {
        state.loadingUsers = false;
        state.users = action.payload.users || [];
        state.userStats = action.payload.stats || initialState.userStats;
        state.usersPagination = action.payload.pagination || initialState.usersPagination;
        if (action.payload.roles?.length) state.lookups.roles = action.payload.roles;
        if (action.payload.packages?.length) state.lookups.packages = action.payload.packages;
      })
      .addCase(fetchUsersList.rejected, (state, action) => {
        state.loadingUsers = false;
        state.error = action.payload;
      })
      // Lookup Masters
      .addCase(fetchUserLookups.fulfilled, (state, action) => {
        state.lookups = {
          ...state.lookups,
          ...action.payload,
        };
      })
      // User Details
      .addCase(fetchUserDetails.pending, (state) => {
        state.loadingDetails = true;
        state.error = null;
      })
      .addCase(fetchUserDetails.fulfilled, (state, action) => {
        state.loadingDetails = false;
        state.selectedUserDetails = action.payload.user || null;
      })
      .addCase(fetchUserDetails.rejected, (state, action) => {
        state.loadingDetails = false;
        state.error = action.payload;
      })
      // Create User
      .addCase(createUserAccount.pending, (state) => {
        state.submittingUser = true;
        state.error = null;
      })
      .addCase(createUserAccount.fulfilled, (state) => {
        state.submittingUser = false;
      })
      .addCase(createUserAccount.rejected, (state, action) => {
        state.submittingUser = false;
        state.error = action.payload;
      })
      // Update User
      .addCase(updateUserAccount.pending, (state) => {
        state.submittingUser = true;
        state.error = null;
      })
      .addCase(updateUserAccount.fulfilled, (state, action) => {
        state.submittingUser = false;
        if (action.payload.user) {
          state.selectedUserDetails = {
            ...(state.selectedUserDetails || {}),
            ...action.payload.user,
          };
        }
      })
      .addCase(updateUserAccount.rejected, (state, action) => {
        state.submittingUser = false;
        state.error = action.payload;
      })
      // Instant Avatar Scan & Upload
      .addCase(updateUserPicture.pending, (state) => {
        state.uploadingAvatar = true;
        state.error = null;
      })
      .addCase(updateUserPicture.fulfilled, (state, action) => {
        state.uploadingAvatar = false;
        if (action.payload.user) {
          state.selectedUserDetails = {
            ...(state.selectedUserDetails || {}),
            ...action.payload.user,
          };
        }
      })
      .addCase(updateUserPicture.rejected, (state, action) => {
        state.uploadingAvatar = false;
        state.error = action.payload;
      })
      // KYC Submissions
      .addCase(fetchKycSubmissions.pending, (state) => {
        state.loadingKyc = true;
        state.error = null;
      })
      .addCase(fetchKycSubmissions.fulfilled, (state, action) => {
        state.loadingKyc = false;
        state.kycSubmissions = action.payload.submissions || [];
        state.kycStats = action.payload.stats || initialState.kycStats;
        state.kycPagination = action.payload.pagination || initialState.kycPagination;
        if (action.payload.kycStatuses?.length) state.lookups.kycStatuses = action.payload.kycStatuses;
        if (action.payload.identityTypes?.length) state.lookups.identityTypes = action.payload.identityTypes;
        if (action.payload.rejectionReasons?.length) state.lookups.rejectionReasons = action.payload.rejectionReasons;
      })
      .addCase(fetchKycSubmissions.rejected, (state, action) => {
        state.loadingKyc = false;
        state.error = action.payload;
      })
      // KYC Decision
      .addCase(updateKycDecision.pending, (state) => {
        state.updatingKyc = true;
        state.error = null;
      })
      .addCase(updateKycDecision.fulfilled, (state) => {
        state.updatingKyc = false;
      })
      .addCase(updateKycDecision.rejected, (state, action) => {
        state.updatingKyc = false;
        state.error = action.payload;
      })
      // Export CSV
      .addCase(exportUsersOrKycCsv.pending, (state) => {
        state.exporting = true;
      })
      .addCase(exportUsersOrKycCsv.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportUsersOrKycCsv.rejected, (state, action) => {
        state.exporting = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserError, clearSelectedUserDetails } = userSlice.actions;
export default userSlice.reducer;
