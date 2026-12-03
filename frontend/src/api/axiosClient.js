import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3033';

const cacheInvalidators = new Set();

export function registerCacheInvalidator(fn) {
  cacheInvalidators.add(fn);
  return () => cacheInvalidators.delete(fn);
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sarvi_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || 'get').toLowerCase();
    const url = response.config?.url || '';
    if (method !== 'get' && url.startsWith('/api/admin/')) {
      cacheInvalidators.forEach((fn) => fn());
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
      localStorage.removeItem('sarvi_admin_token');
      localStorage.removeItem('sarvi_admin_user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default axiosClient;

