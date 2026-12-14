import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';
import { t } from '../../hooks/useTranslation';

export const fetchUserProfile = createAsyncThunk(
    'profile/fetchUserProfile',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/profile');
            // Store specific fields in session storage if needed, or stringify the whole response
            if (response.data) {
                sessionStorage.setItem('cachedProfile', JSON.stringify(response.data));
            }
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('profile.errors.fetchFailed'));
        }
    }
);

const getInitialCachedProfile = () => {
    try {
        const raw = sessionStorage.getItem('cachedProfile');
        return raw ? JSON.parse(raw) : null;
    } catch {
        sessionStorage.removeItem('cachedProfile');
        return null;
    }
};

const profileSlice = createSlice({
    name: 'profile',
    initialState: {
        data: getInitialCachedProfile(),
        loading: false,
        error: null,
    },
    reducers: {
        clearProfile: (state) => {
            state.data = null;
            sessionStorage.removeItem('cachedProfile');
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
