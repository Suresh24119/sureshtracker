import axios, { AxiosError } from 'axios';
import { API_URL } from '../constants/config';
import { API_CONFIG } from '../constants/api';
import { useAuthStore } from '../store/auth.store';

const api = axios.create({
    baseURL: API_URL,
    timeout: API_CONFIG.TIMEOUT,
});

const PUBLIC_ENDPOINTS = [
    '/auth/login'
];

api.interceptors.request.use(
    async (config) => {
        // GLOBAL DEBUG: Log every request to see what's happening
        console.log(`📡 [API Request] ${config.method?.toUpperCase()} ${config.url}`);
        if (config.data && !(config.data instanceof FormData)) {
            console.log('📦 [API Request Body]:', JSON.stringify(config.data));
        }

        const token = useAuthStore.getState().token;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            config.headers['x-auth-token'] = token;
        }

        // ✅ NEW: Detect FormData and remove Content-Type header
        // Check for instance OR the React Native specific _parts property
        const isFormData = config.data instanceof FormData ||
            (config.data && typeof config.data === 'object' && Array.isArray(config.data._parts));

        if (isFormData) {
            console.log('🚀 [API] FormData detected for ' + config.url);

            // 1. Force override transformRequest so Axios doesn't touch the FormData
            config.transformRequest = [(data) => data];

            // 2. Remove Content-Type header so browser sets boundary
            if (config.headers) {
                const headers = config.headers as any;

                // Iterate over all keys to find and remove any case variation of Content-Type
                Object.keys(headers).forEach(key => {
                    if (key.toLowerCase() === 'content-type') {
                        delete headers[key];
                    }
                });

                // Let the browser/engine set the correct Content-Type with boundary
            }

            try {
                console.log('✅ [API] Content-Type set to null. Headers:', JSON.stringify(config.headers));
            } catch (e) { }
        }

        return config;
    },


    (error) => {
        console.error('❌ [API] Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Response Interceptor: Standardized Error Handling
api.interceptors.response.use(
    (response) => {
        console.log(`✅ [API] ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
        return response;
    },
    (error) => {
        // Diagnostic logging for Network Errors
        // Diagnostic logging for Network Errors
        if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
            console.error('🚨 [API] Network Error Detected!');
            console.error('📍 Target URL:', error.config?.baseURL + (error.config?.url || ''));

            if (error.config) {
                console.error('🔧 Request Headers:', JSON.stringify(error.config.headers, null, 2));

                const isFormData = error.config.data instanceof FormData ||
                    (error.config.data && typeof error.config.data === 'object' && Array.isArray(error.config.data._parts));
                console.error('📦 Is FormData:', !!isFormData);
            }

            console.error('💡 PROTIP: Ensure your mobile device is on the SAME Wi-Fi as your laptop (' + (error.config?.baseURL || '') + ')');
        }

        const data = error.response?.data;
        const message = data?.message || data?.msg || error.message;
        const path = error.config?.url || 'unknown path';

        console.error('❌ [API Error] Details:');
        console.error(`📍 Path: ${path}`);
        console.error(`💬 Message: ${message}`);

        if (data?.error) {
            console.error('📋 Server Detail:', JSON.stringify(data.error));
        }

        if (error.response?.status === 401) {
            const { token, logout } = useAuthStore.getState();
            if (token) {
                console.warn(' Token rejected - Logging out...');
                logout();
            }
        }

        return Promise.reject({
            ...error,
            message,
        });
    }
);

export default api;