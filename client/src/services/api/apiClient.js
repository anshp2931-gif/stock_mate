import axios from




'axios';
import * as SecureStore from 'expo-secure-store';
import { config } from '@/config';


// ── Token storage keys ──────────────────────────────────────────────────────
const ACCESS_TOKEN_KEY = 'stockmate_access_token';
const REFRESH_TOKEN_KEY = 'stockmate_refresh_token';

// ── Axios instance ───────────────────────────────────────────────────────────
const apiClient = axios.create({
  baseURL: config.apiUrl,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

// ── Request interceptor: attach token ───────────────────────────────────────
apiClient.interceptors.request.use(
  async (req) => {
    const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    if (token && req.headers) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 & refresh token ────────────────────────
let isRefreshing = false;
let failedQueue =


[];

function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint =
    originalRequest?.url?.includes('/auth/login') ||
    originalRequest?.url?.includes('/auth/register') ||
    originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${config.apiUrl}/auth/refresh`, {
          refreshToken
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, newRefreshToken);

        apiClient.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
        await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
        // Let the auth store handle navigation
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Build structured API error
    const apiError = {
      message: error.response?.data?.message ?? error.message ?? 'Unknown error',
      statusCode: error.response?.status ?? 0,
      errors: error.response?.data?.errors
    };

    return Promise.reject(apiError);
  }
);

// ── Helper wrappers ──────────────────────────────────────────────────────────
function normalizeData(data) {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map(normalizeData);
  }
  const obj = data;
  const result = {};
  for (const key of Object.keys(obj)) {
    result[key] = normalizeData(obj[key]);
  }
  if (result._id && !result.id) {
    result.id = String(result._id);
  }
  return result;
}

export async function get(url, params) {
  const response = await apiClient.get(url, { params });
  return normalizeData(response.data.data);
}

export async function post(url, data) {
  const response = await apiClient.post(url, data);
  return normalizeData(response.data.data);
}

export async function put(url, data) {
  const response = await apiClient.put(url, data);
  return normalizeData(response.data.data);
}

export async function patch(url, data) {
  const response = await apiClient.patch(url, data);
  return normalizeData(response.data.data);
}

export async function del(url) {
  const response = await apiClient.delete(url);
  return normalizeData(response.data.data);
}

export { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY };
export default apiClient;