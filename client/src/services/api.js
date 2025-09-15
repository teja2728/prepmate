import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', { profile: profileData }),
  verifyToken: () => api.get('/auth/verify'),
}

// Resume API
export const resumeAPI = {
  upload: (formData) => api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAnalysis: () => api.get('/resume/analysis'),
  generateQuestions: (jobRole) => api.post('/resume/questions', { jobRole }),
  improveSentence: (sentence, context) => api.post('/resume/improve', { sentence, context }),
  delete: () => api.delete('/resume'),
}

// Job Description API
export const jobDescriptionAPI = {
  upload: (formData) => api.post('/jd/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  analyzeText: (jobDescription, targetRole) => api.post('/jd/analyze-text', { jobDescription, targetRole }),
  getSkillGap: (userId) => api.get(`/jd/skill-gap/${userId || ''}`),
  updateRoadmapProgress: (skill, planType, completed) => api.post('/jd/roadmap/progress', { skill, planType, completed }),
}

// Resources API
export const resourceAPI = {
  recommend: (missingSkills, category) => api.post('/resource/recommend', { missingSkills, category }),
  save: (resourceData) => api.post('/resource/save', resourceData),
  getSaved: (userId, filters) => api.get(`/resource/saved/${userId || ''}`, { params: filters }),
  removeSaved: (resourceId) => api.delete(`/resource/saved/${resourceId}`),
  search: (params) => api.get('/resource/search', { params }),
  getByCategory: (category, params) => api.get(`/resource/category/${category}`, { params }),
  rate: (resourceId, rating) => api.post(`/resource/rate/${resourceId}`, { rating }),
}

// Chat API
export const chatAPI = {
  sendMessage: (message, context) => api.post('/chat', { message, context }),
  getSuggestions: () => api.get('/chat/suggestions'),
  getInterviewQuestions: (topic, difficulty, count) => api.post('/chat/interview-questions', { topic, difficulty, count }),
  explainConcept: (concept, level) => api.post('/chat/explain', { concept, level }),
  getCareerAdvice: (question, careerStage) => api.post('/chat/career-advice', { question, careerStage }),
}

// Scraper API
export const scraperAPI = {
  getQuestions: (company, filters) => api.get(`/scraper/questions/${company}`, { params: filters }),
  scrapeQuestions: (companies, sources, roles) => api.post('/scraper/questions/scrape', { companies, sources, roles }),
  searchQuestions: (params) => api.get('/scraper/questions/search', { params }),
  getTrendingCompanies: () => api.get('/scraper/companies/trending'),
  getStats: () => api.get('/scraper/stats'),
  upvoteQuestion: (questionId) => api.post(`/scraper/questions/${questionId}/upvote`),
}

// Tracker API
export const trackerAPI = {
  getProgress: (userId) => api.get(`/tracker/${userId || ''}`),
  updateProgress: (progressData) => api.post('/tracker/update', progressData),
  startPlan: (planType, skills, targetDate) => api.post('/tracker/start-plan', { planType, skills, targetDate }),
  completeTask: (taskId, taskType, skill) => api.post('/tracker/complete-task', { taskId, taskType, skill }),
  getAnalytics: (userId) => api.get(`/tracker/analytics/${userId || ''}`),
}

// Notifications API
export const notificationAPI = {
  getNotifications: (userId, params) => api.get(`/notifications/${userId || ''}`, { params }),
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  createNotification: (notificationData) => api.post('/notifications/create', notificationData),
  getDailyChallenge: () => api.get('/notifications/challenge/daily'),
  submitChallenge: (challengeId, answer, timeTaken) => api.post(`/notifications/challenge/${challengeId}/submit`, { answer, timeTaken }),
  getChallengeHistory: (params) => api.get('/notifications/challenge/history', { params }),
}

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
}

export default api
