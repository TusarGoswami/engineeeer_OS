import axios from 'axios';

export const AUTH_SESSION_EXPIRED_EVENT = 'engineeros:session-expired';

// In-memory token storage (XSS resilient)
let inMemoryAccessToken = null;
let activeRefreshPromise = null;

export const setAccessToken = token => {
  inMemoryAccessToken = token;
};

export const getAccessToken = () => inMemoryAccessToken;

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true, // Send httpOnly cookies (refreshToken)
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Coalesces concurrent 401 refresh attempts into a single in-flight /auth/refresh request
 * to prevent server refresh-token reuse detection races across axios and fetch SSE callers.
 */
export const refreshSession = async () => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await axios.post(
        `${api.defaults.baseURL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const newAccessToken = response.data?.data?.accessToken;
      if (!newAccessToken) {
        throw new Error('Missing access token in refresh response');
      }
      setAccessToken(newAccessToken);
      return newAccessToken;
    } catch (refreshError) {
      setAccessToken(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT));
      }
      throw refreshError;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
};

// Request Interceptor: Attach in-memory access token
api.interceptors.request.use(
  config => {
    if (inMemoryAccessToken) {
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response Interceptor: Auto-refresh on 401
api.interceptors.response.use(
  response => response,
  async error => {
    // Normalize server error envelope { error: { message } } -> error.response.data.message
    if (error.response?.data?.error?.message && !error.response.data.message) {
      error.response.data.message = error.response.data.error.message;
    }

    const originalRequest = error.config;

    // Skip retry on auth endpoints to prevent loops
    if (
      !error.response ||
      error.response.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url.includes('/auth/login') ||
      originalRequest.url.includes('/auth/register') ||
      originalRequest.url.includes('/auth/refresh') ||
      originalRequest.url.includes('/auth/oauth/')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const newAccessToken = await refreshSession();
    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    return api(originalRequest);
  }
);

export default api;
