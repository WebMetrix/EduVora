import axios from "axios";
import {
    getStoredJwtToken,
    isValidJwtToken,
    clearLoginSession,
} from "../utils/authSession";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,    // Allow sending cookies with requests
    headers: {
        "Content-Type": "application/json",
    },
});

// Add a request interceptor to attach the token if cookies are blocked
api.interceptors.request.use((config) => {
    const token = getStoredJwtToken() || sessionStorage.getItem('sessionid');
    if (isValidJwtToken(token)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add a response interceptor to handle global 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Clear the session tokens and force unauthorized access handling
            clearLoginSession();
            // Check if we are not already on public/auth pages to avoid redirect loops
            const path = window.location.pathname;
            if (path !== '/login' && path !== '/register' && path !== '/forgotpassword' && path !== '/accessdenied') {
                window.location.href = '/accessdenied';
            }
        }
        return Promise.reject(error);
    }
);

export default api;