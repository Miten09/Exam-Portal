import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { studentAPI } from '../../services/api';
import { FaUserGraduate, FaEnvelope, FaUser, FaClipboardList, FaUserShield } from 'react-icons/fa';
import '../Admin/AdminLogin.css';
import './StudentLogin.css';

function StudentLogin() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    examId: ''
  });
  const [loading, setLoading] = useState(false);
  const { loginStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.examId) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      console.log('🔐 Student Login:', formData);
      
      const response = await studentAPI.login(formData);

      console.log('✅ Login Response:', response.data);

      if (response.data.success) {
        const { student, token } = response.data.data;
        
        console.log('💾 Saving student credentials...');
        
        localStorage.setItem('studentToken', token);
        localStorage.setItem('studentData', JSON.stringify(student));
        
        const savedToken = localStorage.getItem('studentToken');
        console.log('Token saved:', savedToken ? '✅ YES' : '❌ NO');
        
        loginStudent(student, token);
        
        toast.success('Login successful!');
        
        if (student.examStatus === 'not_started') {
          console.log('➡️ Navigating to instructions');
          navigate('/student/instructions', { replace: true });
        } else if (student.examStatus === 'in_progress') {
          console.log('➡️ Navigating to exam');
          navigate('/student/exam', { replace: true });
        }
      }
    } catch (error) {
      console.error('❌ Login Error:', error);
      
      const message = error.response?.data?.message || 'Login failed';
      
      if (error.response?.data?.status === 'completed') {
        toast.error('You have already completed this exam!');
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaUserGraduate className="auth-icon student-icon" />
          <h2>Student Login</h2>
          <p>Enter your details to start the exam</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>
              <FaUser /> Full Name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label>
              <FaEnvelope /> Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>
              <FaClipboardList /> Exam ID
            </label>
            <input
              type="text"
              name="examId"
              value={formData.examId}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter exam ID provided by admin"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login & View Instructions'}
          </button>
        </form>

        {/* Navigation to Admin Login */}
        <div className="auth-navigation">
          <p>Are you an instructor?</p>
          <Link to="/admin/login" className="switch-link admin-switch">
            <FaUserShield /> Switch to Admin Login
          </Link>
        </div>

        <div className="auth-footer">
          <div className="alert alert-info">
            <strong>Important:</strong>
            <ul>
              <li>You can attempt the exam only once</li>
              <li>Use a valid email address</li>
              <li>Get the Exam ID from your instructor</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentLogin;