import React from 'react';
import { PageContainer } from 'components/common/PageContainer';
import { PageErrorState, PageLoadingState } from 'components/common/PageState';
import { AttemptDetailView } from './components/AttemptDetailView';
import { useExamAttemptDetail } from './hooks/useExamAttemptDetail';

export default function ResultExam() {
  const detail = useExamAttemptDetail();

  if (detail.loading) {
    return (
      <PageLoadingState
        type="spinner"
        label="Đang tải kết quả..."
        minHeightClassName="min-h-[60vh]"
      />
    );
  }

  if (detail.error) {
    return (
      <PageContainer className="py-12">
        <PageErrorState
          backLabel="Về tài khoản"
          error={detail.error}
          onBack={() => detail.navigate('/account')}
          onRetry={detail.retry}
        />
      </PageContainer>
    );
  }

  if (!detail.examData || !detail.userAnswers?.userExamDto) {
    return (
      <PageContainer className="py-12">
        <PageErrorState
          backLabel="Về tài khoản"
          error={{
            kind: 'not_found',
            icon: 'search_off',
            title: 'Thiếu dữ liệu bài thi',
            message: 'Không tìm thấy dữ liệu bài thi chi tiết.',
            canRetry: false,
          }}
          onBack={() => detail.navigate('/account')}
        />
      </PageContainer>
    );
  }

  return <AttemptDetailView {...detail} />;
}
