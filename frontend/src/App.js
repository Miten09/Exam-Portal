import React, { useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/Common/ProtectedRoute';

// Admin Components
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import CreateExam from './components/Admin/CreateExam';
import ViewSubmissions from './components/Admin/ViewSubmissions';
import Analytics from './components/Admin/Analytics';

// Student Components
import StudentLogin from './components/Student/StudentLogin';
import ExamInstructions from './components/Student/ExamInstructions';
import ExamInterface from './components/Student/ExamInterface';
import SubmissionSuccess from './components/Student/SubmissionSuccess';

// Common Components
import Navbar from './components/Common/Navbar';

function AppRoutes() {
  const { adminAuth, studentAuth } = useContext(AuthContext);
console.log('yes')
  useEffect(() => {
    console.log('🔍 App Routes - Auth State Check');
    console.log('Admin Auth:', adminAuth.isAuthenticated);
    console.log('Student Auth:', studentAuth.isAuthenticated);
  }, [adminAuth, studentAuth]);

  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          {/* Home Route */}
          <Route path="/" element={
            adminAuth.isAuthenticated ? <Navigate to="/admin/dashboard" replace /> :
            studentAuth.isAuthenticated ? <Navigate to="/student/instructions" replace /> :
            <Navigate to="/student/login" replace />
          } />

          {/* Admin Routes */}
          <Route 
            path="/admin/login" 
            element={
              adminAuth.isAuthenticated ? 
              <Navigate to="/admin/dashboard" replace /> : 
              <AdminLogin />
            } 
          />
          
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute userType="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin/create-exam" 
            element={
              <ProtectedRoute userType="admin">
                <CreateExam />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin/submissions/:examId" 
            element={
              <ProtectedRoute userType="admin">
                <ViewSubmissions />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin/analytics/:examId" 
            element={
              <ProtectedRoute userType="admin">
                <Analytics />
              </ProtectedRoute>
            } 
          />

          {/* Student Routes */}
          <Route 
            path="/student/login" 
            element={
              studentAuth.isAuthenticated ? 
              <Navigate to="/student/instructions" replace /> : 
              <StudentLogin />
            } 
          />
          
          <Route 
            path="/student/instructions" 
            element={
              <ProtectedRoute userType="student">
                <ExamInstructions />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/student/exam" 
            element={
              <ProtectedRoute userType="student">
                <ExamInterface />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/student/submission-success" 
            element={<SubmissionSuccess />} 
          />

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;