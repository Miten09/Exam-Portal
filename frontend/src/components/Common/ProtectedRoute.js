import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

function ProtectedRoute({ children, userType }) {
  const { adminAuth, studentAuth } = useContext(AuthContext);
  const location = useLocation();

  console.log('🛡️ ProtectedRoute Check');
  console.log('   User Type:', userType);
  console.log('   Current Path:', location.pathname);
  console.log('   Admin Auth:', adminAuth.isAuthenticated);
  console.log('   Student Auth:', studentAuth.isAuthenticated);

  if (userType === 'admin') {
    if (!adminAuth.isAuthenticated) {
      console.log('❌ Admin not authenticated, redirecting to login');
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    console.log('✅ Admin authenticated, allowing access');
  }

  if (userType === 'student') {
    if (!studentAuth.isAuthenticated) {
      console.log('❌ Student not authenticated, redirecting to login');
      return <Navigate to="/student/login" state={{ from: location }} replace />;
    }
    console.log('✅ Student authenticated, allowing access');
  }

  return children;
}

export default ProtectedRoute;