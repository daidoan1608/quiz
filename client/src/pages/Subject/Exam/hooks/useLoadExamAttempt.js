import { useCallback, useEffect, useState } from 'react';
import { classifyApiError } from 'api/http/apiError';
import { accountApi } from 'api/services/accountApi';
import { examApi } from 'api/services/examApi';
import { readExamDraft } from '../utils/examAttemptDraft';
import {
  hydrateExistingAttempt,
  hydrateNewAttempt,
  hydrateRestoredDraft,
} from '../utils/examAttemptHydration';

export const useLoadExamAttempt = ({
  endTimeRef,
  examDraftKey,
  examId,
  locationState,
  setCurrentQuestionIndex,
  setDuration,
  setIsDraftReady,
  setIsLoading,
  setQuestions,
  setSelectedAnswers,
  setStartTime,
  setSubjectName,
  setTimeLeft,
  setTitle,
  setUserExamId,
  userId,
}) => {
  const [loadError, setLoadError] = useState(null);

  const loadExamAttempt = useCallback(async () => {
    if (!examId) {
      setLoadError({
        kind: 'not_found',
        status: 404,
        icon: 'search_off',
        title: 'Không tìm thấy đề thi',
        message: 'Đường dẫn đề thi không hợp lệ.',
        canRetry: false,
      });
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setLoadError(null);
      const [examResponse, attemptResponse] = await Promise.all([
        examApi.getPublicExam(examId),
        userId
          ? examApi.startAttempt({ userId, examId })
          : Promise.resolve(null),
      ]);
      const data = examResponse.data.data;
      const attempt = attemptResponse?.data?.data;
      const examQuestions = attempt?.questions?.length
        ? attempt.questions
        : data.questions || [];
      setSubjectName(data.subjectName);
      setTitle(data.title);
      setDuration(data.duration);
      setQuestions(examQuestions);
      if (attempt?.userExamId) {
        setUserExamId(attempt.userExamId);
        accountApi.invalidateOverviewCache(userId);
      }

      const fallbackStartTime =
        attempt?.startTime || locationState?.startTime || new Date().toISOString();
      const restoredDraft = readExamDraft(examDraftKey);

      if (attempt?.userExamId) {
        hydrateExistingAttempt({
          attempt,
          duration: data.duration,
          endTimeRef,
          fallbackStartTime,
          questions: examQuestions,
          setCurrentQuestionIndex,
          setSelectedAnswers,
          setStartTime,
          setTimeLeft,
        });
      } else if (restoredDraft?.endTime) {
        hydrateRestoredDraft({
          endTimeRef,
          fallbackStartTime,
          questions: examQuestions,
          restoredDraft,
          setCurrentQuestionIndex,
          setSelectedAnswers,
          setStartTime,
          setTimeLeft,
        });
      } else {
        hydrateNewAttempt({
          duration: data.duration,
          endTimeRef,
          fallbackStartTime,
          setStartTime,
          setTimeLeft,
        });
      }
      setIsDraftReady(true);
    } catch (error) {
      console.error('Lỗi tải đề:', error);
      setLoadError(classifyApiError(error, 'Không thể tải đề thi.'));
    } finally {
      setIsLoading(false);
    }
  }, [
    endTimeRef,
    examDraftKey,
    examId,
    locationState?.startTime,
    setCurrentQuestionIndex,
    setDuration,
    setIsDraftReady,
    setIsLoading,
    setQuestions,
    setSelectedAnswers,
    setStartTime,
    setSubjectName,
    setTimeLeft,
    setTitle,
    setUserExamId,
    userId,
  ]);

  useEffect(() => {
    loadExamAttempt();
  }, [loadExamAttempt]);

  return {
    loadError,
    retryLoad: loadExamAttempt,
  };
};

