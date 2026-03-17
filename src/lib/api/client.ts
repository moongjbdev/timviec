import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '@/constants/api';

// Cookie keys and options
const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

// Cookie options for security
const cookieOptions: Cookies.CookieAttributes = {
    expires: 7, // 7 days
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'lax', // CSRF protection
    path: '/',
};

// Refresh token with longer expiry
const refreshTokenOptions: Cookies.CookieAttributes = {
    ...cookieOptions,
    expires: 30, // 30 days
};

// Token storage helpers using cookies
export const tokenStorage = {
    getAccessToken: () => {
        if (typeof window === 'undefined') return null;
        return Cookies.get(ACCESS_TOKEN_KEY) || null;
    },
    getRefreshToken: () => {
        if (typeof window === 'undefined') return null;
        return Cookies.get(REFRESH_TOKEN_KEY) || null;
    },
    setTokens: (accessToken: string, refreshToken: string) => {
        if (typeof window === 'undefined') return;
        Cookies.set(ACCESS_TOKEN_KEY, accessToken, cookieOptions);
        Cookies.set(REFRESH_TOKEN_KEY, refreshToken, refreshTokenOptions);
    },
    clearTokens: () => {
        if (typeof window === 'undefined') return;
        Cookies.remove(ACCESS_TOKEN_KEY, { path: '/' });
        Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
    },
};

// Create axios instance
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token!);
        }
    });
    failedQueue = [];
};

// Request interceptor - add auth token
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = tokenStorage.getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle errors & auto refresh token
apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Skip refresh for auth endpoints
        const isAuthEndpoint = originalRequest.url?.includes('/auth/');

        // Handle 401 - Token expired
        if (
            error.response?.status === 401 &&
            !originalRequest._retry && // Kiểm tra xem có lần retry nào chưa nếu có rồi mà vẫn gọi -> loop vô hạn
            !isAuthEndpoint // không cho ở auth enpoint
        ) {
            //Nếu đang refresh trước đó thì chờ lấy kết quả 
            if (isRefreshing) {
                // Wait for the refresh to complete
                return new Promise((resolve, reject) => {
                    failedQueue.push({
                        //Resoleve hàm của phần tử mảng <= failedQueue
                        resolve: (token: string) => {
                            if (originalRequest.headers) {
                                originalRequest.headers.Authorization = `Bearer ${token}`;
                            }
                            resolve(apiClient(originalRequest));
                        },
                        reject,
                    });
                });
            }

            //Gán biến là đang thực hiện refreshing
            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const refreshToken = tokenStorage.getRefreshToken();
                if (!refreshToken) {
                    throw new Error('No refresh token');
                }

                // Call refresh endpoint
                const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                    refreshToken,
                });

                const { access_token, refresh_token } = response.data.data;
                tokenStorage.setTokens(access_token, refresh_token);

                processQueue(null, access_token);

                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${access_token}`;
                }

                return apiClient(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                tokenStorage.clearTokens();

                // Redirect to login
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }

                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
