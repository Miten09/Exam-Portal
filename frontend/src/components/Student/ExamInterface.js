import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { studentAPI, answerAPI } from '../../services/api';
import Timer from '../Common/Timer';
import QuestionCard from './QuestionCard';
import { AUTO_SAVE_INTERVAL } from '../../utils/constants';
import './ExamInterface.css';

function ExamInterface() {
  const { studentAuth, logoutStudent } = useContext(AuthContext);
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const autoSaveInterval = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('🎯 ExamInterface - Component Mounted');
    
    // Check authentication
    if (!studentAuth.student || studentAuth.student.examStatus === 'completed') {
      console.log('❌ Student not authenticated or exam completed');
      navigate('/student/login');
      return;
    }

    // Verify token
    const token = localStorage.getItem('studentToken');
    if (!token) {
      console.log('❌ No student token found');
      toast.error('Session expired. Please login again.');
      navigate('/student/login');
      return;
    }

    console.log('✅ Student authenticated, initializing exam');
    initializeExam();
    startAutoSave();

    return () => {
      if (autoSaveInterval.current) {
        clearInterval(autoSaveInterval.current);
      }
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(checkExamStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const initializeExam = async () => {
    try {
      console.log('📡 Fetching exam data and status...');
      
      // CRITICAL FIX: Use studentAPI.startExam which returns questions
      // This uses student token, not admin token
      const statusRes = await studentAPI.getExamStatus();
      
      console.log('✅ Exam status response:', statusRes.data);

      if (statusRes.data.success) {
        const { examStatus, timeRemaining: newTime, examTitle, totalQuestions } = statusRes.data.data;

        // Check if exam is completed or time expired
        if (examStatus === 'completed') {
          toast.info('Exam time expired and auto-submitted');
          navigate('/student/submission-success');
          return;
        }

        // Set time remaining
        setTimeRemaining(newTime);
        
        // Set exam info
        setExam({
          title: examTitle,
          totalQuestions: totalQuestions
        });

        // Now get the questions - this was started when student clicked "Start Exam"
        // Fetch from the start exam response or get questions separately
        await fetchQuestionsAndAnswers();
      }
    } catch (error) {
      console.error('❌ Failed to initialize exam:', error);
      toast.error('Failed to load exam');
      
      if (error.response?.status === 401) {
        navigate('/student/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestionsAndAnswers = async () => {
    try {
      console.log('📡 Fetching questions and previous answers...');

      // Get all student's answers
      const answersRes = await answerAPI.getAll();
      
      console.log('✅ Answers response:', answersRes.data);

      if (answersRes.data.success && answersRes.data.data.length > 0) {
        // Extract questions from answers (each answer has populated questionId)
        const questionsFromAnswers = answersRes.data.data.map(answer => answer.questionId);
        
        // Remove duplicates and sort by question number
        const uniqueQuestions = questionsFromAnswers
          .filter((q, index, self) => 
            q && index === self.findIndex(t => t._id === q._id)
          )
          .sort((a, b) => a.questionNumber - b.questionNumber);

        console.log('✅ Questions extracted:', uniqueQuestions.length);
        setQuestions(uniqueQuestions);

        // Build answers map
        const answersMap = {};
        answersRes.data.data.forEach(answer => {
          if (answer.questionId && answer.questionId._id) {
            answersMap[answer.questionId._id] = answer.answerText || '';
          }
        });
        
        console.log('✅ Previous answers loaded:', Object.keys(answersMap).length);
        setAnswers(answersMap);
      } else {
        // No previous answers, need to get questions from exam
        // This should have been returned from startExam
        console.warn('⚠️ No previous answers found - exam may not have been started properly');
        toast.error('Questions not loaded. Please restart the exam.');
      }
    } catch (error) {
      console.error('❌ Failed to fetch questions/answers:', error);
      toast.error('Failed to load questions');
    }
  };

  const checkExamStatus = async () => {
    try {
      const response = await studentAPI.getExamStatus();
      if (response.data.success) {
        const { examStatus, timeRemaining: newTime } = response.data.data;

        if (examStatus === 'completed') {
          handleTimeUp();
        } else {
          setTimeRemaining(newTime);
        }
      }
    } catch (error) {
      console.error('Status check failed:', error);
    }
  };

  const startAutoSave = () => {
    autoSaveInterval.current = setInterval(() => {
      saveAllAnswers(true);
    }, AUTO_SAVE_INTERVAL);
  };

  const saveAllAnswers = async (isAutoSave = false) => {
    if (questions.length === 0) return;

    const answersToSave = questions.map(q => ({
      questionId: q._id,
      answerText: answers[q._id] || ''
    }));

    try {
      await answerAPI.bulkSave({ answers: answersToSave });
      setLastSaved(new Date());
      if (!isAutoSave) {
        toast.success('Answers saved!', { autoClose: 1000 });
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
      if (!isAutoSave) {
        toast.error('Failed to save answers');
      }
    }
  };

  const handleAnswerChange = (questionId, text) => {
    setAnswers({
      ...answers,
      [questionId]: text
    });
  };

  const handleNext = async () => {
    await saveAllAnswers();
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = async () => {
    await saveAllAnswers();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to submit the exam? You cannot change your answers after submission.'
    );

    if (!confirmed) return;

    setSubmitting(true);

    try {
      await saveAllAnswers();
      const response = await studentAPI.submitExam();

      if (response.data.success) {
        toast.success('Exam submitted successfully!');
        logoutStudent();
        navigate('/student/submission-success');
      }
    } catch (error) {
      toast.error('Failed to submit exam');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    toast.warning('Time is up! Your exam has been auto-submitted.');
    saveAllAnswers();
    setTimeout(() => {
      logoutStudent();
      navigate('/student/submission-success');
    }, 2000);
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading exam...</p>
      </div>
    );
  }

  if (!exam || questions.length === 0) {
    return (
      <div className="page-container">
        <div className="card">
          <div className="alert alert-danger">
            <h2>⚠️ No Questions Found</h2>
            <p>This exam doesn't have any questions loaded.</p>
            <p>This might happen if:</p>
            <ul style={{ textAlign: 'left', marginTop: '10px' }}>
              <li>The exam was not started properly</li>
              <li>No questions were added to this exam</li>
              <li>There was a connection issue</li>
            </ul>
            
            <div style={{ marginTop: '20px' }}>
              <button 
                onClick={() => {
                  logoutStudent();
                  navigate('/student/login');
                }}
                className="btn btn-primary"
              >
                ← Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.values(answers).filter(a => a.trim() !== '').length;

  return (
    <div className="exam-interface">
      <Timer initialTime={timeRemaining} onTimeUp={handleTimeUp} />

      <div className="page-container">
        <div className="exam-progress">
          <div className="progress-info">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className="answered-count">
              Answered: {answeredCount} / {questions.length}
            </span>
            {lastSaved && (
              <span className="last-saved">
                Last saved: {lastSaved.toLocaleTimeString()}
              </span>
            )}
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <QuestionCard
          question={currentQuestion}
          answer={answers[currentQuestion._id] || ''}
          onAnswerChange={(text) => handleAnswerChange(currentQuestion._id, text)}
          questionNumber={currentQuestionIndex + 1}
        />

        <div className="exam-navigation">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn btn-secondary"
          >
            ← Previous
          </button>

          <button
            onClick={saveAllAnswers}
            className="btn btn-info"
          >
            💾 Save Progress
          </button>

          {currentQuestionIndex < questions.length - 1 ? (
            <button
              onClick={handleNext}
              className="btn btn-primary"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-success"
            >
              {submitting ? 'Submitting...' : '✓ Submit Exam'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExamInterface;