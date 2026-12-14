import { useCallback, useEffect, useRef } from 'react';
import { examApi } from 'api/services/examApi';
import { buildNextSelectedAnswers } from 'pages/Subject/utils/answerSelection';
import { buildSaveAnswerPayload } from '../utils/examAttemptAnswers';
import { createExamAnswerSaveQueue } from './examAnswerSaveQueue';

export const useExamAnswerAutosave = ({
  currentQuestionIndex,
  endTimeRef,
  questions,
  selectedAnswers,
  setSelectedAnswers,
  timeLeft,
  userExamId,
}) => {
  const saveAnswerQueueRef = useRef(null);
  const userExamIdRef = useRef(null);
  const selectedAnswersRef = useRef(selectedAnswers);
  const timeLeftRef = useRef(timeLeft);

  if (!saveAnswerQueueRef.current) {
    saveAnswerQueueRef.current = createExamAnswerSaveQueue((error) => {
      console.error('Lỗi lưu đáp án:', error);
    });
  }

  selectedAnswersRef.current = selectedAnswers;
  timeLeftRef.current = timeLeft;

  useEffect(() => {
    userExamIdRef.current = userExamId;
  }, [userExamId]);

  const saveAnswerToServer = useCallback(
    (questionIndex, answerValue) => {
      const attemptId = userExamIdRef.current;
      const question = questions[questionIndex];
      if (!attemptId || !question) return;

      const liveRemainingTime = endTimeRef?.current
        ? Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000))
        : (timeLeftRef.current ?? 0);

      const payload = buildSaveAnswerPayload({
        answerValue,
        question,
        questionIndex,
        remainingTime: liveRemainingTime,
      });

      saveAnswerQueueRef.current.enqueue(question.questionId, () =>
        examApi.saveAnswer(attemptId, payload)
      );
    },
    [endTimeRef, questions]
  );

  const handleAnswerSelect = useCallback(
    (answerIndex) => {
      const question = questions[currentQuestionIndex];
      if (!question) return;

      const nextSelection = buildNextSelectedAnswers({
        answerIndex,
        currentQuestionIndex,
        previousAnswers: selectedAnswersRef.current,
        question,
      });

      selectedAnswersRef.current = nextSelection.selectedAnswers;
      setSelectedAnswers(nextSelection.selectedAnswers);
      saveAnswerToServer(currentQuestionIndex, nextSelection.answerValue);
    },
    [
      currentQuestionIndex,
      questions,
      saveAnswerToServer,
      setSelectedAnswers,
    ]
  );

  const flushPendingSaves = useCallback(
    () => saveAnswerQueueRef.current.flush(),
    []
  );

  return { flushPendingSaves, handleAnswerSelect };
};
