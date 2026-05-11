import axios from 'axios';
import AuthStorage from '../utils/AuthStorage';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const authData = AuthStorage.get();
  if (authData?.token) {
    config.headers.Authorization = `Bearer ${authData.token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      AuthStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const departmentAPI = {
  getAll: () => api.get('/departments'),
  create: (data: any) => api.post('/departments', data),
  update: (id: number, data: any) => api.put(`/departments/${id}`, data),
  delete: (id: number) => api.delete(`/departments/${id}`),
};

export const employeeAPI = {
  getAll: () => api.get('/employees'),
  create: (data: FormData) => api.post('/employees', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id: number, data: any) => api.put(`/employees/${id}`, data),
  updateStatus: (id: number, status: string) => 
    api.put(`/employees/${id}/status`, { status }),
};

export const leaveAPI = {
  getTypes: () => api.get('/leave-types'),
  getRequests: () => api.get('/leave-requests'),
  createRequest: (data: any) => api.post('/leave-requests', data),
  updateStatus: (id: number, status: string, comments?: string) =>
    api.put(`/leave-requests/${id}/status`, { status, comments }),
};

export const holidayAPI = {
  getAll: (year?: number) => api.get('/holidays', { params: { year } }),
  create: (data: any) => api.post('/holidays', data),
  update: (id: number, data: any) => api.put(`/holidays/${id}`, data),
  delete: (id: number) => api.delete(`/holidays/${id}`),
};

export const attendanceAPI = {
  getRequests: () => api.get('/attendance-requests'),
  createRequest: (data: any) => api.post('/attendance-requests', data),
  updateStatus: (id: number, status: string) =>
    api.put(`/attendance-requests/${id}/status`, { status }),
};

export default api;