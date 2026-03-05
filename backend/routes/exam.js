const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/auth');
const {
  createExam,
  addQuestion,
  getAllExams,
  getExam,
  getExamForStudent,
  updateExam,
  deleteExam,
  getExamAnalytics
} = require('../controllers/examController');

// Admin routes
router.post('/', protectAdmin, createExam);
router.post('/:examId/questions', protectAdmin, addQuestion);
router.get('/', protectAdmin, getAllExams);
router.get('/:examId', protectAdmin, getExam);
router.put('/:examId', protectAdmin, updateExam);
router.delete('/:examId', protectAdmin, deleteExam);
router.get('/:examId/analytics', protectAdmin, getExamAnalytics);

// Public routes (for students)
router.get('/:examId/student', getExamForStudent);

module.exports = router;