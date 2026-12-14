import React from 'react';
import { PageContainer } from 'components/common/PageContainer';
import { PageErrorState, PageLoadingState } from 'components/common/PageState';
import { ResultExamView } from './components/ResultExamView';
import { useExamResult } from './hooks/useExamResult';

const ResultErrorState = ({ error, navigate, retry, subjectId, examId }) => (
  <div className="min-h-screen bg-background-light text-[#111418] dark:bg-background-dark dark:text-gray-200">
    <PageContainer className="py-12">
      <PageErrorState
        actions={
          <>
            {subjectId && examId ? (
              <button
                className="aura-button aura-button-subtle px-5 text-sm"
                onClick={() => navigate(`/subjects/${subjectId}/exams/${examId}`)}
                type="button"
              >
                <span className="material-symbols-outlined text-base">
                  play_arrow
                </span>
                Làm bài
              </button>
            ) : null}
            <button
              className="aura-button aura-button-subtle px-5 text-sm"
              onClick={() => navigate('/account')}
              type="button"
            >
              <span className="material-symbols-outlined text-base">person</span>
              Về tài khoản
            </button>
          </>
        }
        error={error}
        onRetry={retry}
      />
    </PageContainer>
  </div>
);

export default function ResultExam() {
  const result = useExamResult();

  if (result.loading) {
    return (
      <PageLoadingState
        type="spinner"
        label="Đang tải kết quả..."
        minHeightClassName="min-h-[60vh]"
      />
    );
  }

  if (result.error) {
    return (
      <ResultErrorState
        error={result.error}
        examId={result.examId}
        navigate={result.navigate}
        retry={result.retry}
        subjectId={result.subjectId}
      />
    );
  }

  if (!result.examData || !result.userAnswers?.userExamDto) {
    return (
      <ResultErrorState
        error={{
          kind: 'not_found',
          icon: 'search_off',
          title: 'Thiếu dữ liệu bài thi',
          message: 'Không tìm thấy dữ liệu bài thi chi tiết.',
          canRetry: false,
        }}
        examId={result.examId}
        navigate={result.navigate}
        subjectId={result.subjectId}
      />
    );
  }

  return <ResultExamView {...result} />;
}
