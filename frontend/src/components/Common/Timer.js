import React, { useState, useEffect } from 'react';
import { FaClock } from 'react-icons/fa';
import './Timer.css';

function Timer({ initialTime, onTimeUp }) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    setTimeRemaining(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (timeRemaining <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, onTimeUp]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getTimerClass = () => {
    if (timeRemaining <= 60) return 'timer critical';
    if (timeRemaining <= 300) return 'timer warning';
    return 'timer';
  };

  return (
    <div className={getTimerClass()}>
      <FaClock className="timer-icon" />
      <span className="timer-text">Time Remaining: </span>
      <span className="timer-value">{formatTime(timeRemaining)}</span>
    </div>
  );
}

export default Timer;