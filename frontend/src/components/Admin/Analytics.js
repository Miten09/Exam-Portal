import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { examAPI } from '../../services/api';
import { FaArrowLeft, FaChartPie, FaUsers, FaClock } from 'react-icons/fa';
import './Analytics.css';

function Analytics() {
  const { examId } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [examId]);

  const fetchAnalytics = async () => {
    try {
      const response = await examAPI.getAnalytics(examId);
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch analytics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          Failed to load analytics
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="analytics-header">
        <Link to="/admin/dashboard" className="btn btn-secondary">
          <FaArrowLeft /> Back to Dashboard
        </Link>
        <h1>Exam Analytics</h1>
        <h2>{analytics.examTitle}</h2>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="card-icon" style={{ background: '#3498db' }}>
            <FaUsers />
          </div>
          <div className="card-content">
            <h3>{analytics.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon" style={{ background: '#27ae60' }}>
            ✅
          </div>
          <div className="card-content">
            <h3>{analytics.completedStudents}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon" style={{ background: '#f39c12' }}>
            ⏳
          </div>
          <div className="card-content">
            <h3>{analytics.inProgressStudents}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon" style={{ background: '#e74c3c' }}>
            <FaChartPie />
          </div>
          <div className="card-content">
            <h3>{analytics.completionRate}%</h3>
            <p>Completion Rate</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Exam Details</h2>
        <div className="details-grid">
          <div className="detail-item">
            <label>Total Questions</label>
            <value>{analytics.totalQuestions}</value>
          </div>
          <div className="detail-item">
            <label>Total Marks</label>
            <value>{analytics.totalMarks}</value>
          </div>
          <div className="detail-item">
            <label>Duration</label>
            <value>{analytics.duration} minutes</value>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Completion Progress</h2>
        <div className="progress-chart">
          <div className="progress-item">
            <div className="progress-label">
              <span>Completed</span>
              <span>{analytics.completedStudents}</span>
            </div>
            <div className="progress-bar-large">
              <div 
                className="progress-bar-fill completed" 
                style={{ 
                  width: `${analytics.totalStudents > 0 ? (analytics.completedStudents / analytics.totalStudents * 100) : 0}%` 
                }}
              />
            </div>
          </div>

          <div className="progress-item">
            <div className="progress-label">
              <span>In Progress</span>
              <span>{analytics.inProgressStudents}</span>
            </div>
            <div className="progress-bar-large">
              <div 
                className="progress-bar-fill in-progress" 
                style={{ 
                  width: `${analytics.totalStudents > 0 ? (analytics.inProgressStudents / analytics.totalStudents * 100) : 0}%` 
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;