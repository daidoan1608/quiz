import { useCallback, useEffect, useMemo, useState } from 'react';
import { examApi } from 'api/services/examApi';
import { classifyApiError } from 'api/http/apiError';
import { typesetMath } from 'utils/typesetMath';
import { buildResultSummary } from 'pages/Subject/utils/examResultSummary';

export const useExamAttemptSummaryData = ({
  examId,
  missingInfoMessage,
  totalQuestions,
  userExamId,
  errorLogMessage = 'Lỗi tải dữ liệu bài làm:',
  fallbackErrorMessage = 'Không thể tải dữ liệu bài làm.',
}) => {
  const [examData, setExamData] = useState(null);
  const [userAnswers, setUserAnswers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!examId || !userExamId) {
      setError({
        kind: 'not_found',
        status: 404,
        icon: 'search_off',
        title: 'Thiếu thông tin bài làm',
        message: missingInfoMessage,
        canRetry: false,
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [examResponse, userAnswersResponse] = await Promise.all([
        examApi.getPublicExam(examId, {
          includeCorrectAnswers: true,
          userExamId,
        }),
        examApi.getExamAttempt(userExamId),
      ]);
      setExamData(examResponse.data.data);
      setUserAnswers(userAnswersResponse.data.data);
    } catch (err) {
      console.error(errorLogMessage, err.response || err);
      setError(classifyApiError(err, fallbackErrorMessage));
    } finally {
      setLoading(false);
    }
  }, [
    errorLogMessage,
    examId,
    fallbackErrorMessage,
    missingInfoMessage,
    userExamId,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (examData) typesetMath();
  }, [examData]);

  const summary = useMemo(
    () => buildResultSummary({ examData, totalQuestions, userAnswers }),
    [examData, totalQuestions, userAnswers]
  );

  return {
    error,
    examData,
    loading,
    retry: fetchData,
    summary,
    userAnswers,
  };
};
