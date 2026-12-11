import { useCallback, useEffect, useRef } from 'react';
import { examApi } from 'api/services/examApi';
import { buildNextSelectedAnswers } from 'pages/Subject/utils/answerSelection';
import { buildSaveAnswerPayload } from '../utils/examAttemptAnswers';
import { createExamAnswerSaveQueue } from './examAnswerSaveQueue';

export const useExamAnswerAutosave = ({
  currentQuestionIndex,
  questions,
  selectedAnswers,
  setSelectedAnswers,
  timeLeft,
  userExamId,
}) => {
  const saveAnswerQueueRef = useRef(null);
  const userExamIdRef = useRef(null);
  const selectedAnswersRef = useRef(selectedAnswers);

  if (!saveAnswerQueueRef.current) {
    saveAnswerQueueRef.current = createExamAnswerSaveQueue((error) => {
      console.error('Lỗi lưu đáp án:', error);
    });
  }

  selectedAnswersRef.current = selectedAnswers;

  useEffect(() => {
    userExamIdRef.current = userExamId;
  }, [userExamId]);

  const saveAnswerToServer = useCallback(
    (questionIndex, answerValue) => {
      const attemptId = userExamIdRef.current;
      const question = questions[questionIndex];
      if (!attemptId || !question) return;

      const payload = buildSaveAnswerPayload({
        answerValue,
        question,
        questionIndex,
        remainingTime: timeLeft ?? 0,
      });

      saveAnswerQueueRef.current.enqueue(question.questionId, () =>
        examApi.saveAnswer(attemptId, payload)
      );
    },
    [questions, timeLeft]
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
