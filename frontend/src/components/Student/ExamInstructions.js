import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { examAPI, studentAPI } from '../../services/api';
import { FaCheckCircle, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import './ExamInstructions.css';

function ExamInstructions() {
  const { studentAuth } = useContext(AuthContext);
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!studentAuth.student) {
      navigate('/student/login');
      return;
    }

    fetchExamDetails();
  }, []);

  const fetchExamDetails = async () => {
    try {
      const response = await examAPI.getForStudent(studentAuth.student.examId);
      if (response.data.success) {
        setExam(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch exam details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async () => {
    if (!agreed) {
      toast.warning('Please agree to the terms and conditions');
      return;
    }

    setStarting(true);

    try {
      const response = await studentAPI.startExam();
      if (response.data.success) {
        toast.success('Exam started! Good luck!');
        navigate('/student/exam');
      }
    } catch (error) {
      toast.error('Failed to start exam');
      console.error(error);
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          Exam not found
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="instructions-container">
        <div className="instructions-header">
          <h1>{exam.title}</h1>
          <p>{exam.description}</p>
        </div>

        <div className="exam-info-grid">
          <div className="info-card">
            <FaClock className="info-icon" />
            <h3>{exam.duration} Minutes</h3>
            <p>Total Duration</p>
          </div>
          <div className="info-card">
            <FaCheckCircle className="info-icon" />
            <h3>{exam.totalQuestions} Questions</h3>
            <p>Total Questions</p>
          </div>
          <div className="info-card">
            <FaExclamationTriangle className="info-icon" />
            <h3>{exam.totalMarks} Marks</h3>
            <p>Total Marks</p>
          </div>
        </div>

        <div className="card">
          <h2>📋 Instructions</h2>
          <div className="instructions-list">
            <div className="instruction-item">
              <span className="instruction-number">1</span>
              <div>
                <strong>Time Limit:</strong>
                <p>You have <strong>{exam.duration} minutes</strong> to complete this exam. The timer will start as soon as you click "Start Exam".</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">2</span>
              <div>
                <strong>Auto-Submit:</strong>
                <p>The exam will be <strong>automatically submitted</strong> when time runs out. Make sure to save your answers regularly.</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">3</span>
              <div>
                <strong>Answer Format:</strong>
                <p>Write your answers in the text area provided for each question. You can use the large notepad-style editor.</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">4</span>
              <div>
                <strong>Auto-Save:</strong>
                <p>Your answers are automatically saved every <strong>10 seconds</strong> and when you navigate between questions.</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">5</span>
              <div>
                <strong>Navigation:</strong>
                <p>You can navigate between questions using the "Previous" and "Next" buttons. Your progress is saved.</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">6</span>
              <div>
                <strong>One Attempt Only:</strong>
                <p>You can attempt this exam <strong>ONLY ONCE</strong>. Once submitted, you cannot retake it.</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">7</span>
              <div>
                <strong>System Requirements:</strong>
                <p>Ensure stable internet connection. If disconnected, you can resume when reconnected (time will continue running).</p>
              </div>
            </div>

            <div className="instruction-item">
              <span className="instruction-number">8</span>
              <div>
                <strong>Submit:</strong>
                <p>Click "Submit Exam" when you're done. You'll be asked to confirm before final submission.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="agreement-section">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>
                I have read and understood all the instructions. I agree to follow the exam rules and understand that I can attempt this exam only once.
              </span>
            </label>
          </div>

          <button
            onClick={handleStartExam}
            disabled={!agreed || starting}
            className="btn btn-success btn-lg btn-start-exam"
          >
            {starting ? 'Starting Exam...' : 'I\'m Ready - Start Exam 🚀'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExamInstructions;