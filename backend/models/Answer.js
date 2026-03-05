const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  answerText: {
    type: String,
    default: ''
  },
  lastSavedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for quick lookups
answerSchema.index({ studentId: 1, questionId: 1 }, { unique: true });
answerSchema.index({ examId: 1, studentId: 1 });

module.exports = mongoose.model('Answer', answerSchema);