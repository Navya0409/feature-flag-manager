import axios from 'axios';
import { useAuthStore } from '../store/authStore.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        const { data } = await apiClient.post('/auth/refresh', { refreshToken });
        useAuthStore.getState().setAuth(
          useAuthStore.getState().user,
          data.data.accessToken,
          refreshToken
        );
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return apiClient(originalRequest);
      } catch {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  refresh: (refreshToken) => apiClient.post('/auth/refresh', { refreshToken }),
  logout: () => apiClient.post('/auth/logout'),
};

export const flagsAPI = {
  list: (params) => apiClient.get('/flags', { params }),
  create: (data) => apiClient.post('/flags', data),
  getByKey: (key) => apiClient.get(`/flags/${key}`),
  update: (key, data) => apiClient.patch(`/flags/${key}`, data),
  delete: (key) => apiClient.delete(`/flags/${key}`),
  toggle: (key) => apiClient.patch(`/flags/${key}/toggle`),
  updateRules: (key, rules) => apiClient.patch(`/flags/${key}/rules`, { targetingRules: rules }),
};

export const auditAPI = {
  getFlagAudit: (key) => apiClient.get(`/flags/${key}/audit`),
  getGlobal: (params) => apiClient.get('/audit', { params }),
};

export const aiAPI = {
  suggestName: (description) => apiClient.post('/ai/suggest-name', { description }),
  analyzeStaleFlags: () => apiClient.post('/ai/stale-flags'),
  analyzeImpact: (flagKey, action) => apiClient.post('/ai/impact', { flagKey, action }),
};

export const sdkAPI = {
  evaluate: (flagKey, userId) => {
    const params = userId ? { userId } : {};
    return apiClient.get(`/sdk/evaluate/${flagKey}`, { params });
  },
};

export default apiClient;
