import axios from 'axios';

// Check if running on localhost / loopback
export const isLocalhost = () => {
  if (typeof window === 'undefined') return true;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '0.0.0.0'
  );
};

// Check if production API base URL is properly configured
export const isApiConfigured = () => {
  if (typeof window === 'undefined') return true;
  if (isLocalhost()) return true;

  const override = localStorage.getItem('incidentflow_api_override');
  if (override && override.trim()) return true;

  const envBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
  if (envBase && envBase.trim() && envBase.trim() !== '/api') return true;

  // The live Render production backend is wired as a built-in fallback
  return true;
};

// Prioritize dynamic runtime override, then VITE_API_BASE_URL, fallback to Render production API or local /api proxy
export const getEffectiveApiUrl = () => {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('incidentflow_api_override');
    if (override && override.trim()) {
      let clean = override.trim().replace(/\/+$/, '');
      if (!clean.endsWith('/api')) clean = `${clean}/api`;
      return clean;
    }
  }

  const envBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
  if (envBase && envBase.trim()) {
    let clean = envBase.trim().replace(/\/+$/, '');
    // Automatically ensure /api path is present so services calling /auth/login hit /api/auth/login
    if (!clean.endsWith('/api')) {
      clean = `${clean}/api`;
    }
    return clean;
  }

  // When running on production domain (e.g. Vercel) and no env var was provided at build time,
  // automatically route to the live Render backend:
  if (typeof window !== 'undefined' && !isLocalhost()) {
    return 'https://incidentflow-tasc.onrender.com/api';
  }

  return '/api';
};

export const setApiUrlOverride = (url) => {
  if (typeof window !== 'undefined') {
    if (!url || !url.trim()) {
      localStorage.removeItem('incidentflow_api_override');
    } else {
      let clean = url.trim().replace(/\/+$/, '');
      if (!clean.endsWith('/api')) clean = `${clean}/api`;
      localStorage.setItem('incidentflow_api_override', clean);
    }
    window.location.reload();
  }
};

export const clearApiUrlOverride = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('incidentflow_api_override');
    window.location.reload();
  }
};

const api = axios.create({
  baseURL: getEffectiveApiUrl(),
  timeout: 45000, // 45-second timeout to accommodate Render free-tier cold starts
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach Authorization Bearer header if token exists in localStorage
api.interceptors.request.use(
  (config) => {
    // Dynamic baseURL sync in case of runtime override
    config.baseURL = getEffectiveApiUrl();

    const token = localStorage.getItem('incidentflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle session expiration or auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired credentials and notify auth context
      localStorage.removeItem('incidentflow_token');
      localStorage.removeItem('incidentflow_user');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
