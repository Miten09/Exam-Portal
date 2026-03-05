const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  duration: {
    type: Number,
    required: true, // in minutes
    min: 1
  },
  totalQuestions: {
    type: Number,
    required: true,
    min: 1
  },
  totalMarks: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update totalMarks when questions are added
examSchema.methods.calculateTotalMarks = async function() {
  const Question = mongoose.model('Question');
  const questions = await Question.find({ examId: this._id });
  this.totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
  await this.save();
};

module.exports = mongoose.model('Exam', examSchema);