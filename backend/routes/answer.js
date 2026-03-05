const express = require('express');
const router = express.Router();
const { protectStudent } = require('../middleware/auth');
const {
  saveAnswer,
  getStudentAnswers,
  getAnswer,
  bulkSaveAnswers
} = require('../controllers/answerController');

// All routes are protected (student only)
router.post('/', protectStudent, saveAnswer);
router.post('/bulk-save', protectStudent, bulkSaveAnswers);
router.get('/', protectStudent, getStudentAnswers);
router.get('/:questionId', protectStudent, getAnswer);

module.exports = router;