import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Goals API
export const goalsAPI = {
  getAll: (userId) => api.get(`/goals/${userId}`),
  create: (goal) => api.post('/goals', goal),
  update: (id, goal) => api.put(`/goals/${id}`, goal),
  delete: (id) => api.delete(`/goals/${id}`),
};

// Tasks API
export const tasksAPI = {
  getAll: (userId, startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return api.get(`/tasks/${userId}`, { params });
  },
  create: (task) => api.post('/tasks', task),
  update: (id, task) => api.put(`/tasks/${id}`, task),
  delete: (id) => api.delete(`/tasks/${id}`),
};

// Daily Plans API
export const dailyPlansAPI = {
  get: (userId, date) => api.get(`/daily-plans/${userId}/${date}`),
  update: (id, plan) => api.put(`/daily-plans/${id}`, plan),
  updateGoalProgress: (id, goalId, current) => 
    api.patch(`/daily-plans/${id}/goals/${goalId}`, { current }),
  toggleTask: (id, taskId, isCompleted) => 
    api.patch(`/daily-plans/${id}/tasks/${taskId}`, { isCompleted }),
};

// Reports API
export const reportsAPI = {
  get: (userId, startDate, endDate) => 
    api.get(`/reports/${userId}`, { params: { startDate, endDate } }),
};
