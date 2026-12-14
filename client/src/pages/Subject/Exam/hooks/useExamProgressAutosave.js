import { useCallback, useEffect, useRef } from 'react';
import { examApi } from 'api/services/examApi';

const PROGRESS_AUTOSAVE_INTERVAL_MS = 30_000;

export const useExamProgressAutosave = ({
  currentQuestionIndex,
  endTimeRef,
  isDraftReady,
  timeLeft,
  userExamId,
}) => {
  const progressRef = useRef({ currentQuestionIndex, timeLeft });

  useEffect(() => {
    progressRef.current = { currentQuestionIndex, timeLeft };
  }, [currentQuestionIndex, timeLeft]);

  const getLiveRemainingTime = useCallback(() => {
    if (endTimeRef?.current) {
      return Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000));
    }
    return progressRef.current.timeLeft;
  }, [endTimeRef]);

  const saveProgress = useCallback(() => {
    if (!isDraftReady || !userExamId) return;
    const remainingTime = getLiveRemainingTime();
    if (remainingTime === null || remainingTime === undefined) return;

    examApi
      .updateProgress(userExamId, {
        currentQuestionIndex: progressRef.current.currentQuestionIndex,
        remainingTime,
      })
      .catch((error) => console.error('Lỗi lưu tiến độ bài thi:', error));
  }, [getLiveRemainingTime, isDraftReady, userExamId]);

  useEffect(() => {
    if (!isDraftReady || !userExamId) return undefined;

    const progressTimer = setTimeout(saveProgress, 500);
    return () => clearTimeout(progressTimer);
  }, [currentQuestionIndex, isDraftReady, saveProgress, userExamId]);

  useEffect(() => {
    if (!isDraftReady || !userExamId) return undefined;

    const progressInterval = setInterval(
      saveProgress,
      PROGRESS_AUTOSAVE_INTERVAL_MS
    );
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        saveProgress();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(progressInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isDraftReady, saveProgress, userExamId]);
};
