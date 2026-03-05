const express = require('express');
const router = express.Router();
const { protectStudent, protectAdmin } = require('../middleware/auth');
const {
  studentLogin,
  startExam,
  getExamStatus,
  submitExam,
  getExamSubmissions,
  exportSubmissions
} = require('../controllers/studentController');

// Public routes
router.post('/login', studentLogin);

// Protected student routes
router.post('/start-exam', protectStudent, startExam);
router.get('/exam-status', protectStudent, getExamStatus);
router.post('/submit-exam', protectStudent, submitExam);

// Admin routes for viewing submissions
router.get('/exam/:examId/submissions', protectAdmin, getExamSubmissions);
router.get('/exam/:examId/export', protectAdmin, exportSubmissions);

module.exports = router;