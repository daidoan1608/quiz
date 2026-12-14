import React from 'react';
import { Modal } from 'components/ui/Modal';
import FavoritesModalBody from './FavoritesModalBody';
import FavoritesModalHeader from './FavoritesModalHeader';

export default function FavoritesModalView({
  error,
  favoriteCountText,
  favorites,
  loading,
  onClose,
  onDelete,
  onOpenSubject,
  onRetry,
  onSmartPractice,
  t,
}) {
  return (
    <Modal
      contentClassName="flex max-h-[84vh] !max-w-3xl flex-col"
      isOpen
      onClose={onClose}
      size="xl"
    >
      <FavoritesModalHeader
        favoriteCountText={favoriteCountText}
        onClose={onClose}
        t={t}
      />

      <div className="overflow-y-auto p-6">
        <FavoritesModalBody
          error={error}
          favorites={favorites}
          loading={loading}
          onDelete={onDelete}
          onOpenSubject={onOpenSubject}
          onRetry={onRetry}
          onSmartPractice={onSmartPractice}
          t={t}
        />
      </div>
    </Modal>
  );
}
