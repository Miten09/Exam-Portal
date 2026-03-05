const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Student = require('../models/Student');
const Answer = require('../models/Answer');

// @desc    Create new exam
// @route   POST /api/exams
// @access  Private (Admin)
exports.createExam = async (req, res) => {
  try {
    const { title, description, duration, totalQuestions } = req.body;

    const exam = await Exam.create({
      title,
      description,
      duration,
      totalQuestions,
      createdBy: req.admin._id
    });

    res.status(201).json({
      success: true,
      data: exam
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add question to exam
// @route   POST /api/exams/:examId/questions
// @access  Private (Admin)
exports.addQuestion = async (req, res) => {
  try {
    const { examId } = req.params;
    const { questionNumber, title, description, codeSnippet, difficulty, marks } = req.body;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const question = await Question.create({
      examId,
      questionNumber,
      title,
      description,
      codeSnippet,
      difficulty,
      marks
    });

    // Update total marks
    await exam.calculateTotalMarks();

    res.status(201).json({
      success: true,
      data: question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all exams
// @route   GET /api/exams
// @access  Private (Admin)
exports.getAllExams = async (req, res) => {
  try {
    const exams = await Exam.find().populate('createdBy', 'name email').sort('-createdAt');

    res.status(200).json({
      success: true,
      count: exams.length,
      data: exams
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single exam with questions
// @route   GET /api/exams/:examId
// @access  Private (Admin/Student)
exports.getExam = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const questions = await Question.find({ examId }).sort('questionNumber');

    res.status(200).json({
      success: true,
      data: {
        exam,
        questions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get exam details for students (without answers)
// @route   GET /api/exams/:examId/student
// @access  Public
exports.getExamForStudent = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId).select('-createdBy');
    if (!exam || !exam.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found or inactive'
      });
    }

    res.status(200).json({
      success: true,
      data: exam
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update exam
// @route   PUT /api/exams/:examId
// @access  Private (Admin)
exports.updateExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const updates = req.body;

    const exam = await Exam.findByIdAndUpdate(
      examId,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.status(200).json({
      success: true,
      data: exam
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete exam
// @route   DELETE /api/exams/:examId
// @access  Private (Admin)
exports.deleteExam = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Delete all related questions and answers
    await Question.deleteMany({ examId });
    await Answer.deleteMany({ examId });
    await Student.deleteMany({ examId });
    await exam.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get exam analytics
// @route   GET /api/exams/:examId/analytics
// @access  Private (Admin)
exports.getExamAnalytics = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const totalStudents = await Student.countDocuments({ examId });
    const completedStudents = await Student.countDocuments({ 
      examId, 
      examStatus: 'completed' 
    });
    const inProgressStudents = await Student.countDocuments({ 
      examId, 
      examStatus: 'in_progress' 
    });

    res.status(200).json({
      success: true,
      data: {
        examTitle: exam.title,
        totalQuestions: exam.totalQuestions,
        totalMarks: exam.totalMarks,
        duration: exam.duration,
        totalStudents,
        completedStudents,
        inProgressStudents,
        completionRate: totalStudents > 0 
          ? ((completedStudents / totalStudents) * 100).toFixed(2) 
          : 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};