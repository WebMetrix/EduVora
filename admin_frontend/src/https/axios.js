import axios from "axios";
import { getStoredAdminJwtToken, clearAdminSession } from "../utils/adminSession";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,    // Allow sending cookies with requests
    headers: {
        "Content-Type": "application/json",
    },
});

// Add a request interceptor to attach JWT token if cookies are blocked
api.interceptors.request.use((config) => {
    const token = getStoredAdminJwtToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add a response interceptor to handle global 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            clearAdminSession();
            window.dispatchEvent(new Event('eduvora:unauthorized'));
        }
        return Promise.reject(error);
    }
);

export default api;