import axios from 'axios'

const renderApiHost = import.meta.env.VITE_API_HOST
export const apiBaseUrl = renderApiHost
  ? `https://${renderApiHost}/api`
  : import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
})

export const healthAPI = {
  getStatus: () => api.get('/health'),
}

export const authAPI = {
  register: (details) => api.post('/auth/register', details),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}
export const studentAPI = {
  dashboard: () => api.get('/students/dashboard'),
  profile: () => api.get('/students/profile'),
  updateProfile: (details) => api.put('/students/profile', details),
}
export const categoryAPI = {
  list: (departmentId) => api.get('/categories', { params: departmentId ? { departmentId } : {} }),
}
export const departmentAPI = {
  list: () => api.get('/departments'),
}
export const grievanceAPI = {
  list: (params) => api.get('/grievances', { params }),
  create: (formData) => api.post('/grievances', formData),
  details: (id) => api.get(`/grievances/${id}`),
  updates: (id) => api.get(`/grievances/${id}/updates`),
  comments: (id) => api.get(`/grievances/${id}/comments`),
  addComment: (id, commentText) => api.post(`/grievances/${id}/comments`, { commentText }),
  reopen: (id, reason) => api.post(`/grievances/${id}/reopen`, { reason }),
  close: (id, remark) => api.post(`/grievances/${id}/close`, { remark }),
  feedback: (id) => api.get(`/grievances/${id}/feedback`),
  submitFeedback: (id, data) => api.post(`/grievances/${id}/feedback`, data),
}
export const officerAPI = {
  dashboard: () => api.get('/officers/dashboard'),
  grievances: (params) => api.get('/officers/grievances', { params }),
  details: (id) => api.get(`/officers/grievances/${id}`),
  comment: (id, commentText) => api.post(`/officers/grievances/${id}/comments`, { commentText }),
  transition: (id, data) => api.patch(`/officers/grievances/${id}/status`, data),
  profile: () => api.get('/officers/profile'),
  updateProfile: (data) => api.put('/officers/profile', data),
  notifications: () => api.get('/officers/notifications'),
  markNotificationRead: (id) => api.patch(`/officers/notifications/${id}/read`),
  markAllNotificationsRead: () => api.patch('/officers/notifications/read-all'),
}
export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  users: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
  students: (params) => api.get('/admin/students', { params }),
  officers: () => api.get('/admin/officers'),
  createOfficer: (data) => api.post('/admin/officers', data),
  updateOfficerStatus: (id, isActive) => api.patch(`/admin/officers/${id}/status`, { isActive }),
  departments: () => api.get('/admin/departments'),
  createDepartment: (data) => api.post('/admin/departments', data),
  updateDepartment: (id, data) => api.put(`/admin/departments/${id}`, data),
  categories: () => api.get('/admin/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  grievances: (params) => api.get('/admin/grievances', { params }),
  assign: (id, data) => api.patch(`/admin/grievances/${id}/assign`, data),
  review: (id) => api.patch(`/grievances/${id}/status`, { status: 'UNDER_REVIEW' }),
  profile: () => api.get('/admin/profile'),
  notifications: () => api.get('/admin/notifications'),
  markNotificationRead: (id) => api.patch(`/admin/notifications/${id}/read`),
  markAllNotificationsRead: () => api.patch('/admin/notifications/read-all'),
}
export const notificationAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
}

export default api
