const localApi = 'http://localhost:3001';
const deployedApi = 'https://devtrack-api-antar1902.onrender.com';
const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? deployedApi : localApi);
const API_BASE_URL = apiUrl.replace(/\/+$/, '');
export const hosted = API_BASE_URL !== localApi && API_BASE_URL !== 'http://127.0.0.1:3001';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const token = hosted && localStorage.getItem('devtrack_demo_token');
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(options.headers || {}),
    },
    ...options,
  };

  const response = await fetch(url, config);
  if (response.status === 401 && token && localStorage.getItem('devtrack_demo_token') === token) {
    localStorage.removeItem('devtrack_demo_token');
    localStorage.removeItem('devtrack_current_user');
    window.location.replace('/login');
  }
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `API request failed with status ${response.status}`);
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export { API_BASE_URL };
