const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('hg_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  // If using FormData, delete Content-Type so browser sets boundary
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || `HTTP error ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Auth
  login: (email, password) => apiRequest('/auth/login', { method: 'POST', body: { email, password } }),
  quickLogin: (params) => apiRequest('/auth/quick-login', { method: 'POST', body: params }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  getMe: () => apiRequest('/auth/me'),
  getDemoAccounts: () => apiRequest('/auth/demo-accounts'),

  // Complaints
  suggestClassification: (title, description) =>
    apiRequest('/complaints/suggest', { method: 'POST', body: { title, description } }),
  getComplaints: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/complaints${query ? `?${query}` : ''}`);
  },
  getComplaintById: (id) => apiRequest(`/complaints/${id}`),
  createComplaint: (data) => apiRequest('/complaints', { method: 'POST', body: data }),
  assignComplaint: (id, payload) => apiRequest(`/complaints/${id}/assign`, { method: 'POST', body: payload }),
  startWork: (id) => apiRequest(`/complaints/${id}/start`, { method: 'POST' }),
  completeRepair: (id, payload) => apiRequest(`/complaints/${id}/complete`, { method: 'POST', body: payload }),
  verifyComplaint: (id, payload) => apiRequest(`/complaints/${id}/verify`, { method: 'POST', body: payload }),
  overridePriority: (id, payload) => apiRequest(`/complaints/${id}/priority`, { method: 'PATCH', body: payload }),
  escalateComplaint: (id, payload) => apiRequest(`/complaints/${id}/escalate`, { method: 'POST', body: payload }),

  // Analytics
  getAnalyticsOverview: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/analytics/overview${query ? `?${query}` : ''}`);
  },
  getRecurringIssues: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/analytics/recurring-issues${query ? `?${query}` : ''}`);
  },
  getHostelHeatmap: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/analytics/heatmap${query ? `?${query}` : ''}`);
  },

  // Notifications
  getNotifications: () => apiRequest('/notifications'),
  markNotificationRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),

  // Master Data
  getHostels: () => apiRequest('/master/hostels'),
  getMaintenanceStaff: () => apiRequest('/master/maintenance-staff'),
  getPreventiveInspections: () => apiRequest('/master/preventive-inspections'),
  updateInspectionStatus: (id, status) =>
    apiRequest(`/master/preventive-inspections/${id}`, { method: 'PATCH', body: { status } }),

  // File Upload
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/upload', { method: 'POST', body: formData });
  }
};
