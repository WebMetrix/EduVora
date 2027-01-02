import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';
import { toast } from 'react-toastify';
import { t } from '../../hooks/useTranslation';
import {
    persistLoginSession,
    clearLoginSession,
} from '../../utils/authSession';

// Auth Thunks
export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', credentials);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.loginFailedBackup'));
        }
    }
);


export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', credentials);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.registrationFailedBackup'));
        }
    }
);


// Google Auth Thunk
export const googleAuthUser = createAsyncThunk(
    'auth/googleAuthUser',
    async (authInput, { rejectWithValue }) => {
        try {
            const payload = typeof authInput === 'string'
                ? { credential: authInput }
                : {
                    credential: authInput?.credential,
                    ...(authInput?.referralCode ? { referralCode: authInput.referralCode } : {}),
                    ...(authInput?.mode ? { mode: authInput.mode } : {}),
                };
            // Sends the Google ID token (credential), optional referralCode, and mode to backend
            const response = await api.post('/auth/google', payload);
            return response.data;
        } catch (error) {
            return rejectWithValue({
                message: error.response?.data?.message || t('toast.auth.googleAuthFailedBackup'),
                code: error.response?.data?.code || null,
            });
        }
    }
);


export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/logout', {
                sessionId: sessionStorage.getItem('sessionid')
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.logoutFailedBackup'));
        } finally {
            clearLoginSession();
        }
    }
);


// Otp Thunks
export const sendOtp = createAsyncThunk(
    'auth/sendOtp',
    async (emailData, { rejectWithValue }) => {
        try {
            const response = await api.post('/otp/send', emailData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.sendOtpFailedBackup'));
        }
    }
);

export const verifyOtp = createAsyncThunk(
    'auth/verifyOtp',
    async (verificationData, { rejectWithValue }) => {
        try {
            const response = await api.post('/otp/verify', verificationData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.invalidOtpBackup'));
        }
    }
);

export const resendOtp = createAsyncThunk(
    'auth/resendOtp',
    async (emailData, { rejectWithValue }) => {
        try {
            const response = await api.post('/otp/resend', emailData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.resendOtpFailedBackup'));
        }
    }
);

export const resetPassword = createAsyncThunk(
    'auth/resetPassword',
    async (resetData, { rejectWithValue }) => {
        try {
            //Point to the new dedicated password route
            const response = await api.post('/password/reset', resetData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || t('toast.auth.passwordResetFailedBackup'));
        }
    }
);


const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            clearLoginSession();
        }
    },
    extraReducers: (builder) => {
        builder
            // --- Login user ---
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;

                // STORE JWT TOKEN, SESSION ID & LoginDetail IN SESSION STORAGE
                if (!persistLoginSession(action.payload)) {
                    state.user = null;
                    state.isAuthenticated = false;
                    state.error = t('toast.auth.unauthorizedMissingToken');
                    toast.error(t('toast.auth.unauthorized'));
                    return;
                }

                state.user = action.payload.user;
                state.isAuthenticated = true;
                state.error = null;
                toast.success(t('toast.auth.loginSuccess'));
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            })

            // --- Register user ---
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;

                // STORE TOKEN & LoginDetail IN SESSION STORAGE when returned
                if (action.payload?.token) {
                    persistLoginSession(action.payload);
                }
                state.user = action.payload?.user || null;
                toast.success(action.payload.message || t('toast.auth.registerSuccess'));
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            })

            // --- Google Auth ---
            .addCase(googleAuthUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(googleAuthUser.fulfilled, (state, action) => {
                state.loading = false;

                // STORE JWT TOKEN, SESSION ID & LoginDetail IN SESSION STORAGE
                if (!persistLoginSession(action.payload)) {
                    state.user = null;
                    state.isAuthenticated = false;
                    state.error = t('toast.auth.unauthorizedMissingToken');
                    toast.error(t('toast.auth.unauthorized'));
                    return;
                }

                state.user = action.payload.user;
                state.isAuthenticated = true;
                state.error = null;
                toast.success(t('toast.auth.googleSuccess'));
            })
            .addCase(googleAuthUser.rejected, (state, action) => {
                state.loading = false;
                const errorMessage = typeof action.payload === 'string'
                    ? action.payload
                    : (action.payload?.message || t('toast.auth.googleAuthFailedBackup'));
                state.error = errorMessage;
                toast.error(errorMessage);
            })

            // --- Logout user ---
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.isAuthenticated = false;
                clearLoginSession();

                toast.success(t('toast.auth.logoutSuccess'));
            })
            .addCase(logoutUser.rejected, (state, action) => {
                toast.error(action.payload);
            })

            // --- OTP Actions ---
            .addCase(sendOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(sendOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(sendOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            })

            .addCase(verifyOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(verifyOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(verifyOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            })

            .addCase(resendOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resendOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(resendOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            })

            // --- Reset Password ---
            .addCase(resetPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resetPassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(resetPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                toast.error(action.payload);
            });
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;