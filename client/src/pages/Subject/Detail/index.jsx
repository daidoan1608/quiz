import React, { useEffect } from 'react';
import { PageContainer } from 'components/common/PageContainer';
import { PageErrorState, PageLoadingState } from 'components/common/PageState';
import { applySeoMeta, SITE_ORIGIN } from 'utils/seo';
import SubjectDetailView from './components/SubjectDetailView';
import { useSubjectDetail } from './hooks/useSubjectDetail';

export default function SubjectDetail() {
  const detail = useSubjectDetail();
  const { error, isLoading, navigate, retry, subjectData, texts } = detail;

  useEffect(() => {
    if (!subjectData?.subjectId) return;
    const subjectName = subjectData.name || 'Môn học';
    const canonicalPath = `/subjects/${subjectData.subjectId}`;
    const description =
      subjectData.description?.trim() ||
      `Ôn thi trắc nghiệm môn ${subjectName} tại Học viện Nông nghiệp Việt Nam (VNUA) với ngân hàng câu hỏi theo chương, đề thi thử và trợ lý AI giải thích chi tiết.`;

    applySeoMeta({
      title: `${subjectName} - Ôn Thi Trắc Nghiệm VNUA | Quiz VNUA`,
      description,
      canonicalPath,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            name: subjectName,
            description,
            url: `${SITE_ORIGIN}${canonicalPath}`,
            inLanguage: 'vi-VN',
            provider: {
              '@type': 'EducationalOrganization',
              name: 'Quiz VNUA',
              sameAs: `${SITE_ORIGIN}/`,
            },
            isAccessibleForFree: true,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Trang chủ',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Môn học',
                item: `${SITE_ORIGIN}/subjects`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: subjectName,
                item: `${SITE_ORIGIN}${canonicalPath}`,
              },
            ],
          },
        ],
      },
    });
  }, [subjectData]);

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
