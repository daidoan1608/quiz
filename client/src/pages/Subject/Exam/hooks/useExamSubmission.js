import { useCallback, useEffect, useRef } from 'react';
import { appMessage } from 'utils/appMessage';
import { accountApi } from 'api/services/accountApi';
import { examApi } from 'api/services/examApi';
import { removeStorageItem } from 'utils/storage';
import { buildUserAnswerDtos } from '../utils/buildUserAnswerDtos';

export const useExamSubmission = ({
  duration,
  endTimeRef,
  examDraftKey,
  examId,
  hasUnansweredQuestions,
  flushPendingSaves,
  navigate,
  questions,
  selectedAnswers,
  setIsSubmitConfirmOpen,
  setIsSubmitting,
  setUserExamId,
  startTime,
  subjectId,
  userExamId,
  userId,
}) => {
  const handleSubmitRef = useRef(null);
  const isSubmittingRef = useRef(false);

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setIsSubmitConfirmOpen(false);

    let submittedSuccessfully = false;
    try {
      await flushPendingSaves();

      const endTime = new Date().toISOString();
      const userAnswerDtos = buildUserAnswerDtos(questions, selectedAnswers);
      const response = userExamId
        ? await examApi.submitAttempt(userExamId)
        : await examApi.submitUserExam({
            userExamDto: { userId, examId, startTime, endTime },
            userAnswerDtos,
          });

      if (response.status === 200) {
        submittedSuccessfully = true;
        setUserExamId(null);
        accountApi.invalidateOverviewCache(userId);
        if (examDraftKey) removeStorageItem(examDraftKey);
        appMessage.success('Nộp bài thành công!');
        const submittedUserExamId = response.data.data.userExamId;
        const liveRemaining = endTimeRef?.current
          ? Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000))
          : 0;
        navigate(
          `/subjects/${subjectId}/exams/${examId}/result?userExamId=${submittedUserExamId}`,
          {
            state: {
              examId,
              subjectId,
              userExamId: submittedUserExamId,
              timeTaken: Math.max(0, (duration || 0) * 60 - liveRemaining),
              totalQuestions: questions.length,
            },
          }
        );
      } else {
        appMessage.error('Lỗi khi nộp bài.');
      }
    } catch (error) {
      console.error('Lỗi nộp bài:', error);
      appMessage.error(
        error.response?.status === 403
          ? 'Phiên đăng nhập hết hạn.'
          : 'Lỗi khi nộp bài.'
      );
    } finally {
      if (!submittedSuccessfully) {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  }, [
    duration,
    endTimeRef,
    examDraftKey,
    examId,
    flushPendingSaves,
    navigate,
    questions,
    selectedAnswers,
    setIsSubmitConfirmOpen,
    setIsSubmitting,
    setUserExamId,
    startTime,
    subjectId,
    userExamId,
    userId,
  ]);

  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  }, [handleSubmit]);

  const requestSubmitExam = useCallback(() => {
    if (isSubmittingRef.current) return;
    if (hasUnansweredQuestions) {
      setIsSubmitConfirmOpen(true);
      return;
    }
    handleSubmit();
  }, [handleSubmit, hasUnansweredQuestions, setIsSubmitConfirmOpen]);

  const closeSubmitConfirm = useCallback(() => {
    setIsSubmitConfirmOpen(false);
  }, [setIsSubmitConfirmOpen]);

  const confirmSubmitExam = useCallback(() => {
    setIsSubmitConfirmOpen(false);
    handleSubmit();
  }, [handleSubmit, setIsSubmitConfirmOpen]);

  return {
    closeSubmitConfirm,
    confirmSubmitExam,
    handleSubmitRef,
    requestSubmitExam,
  };
};
