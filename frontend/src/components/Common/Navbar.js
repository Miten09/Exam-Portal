import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FaUserShield, FaUserGraduate, FaSignOutAlt, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import './Navbar.css';

function Navbar() {
  const { adminAuth, studentAuth, logoutAdmin, logoutStudent } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleAdminLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const handleStudentLogout = () => {
    logoutStudent();
    navigate('/student/login');
  };

  // Check if user is on login/signup pages
  const isLoginPage = location.pathname.includes('/login');
  const isAdminPage = location.pathname.includes('/admin');
  const isStudentPage = location.pathname.includes('/student');

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">📝</span>
          <span className="logo-text">Exam Platform</span>
        </Link>

        {/* Navigation Menu */}
        <div className="navbar-menu">
          {/* ========================================
              SCENARIO 1: Admin Logged In
          ======================================== */}
          {adminAuth.isAuthenticated && (
            <div className="navbar-user">
              <div className="user-info">
                <FaUserShield className="user-icon admin-icon" />
                <div className="user-details">
                  <span className="user-name">{adminAuth.admin.name}</span>
                  <span className="user-role">Admin</span>
                </div>
              </div>
              <button onClick={handleAdminLogout} className="logout-btn">
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}

          {/* ========================================
              SCENARIO 2: Student Logged In
          ======================================== */}
          {studentAuth.isAuthenticated && (
            <div className="navbar-user">
              <div className="user-info">
                <FaUserGraduate className="user-icon student-icon" />
                <div className="user-details">
                  <span className="user-name">{studentAuth.student.fullName}</span>
                  <span className="user-role">Student</span>
                </div>
              </div>
              <button onClick={handleStudentLogout} className="logout-btn">
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}

          {/* ========================================
              SCENARIO 3: No One Logged In
          ======================================== */}
          {!adminAuth.isAuthenticated && !studentAuth.isAuthenticated && (
            <div className="navbar-links">
              {/* Student Links */}
              <Link 
                to="/student/login" 
                className={`nav-link student-link ${isStudentPage && isLoginPage ? 'active' : ''}`}
              >
                <FaUserGraduate className="link-icon" />
                Student Login
              </Link>

              {/* Admin Links */}
              <Link 
                to="/admin/login" 
                className={`nav-link admin-link ${isAdminPage && isLoginPage ? 'active' : ''}`}
              >
                <FaUserShield className="link-icon" />
                Admin Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;