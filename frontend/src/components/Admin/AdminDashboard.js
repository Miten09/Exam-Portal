import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { examAPI } from '../../services/api';
import { FaPlus, FaEye, FaChartBar, FaTrash, FaEdit } from 'react-icons/fa';
import './AdminDashboard.css';

function AdminDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await examAPI.getAll();
      if (response.data.success) {
        setExams(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch exams');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam? This will delete all questions and submissions.')) {
      try {
        const response = await examAPI.delete(examId);
        if (response.data.success) {
          toast.success('Exam deleted successfully');
          fetchExams();
        }
      } catch (error) {
        toast.error('Failed to delete exam');
        console.error(error);
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage your exams and view submissions</p>
        </div>
        <Link to="/admin/create-exam" className="btn btn-primary">
          <FaPlus /> Create New Exam
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#3498db' }}>
            📝
          </div>
          <div className="stat-info">
            <h3>{exams.length}</h3>
            <p>Total Exams</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#27ae60' }}>
            ✅
          </div>
          <div className="stat-info">
            <h3>{exams.filter(e => e.isActive).length}</h3>
            <p>Active Exams</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f39c12' }}>
            ❓
          </div>
          <div className="stat-info">
            <h3>{exams.reduce((sum, e) => sum + e.totalQuestions, 0)}</h3>
            <p>Total Questions</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e74c3c' }}>
            🎯
          </div>
          <div className="stat-info">
            <h3>{exams.reduce((sum, e) => sum + e.totalMarks, 0)}</h3>
            <p>Total Marks</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>All Exams</h2>
        
        {exams.length === 0 ? (
          <div className="empty-state">
            <p>No exams created yet</p>
            <Link to="/admin/create-exam" className="btn btn-primary">
              <FaPlus /> Create Your First Exam
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Questions</th>
                  <th>Duration</th>
                  <th>Total Marks</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam._id}>
                    <td><strong>{exam.title}</strong></td>
                    <td>{exam.totalQuestions}</td>
                    <td>{exam.duration} min</td>
                    <td>{exam.totalMarks}</td>
                    <td>
                      <span className={`badge ${exam.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {exam.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(exam.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <Link 
                          to={`/admin/submissions/${exam._id}`} 
                          className="btn-icon btn-info"
                          title="View Submissions"
                        >
                          <FaEye />
                        </Link>
                        <Link 
                          to={`/admin/analytics/${exam._id}`} 
                          className="btn-icon btn-success"
                          title="View Analytics"
                        >
                          <FaChartBar />
                        </Link>
                        <button 
                          onClick={() => handleDelete(exam._id)} 
                          className="btn-icon btn-danger"
                          title="Delete Exam"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;