const Answer = require('../models/Answer');
const Student = require('../models/Student');
const Question = require('../models/Question');

// @desc    Save/Update answer
// @route   POST /api/answers
// @access  Private (Student)
exports.saveAnswer = async (req, res) => {
  try {
    const { questionId, answerText } = req.body;
    const student = req.student;

    // Check if student can still answer (exam in progress)
    if (student.examStatus !== 'in_progress') {
      return res.status(403).json({
        success: false,
        message: 'Cannot save answer. Exam is not in progress.'
      });
    }

    // Verify question belongs to the exam
    const question = await Question.findOne({ 
      _id: questionId, 
      examId: student.examId 
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Find existing answer or create new one
    let answer = await Answer.findOne({
      studentId: student._id,
      questionId
    });

    if (answer) {
      // Update existing answer
      answer.answerText = answerText;
      answer.lastSavedAt = new Date();
      await answer.save();
    } else {
      // Create new answer
      answer = await Answer.create({
        studentId: student._id,
        examId: student.examId,
        questionId,
        answerText,
        lastSavedAt: new Date()
      });
    }

    res.status(200).json({
      success: true,
      message: 'Answer saved successfully',
      data: {
        answerId: answer._id,
        lastSavedAt: answer.lastSavedAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all answers for current student
// @route   GET /api/answers
// @access  Private (Student)
exports.getStudentAnswers = async (req, res) => {
  try {
    const student = req.student;

    const answers = await Answer.find({ 
      studentId: student._id 
    }).populate('questionId', 'questionNumber title');

    res.status(200).json({
      success: true,
      count: answers.length,
      data: answers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single answer
// @route   GET /api/answers/:questionId
// @access  Private (Student)
exports.getAnswer = async (req, res) => {
  try {
    const { questionId } = req.params;
    const student = req.student;

    const answer = await Answer.findOne({
      studentId: student._id,
      questionId
    });

    res.status(200).json({
      success: true,
      data: answer || { answerText: '' }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Bulk save answers (auto-save feature)
// @route   POST /api/answers/bulk-save
// @access  Private (Student)
exports.bulkSaveAnswers = async (req, res) => {
  try {
    const { answers } = req.body; // Array of { questionId, answerText }
    const student = req.student;

    if (student.examStatus !== 'in_progress') {
      return res.status(403).json({
        success: false,
        message: 'Cannot save answers. Exam is not in progress.'
      });
    }

    const savePromises = answers.map(async ({ questionId, answerText }) => {
      return Answer.findOneAndUpdate(
        { studentId: student._id, questionId },
        {
          answerText,
          lastSavedAt: new Date(),
          examId: student.examId
        },
        { upsert: true, new: true }
      );
    });

    await Promise.all(savePromises);

    res.status(200).json({
      success: true,
      message: 'Answers auto-saved successfully',
      savedAt: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};