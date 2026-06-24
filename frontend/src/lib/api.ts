import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Functions
export const authApi = {
  login: (email: string, password: string) => {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);
    return api.post('/auth/login', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },

  register: (email: string, password: string, name: string, role: 'citizen' | 'enterprise') =>
    api.post('/auth/register', { email, password, name, role }),

  getMe: () =>
    api.get('/auth/me'),
};

export const aqiApi = {
  getCurrent: () =>
    api.get('/aqi/current'),

  getStations: () =>
    api.get('/aqi/stations'),

  getHistory: () =>
    api.get('/aqi/history'),

  getRawStations: () =>
    api.get('/aqi/stations/raw'),
};

export const trafficApi = {
  getIntersections: () =>
    api.get('/intersections'),

  getIntersectionDetail: (id: number) =>
    api.get(`/intersections/${id}`),

  getTrafficCurrent: () =>
    api.get('/traffic/current'),

  getHeatRank: () =>
    api.get('/intersections/heat-rank'),
};

export const carbonApi = {
  calculate: (data: {
    employeeCount: number;
    avgCommuteKm: number;
    commuteBreakdown: { mode: string; percentage: number }[];
  }) => api.post('/carbon/calculate', data),

  getReport: (data: {
    employeeCount: number;
    avgCommuteKm: number;
    commuteBreakdown: { mode: string; percentage: number; emissionFactor: number }[];
  }) => api.post('/carbon/report', data, { responseType: 'blob' }),
};

export const signalApi = {
  getComparison: () =>
    api.get('/signals/compare', {
      params: { t: Date.now() },
      headers: { 'Cache-Control': 'no-store' },
    }),
};