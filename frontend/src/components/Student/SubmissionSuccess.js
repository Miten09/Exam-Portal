import React from 'react';
import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import './SubmissionSuccess.css';

function SubmissionSuccess() {
  return (
    <div className="success-container">
      <div className="success-card">
        <div className="success-icon-wrapper">
          <FaCheckCircle className="success-icon" />
        </div>
        <h1>Exam Submitted Successfully!</h1>
        <p>Thank you for completing the exam. Your answers have been recorded.</p>
        
        <div className="success-info">
          <div className="info-item">
            <strong>What's Next?</strong>
            <p>Your exam will be reviewed by the instructor. Results will be shared with you via email.</p>
          </div>
          
          <div className="info-item">
            <strong>Important:</strong>
            <p>You cannot attempt this exam again. If you need to review your submission, please contact your instructor.</p>
          </div>
        </div>

        <div className="success-actions">
          <Link to="/student/login" className="btn btn-primary">
            Back to Login
          </Link>
        </div>

        <div className="thank-you">
          <p>✨ Thank you for using our exam platform! ✨</p>
        </div>
      </div>
    </div>
  );
}

export default SubmissionSuccess;