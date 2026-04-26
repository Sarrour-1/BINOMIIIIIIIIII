import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',

});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('binomi_token'); // unified token
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('binomi_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

////////////////////////////////////////////////////////
// 🔐 AUTH
////////////////////////////////////////////////////////

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),

  verify: (dataOrToken) =>
    typeof dataOrToken === 'string'
      ? api.get(`/auth/verify?token=${dataOrToken}`)
      : api.post('/auth/verify-email', dataOrToken),

  resend: (data) => api.post('/auth/resend-code', data),

  logout: () => localStorage.removeItem('binomi_token'),
};

////////////////////////////////////////////////////////
// 👤 USER
////////////////////////////////////////////////////////

export const userAPI = {
  getMe: () => api.get('/users/me'),

  getAll: () => api.get('/users'),

  updateProfile: (data) => api.put('/users/me/profile', data),
  updateProfileAlt: (data) => api.put('/users/me', data),

  updatePreferences: (data) =>
    api.put('/users/me/preferences', data),

  toggleActive: (id) =>
    api.put(`/users/${id}/toggle`),

  deleteUser: (id) =>
    api.delete(`/users/${id}`),

  uploadAvatar: (form) =>
    api.post('/users/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getMembers: (ids) =>
    api.get('/users/members', { params: { ids: ids.join(',') } }),
};

////////////////////////////////////////////////////////
// 📢 COLOC POSTS
////////////////////////////////////////////////////////

export const colocAPI = {
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),

  getMine: () => api.get('/posts/my'),

  getMyPostsWithCandidatures: () =>
    api.get('/posts/my-with-candidatures'),

  getCandidatures: (postId) =>
    api.get(`/posts/${postId}/candidatures`),

  create: (formData) =>
    api.post('/posts', formData, {
     
    }),

  update: (id, formData) =>
    api.put(`/posts/${id}`, formData, {

    }),

  delete: (id) => api.delete(`/posts/${id}`),

  toggle: (id) => api.put(`/posts/${id}/toggle`),

  apply: (id) => api.post(`/posts/${id}/apply`),

  decideCandidature: (postId, userId, status, code) =>
    api.put(`/posts/${postId}/candidatures/${userId}/status`, { status, code }),

  setAccessCode: (postId, code) =>
    api.put(`/posts/${postId}/access-code`, { code }),
};

////////////////////////////////////////////////////////
// 📩 APPLICATIONS
////////////////////////////////////////////////////////

export const applicationAPI = {
  apply: (postId) => api.post(`/applications/${postId}`),

  check: (postId) =>
    api.get(`/applications/check/${postId}`),

  getReceived: () =>
    api.get('/applications/received'),

  getSent: () =>
    api.get('/applications/sent'),

  getByPost: (postId) =>
    api.get(`/applications/post/${postId}`),

  getStats: () =>
    api.get('/applications/stats'),

  pendingCount: () =>
    api.get('/applications/pending-count'),

  updateStatus: (id, status) =>
    api.put(`/applications/${id}/status`, { status }),
};

////////////////////////////////////////////////////////
// 🛠 ADMIN
////////////////////////////////////////////////////////

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),

  // posts (multi-backend support)
  getPosts: () => api.get('/posts/admin/all'),
  getPendingPosts: () => api.get('/posts/admin/pending'),

  approvePost: (id) =>
    api.put(`/posts/admin/${id}/validate`),

  rejectPost: (id, reason) =>
    api.put(`/posts/admin/${id}/reject`, { reason }),

  togglePost: (id) =>
    api.put(`/posts/admin/${id}/toggle`),

  deletePost: (id) =>
    api.delete(`/posts/${id}`),

  createUser: (data) =>
    api.post('/users/admin', data),

  updateUser: (id, data) =>
    api.put(`/users/admin/${id}`, data),

  createPost: (data) =>
    api.post('/posts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

////////////////////////////////////////////////////////
// 📋 TASKS
////////////////////////////////////////////////////////

export const taskAPI = {
  getAll: (houseId) =>
    api.get('/tasks', { params: { houseId } }),

  create: (data) => api.post('/tasks', data),

  update: (id, data) =>
    api.put(`/tasks/${id}`, data),

  toggle: (id) =>
    api.patch(`/tasks/${id}/toggle`),

  delete: (id) =>
    api.delete(`/tasks/${id}`),
};

////////////////////////////////////////////////////////
// 📅 CALENDAR
////////////////////////////////////////////////////////

export const calendarAPI = {
  getAll: (houseId, memberId) =>
    api.get('/calendar', { params: { houseId, memberId } }),

  create: (data) => api.post('/calendar', data),

  update: (id, data) =>
    api.put(`/calendar/${id}`, data),

  delete: (id) =>
    api.delete(`/calendar/${id}`),
};

////////////////////////////////////////////////////////
// 💰 BUDGET
////////////////////////////////////////////////////////

export const budgetAPI = {
  getAll: (spaceId) =>
    api.get('/budget', { params: { spaceId } }),

  getStats: (spaceId) =>
    api.get('/budget/stats', { params: { spaceId } }),

  create: (data) => api.post('/budget', data),

  delete: (id, spaceId) =>
    api.delete(`/budget/${id}`, { params: { spaceId } }),
};

////////////////////////////////////////////////////////
// 💬 MESSAGES
////////////////////////////////////////////////////////

export const messageAPI = {
  getGroup:       (spaceId) => api.get(`/messages/space/${spaceId}`),
  getPrivate:     (spaceId, otherUserId) => api.get(`/messages/space/${spaceId}/private/${otherUserId}`),
  send:           (spaceId, content) => api.post(`/messages/space/${spaceId}`, { content }),
  sendPrivate:    (spaceId, recipientId, content) => api.post(`/messages/space/${spaceId}/private/${recipientId}`, { content }),
  typing:         (spaceId) => api.post(`/messages/space/${spaceId}/typing`),
};

export const spaceAPI = {
  getMine:    () => api.get('/spaces/mine'),
  getAllMine: () => api.get('/spaces/mine-all'),
  getByPost:  (postId) => api.get(`/spaces/by-post/${postId}`),
  join:       (code) => api.post('/spaces/join', { code }),
  sendCode:      (spaceId, userId) => api.post(`/spaces/${spaceId}/send-code`, { userId }),
  inviteByEmail: (spaceId, email) => api.post(`/spaces/${spaceId}/invite-by-email`, { email }),
  leave:         (spaceId) => api.delete(`/spaces/${spaceId}/leave`),
};

export const notifAPI = {
  getAll:      () => api.get('/notifications'),
  getCount:    () => api.get('/notifications/count'),
  markAllRead: () => api.put('/notifications/read-all'),
  markRead:    (id) => api.put(`/notifications/${id}/read`),
  clearRead:   () => api.delete('/notifications/clear'),
};

export const voteAPI = {
  // Cast a YES/NO vote (coloc member)
  castVote:    (voteId, accept) => api.post(`/votes/${voteId}/vote`, { accept }),

  // Owner direct decision (immediate accept/reject)
  decide:      (voteId, accept) => api.post(`/votes/${voteId}/decide`, { accept }),

  // Get votes pending for current user
  getPending:  () => api.get('/votes/pending'),

  // Get the vote for a specific application
  getByApp:    (applicationId) => api.get(`/votes/application/${applicationId}`),

  // Get all votes for a post
  getByPost:   (postId) => api.get(`/votes/post/${postId}`),
};

