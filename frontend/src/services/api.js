import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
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

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    const status = error.response?.status;

    if (status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
      toast.error('Session expired. Please log in again.');
    } else if (status === 403) {
      toast.error('You do not have permission to perform this action.');
    } else if (status >= 500) {
      toast.error('Server error. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
  changePassword: (data) => api.patch('/auth/change-password', data),
};

// ─── Tickets ─────────────────────────────────────────────────────────────────
export const ticketApi = {
  create: (formData) => api.post('/tickets', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (params) => api.get('/tickets', { params }),
  getOne: (id) => api.get(`/tickets/${id}`),
  update: (id, data) => api.patch(`/tickets/${id}`, data),
  updateWithImages: (id, formData) =>
    api.patch(`/tickets/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/tickets/${id}`),
  getAnalytics: () => api.get('/tickets/analytics'),
};

// ─── Properties ──────────────────────────────────────────────────────────────
export const propertyApi = {
  create: (data) => api.post('/properties', data),
  getAll: () => api.get('/properties'),
  getOne: (id) => api.get(`/properties/${id}`),
  update: (id, data) => api.patch(`/properties/${id}`, data),
  addTenant: (id, tenantEmail) => api.post(`/properties/${id}/tenants`, { tenantEmail }),
  removeTenant: (id, tenantId) => api.delete(`/properties/${id}/tenants/${tenantId}`),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userApi = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.patch(`/users/${id}`, data),
  getContractors: () => api.get('/users/contractors'),
};

// ─── Comments ────────────────────────────────────────────────────────────────
export const commentApi = {
  getAll: (ticketId) => api.get(`/comments/${ticketId}`),
  add: (ticketId, data) => api.post(`/comments/${ticketId}`, data),
  delete: (id) => api.delete(`/comments/${id}`),
};
