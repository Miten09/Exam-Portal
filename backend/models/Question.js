const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  questionNumber: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  codeSnippet: {
    type: String,
    default: ''
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  marks: {
    type: Number,
    required: true,
    min: 1,
    default: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for exam and question number
questionSchema.index({ examId: 1, questionNumber: 1 }, { unique: true });

module.exports = mongoose.model('Question', questionSchema);