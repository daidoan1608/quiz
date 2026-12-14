import React from 'react';
import { PageContainer } from 'components/common/PageContainer';
import {
  PageEmptyState,
  PageErrorState,
  PageLoadingState,
} from 'components/common/PageState';
import { ExamAttemptView } from './components/ExamAttemptView';
import { useExamAttempt } from './hooks/useExamAttempt';

export default function Exam() {
  const examAttempt = useExamAttempt();
  const backTarget = examAttempt.subjectId
    ? `/subjects/${examAttempt.subjectId}`
    : '/subjects';

  if (examAttempt.isLoading) {
    return (
      <PageLoadingState
        type="spinner"
        label={examAttempt.texts.loadingExam || 'Đang tải đề thi...'}
      />
    );
  }

  if (examAttempt.loadError) {
    return (
      <PageContainer className="py-12">
        <PageErrorState
          backLabel="Quay lại môn học"
          error={examAttempt.loadError}
          onBack={() => examAttempt.navigate(backTarget)}
          onRetry={examAttempt.retryLoad}
        />
      </PageContainer>
    );
  }

  if (examAttempt.questions.length === 0) {
    return (
      <PageContainer className="py-12">
        <PageEmptyState
          action={
            <button
              type="button"
              onClick={() => examAttempt.navigate(backTarget)}
              className="aura-button aura-button-subtle mt-5 px-5 text-sm"
            >
              Quay lại môn học
            </button>
          }
          description="Đề thi này hiện chưa có câu hỏi nào. Vui lòng chọn đề thi khác."
          icon="quiz"
          title="Đề thi chưa có câu hỏi"
        />
      </PageContainer>
    );
  }

  return <ExamAttemptView {...examAttempt} />;
}
