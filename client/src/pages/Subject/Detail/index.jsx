import React from 'react';
import { PageContainer } from 'components/common/PageContainer';
import { PageErrorState, PageLoadingState } from 'components/common/PageState';
import SubjectDetailView from './components/SubjectDetailView';
import { useSubjectDetail } from './hooks/useSubjectDetail';

export default function SubjectDetail() {
  const detail = useSubjectDetail();
  const { error, isLoading, navigate, retry, subjectData, texts } = detail;

  if (isLoading) {
    return (
      <PageLoadingState
        type="list"
        label="Đang tải chi tiết môn học..."
      />
    );
  }

  if (error || !subjectData) {
    return (
      <PageContainer className="py-12">
        <PageErrorState
          backLabel={texts.back || 'Về danh sách môn học'}
          error={
            error || {
              kind: 'not_found',
              icon: 'search_off',
              title: 'Không tìm thấy môn học',
              message: texts.noData || 'Không có dữ liệu môn học này.',
              canRetry: false,
            }
          }
          onBack={() => navigate('/subjects')}
          onRetry={retry}
        />
      </PageContainer>
    );
  }

  return <SubjectDetailView {...detail} />;
}
