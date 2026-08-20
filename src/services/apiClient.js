import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach JWT Access Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sentinel_token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Seamless 401 Refresh & Request Retry Queue
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loop if auth endpoints themselves return 401
    const isAuthEndpoint = originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/logout');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      const refreshToken = localStorage.getItem('sentinel_refresh_token');

      if (!refreshToken) {
        localStorage.removeItem('sentinel_token');
        localStorage.removeItem('sentinel_refresh_token');
        localStorage.removeItem('sentinel_user');
        window.dispatchEvent(new Event('sentinel-auth-expired'));
        const customErr = {
          message: error.response?.data?.message || 'Session expired. Please log in again.',
          status: 401
        };
        return Promise.reject(customErr);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post(
          `${BASE_URL}/auth/refresh`,
          { refreshToken },
          { headers: { 'Content-Type': 'application/json' }, withCredentials: true }
        );

        const responsePayload = refreshResponse.data?.data || refreshResponse.data;
        const newAccessToken = responsePayload?.accessToken || responsePayload?.token;
        const newRefreshToken = responsePayload?.refreshToken;

        if (newAccessToken) {
          localStorage.setItem('sentinel_token', newAccessToken);
          if (newRefreshToken) {
            localStorage.setItem('sentinel_refresh_token', newRefreshToken);
          }

          apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          processQueue(null, newAccessToken);
          isRefreshing = false;

          return apiClient(originalRequest);
        } else {
          throw new Error('Failed to obtain new access token from refresh endpoint.');
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        isRefreshing = false;
        localStorage.removeItem('sentinel_token');
        localStorage.removeItem('sentinel_refresh_token');
        localStorage.removeItem('sentinel_user');
        window.dispatchEvent(new Event('sentinel-auth-expired'));

        const customErr = {
          message: refreshErr.response?.data?.message || 'Session expired. Please log in again.',
          status: 401
        };
        return Promise.reject(customErr);
      }
    }

    let errorMsg = error.response?.data?.error || error.response?.data?.message;
    if (error.response?.data?.details && Array.isArray(error.response.data.details) && error.response.data.details.length > 0) {
      const detailsMsg = error.response.data.details.map(d => d.message || `${d.field}: invalid`).join('; ');
      errorMsg = errorMsg ? `${errorMsg} (${detailsMsg})` : detailsMsg;
    }
    if (!errorMsg && error.response?.status === 500 && (!error.response?.data || typeof error.response?.data === 'string')) {
      errorMsg = 'Backend server connection error (500). Please ensure backend service is running on port 5000.';
    }
    if (!errorMsg && (error.message === 'Network Error' || error.code === 'ERR_NETWORK')) {
      errorMsg = 'Network Error: Cannot connect to forensic backend API on port 5000. Please ensure the backend server is running.';
    }
    if (!errorMsg) {
      errorMsg = error.message || 'API Communication Failure';
    }

    const formattedError = {
      message: errorMsg,
      status: error.response?.status || 500,
      data: error.response?.data || null
    };

    return Promise.reject(formattedError);
  }
);

export default apiClient;
