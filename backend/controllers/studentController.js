const Student = require('../models/Student');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const jwt = require('jsonwebtoken');

// Generate JWT Token for student
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '24h'
  });
};

// @desc    Student login
// @route   POST /api/students/login
// @access  Public
exports.studentLogin = async (req, res) => {
  try {
    const { fullName, email, examId } = req.body;

    // Validate input
    if (!fullName || !email || !examId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, and exam ID'
      });
    }

    // Check if exam exists and is active
    const exam = await Exam.findById(examId);
    if (!exam || !exam.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found or inactive'
      });
    }

    // Check if student already attempted this exam
    let student = await Student.findOne({ email, examId });

    if (student) {
      // Student exists - check status
      if (student.examStatus === 'completed') {
        return res.status(403).json({
          success: false,
          message: 'You have already completed this exam. Multiple attempts are not allowed.',
          status: 'completed'
        });
      }

      // If in_progress, allow resume
      if (student.examStatus === 'in_progress') {
        return res.status(200).json({
          success: true,
          message: 'Welcome back! You can resume your exam.',
          data: {
            student: {
              id: student._id,
              fullName: student.fullName,
              email: student.email,
              examId: student.examId,
              examStatus: student.examStatus,
              startTime: student.startTime,
              timeRemaining: student.timeRemaining
            },
            token: generateToken(student._id)
          }
        });
      }
    }

    // New student or status is not_started
    if (!student) {
      student = await Student.create({
        fullName,
        email,
        examId,
        examStatus: 'not_started',
        ipAddress: req.ip || req.connection.remoteAddress
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        student: {
          id: student._id,
          fullName: student.fullName,
          email: student.email,
          examId: student.examId,
          examStatus: student.examStatus
        },
        token: generateToken(student._id)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Start exam
// @route   POST /api/students/start-exam
// @access  Private (Student)
exports.startExam = async (req, res) => {
  try {
    console.log('🎯 Start Exam Request');
    const student = req.student;

    if (!student) {
      console.log('❌ No student found in request');
      return res.status(401).json({
        success: false,
        message: 'Student not authenticated'
      });
    }

    if (student.examStatus === 'completed') {
      console.log('❌ Exam already completed');
      return res.status(403).json({ 
        success: false, 
        message: 'Exam already completed' 
      });
    }

    const exam = await Exam.findById(student.examId);
    if (!exam) {
      console.log('❌ Exam not found');
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Get questions
    const Question = require('../models/Question');
    const questions = await Question.find({ examId: student.examId }).sort('questionNumber');

    console.log('✅ Found questions:', questions.length);

    if (student.examStatus === 'in_progress') {
      console.log('⚠️ Exam already in progress');
      return res.status(200).json({
        success: true,
        message: 'Exam already in progress',
        data: {
          startTime: student.startTime,
          timeRemaining: student.timeRemaining,
          questions // Return questions
        }
      });
    }

    const durationInSeconds = exam.duration * 60;

    student.examStatus = 'in_progress';
    student.startTime = new Date();
    student.timeRemaining = durationInSeconds;
    await student.save();

    console.log('✅ Exam started successfully');

    // CRITICAL: Create empty answer records for all questions
    const Answer = require('../models/Answer');
    for (const question of questions) {
      await Answer.findOneAndUpdate(
        { 
          studentId: student._id, 
          questionId: question._id 
        },
        {
          studentId: student._id,
          examId: student.examId,
          questionId: question._id,
          answerText: '',
          lastSavedAt: new Date()
        },
        { upsert: true }
      );
    }

    console.log('✅ Answer records created');

    res.status(200).json({
      success: true,
      message: 'Exam started successfully',
      data: {
        startTime: student.startTime,
        timeRemaining: student.timeRemaining,
        questions // Return all questions
      }
    });
  } catch (error) {
    console.error('❌ Start exam error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get exam status and time remaining
// @route   GET /api/students/exam-status
// @access  Private (Student)
exports.getExamStatus = async (req, res) => {
  try {
    const student = req.student;
    const exam = await Exam.findById(student.examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Calculate actual time remaining based on server time
    let timeRemaining = student.timeRemaining;
    
    if (student.examStatus === 'in_progress' && student.startTime) {
      const now = new Date();
      const elapsedSeconds = Math.floor((now - student.startTime) / 1000);
      const totalDuration = exam.duration * 60;
      timeRemaining = Math.max(0, totalDuration - elapsedSeconds);

      // Auto-submit if time is up
      if (timeRemaining <= 0) {
        student.examStatus = 'completed';
        student.endTime = now;
        student.submittedAt = now;
        student.timeRemaining = 0;
        await student.save();

        return res.status(200).json({
          success: true,
          data: {
            examStatus: 'completed',
            timeRemaining: 0,
            autoSubmitted: true,
            message: 'Time expired. Exam auto-submitted.'
          }
        });
      }

      // Update time remaining
      student.timeRemaining = timeRemaining;
      await student.save();
    }

    res.status(200).json({
      success: true,
      data: {
        examStatus: student.examStatus,
        timeRemaining,
        startTime: student.startTime,
        examTitle: exam.title,
        totalQuestions: exam.totalQuestions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit exam
// @route   POST /api/students/submit-exam
// @access  Private (Student)
exports.submitExam = async (req, res) => {
  try {
    const student = req.student;

    if (student.examStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Exam already submitted'
      });
    }

    // Update student status
    student.examStatus = 'completed';
    student.endTime = new Date();
    student.submittedAt = new Date();
    
    // Calculate final time remaining
    const exam = await Exam.findById(student.examId);
    const elapsedSeconds = Math.floor((student.endTime - student.startTime) / 1000);
    const totalDuration = exam.duration * 60;
    student.timeRemaining = Math.max(0, totalDuration - elapsedSeconds);
    
    await student.save();

    // Get total answers submitted
    const answersCount = await Answer.countDocuments({ 
      studentId: student._id,
      answerText: { $ne: '' }
    });

    res.status(200).json({
      success: true,
      message: 'Exam submitted successfully',
      data: {
        submittedAt: student.submittedAt,
        answersSubmitted: answersCount,
        totalQuestions: exam.totalQuestions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all submissions for an exam
// @route   GET /api/students/exam/:examId/submissions
// @access  Private (Admin)
exports.getExamSubmissions = async (req, res) => {
  try {
    const { examId } = req.params;

    const students = await Student.find({ 
      examId,
      examStatus: 'completed'
    }).sort('-submittedAt');

    const submissions = await Promise.all(
      students.map(async (student) => {
        const answers = await Answer.find({ 
          studentId: student._id 
        }).populate('questionId', 'title marks questionNumber');

        const answeredCount = answers.filter(a => a.answerText.trim() !== '').length;

        return {
          studentId: student._id,
          fullName: student.fullName,
          email: student.email,
          submittedAt: student.submittedAt,
          startTime: student.startTime,
          endTime: student.endTime,
          answeredCount,
          totalQuestions: answers.length,
          answers
        };
      })
    );

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Export submissions to CSV
// @route   GET /api/students/exam/:examId/export
// @access  Private (Admin)
exports.exportSubmissions = async (req, res) => {
  try {
    const { examId } = req.params;
    const { Parser } = require('json2csv');

    const students = await Student.find({ 
      examId,
      examStatus: 'completed'
    }).sort('-submittedAt');

    const exam = await Exam.findById(examId);

    const csvData = await Promise.all(
      students.map(async (student) => {
        const answers = await Answer.find({ studentId: student._id });
        const answeredCount = answers.filter(a => a.answerText.trim() !== '').length;

        return {
          'Full Name': student.fullName,
          'Email': student.email,
          'Start Time': student.startTime,
          'End Time': student.endTime,
          'Submitted At': student.submittedAt,
          'Questions Answered': answeredCount,
          'Total Questions': exam.totalQuestions,
          'Completion %': ((answeredCount / exam.totalQuestions) * 100).toFixed(2)
        };
      })
    );

    const parser = new Parser();
    const csv = parser.parse(csvData);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename=exam-${examId}-submissions.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};