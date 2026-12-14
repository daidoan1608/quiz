import React from 'react';
import { Pagination } from 'antd';
import { AntdThemeBridge } from 'components/common/AntdThemeBridge';
import { PageEmptyState, PageErrorState } from 'components/common/PageState';
import { SubjectCard } from './SubjectCard';

export const SubjectGrid = ({
  canToggleFavorite,
  clearFilters,
  currentPage,
  error,
  favorites,
  filteredSubjects,
  getProgress,
  getStatus,
  handleOpenSubject,
  handlePageChange,
  hasActiveFilters,
  pageSize,
  paginatedSubjects,
  retry,
  texts,
  toggleFavorite,
}) => (
  <section className="flex min-w-0 flex-1 flex-col lg:row-start-2">
    {error ? (
      <PageErrorState className="py-12" error={error} onRetry={retry} />
    ) : paginatedSubjects.length > 0 ? (
      <section className="grid grid-cols-1 content-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        {paginatedSubjects.map((subject, index) => (
          <SubjectCard
            canToggleFavorite={canToggleFavorite}
            key={subject.subjectId}
            favorites={favorites}
            getProgress={getProgress}
            getStatus={getStatus}
            index={index}
            onOpen={handleOpenSubject}
            subject={subject}
            texts={texts}
            toggleFavorite={toggleFavorite}
          />
        ))}
      </section>
    ) : hasActiveFilters ? (
      <PageEmptyState
        action={
          <button
            onClick={clearFilters}
            className="aura-button aura-button-primary mt-5 px-5 text-sm"
            type="button"
          >
            {texts.viewAllSubjects || 'Xóa bộ lọc'}
          </button>
        }
        className="py-16"
        description={
          texts.noSubjectsSuggestion ||
          'Thử đổi từ khóa tìm kiếm hoặc chọn khoa khác để xem thêm môn học.'
        }
        icon="search_off"
        title={texts.noSubjectsFound || 'Không tìm thấy môn học phù hợp'}
      />
    ) : (
      <PageEmptyState
        className="py-16"
        description="Hiện chưa có môn học nào được đăng tải trên hệ thống."
        icon="menu_book"
        title="Chưa có môn học nào"
      />
    )}

    <div className="flex min-h-14 items-start justify-center pt-8">
      {!error && filteredSubjects.length > pageSize && (
        <AntdThemeBridge>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredSubjects.length}
            onChange={handlePageChange}
            showSizeChanger={false}
            className="aura-pagination"
          />
        </AntdThemeBridge>
      )}
    </div>
  </section>
);
