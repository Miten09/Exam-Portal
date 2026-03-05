import axios from 'axios';

// ✅ UPDATED: Will use production URL on Netlify
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log('🔗 API Base URL:', API_URL);
console.log('🌍 Environment:', process.env.NODE_ENV);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false // ✅ Changed for production
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem('adminToken');
    const studentToken = localStorage.getItem('studentToken');

    console.log('🌐 API Call:', config.method.toUpperCase(), config.url);
    console.log('🔑 Tokens Available:', {
      admin: adminToken ? 'YES' : 'NO',
      student: studentToken ? 'YES' : 'NO'
    });

    const adminRoutes = [
      '/admin',
      '/exams',
      '/students/exam'
    ];

    const studentRoutes = [
      '/students/login',
      '/students/start-exam',
      '/students/exam-status',
      '/students/submit-exam',
      '/answers'
    ];

    const isAdminRoute = adminRoutes.some(route => config.url.includes(route));
    const isStudentRoute = studentRoutes.some(route => config.url.includes(route));

    if (isAdminRoute && adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
      console.log('✅ Admin token attached');
    } else if (isStudentRoute && studentToken) {
      config.headers.Authorization = `Bearer ${studentToken}`;
      console.log('✅ Student token attached');
    } else {
      console.warn('⚠️ No token attached for:', config.url);
    }

    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ Success:', response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message
    });

    // Better error messages
    if (!error.response) {
      console.error('🔌 Network Error: Cannot connect to backend server');
      console.error('Backend URL:', API_URL);
    }

    return Promise.reject(error);
  }
);

// API Endpoints
export const adminAPI = {
  register: (data) => api.post('/admin/register', data),
  login: (data) => api.post('/admin/login', data),
  getProfile: () => api.get('/admin/profile')
};

export const examAPI = {
  create: (data) => api.post('/exams', data),
  getAll: () => api.get('/exams'),
  getExam: (examId) => api.get(`/exams/${examId}`),
  getForStudent: (examId) => api.get(`/exams/${examId}/student`),
  update: (examId, data) => api.put(`/exams/${examId}`, data),
  delete: (examId) => api.delete(`/exams/${examId}`),
  addQuestion: (examId, data) => api.post(`/exams/${examId}/questions`, data),
  getAnalytics: (examId) => api.get(`/exams/${examId}/analytics`)
};

export const studentAPI = {
  login: (data) => api.post('/students/login', data),
  startExam: () => api.post('/students/start-exam'),
  getExamStatus: () => api.get('/students/exam-status'),
  submitExam: () => api.post('/students/submit-exam'),
  getSubmissions: (examId) => api.get(`/students/exam/${examId}/submissions`),
  exportSubmissions: (examId) => api.get(`/students/exam/${examId}/export`, {
    responseType: 'blob'
  })
};

export const answerAPI = {
  save: (data) => api.post('/answers', data),
  bulkSave: (data) => api.post('/answers/bulk-save', data),
  getAll: () => api.get('/answers'),
  getOne: (questionId) => api.get(`/answers/${questionId}`)
};

export default api;