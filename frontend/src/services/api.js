import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchDashboardStats = () => api.get('/dashboard/stats');

export const fetchAttendancePercentages = (params) =>
  api.get('/analytics/percentages', { params });

export const fetchDefaulters = (params) =>
  api.get('/analytics/defaulters', { params });

export const fetchDailyReport = (params) =>
  api.get('/reports/daily', { params });

export const fetchMonthlyReport = (params) =>
  api.get('/reports/monthly', { params });

export const fetchStudentReport = (query) =>
  api.get('/reports/student', { params: { query } });

export const getExportUrl = (params) => {
  const searchParams = new URLSearchParams(params).toString();
  return `${API_BASE_URL}/reports/export?${searchParams}`;
};

export const fetchThresholdSettings = () => api.get('/settings/threshold');

export const updateThresholdSettings = (payload) =>
  api.put('/settings/threshold', payload);

export const fetchAuditLogs = (params) => api.get('/audit', { params });

export default api;
