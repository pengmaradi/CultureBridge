import { useAuthStore } from '@/store/authStore';

const BASE_URL = (import.meta.env.PROJECT_BACKEND_URL || 'https://cultural-bridge.ch') + '/api/v2';

function getCsrfToken(): string {
  const name = 'csrftoken';
  for (const cookie of document.cookie.split(';')) {
    const [key, val] = cookie.trim().split('=');
    if (key === name) return decodeURIComponent(val);
  }
  return '';
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

async function request<T = unknown>(
  method: Method,
  path: string,
  body?: unknown,
  isFormData = false,
): Promise<{ data: T; status: number }> {
  const token   = useAuthStore.getState().token;
  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  headers['Accept'] = 'application/json';

  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRFToken'] = csrf;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body instanceof FormData
      ? body
      : body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  // 401 自动登出
  if (res.status === 401) {
    useAuthStore.getState().logout();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  // 204 No Content
  if (res.status === 204) {
    return { data: null as T, status: 204 };
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`) as Error & {
      response: { status: number; data: unknown }
    };
    err.response = { status: res.status, data };
    throw err;
  }

  return { data, status: res.status };
}

const client = {
  get:    <T = unknown>(path: string) =>
    request<T>('GET', path),

  post:   <T = unknown>(path: string, body?: unknown) =>
    request<T>('POST', path, body),

  patch:  <T = unknown>(path: string, body?: unknown) =>
    request<T>('PATCH', path, body),

  put:    <T = unknown>(path: string, body?: unknown) =>
    request<T>('PUT', path, body),

  delete: <T = unknown>(path: string) =>
    request<T>('DELETE', path),

  // multipart/form-data 上传
  upload: <T = unknown>(path: string, formData: FormData) =>
    request<T>('POST', path, formData, true),
};

export default client;
