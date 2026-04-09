import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const analyzeMarket = async (pair) => {
  const response = await api.post('/analyze', { pair });
  // Return the actual data inside the success wrapper
  return response.data.data;
};

export const getAnalysisHistory = async (page = 1, limit = 20) => {
  const response = await api.get(`/analyze/history?page=${page}&limit=${limit}`);
  return response.data;
};

export default api;
