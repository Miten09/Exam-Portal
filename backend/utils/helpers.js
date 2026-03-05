// Format duration from minutes to readable format
exports.formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
  };
  
  // Format seconds to MM:SS
  exports.formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  
  // Calculate time elapsed
  exports.calculateElapsedTime = (startTime) => {
    const now = new Date();
    const elapsed = Math.floor((now - new Date(startTime)) / 1000);
    return elapsed;
  };
  
  // Check if time expired
  exports.isTimeExpired = (startTime, durationMinutes) => {
    const elapsed = this.calculateElapsedTime(startTime);
    const totalSeconds = durationMinutes * 60;
    return elapsed >= totalSeconds;
  };