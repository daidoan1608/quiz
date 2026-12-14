import { useEffect } from 'react';

export const useExamCountdown = ({
  endTimeRef,
  handleSubmitRef,
  isDraftReady,
  setTimeLeft,
  timeLeft,
}) => {
  const hasTimer = timeLeft !== null;

  useEffect(() => {
    if (!hasTimer || !endTimeRef.current || !isDraftReady) return undefined;

    let timerId = null;
    let hasTriggeredTimeoutSubmit = false;

    const syncRemainingTime = () => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(
        0,
        Math.floor((endTimeRef.current - Date.now()) / 1000)
      );
      setTimeLeft(remaining);
      if (remaining <= 0 && !hasTriggeredTimeoutSubmit) {
        hasTriggeredTimeoutSubmit = true;
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        handleSubmitRef.current?.();
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncRemainingTime();
      }
    };

    syncRemainingTime();
    timerId = setInterval(syncRemainingTime, 1000);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      if (timerId) clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [endTimeRef, handleSubmitRef, hasTimer, isDraftReady, setTimeLeft]);
};
