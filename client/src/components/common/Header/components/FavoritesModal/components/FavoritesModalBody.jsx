import React from 'react';
import {
  PageErrorState,
  SectionLoadingState,
} from '../../../../PageState';
import FavoriteSubjectCard from './FavoriteSubjectCard';
import FavoritesEmptyState from './FavoritesEmptyState';

export default function FavoritesModalBody({
  error,
  favorites,
  loading,
  onDelete,
  onOpenSubject,
  onRetry,
  onSmartPractice,
  t,
}) {
  if (loading) {
    return (
      <SectionLoadingState label="Đang tải danh sách yêu thích..." />
    );
  }

  if (error) {
    return (
      <PageErrorState
        className="border-0 shadow-none"
        error={error}
        onRetry={onRetry}
      />
    );
  }

  if (favorites.length === 0) {
    return <FavoritesEmptyState t={t} />;
  }

  return (
    <div className="grid gap-4">
      {favorites.map((favorite, index) => (
        <FavoriteSubjectCard
          favorite={favorite}
          index={index}
          key={favorite.subjectId}
          onDelete={onDelete}
          onOpenSubject={onOpenSubject}
          onSmartPractice={onSmartPractice}
        />
      ))}
    </div>
  );
}
