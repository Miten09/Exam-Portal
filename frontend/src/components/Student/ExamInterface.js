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

  // ✅ Tab Switch Detection
  const [switchCount, setSwitchCount] = useState(0);
  const MAX_TAB_SWITCHES = 3;
  const isSubmittingRef = useRef(false); // Prevent duplicate submissions
  const hasShownWarningRef = useRef({}); // Track shown warnings

  useEffect(() => {
    console.log('🎯 ExamInterface - Component Mounted');
    
    if (!studentAuth.student || studentAuth.student.examStatus === 'completed') {
      console.log('❌ Student not authenticated or exam completed');
      navigate('/student/login');
      return;
    }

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
    
    // Setup detection functions and store cleanup
    const cleanupTabSwitch = setupTabSwitchDetection();
    const cleanupCopyPaste = setupCopyPastePrevention();

    return () => {
      if (autoSaveInterval.current) {
        clearInterval(autoSaveInterval.current);
      }
      cleanupTabSwitch();
      cleanupCopyPaste();
    };
  }, []); // Empty dependency array - only run once

  useEffect(() => {
    const interval = setInterval(checkExamStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // ✅ Initialize Exam
  const initializeExam = async () => {
    try {
      console.log('📡 Fetching exam data and status...');
      
      const statusRes = await studentAPI.getExamStatus();
      
      console.log('✅ Exam status response:', statusRes.data);

      if (statusRes.data.success) {
        const { examStatus, timeRemaining: newTime, examTitle, totalQuestions } = statusRes.data.data;

        if (examStatus === 'completed') {
          toast.info('Exam time expired and auto-submitted');
          navigate('/student/submission-success');
          return;
        }

        setTimeRemaining(newTime);
        
        setExam({
          title: examTitle,
          totalQuestions: totalQuestions
        });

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

  // ✅ Fetch Questions and Answers
  const fetchQuestionsAndAnswers = async () => {
    try {
      console.log('📡 Fetching questions and previous answers...');

      const answersRes = await answerAPI.getAll();
      
      console.log('✅ Answers response:', answersRes.data);

      if (answersRes.data.success && answersRes.data.data.length > 0) {
        const questionsFromAnswers = answersRes.data.data.map(answer => answer.questionId);
        
        const uniqueQuestions = questionsFromAnswers
          .filter((q, index, self) => 
            q && index === self.findIndex(t => t._id === q._id)
          )
          .sort((a, b) => a.questionNumber - b.questionNumber);

        console.log('✅ Questions extracted:', uniqueQuestions.length);
        setQuestions(uniqueQuestions);

        const answersMap = {};
        answersRes.data.data.forEach(answer => {
          if (answer.questionId && answer.questionId._id) {
            answersMap[answer.questionId._id] = answer.answerText || '';
          }
        });
        
        console.log('✅ Previous answers loaded:', Object.keys(answersMap).length);
        setAnswers(answersMap);
      } else {
        console.warn('⚠️ No previous answers found');
        toast.error('Questions not loaded. Please restart the exam.');
      }
    } catch (error) {
      console.error('❌ Failed to fetch questions/answers:', error);
      toast.error('Failed to load questions');
    }
  };

  // ✅ Check Exam Status (Server-side timer)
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

  // ✅ Auto Save Functionality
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

  // ✅ Handle Answer Change
  const handleAnswerChange = (questionId, text) => {
    setAnswers({
      ...answers,
      [questionId]: text
    });
  };

  // ✅ Navigation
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

  // ✅ Manual Submit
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

  // ✅ Auto Submit (Time Up / Violations)
  const handleAutoSubmit = async (reason = 'TIME_EXPIRED') => {
    // Prevent duplicate submissions
    if (isSubmittingRef.current) {
      console.log('⚠️ Already submitting, skipping duplicate request');
      return;
    }

    isSubmittingRef.current = true;
    console.log(`🚨 Auto-submitting exam. Reason: ${reason}`);
    
    setSubmitting(true);

    try {
      await saveAllAnswers();
      
      const response = await studentAPI.submitExam();

      if (response.data.success) {
        // Clear all intervals
        if (autoSaveInterval.current) {
          clearInterval(autoSaveInterval.current);
        }

        if (reason === 'TIME_EXPIRED') {
          toast.warning('Time is up! Your exam has been auto-submitted.', {
            autoClose: 3000
          });
        } else if (reason === 'TAB_SWITCH_VIOLATION') {
          toast.error('Too many violations! Exam auto-submitted.', {
            autoClose: 3000
          });
        }
        
        setTimeout(() => {
          logoutStudent();
          navigate('/student/submission-success');
        }, 2000);
      }
    } catch (error) {
      console.error('Auto-submit failed:', error);
      toast.error('Failed to submit exam');
      isSubmittingRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Time Up Handler
  const handleTimeUp = () => {
    handleAutoSubmit('TIME_EXPIRED');
  };

  // ✅ Tab Switch Detection (Fixed)
  const setupTabSwitchDetection = () => {
    let localSwitchCount = 0;
    let switchTimeout = null;

    const handleVisibilityChange = () => {
      // Only count when tab becomes hidden
      if (document.hidden) {
        // Debounce rapid switches
        if (switchTimeout) {
          clearTimeout(switchTimeout);
        }

        switchTimeout = setTimeout(() => {
          localSwitchCount++;
          
          console.log(`🔄 Tab switch detected. Count: ${localSwitchCount}/${MAX_TAB_SWITCHES}`);
          
          // Update state
          setSwitchCount(localSwitchCount);

          // Show warning only once per switch
          if (!hasShownWarningRef.current[localSwitchCount]) {
            if (localSwitchCount >= MAX_TAB_SWITCHES) {
              toast.error(`Maximum tab switches (${MAX_TAB_SWITCHES}) exceeded! Auto-submitting...`, {
                autoClose: 3000,
                toastId: `tab-switch-${localSwitchCount}` // Prevent duplicates
              });
              handleAutoSubmit('TAB_SWITCH_VIOLATION');
            } else {
              const remaining = MAX_TAB_SWITCHES - localSwitchCount;
              toast.warning(
                `⚠️ Tab switch detected! (${localSwitchCount}/${MAX_TAB_SWITCHES}) - ${remaining} ${remaining === 1 ? 'switch' : 'switches'} remaining`,
                {
                  autoClose: 3000,
                  toastId: `tab-switch-${localSwitchCount}` // Prevent duplicates
                }
              );
            }
            
            hasShownWarningRef.current[localSwitchCount] = true;
          }

          // Log to backend
          fetch('/api/proctoring/tab-switch', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('studentToken')}`
            },
            body: JSON.stringify({
              timestamp: new Date(),
              count: localSwitchCount
            })
          }).catch(err => console.error('Failed to log tab switch:', err));
        }, 500); // 500ms debounce
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup function
    return () => {
      if (switchTimeout) {
        clearTimeout(switchTimeout);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  };

  // ✅ Copy/Paste Prevention
  const setupCopyPastePrevention = () => {
    let lastToastTime = 0;
    const TOAST_COOLDOWN = 3000; // 3 seconds between toasts

    const showWarning = (message) => {
      const now = Date.now();
      if (now - lastToastTime > TOAST_COOLDOWN) {
        toast.warning(message, {
          autoClose: 2000,
          toastId: `copy-paste-${now}` // Prevent duplicates
        });
        lastToastTime = now;
      }
    };

    const handleCopy = (e) => {
      e.preventDefault();
      showWarning('Copying is disabled during exam!');
      return false;
    };

    const handlePaste = (e) => {
      e.preventDefault();
      showWarning('Pasting is disabled during exam!');
      return false;
    };

    const handleCut = (e) => {
      e.preventDefault();
      showWarning('Cutting is disabled during exam!');
      return false;
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e) => {
      // Disable Ctrl+C, Ctrl+V, Ctrl+X
      if (e.ctrlKey && ['c', 'v', 'x'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        showWarning('Keyboard shortcuts are disabled!');
        return false;
      }

      // Disable F12, Ctrl+Shift+I
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('cut', handleCut);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    // Cleanup function
    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('cut', handleCut);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  };

  // ✅ Loading State
  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading exam...</p>
      </div>
    );
  }

  // ✅ No Questions State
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

  // ✅ Main Render
  return (
    <div className="exam-interface">
      {/* Timer */}
      <Timer initialTime={timeRemaining} onTimeUp={handleTimeUp} />

      <div className="page-container">
        {/* Tab Switch Warning */}
        {switchCount > 0 && (
          <div className={`violation-warning ${switchCount >= MAX_TAB_SWITCHES - 1 ? 'critical' : ''}`}>
            ⚠️ Tab Switches: {switchCount}/{MAX_TAB_SWITCHES}
            {switchCount >= MAX_TAB_SWITCHES - 1 && switchCount < MAX_TAB_SWITCHES && (
              <span className="critical"> - One more switch will auto-submit!</span>
            )}
            {switchCount >= MAX_TAB_SWITCHES && (
              <span className="critical"> - Submitting exam...</span>
            )}
          </div>
        )}

        {/* Progress Bar */}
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

        {/* Question Card */}
        <QuestionCard
          question={currentQuestion}
          answer={answers[currentQuestion._id] || ''}
          onAnswerChange={(text) => handleAnswerChange(currentQuestion._id, text)}
          questionNumber={currentQuestionIndex + 1}
        />

        {/* Navigation Buttons */}
        <div className="exam-navigation">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0 || submitting}
            className="btn btn-secondary"
          >
            ← Previous
          </button>

          <button
            onClick={saveAllAnswers}
            disabled={submitting}
            className="btn btn-info"
          >
            💾 Save Progress
          </button>

          {currentQuestionIndex < questions.length - 1 ? (
            <button
              onClick={handleNext}
              disabled={submitting}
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