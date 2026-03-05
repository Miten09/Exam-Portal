import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [adminAuth, setAdminAuth] = useState({
    isAuthenticated: false,
    admin: null,
    token: null
  });

  const [studentAuth, setStudentAuth] = useState({
    isAuthenticated: false,
    student: null,
    token: null
  });

  const [loading, setLoading] = useState(true);

  // ✅ Load admin auth from localStorage on mount
  useEffect(() => {
    console.log('🔄 AuthContext - Initializing...');
    
    const adminToken = localStorage.getItem('adminToken');
    const adminData = localStorage.getItem('adminData');

    if (adminToken && adminData) {
      try {
        const parsedAdmin = JSON.parse(adminData);
        setAdminAuth({
          isAuthenticated: true,
          admin: parsedAdmin,
          token: adminToken
        });
        console.log('✅ Admin auth restored from localStorage');
        console.log('   Email:', parsedAdmin.email);
      } catch (error) {
        console.error('❌ Failed to parse admin data:', error);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
      }
    } else {
      console.log('ℹ️ No admin auth found in localStorage');
    }

    setLoading(false);
  }, []);

  // ✅ Load student auth from localStorage on mount
  useEffect(() => {
    const studentToken = localStorage.getItem('studentToken');
    const studentData = localStorage.getItem('studentData');

    if (studentToken && studentData) {
      try {
        const parsedStudent = JSON.parse(studentData);
        setStudentAuth({
          isAuthenticated: true,
          student: parsedStudent,
          token: studentToken
        });
        console.log('✅ Student auth restored from localStorage');
        console.log('   Email:', parsedStudent.email);
      } catch (error) {
        console.error('❌ Failed to parse student data:', error);
        localStorage.removeItem('studentToken');
        localStorage.removeItem('studentData');
      }
    } else {
      console.log('ℹ️ No student auth found in localStorage');
    }
  }, []);

  const loginAdmin = (adminData, token) => {
    console.log('🔐 Login Admin');
    
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminData', JSON.stringify(adminData));
    
    setAdminAuth({
      isAuthenticated: true,
      admin: adminData,
      token
    });
    
    console.log('✅ Admin logged in:', adminData.email);
  };

  const logoutAdmin = () => {
    console.log('🚪 Logout Admin');
    
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    
    setAdminAuth({
      isAuthenticated: false,
      admin: null,
      token: null
    });
  };

  const loginStudent = (studentData, token) => {
    console.log('🔐 Login Student');
    
    localStorage.setItem('studentToken', token);
    localStorage.setItem('studentData', JSON.stringify(studentData));
    
    setStudentAuth({
      isAuthenticated: true,
      student: studentData,
      token
    });
    
    console.log('✅ Student logged in:', studentData.email);
  };

  const logoutStudent = () => {
    console.log('🚪 Logout Student');
    
    localStorage.removeItem('studentToken');
    localStorage.removeItem('studentData');
    
    setStudentAuth({
      isAuthenticated: false,
      student: null,
      token: null
    });
  };

  const value = {
    adminAuth,
    studentAuth,
    loginAdmin,
    logoutAdmin,
    loginStudent,
    logoutStudent,
    loading
  };

  // Don't render until we've checked localStorage
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        <div>
          <div className="spinner" style={{
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #3498db',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 10px'
          }}></div>
          Loading...
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};