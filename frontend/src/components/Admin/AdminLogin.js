import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import { FaUserShield, FaEnvelope, FaLock, FaUserGraduate } from 'react-icons/fa';
import './AdminLogin.css';

function AdminLogin() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      console.log('🔐 Admin Login Request');
      const response = await adminAPI.login(formData);
      
      console.log('✅ Login Response:', response.data);
      
      if (response.data.success) {
        const { data } = response.data;
        
        console.log('💾 Saving admin credentials...');
        
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminData', JSON.stringify(data));
        
        const savedToken = localStorage.getItem('adminToken');
        console.log('Admin token saved:', savedToken ? '✅ YES' : '❌ NO');
        
        loginAdmin(data, data.token);
        
        toast.success('Login successful!');
        
        console.log('➡️ Navigating to admin dashboard');
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('❌ Admin Login Error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaUserShield className="auth-icon" />
          <h2>Admin Login</h2>
          <p>Access your dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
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
              <FaLock /> Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Navigation to Student Login */}
        <div className="auth-navigation">
          <p>Are you a student?</p>
          <Link to="/student/login" className="switch-link student-switch">
            <FaUserGraduate /> Switch to Student Login
          </Link>
        </div>

        {/* <div className="auth-footer">
          <p>Default Credentials:</p>
          <p><strong>Email:</strong> admin@exam.com</p>
          <p><strong>Password:</strong> admin123</p>
        </div> */}
      </div>
    </div>
  );
}

export default AdminLogin;