import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor for adding auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for handling errors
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

// Analytics API
export const analyticsApi = {
    getSummary: () => api.get('/analytics/summary'),
    getTrends: (period = 'week') => api.get('/analytics/trends', { params: { period } }),
    getScore: () => api.get('/analytics/score')
};

// Cycles API
export const cyclesApi = {
    getAll: (params) => api.get('/cycles', { params }),
    getOne: (id) => api.get(`/cycles/${id}`),
    create: (data) => api.post('/cycles', data),
    update: (id, data) => api.put(`/cycles/${id}`, data),
    delete: (id) => api.delete(`/cycles/${id}`),
    updateProgress: (id, data) => api.patch(`/cycles/${id}/progress`, data),
    getTemplates: () => api.get('/cycles/templates')
};

export default api;
