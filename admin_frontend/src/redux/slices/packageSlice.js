import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';

const errMsg = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

// ─── Tab 1: Packages ──────────────────────────────────────────────────────────

export const fetchAdminPackages = createAsyncThunk(
  'package/fetchPackages',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages', {
        params: {
          search: params.search?.trim() || undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          visibility: params.visibility && params.visibility !== 'all' ? params.visibility : undefined,
          priceRange: params.priceRange && params.priceRange !== 'all' ? params.priceRange : undefined,
          page: params.page || 1,
          limit: params.limit || 8,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch packages'));
    }
  }
);

export const fetchAdminPackageDetails = createAsyncThunk(
  'package/fetchPackageDetails',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/packages/${packageId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch package details'));
    }
  }
);

export const saveAdminPackage = createAsyncThunk(
  'package/savePackage',
  async ({ packageId, formData, payload }, { rejectWithValue }) => {
    try {
      const body = formData || payload;
      const cfg = formData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
      const response = packageId
        ? await api.put(`/admin/packages/${packageId}`, body, cfg)
        : await api.post('/admin/packages', body, cfg);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save package'));
    }
  }
);

export const toggleAdminPackage = createAsyncThunk(
  'package/togglePackage',
  async ({ packageId, field }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/${packageId}/toggle`, { field });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to update package status'));
    }
  }
);

export const duplicateAdminPackage = createAsyncThunk(
  'package/duplicatePackage',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/packages/${packageId}/duplicate`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to duplicate package'));
    }
  }
);

export const deleteAdminPackage = createAsyncThunk(
  'package/deletePackage',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/${packageId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to delete package'));
    }
  }
);

// ─── Tab 2: EBooks ────────────────────────────────────────────────────────────

export const fetchAdminEbooks = createAsyncThunk(
  'package/fetchEbooks',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages/ebooks/list', {
        params: {
          search: params.search?.trim() || undefined,
          category: params.category && params.category !== 'all' ? params.category : undefined,
          visibility: params.visibility && params.visibility !== 'all' ? params.visibility : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          sortDir: params.sortDir || 'desc',
          page: params.page || 1,
          limit: params.limit || 5,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch EBooks'));
    }
  }
);

export const saveAdminEbook = createAsyncThunk(
  'package/saveEbook',
  async ({ ebookId, formData, payload }, { rejectWithValue }) => {
    try {
      const body = formData || payload;
      const cfg = formData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
      const response = ebookId
        ? await api.put(`/admin/packages/ebooks/${ebookId}`, body, cfg)
        : await api.post('/admin/packages/ebooks', body, cfg);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save EBook'));
    }
  }
);

export const toggleAdminEbook = createAsyncThunk(
  'package/toggleEbook',
  async ({ ebookId, field }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/ebooks/${ebookId}/toggle`, { field });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to toggle EBook status'));
    }
  }
);

export const duplicateAdminEbook = createAsyncThunk(
  'package/duplicateEbook',
  async (ebookId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/packages/ebooks/${ebookId}/duplicate`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to duplicate EBook'));
    }
  }
);

export const deleteAdminEbook = createAsyncThunk(
  'package/deleteEbook',
  async (ebookId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/ebooks/${ebookId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to delete EBook'));
    }
  }
);

export const triggerEbookAudioConversion = createAsyncThunk(
  'package/convertEbookAudio',
  async (ebookId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/packages/ebooks/${ebookId}/convert-audio`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to queue audiobook conversion'));
    }
  }
);

// ─── Tab 3: Audio Books ───────────────────────────────────────────────────────

export const fetchAdminAudioBooks = createAsyncThunk(
  'package/fetchAudioBooks',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages/audiobooks/list', {
        params: {
          search: params.search?.trim() || undefined,
          category: params.category && params.category !== 'all' ? params.category : undefined,
          language: params.language && params.language !== 'all' ? params.language : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          page: params.page || 1,
          limit: params.limit || 8,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch Audio Books'));
    }
  }
);

export const saveAdminAudioBook = createAsyncThunk(
  'package/saveAudioBook',
  async ({ chapterId, formData, payload }, { rejectWithValue }) => {
    try {
      const body = formData || payload;
      const cfg = formData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined;
      const response = chapterId
        ? await api.put(`/admin/packages/audiobooks/${chapterId}`, body, cfg)
        : await api.post('/admin/packages/audiobooks', body, cfg);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save Audio Book'));
    }
  }
);

export const toggleAdminAudioBook = createAsyncThunk(
  'package/toggleAudioBook',
  async ({ chapterId, field }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/audiobooks/${chapterId}/toggle`, { field });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to update Audio Book'));
    }
  }
);

export const duplicateAdminAudioBook = createAsyncThunk(
  'package/duplicateAudioBook',
  async (chapterId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/packages/audiobooks/${chapterId}/duplicate`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to duplicate Audio Book'));
    }
  }
);

export const deleteAdminAudioBook = createAsyncThunk(
  'package/deleteAudioBook',
  async (chapterId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/audiobooks/${chapterId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to delete Audio Book'));
    }
  }
);

export const triggerChapterAudioConversion = createAsyncThunk(
  'package/convertChapterAudio',
  async (chapterId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/packages/audiobooks/${chapterId}/convert`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to queue AI audio conversion'));
    }
  }
);

export const fetchPackageMediaBlob = createAsyncThunk(
  'package/fetchMediaBlob',
  async ({ endpoint, mimeType = 'application/octet-stream' }, { rejectWithValue }) => {
    try {
      const response = await api.get(endpoint, { responseType: 'blob' });
      const resolvedType = response.headers?.['content-type'] || mimeType;
      return window.URL.createObjectURL(new Blob([response.data], { type: resolvedType }));
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Media file could not be loaded from storage.'));
    }
  }
);

// ─── Tab 4: Mappings ──────────────────────────────────────────────────────────

export const fetchPackageMappings = createAsyncThunk(
  'package/fetchMappings',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages/mappings/list', {
        params: {
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          productType: params.productType && params.productType !== 'all' ? params.productType : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
          search: params.search?.trim() || undefined,
          page: params.page || 1,
          limit: params.limit || 8,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch package mappings'));
    }
  }
);

export const savePackageMappings = createAsyncThunk(
  'package/saveMappings',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/packages/mappings', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save package mappings'));
    }
  }
);

export const togglePackageMapping = createAsyncThunk(
  'package/toggleMapping',
  async (mappingId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/mappings/${mappingId}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to toggle mapping status'));
    }
  }
);

export const bulkTogglePackageMappings = createAsyncThunk(
  'package/bulkToggleMappings',
  async ({ ids, active }, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/packages/mappings/bulk-toggle', { ids, active });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to update selected mappings'));
    }
  }
);

export const deletePackageMapping = createAsyncThunk(
  'package/deleteMapping',
  async (mappingId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/mappings/${mappingId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to remove mapping'));
    }
  }
);

// ─── Tab 5: Pricing & Offers ──────────────────────────────────────────────────

export const fetchPricingAndOffers = createAsyncThunk(
  'package/fetchPricing',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages/pricing/list', {
        params: { search: params.search?.trim() || undefined },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch pricing & offers'));
    }
  }
);

export const updateAdminPackagePricing = createAsyncThunk(
  'package/updatePackagePricing',
  async ({ packageId, ...payload }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/admin/packages/pricing/${packageId}`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to update package pricing'));
    }
  }
);

export const toggleAdminPackagePricing = createAsyncThunk(
  'package/togglePackagePricing',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/pricing/${packageId}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to toggle pricing status'));
    }
  }
);

export const resetAdminPackagePricing = createAsyncThunk(
  'package/resetPackagePricing',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/pricing/${packageId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to reset package pricing'));
    }
  }
);

export const saveAdminOffer = createAsyncThunk(
  'package/saveOffer',
  async ({ offerId, ...payload }, { rejectWithValue }) => {
    try {
      const response = offerId
        ? await api.put(`/admin/packages/offers/${offerId}`, payload)
        : await api.post('/admin/packages/offers', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save offer'));
    }
  }
);

export const toggleAdminOffer = createAsyncThunk(
  'package/toggleOffer',
  async (offerId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/offers/${offerId}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to toggle offer status'));
    }
  }
);

export const deleteAdminOffer = createAsyncThunk(
  'package/deleteOffer',
  async (offerId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/offers/${offerId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to delete offer'));
    }
  }
);

// ─── Tab 6: Content Access ────────────────────────────────────────────────────

export const fetchContentAccess = createAsyncThunk(
  'package/fetchAccess',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/packages/access/list', {
        params: {
          packageId: params.packageId && params.packageId !== 'all' ? params.packageId : undefined,
          status: params.status && params.status !== 'all' ? params.status : undefined,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to fetch content access mappings'));
    }
  }
);

export const saveContentAccessMapping = createAsyncThunk(
  'package/saveAccessMapping',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/packages/access', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to save content access mapping'));
    }
  }
);

export const toggleContentAccessStatus = createAsyncThunk(
  'package/toggleAccessStatus',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/admin/packages/access/${packageId}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to toggle content access'));
    }
  }
);

export const deleteContentAccessMapping = createAsyncThunk(
  'package/deleteAccessMapping',
  async (packageId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/packages/access/${packageId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to remove content access'));
    }
  }
);

export const toggleAccessMatrixPermission = createAsyncThunk(
  'package/toggleAccessMatrix',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch('/admin/packages/access/matrix', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(errMsg(error, 'Failed to update matrix permission'));
    }
  }
);

const initialState = {
  // Packages Tab
  packages: [],
  packageStats: { total: 0, active: 0, inactive: 0, totalPurchases: 0 },
  packagePagination: { page: 1, limit: 8, total: 0, totalPages: 1 },
  packageCatalog: { ebooks: [], audiobooks: [] },
  selectedPackageDetail: null,

  // EBooks Tab
  ebooks: [],
  ebookStats: { total: 0, active: 0, inactive: 0, totalDownloads: 0 },
  ebookPagination: { page: 1, limit: 5, total: 0, totalPages: 1 },
  coursesCatalog: [],

  // Audio Books Tab
  audiobooks: [],
  audioStats: { total: 0, active: 0, inactive: 0, featured: 0 },
  audioPagination: { page: 1, limit: 8, total: 0, totalPages: 1 },
  ebooksCatalogForAudio: [],

  // Mappings Tab
  mappings: [],
  mappingStats: { total: 0, packages: 0, ebooks: 0, audiobooks: 0 },
  mappingPagination: { page: 1, limit: 8, total: 0, totalPages: 1 },
  mappingPackages: [],
  mappingPairedProducts: [],

  // Pricing & Offers Tab
  packagePricing: [],
  offers: [],
  pricingHistory: [],
  pricingPackages: [],

  // Content Access Tab
  accessMappings: [],
  ebookPermissions: [],
  audioPermissions: [],
  accessPackages: [],

  loading: false,
  detailsLoading: false,
  saving: false,
  error: null,
};

const packageSlice = createSlice({
  name: 'package',
  initialState,
  reducers: {
    clearSelectedPackageDetail: (state) => {
      state.selectedPackageDetail = null;
    },
    clearPackageError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Packages
      .addCase(fetchAdminPackages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminPackages.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.packages = p.packages || [];
        state.packageStats = p.stats || state.packageStats;
        state.packagePagination = p.pagination || state.packagePagination;
        state.packageCatalog = p.catalog || state.packageCatalog;
      })
      .addCase(fetchAdminPackages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminPackageDetails.pending, (state) => {
        state.detailsLoading = true;
      })
      .addCase(fetchAdminPackageDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedPackageDetail = action.payload?.package || null;
      })
      .addCase(fetchAdminPackageDetails.rejected, (state, action) => {
        state.detailsLoading = false;
        state.error = action.payload;
      })

      // EBooks
      .addCase(fetchAdminEbooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminEbooks.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.ebooks = p.ebooks || [];
        state.ebookStats = p.stats || state.ebookStats;
        state.ebookPagination = p.pagination || state.ebookPagination;
        state.coursesCatalog = p.courses || [];
      })
      .addCase(fetchAdminEbooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Audio Books
      .addCase(fetchAdminAudioBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminAudioBooks.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.audiobooks = p.audiobooks || [];
        state.audioStats = p.stats || state.audioStats;
        state.audioPagination = p.pagination || state.audioPagination;
        state.ebooksCatalogForAudio = p.ebooks || [];
      })
      .addCase(fetchAdminAudioBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Mappings
      .addCase(fetchPackageMappings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPackageMappings.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.mappings = p.mappings || [];
        state.mappingStats = p.stats || state.mappingStats;
        state.mappingPagination = p.pagination || state.mappingPagination;
        state.mappingPackages = p.packages || [];
        state.mappingPairedProducts = p.pairedProducts || [];
      })
      .addCase(fetchPackageMappings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Pricing & Offers
      .addCase(fetchPricingAndOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPricingAndOffers.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.packagePricing = p.packagePricing || [];
        state.offers = p.offers || [];
        state.pricingHistory = p.history || [];
        state.pricingPackages = p.packages || [];
      })
      .addCase(fetchPricingAndOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Content Access
      .addCase(fetchContentAccess.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContentAccess.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.accessMappings = p.mappings || [];
        state.ebookPermissions = p.ebookPermissions || [];
        state.audioPermissions = p.audioPermissions || [];
        state.accessPackages = p.packages || [];
      })
      .addCase(fetchContentAccess.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Global mutation tracking
      .addMatcher(
        (action) =>
          action.type.startsWith('package/') &&
          !action.type.includes('/fetch') &&
          action.type.endsWith('/pending'),
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith('package/') &&
          !action.type.includes('/fetch') &&
          (action.type.endsWith('/fulfilled') || action.type.endsWith('/rejected')),
        (state, action) => {
          state.saving = false;
          if (action.type.endsWith('/rejected')) {
            state.error = action.payload;
          }
        }
      );
  },
});

export const { clearSelectedPackageDetail, clearPackageError } = packageSlice.actions;
export default packageSlice.reducer;
