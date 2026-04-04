import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

// get PROJECT_BACKEND_URL from vite define
const PROJECT_BACKEND_URL = import.meta.env.PROJECT_BACKEND_URL || 'https://cultural-bridge.ch';

const client = axios.create({
  baseURL: PROJECT_BACKEND_URL + '/api/v2',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// 从 cookie 读取 CSRF token
function getCsrfToken(): string {
  const name = 'csrftoken';
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [key, val] = cookie.trim().split('=');
    if (key === name) return decodeURIComponent(val);
  }
  return '';
}

client.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // POST/PATCH/PUT/DELETE 加上 CSRF token
  if (['post', 'patch', 'put', 'delete'].includes(config.method || '')) {
    config.headers['X-CSRFToken'] = getCsrfToken();
  }
  return config;
});

client.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export default client;
