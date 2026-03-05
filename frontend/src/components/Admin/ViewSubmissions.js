import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { studentAPI } from '../../services/api';
import { FaArrowLeft, FaDownload, FaEye } from 'react-icons/fa';
import './ViewSubmissions.css';

function ViewSubmissions() {
  const { examId } = useParams();
  const { adminAuth } = useContext(AuthContext);
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    console.log('═══════════════════════════════════════');
    console.log('📊 ViewSubmissions Component Loaded');
    console.log('═══════════════════════════════════════');
    console.log('Exam ID:', examId);
    console.log('Admin Auth State:', adminAuth);
    
    // CRITICAL CHECK 1: Admin authentication
    if (!adminAuth || !adminAuth.isAuthenticated) {
      console.error('❌ CRITICAL: Admin not authenticated in context');
      toast.error('Please login as admin');
      navigate('/admin/login');
      return;
    }

    // CRITICAL CHECK 2: Admin token in localStorage
    const adminToken = localStorage.getItem('adminToken');
    console.log('Admin Token in localStorage:', adminToken ? 'EXISTS ✅' : 'MISSING ❌');
    
    if (!adminToken) {
      console.error('❌ CRITICAL: No admin token in localStorage');
      toast.error('Session expired. Please login again.');
      localStorage.removeItem('adminData');
      navigate('/admin/login');
      return;
    }

    console.log('✅ All auth checks passed');
    console.log('Token Preview:', adminToken.substring(0, 30) + '...');
    console.log('═══════════════════════════════════════');
    
    fetchSubmissions();
  }, [examId]);

  const fetchSubmissions = async () => {
    try {
      console.log('\n🔄 Fetching Submissions...');
      console.log('Exam ID:', examId);
      
      // Double-check token before API call
      const token = localStorage.getItem('adminToken');
      if (!token) {
        throw new Error('No admin token found');
      }
      
      console.log('📡 Making API call to:', `/students/exam/${examId}/submissions`);
      
      const response = await studentAPI.getSubmissions(examId);
      
      console.log('✅ API Response received:', response.data);
      
      if (response.data.success) {
        setSubmissions(response.data.data);
        console.log(`✅ Loaded ${response.data.data.length} submissions`);
      } else {
        console.error('❌ API returned success: false');
        toast.error('Failed to load submissions');
      }
    } catch (error) {
      console.error('\n❌ FETCH SUBMISSIONS ERROR:');
      console.error('═══════════════════════════════════════');
      console.error('Status:', error.response?.status);
      console.error('Message:', error.response?.data?.message);
      console.error('URL:', error.config?.url);
      console.error('Headers:', error.config?.headers);
      console.error('Full Error:', error);
      console.error('═══════════════════════════════════════\n');
      
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please login again.');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
        navigate('/admin/login');
      } else {
        toast.error(error.response?.data?.message || 'Failed to fetch submissions');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      console.log('📥 Exporting submissions...');
      const response = await studentAPI.exportSubmissions(examId);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `exam-submissions-${examId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Submissions exported successfully');
    } catch (error) {
      console.error('❌ Export failed:', error);
      toast.error('Failed to export submissions');
    }
  };

  const viewDetails = (submission) => {
    setSelectedSubmission(submission);
  };

  const closeModal = () => {
    setSelectedSubmission(null);
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading submissions...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="submissions-header">
        <div>
          <Link to="/admin/dashboard" className="btn btn-secondary">
            <FaArrowLeft /> Back to Dashboard
          </Link>
          <h1>Exam Submissions</h1>
          <p>{submissions.length} students submitted</p>
        </div>
        {submissions.length > 0 && (
          <button onClick={handleExport} className="btn btn-success">
            <FaDownload /> Export to CSV
          </button>
        )}
      </div>

      {submissions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h2>📭 No Submissions Yet</h2>
            <p>No students have submitted this exam yet.</p>
            <div style={{ marginTop: '20px', textAlign: 'left', background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
              <strong>Debugging Info:</strong>
              <ul>
                <li>Exam ID: {examId}</li>
                <li>Admin Token: {localStorage.getItem('adminToken') ? '✅ Present' : '❌ Missing'}</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Submitted At</th>
                  <th>Duration</th>
                  <th>Answered</th>
                  <th>Completion</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => {
                  const duration = new Date(submission.endTime) - new Date(submission.startTime);
                  const minutes = Math.floor(duration / 60000);
                  const completion = ((submission.answeredCount / submission.totalQuestions) * 100).toFixed(0);

                  return (
                    <tr key={submission.studentId}>
                      <td><strong>{submission.fullName}</strong></td>
                      <td>{submission.email}</td>
                      <td>{new Date(submission.submittedAt).toLocaleString()}</td>
                      <td>{minutes} min</td>
                      <td>{submission.answeredCount} / {submission.totalQuestions}</td>
                      <td>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill" 
                            style={{ width: `${completion}%` }}
                          />
                        </div>
                        <span className="progress-text">{completion}%</span>
                      </td>
                      <td>
                        <button 
                          onClick={() => viewDetails(submission)} 
                          className="btn-icon btn-info"
                        >
                          <FaEye /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedSubmission && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedSubmission.fullName}'s Answers</h2>
              <button onClick={closeModal} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              {selectedSubmission.answers.map((answer) => (
                <div key={answer._id} className="answer-item">
                  <div className="answer-header">
                    <h3>Q{answer.questionId.questionNumber}: {answer.questionId.title}</h3>
                    <span className="marks">{answer.questionId.marks} marks</span>
                  </div>
                  <div className="answer-text">
                    {answer.answerText ? (
                      <pre>{answer.answerText}</pre>
                    ) : (
                      <p className="not-answered">Not answered</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewSubmissions;