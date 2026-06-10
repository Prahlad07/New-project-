import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aqi_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('aqi_token');
      localStorage.removeItem('aqi_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (data) =>
  api.post('/auth/register', data);

// ── AQI ───────────────────────────────────────────────────────────
export const getAQIMap = () =>
  api.get('/aqi/map');

export const getWardAQI = (wardId) =>
  api.get(`/aqi/ward/${wardId}`);

export const getCityAQI = () =>
  api.get('/aqi/city');

export const getAQITrend = () =>
  api.get('/aqi/trend');

// ── Predictions ───────────────────────────────────────────────────
export const getWardPredictions = (wardId) =>
  api.get(`/predictions/ward/${wardId}`);

export const getHotspotPredictions = () =>
  api.get('/predictions/hotspots');

// ── Reports ───────────────────────────────────────────────────────
export const getReports = (params) =>
  api.get('/reports', { params });

export const submitReport = (data) =>
  api.post('/reports', data);

export const verifyReport = (id, action) =>
  api.patch(`/reports/${id}/verify`, { action });

// ── Alerts ────────────────────────────────────────────────────────
export const getAlerts = () =>
  api.get('/alerts');

// ── Hotspots ──────────────────────────────────────────────────────
export const getHotspots = () =>
  api.get('/hotspots');

export default api;
