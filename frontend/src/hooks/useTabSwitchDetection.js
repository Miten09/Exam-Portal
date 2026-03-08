// frontend/src/hooks/useTabSwitchDetection.js
import { useEffect, useState } from 'react';

export const useTabSwitchDetection = (onSwitchDetected) => {
  const [switchCount, setSwitchCount] = useState(0);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsTabActive(false);
        setSwitchCount(prev => prev + 1);
        onSwitchDetected(switchCount + 1);
        
        // Log to backend
        fetch('/api/proctoring/tab-switch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            timestamp: new Date(),
            type: 'TAB_SWITCH'
          })
        });
      } else {
        setIsTabActive(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [switchCount]);

  return { switchCount, isTabActive };
};